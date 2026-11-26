export function truncateUtf8Bytes(text, limit) {
  if (Buffer.byteLength(text, 'utf8') <= limit) return { content: text, truncated: false };
  const bytes = Buffer.from(text, 'utf8');
  let end = limit;
  while (end > 0 && (bytes[end] & 0xc0) === 0x80) end--;
  return { content: bytes.toString('utf8', 0, end), truncated: true };
}
