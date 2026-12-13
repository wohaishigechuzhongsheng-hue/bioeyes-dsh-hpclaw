import { createServer } from 'node:http';
import { randomUUID, timingSafeEqual, createHash } from 'node:crypto';

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_MESSAGES = 100;
const MAX_TOOLS = 64;
const MAX_TOOL_SCHEMA_BYTES = 128 * 1024;
const REQUEST_TIMEOUT_MS = 120_000;
const MAX_CONCURRENT = 2;
export const DSH_DEFAULT_MODEL_ALIAS = 'dsh-default';

function httpError(status, message, type = 'invalid_request_error') {
  const error = new Error(message);
  error.status = status;
  error.type = type;
  return error;
}

function isLoopback(address) {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';
}

function isSafeHost(value) {
  if (typeof value !== 'string') return false;
  const host = value.toLowerCase().replace(/:\d+$/, '');
  return host === '127.0.0.1' || host === 'localhost' || host === '[::1]' || host === '::1';
}

function tokenMatches(expected, supplied) {
  if (typeof supplied !== 'string') supplied = '';
  const a = createHash('sha256').update(expected).digest();
  const b = createHash('sha256').update(supplied).digest();
  return timingSafeEqual(a, b) && supplied.length === expected.length;
}

function safeJson(value) {
  try { return JSON.stringify(value); } catch { throw httpError(400, 'Request contains a value that cannot be encoded as JSON.'); }
}

function contentText(value, role) {
  if (typeof value === 'string') return value ? [{ type: 'text', text: value }] : [];
  if (!Array.isArray(value)) throw httpError(400, `${role} content must be a string or content-part array.`);
  const blocks = [];
  for (const part of value) {
    if (!part || typeof part !== 'object') throw httpError(400, 'Invalid message content part.');
    if (part.type === 'text' && typeof part.text === 'string') blocks.push({ type: 'text', text: part.text });
    else if (part.type === 'image_url') throw httpError(400, 'image_url input is unsupported: DSH ImageBlock requires a durable ImageAttachmentRef and cannot represent OpenAI URLs or data URLs.');
    else throw httpError(400, `Unsupported ${role} content part type.`);
  }
  return blocks;
}

function createMessages(input, helpers, provider, model) {
  const out = [];
  for (const item of input) {
    if (!item || typeof item !== 'object' || typeof item.role !== 'string') throw httpError(400, 'Every message must have a role.');
    switch (item.role) {
      case 'system':
        if (typeof item.content !== 'string') throw httpError(400, 'system content must be a string.');
        out.push(helpers.createSystemMessage(item.content));
        break;
      case 'developer':
        if (typeof item.content !== 'string') throw httpError(400, 'developer content must be a string.');
        out.push(helpers.createDeveloperMessage({ content: contentText(item.content, 'developer'), source: { kind: 'user' } }));
        break;
      case 'user':
        out.push(helpers.createUserMessage({ content: contentText(item.content, 'user'), source: { kind: 'user' } }));
        break;
      case 'assistant': {
        const content = contentText(item.content ?? '', 'assistant');
        if (item.tool_calls !== undefined) {
          if (!Array.isArray(item.tool_calls)) throw httpError(400, 'assistant tool_calls must be an array.');
          for (const call of item.tool_calls) {
            const fn = call?.function;
            if (!call || typeof call.id !== 'string' || !fn || typeof fn.name !== 'string' || typeof fn.arguments !== 'string') throw httpError(400, 'Invalid assistant tool call.');
            content.push({ type: 'tool-call', id: call.id, name: fn.name, arguments: fn.arguments });
          }
        }
        out.push(helpers.createAssistantMessage({ content, source: { provider, model } }));
        break;
      }
      case 'tool': {
        if (typeof item.tool_call_id !== 'string' || typeof item.content !== 'string') throw httpError(400, 'tool messages require string tool_call_id and content.');
        out.push(helpers.createToolResultMessage({ callId: item.tool_call_id, content: contentText(item.content, 'tool'), isError: false }));
        break;
      }
      default: throw httpError(400, `Unsupported message role: ${item.role}.`);
    }
  }
  return out;
}

