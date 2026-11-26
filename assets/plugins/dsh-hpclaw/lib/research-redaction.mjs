const REDACTED = '[REDACTED_SECRET]';

function redactPrivateKeyBlocks(text) {
  const begin = '-----BEGIN ';
  const marker = 'PRIVATE KEY-----';
  let output = '';
  let cursor = 0;
  while (true) {
    const start = text.indexOf(begin, cursor);
    if (start < 0) return output + text.slice(cursor);
    const newline = text.indexOf('\n', start);
    const escapedNewline = text.indexOf('\\n', start);
    const candidates = [newline, escapedNewline].filter((index) => index >= 0);
    const lineEnd = candidates.length ? Math.min(...candidates) : -1;
    const headerEnd = lineEnd < 0 ? text.length : lineEnd;
    const header = text.slice(start, headerEnd).replace(/\\r$/, '').replace(/\r$/, '');
    if (!header.endsWith(marker)) {
      output += text.slice(cursor, start + begin.length);
      cursor = start + begin.length;
      continue;
    }
    const type = header.slice(begin.length, -marker.length).trim();
    if (/[^A-Z0-9 _-]/i.test(type)) {
      output += text.slice(cursor, start + begin.length);
      cursor = start + begin.length;
      continue;
    }
    const endMarker = type ? `-----END ${type} ${marker}` : `-----END ${marker}`;
    const end = text.indexOf(endMarker, headerEnd);
    output += text.slice(cursor, start) + REDACTED;
    if (end < 0) return output;
    cursor = end + endMarker.length;
  }
}

function replaceMatches(text, pattern, replacement) {
  return text.replace(pattern, replacement);
}

/** Redact common credentials in review material after applying the legacy redactor. */
export function redactResearchText(value, legacyRedact) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  if (typeof legacyRedact !== 'function') throw new TypeError('legacyRedact must be a function');
  let text = legacyRedact(value);
  if (typeof text !== 'string') throw new TypeError('legacyRedact must return a string');

  text = redactPrivateKeyBlocks(text);
  text = replaceMatches(text, /(\bAuthorization\b["']?\s*[:=]\s*["']?)(Bearer|Basic)\s+[^\s"',;}]+/gi,
    (_match, prefix, scheme) => `${prefix}${scheme} ${REDACTED}`);

  // Known token families; lengths are deliberately bounded by their documented shapes.
  text = replaceMatches(text, /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g, REDACTED);
  text = replaceMatches(text, /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, REDACTED);
  text = replaceMatches(text, /\bAIza[A-Za-z0-9_-]{30,}\b/g, REDACTED);
  text = replaceMatches(text, /\bxox[bpasr]-[A-Za-z0-9-]{10,}\b/gi, REDACTED);
  text = replaceMatches(text, /\beyJ[A-Za-z0-9_-]{7,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, REDACTED);

  // Explicit secret-valued assignments only; leave unrelated labels and identifiers intact.
  text = replaceMatches(text,
    /(\b(?:password|passwd|api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|secret[_-]?key|aws[_-]?secret[_-]?access[_-]?key|aws[_-]?session[_-]?token)\b["']?\s*[:=]\s*)("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s"',;}]+)/gi,
    (_match, prefix, value) => `${prefix}${value.startsWith('"') ? `"${REDACTED}"` : value.startsWith("'") ? `'${REDACTED}'` : REDACTED}`);
  return text;
}
