const DEFAULT_MAX_BYTES = 4 * 1024 * 1024;

function tooLarge(message) {
  return new Error(message);
}

async function readStreamBytes(response, maxBytes, message) {
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw tooLarge(message);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total);
}

export async function readBoundedResponseText(response, maxBytes = DEFAULT_MAX_BYTES, message = 'Response exceeds the limit') {
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) throw new TypeError('maxBytes must be a positive integer');
  const contentLength = Number(response?.headers?.get?.('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    await response.body?.cancel?.().catch(() => {});
    throw tooLarge(message);
  }
  if (response?.body && typeof response.body.getReader === 'function') {
    return (await readStreamBytes(response, maxBytes, message)).toString('utf8');
  }
  if (typeof response?.text === 'function') {
    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) throw tooLarge(message);
    return text;
  }
  if (typeof response?.json === 'function') {
    const text = JSON.stringify(await response.json());
    if (Buffer.byteLength(text, 'utf8') > maxBytes) throw tooLarge(message);
    return text;
  }
  throw new TypeError('Response does not expose a readable body');
}

export async function readBoundedResponseJson(response, maxBytes = DEFAULT_MAX_BYTES, message = 'Response exceeds the limit') {
  const text = await readBoundedResponseText(response, maxBytes, message);
  return JSON.parse(text);
}
