import './core.js';
const ORIGIN = 'https://365907778-spec.github.io';
// Below the SQLite Durable Object's 8 MB key/value limit.
const MAX_BYTES = 6_000_000;
const encoder = new TextEncoder();
const headers = { 'Access-Control-Allow-Origin': ORIGIN, 'Vary': 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
const json = (value, status = 200) => new Response(JSON.stringify(value), {status, headers});
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function validData(d) { return globalThis.KETCore.validState(d); }
function hasRecords(d) {
  // New record types may be added by the app without a Worker release. Treat
  // any populated field other than default metadata as meaningful so that
  // a snapshot containing only newer activity or settings can be backed up.
  return Object.entries(d).some(([key, value]) => {
    if (['version', 'start'].includes(key) || value == null || value === '') return false;
    if (key === 'settings' && obj(value) && Object.keys(value).length === 1 && value.rate === 0.82) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  });
}
async function boundedText(request) {
  if (!request.body) return '';
  const reader = request.body.getReader(), chunks = []; let total = 0;
  while (true) {
    const {value,done} = await reader.read(); if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.byteLength; }
  return new TextDecoder('utf-8', {fatal:true}).decode(bytes);
}
async function authorized(request, secret) {
  // A 32-byte random token encoded as base64url is at least 43 characters.
  if (typeof secret !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(secret)) return false;
  const token = (request.headers.get('Authorization') || '').match(/^Bearer ([A-Za-z0-9_-]{43,128})$/)?.[1] || '';
  const [a,b] = await Promise.all([crypto.subtle.digest('SHA-256', encoder.encode(secret)),crypto.subtle.digest('SHA-256', encoder.encode(token))]);
  let diff = 0; const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
export default { async fetch(request, env) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== ORIGIN) return new Response('Forbidden', {status:403});
  const url = new URL(request.url);
  if (url.pathname !== '/snapshot') return json({error:'not_found'},404);
  if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, PUT, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'}});
  if (!['GET','PUT'].includes(request.method)) return json({error:'method_not_allowed'},405);
  if (!await authorized(request, env.SYNC_TOKEN)) return json({error:'unauthorized'},401);
  const objId = env.SNAPSHOTS.idFromName('ket-family');
  return env.SNAPSHOTS.get(objId).fetch(request);
}};

export class SnapshotStore {
  constructor(state) { this.state = state; }
  async fetch(request) {
    if (request.method === 'GET') {
      const version = this.state.storage.kv.get('version') || 0;
      return json({version, data:version ? this.state.storage.kv.get(`snapshot:${version}`) : null});
    }
    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > MAX_BYTES) return json({error:'too_large'},413);
    let text; try { text = await boundedText(request); } catch { return json({error:'invalid_body'},400); }
    if (text === null) return json({error:'too_large'},413);
    let payload; try { payload = JSON.parse(text); } catch { return json({error:'invalid_json'},400); }
    if (!obj(payload) || !Number.isSafeInteger(payload.baseVersion) || payload.baseVersion < 0 || !validData(payload.data)) return json({error:'invalid_data'},400);
    if (!hasRecords(payload.data)) return json({error:'empty_data'},400);
    // Both compare and the two writes execute synchronously in one SQLite transaction.
    try {
      return this.state.storage.transactionSync(() => {
        const current = this.state.storage.kv.get('version') || 0;
        if (payload.baseVersion !== current) return json({error:'conflict',version:current},409);
        const version = current + 1;
        this.state.storage.kv.put(`snapshot:${version}`, payload.data);
        this.state.storage.kv.put('version',version);
        // Keep all previous snapshots; quota failures leave the last version intact.
        return json({version});
      });
    } catch { return json({error:'storage_failed'},503); }
  }
}