function parseTools(tools) {
  if (tools === undefined) return undefined;
  if (!Array.isArray(tools) || tools.length > MAX_TOOLS) throw httpError(400, `tools must be an array of at most ${MAX_TOOLS} entries.`);
  const parsed = tools.map((tool) => {
    if (tool?.type !== 'function' || typeof tool.function?.name !== 'string' || !tool.function.name || typeof tool.function.description !== 'string' || !tool.function.parameters || typeof tool.function.parameters !== 'object' || Array.isArray(tool.function.parameters)) throw httpError(400, 'Each tool must be a function with name, description, and object parameters.');
    return { name: tool.function.name, description: tool.function.description, parameters: tool.function.parameters };
  });
  if (Buffer.byteLength(safeJson(parsed)) > MAX_TOOL_SCHEMA_BYTES) throw httpError(413, 'Tool schema is too large.');
  return parsed;
}

function finishReason(reason) {
  switch (reason?.kind) {
    case 'stop': return 'stop';
    case 'tool-calls': return 'tool_calls';
    case 'max-tokens': return 'length';
    case 'error':
    case 'aborted': throw httpError(502, `DSH generation ${reason.kind}: ${reason.failure?.message ?? reason.failure?.code ?? 'unknown failure'}`, 'server_error');
    default: throw httpError(502, 'DSH returned an unknown finish reason.', 'server_error');
  }
}

function usageToOpenAI(usage) {
  return {
    prompt_tokens: usage.inputTokens + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0),
    completion_tokens: usage.outputTokens,
    total_tokens: usage.totalTokens ?? usage.inputTokens + usage.outputTokens + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0),
    ...(usage.reasoningTokens === undefined ? {} : { completion_tokens_details: { reasoning_tokens: usage.reasoningTokens } }),
  };
}

function makeOptions(body, selection, helpers, signal) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw httpError(400, 'JSON body must be an object.');
  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > MAX_MESSAGES) throw httpError(400, `messages must contain 1 to ${MAX_MESSAGES} entries.`);
  const { provider, model, reasoningEffort } = selection;
  const tools = parseTools(body.tools);
  if (body.tool_choice !== undefined && body.tool_choice !== 'auto' && body.tool_choice !== 'none') throw httpError(400, 'Only tool_choice auto or none is supported.');
  if (body.response_format !== undefined) throw httpError(400, 'response_format is not supported by this gateway.');
  const options = {
    provider,
    model,
    ...(reasoningEffort === undefined ? {} : { reasoningEffort }),
    messages: createMessages(body.messages, helpers, provider, model),
    signal,
  };
  if (tools && body.tool_choice !== 'none') options.tools = tools;
  if (body.temperature !== undefined) {
    if (typeof body.temperature !== 'number' || !Number.isFinite(body.temperature) || body.temperature < 0 || body.temperature > 2) throw httpError(400, 'temperature must be between 0 and 2.');
    options.temperature = body.temperature;
  }
  if (body.max_tokens !== undefined) {
    if (!Number.isInteger(body.max_tokens) || body.max_tokens < 1 || body.max_tokens > 131072) throw httpError(400, 'max_tokens must be an integer from 1 to 131072.');
    options.maxTokens = body.max_tokens;
  }
  if (body.stop !== undefined) {
    const stop = typeof body.stop === 'string' ? [body.stop] : body.stop;
    if (!Array.isArray(stop) || stop.length > 4 || stop.some((s) => typeof s !== 'string' || s.length > 256)) throw httpError(400, 'stop must be a string or up to four strings of at most 256 characters.');
    options.stop = stop;
  }
  return options;
}

async function readJson(req) {
  const declared = Number(req.headers['content-length']);
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) throw httpError(413, 'Request body exceeds 1 MiB.');
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > MAX_BODY_BYTES) throw httpError(413, 'Request body exceeds 1 MiB.');
    parts.push(part);
  }
  try { return JSON.parse(Buffer.concat(parts).toString('utf8')); }
  catch { throw httpError(400, 'Request body is not valid JSON.'); }
}

function sendJson(res, status, payload) {
  const bytes = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': bytes.length, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(bytes);
}

function chatError(res, status, message, type = 'invalid_request_error') {
  if (!res.headersSent) sendJson(res, status, { error: { message, type, param: null, code: null } });
  else if (!res.destroyed) res.destroy();
}

