// Shared server-only boundary; no model host or secret is sent to the browser.
const buckets = new Map();
export function allowRequest(key, now = Date.now(), limit = 12) {
  for (const [id, b] of buckets) if (now - b.start >= 60_000) buckets.delete(id);
  const b = buckets.get(key) || {start: now, count: 0};
  if (b.count >= limit || (!buckets.has(key) && buckets.size >= 1000)) return false;
  b.count++; buckets.set(key, b); return true;
}
export function validOrigin(origin, requestUrl) {
  return Boolean(origin) && origin === new URL(requestUrl).origin;
}
export function validMessages(value) {
  return Array.isArray(value) && value.length > 0 && value.length <= 12 &&
    value.every(m => m && ['user','assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim().length > 0 && m.content.length <= 2000) && value.at(-1).role === 'user';
}
export async function boundedBody(request, limit) {
  if (Number(request.headers.get('content-length')) > limit) throw new Error('too_large');
  const reader = request.body?.getReader(); if (!reader) return new Uint8Array();
  const chunks=[];let size=0;
  try { while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw Error('too_large');}chunks.push(value);} }
  finally { reader.releaseLock(); }
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}return bytes;
}
