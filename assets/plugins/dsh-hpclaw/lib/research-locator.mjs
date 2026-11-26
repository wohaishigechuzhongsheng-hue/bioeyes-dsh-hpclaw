export function researchLocatorParts(locator = {}) {
  const parts = [];
  if (locator.page) parts.push(`第 ${locator.page} 页`);
  if (locator.heading) parts.push(`章节：${locator.heading}`);
  if (locator.symbol) parts.push(`符号：${locator.symbol}`);
  if (locator.cell !== undefined && locator.cell !== null) parts.push(`单元格 #${locator.cell}`);
  if (locator.lineStart) parts.push(`行号 ${locator.lineStart}–${locator.lineEnd ?? locator.lineStart}`);
  return parts;
}