function sseWrite(res, payload) {
  if (!res.destroyed && !res.writableEnded) res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function runCompletion(llm, options, stream, req, res, controller) {
  const id = `chatcmpl-${randomUUID().replaceAll('-', '')}`;
  const created = Math.floor(Date.now() / 1000);
  let chunks;
  let text = '';
  let reasoning = '';
  let usage;
  let finish;
  const toolCalls = new Map();
  let toolIndex = 0;
  let sseRoleSent = false;
  const send = (delta, finishReasonValue = null, extra = {}) => sseWrite(res, { id, object: 'chat.completion.chunk', created, model: DSH_DEFAULT_MODEL_ALIAS, choices: [{ index: 0, delta, finish_reason: finishReasonValue }], ...extra });
  const onClose = () => { if (!res.writableEnded) controller.abort(new Error('Client disconnected')); };
  if (stream) res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', connection: 'keep-alive', 'x-content-type-options': 'nosniff' });
  res.once('close', onClose);
  try {
    chunks = llm.stream(options)[Symbol.asyncIterator]();
    for (;;) {
      let abortListener;
      const aborted = new Promise((_, reject) => {
        abortListener = () => reject(options.signal.reason ?? new Error('Generation aborted.'));
        if (options.signal.aborted) abortListener();
        else options.signal.addEventListener('abort', abortListener, { once: true });
      });
      let next;
      try { next = await Promise.race([chunks.next(), aborted]); }
      finally { options.signal.removeEventListener('abort', abortListener); }
      if (next.done) break;
      const chunk = next.value;
      if (chunk.type === 'text-delta') {
        text += chunk.text;
        if (stream) { if (!sseRoleSent) { send({ role: 'assistant' }); sseRoleSent = true; } send({ content: chunk.text }); }
      } else if (chunk.type === 'reasoning-delta') {
        reasoning += chunk.text;
        if (stream) { if (!sseRoleSent) { send({ role: 'assistant' }); sseRoleSent = true; } send({ reasoning: chunk.text }); }
      } else if (chunk.type === 'tool-call-delta') {
        let item = toolCalls.get(chunk.index);
        if (!item) { item = { index: toolIndex++, id: chunk.id, name: '', arguments: '' }; toolCalls.set(chunk.index, item); }
        if (item.id !== chunk.id) throw httpError(502, 'DSH changed a tool-call id while streaming.', 'server_error');
        if (chunk.name !== undefined) item.name += chunk.name;
        item.arguments += chunk.argumentsDelta;
        if (stream) { if (!sseRoleSent) { send({ role: 'assistant' }); sseRoleSent = true; } send({ tool_calls: [{ index: item.index, id: chunk.id, type: 'function', function: { ...(chunk.name === undefined ? {} : { name: chunk.name }), arguments: chunk.argumentsDelta } }] }); }
      } else if (chunk.type === 'usage') usage = chunk.usage;
      else if (chunk.type === 'finish') finish = chunk.reason;
    }
    const reason = finishReason(finish);
    const finalUsage = usage ? usageToOpenAI(usage) : undefined;
    if (stream) {
      send({}, reason);
      if (finalUsage) sseWrite(res, { id, object: 'chat.completion.chunk', created, model: options.model, choices: [], usage: finalUsage });
      res.end('data: [DONE]\n\n');
    } else {
      const message = { role: 'assistant', content: text || null };
      if (reasoning) message.reasoning = reasoning;
      if (toolCalls.size) message.tool_calls = [...toolCalls.values()].sort((a, b) => a.index - b.index).map(({ id: callId, name, arguments: args }) => ({ id: callId, type: 'function', function: { name, arguments: args } }));
      sendJson(res, 200, { id, object: 'chat.completion', created, model: DSH_DEFAULT_MODEL_ALIAS, choices: [{ index: 0, message, finish_reason: reason }], ...(finalUsage ? { usage: finalUsage } : {}) });
    }
  } catch (error) {
    const status = error.status ?? options.signal?.reason?.status ?? (options.signal?.aborted ? 499 : 502);
    const type = error.type ?? 'server_error';
    if (stream && res.headersSent) {
      if (!res.destroyed) {
        sseWrite(res, { error: { message: error.message ?? 'Generation failed.', type, param: null, code: null } });
        res.end();
      }
    } else chatError(res, status, error.message ?? 'Generation failed.', type);
  } finally {
    res.removeListener('close', onClose);
    try { await chunks?.return?.(); } catch { /* cancellation cleanup is best-effort */ }
  }
}

/** Create a loopback-only Chat Completions facade over DSH's current default model. */
export function createLlmGateway({ llm, token, selectDefaultModel, messageHelpers }) {
  if (!llm || typeof llm.stream !== 'function') throw new TypeError('llm.stream is required');
  if (typeof token !== 'string' || token.length < 24) throw new TypeError('token must be a caller-generated private random string of at least 24 characters');
  if (typeof selectDefaultModel !== 'function') throw new TypeError('The DSH default-model service is required');
  const helpers = {
    createUserMessage: messageHelpers?.createUserMessage,
    createAssistantMessage: messageHelpers?.createAssistantMessage,
    createDeveloperMessage: messageHelpers?.createDeveloperMessage,
    createSystemMessage: messageHelpers?.createSystemMessage,
    createToolMessage: messageHelpers?.createToolMessage ?? messageHelpers?.createToolResultMessage,
    createToolResultMessage: messageHelpers?.createToolResultMessage ?? messageHelpers?.createToolMessage,
  };
  if (Object.values(helpers).some((helper) => typeof helper !== 'function')) throw new TypeError('messageHelpers must provide createUserMessage, createAssistantMessage, createDeveloperMessage, createSystemMessage and createToolMessage/createToolResultMessage');
  let server;
  let active = 0;
  let closing = false;
  return {
    start() {
      if (server) return Promise.reject(new Error('Gateway already started.'));
      server = createServer(async (req, res) => {
        if (!isLoopback(req.socket.remoteAddress)) return chatError(res, 403, 'Loopback clients only.', 'authentication_error');
        if (req.headers.origin !== undefined) return chatError(res, 403, 'Browser Origin requests are not allowed.', 'authentication_error');
        if (!isSafeHost(req.headers.host)) return chatError(res, 403, 'Invalid Host header.', 'authentication_error');
        if (!tokenMatches(token, /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? '')?.[1])) return chatError(res, 401, 'Invalid bearer token.', 'authentication_error');
        if (req.method === 'GET' && req.url === '/v1/models') {
          return sendJson(res, 200, { object: 'list', data: [{ id: DSH_DEFAULT_MODEL_ALIAS, object: 'model', created: 0, owned_by: 'dsh' }] });
        }
        if (req.method !== 'POST' || req.url !== '/v1/chat/completions') return chatError(res, 404, 'Not found.', 'invalid_request_error');
        if (active >= MAX_CONCURRENT) return chatError(res, 429, 'At most two generation requests may run concurrently.', 'rate_limit_error');
        active++;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(Object.assign(new Error('Gateway request timed out after 120 seconds.'), { status: 504, type: 'server_error' })), REQUEST_TIMEOUT_MS);
        timer.unref?.();
        req.once('aborted', () => controller.abort(new Error('Client disconnected')));
        res.once('close', () => { if (!res.writableEnded) controller.abort(new Error('Client disconnected')); });
        try {
          const body = await readJson(req);
          const model = body?.model ?? DSH_DEFAULT_MODEL_ALIAS;
          if (model !== DSH_DEFAULT_MODEL_ALIAS) throw httpError(400, `Use the DSH default model alias ${DSH_DEFAULT_MODEL_ALIAS}.`);
          if (body?.stream !== undefined && typeof body.stream !== 'boolean') throw httpError(400, 'stream must be a boolean.');
          const selection = await selectDefaultModel();
          if (typeof selection?.provider !== 'string' || !selection.provider || typeof selection.model !== 'string' || !selection.model) {
            throw httpError(503, 'Choose a default model in DSH before using the workbench.', 'server_error');
          }
          const options = makeOptions(body, selection, helpers, controller.signal);
          await runCompletion(llm, options, body.stream === true, req, res, controller);
        } catch (error) { chatError(res, error.status ?? 400, error.message ?? 'Invalid request.', error.type); }
        finally { clearTimeout(timer); active--; }
      });
      return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen({ host: '127.0.0.1', port: 0, exclusive: true }, () => {
          server.removeListener('error', reject);
          const address = server.address();
          resolve(`http://127.0.0.1:${address.port}`);
        });
      });
    },
    close() {
      if (!server || closing) return Promise.resolve();
      closing = true;
      return new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    },
  };
}
