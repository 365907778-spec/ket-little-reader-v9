/* Versioned snapshot transport. This module never writes local learning state. */
export class SnapshotConflict extends Error {}
export class UnsafeSnapshot extends Error {}

// The app must configure the endpoint at build/deployment time; never take it
// from imported backups or construct a URL containing the bearer credential.
export function cloudflareTransport(endpoint, getToken) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new UnsafeSnapshot('云端地址无效。');
  async function request(method, body, options = {}) {
    const token = getToken();
    if (typeof token !== 'string' || !token) throw new UnsafeSnapshot('请先连接云端。');
    const encodedBody = body ? JSON.stringify(body) : null;
    if (encodedBody !== null && new TextEncoder().encode(encodedBody).byteLength > 1_500_000)
      throw new UnsafeSnapshot('学习记录过大，已停止同步并保留原记录；请先导出备份。');
    const response = await fetch(url.href, {
      method, cache: 'no-store', credentials: 'omit', redirect: 'error', signal:options.signal,
      headers: {'Authorization': 'Bearer ' + token, ...(body ? {'Content-Type':'application/json'} : {})},
      ...(encodedBody !== null ? {body: encodedBody} : {})
    });
    if (response.status === 409) throw new SnapshotConflict('云端记录已有更新，请先检查。');
    if (response.status === 413) throw new UnsafeSnapshot('学习记录过大，已停止同步并保留原记录；请先导出备份。');
    if (!response.ok) throw new UnsafeSnapshot('云端连接失败，原记录已保留。');
    return response.json();
  }
  return {read: (options) => request('GET', undefined, options), write: (body, options) => request('PUT', body, options)};
}

async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

// transport.read() -> {version:number, data:object|null};
// transport.write({baseVersion:number,data:object}) -> {version:number};
// transport MUST enforce baseVersion atomically on the server, and throw
// SnapshotConflict on HTTP 409. The caller provides validated snapshots and
// persists the returned checkpoint separately from the learning record.
export class SafeSnapshots {
  constructor({transport, readLocal, validate}) {
    this.transport = transport;
    this.readLocal = readLocal;
    this.validate = validate;
    this.pending = false;
  }

  async localSnapshot() {
    const data = this.readLocal();
    if (!this.validate(data)) throw new UnsafeSnapshot('本机记录无效，已停止同步。');
    const text = JSON.stringify(data);
    // Leave space for the request envelope under D1's 1,500,000-byte limit.
    if (new TextEncoder().encode(text).byteLength > 1_450_000)
      throw new UnsafeSnapshot('学习记录过大，已停止同步并保留原记录；请先导出备份。');
    return {data: JSON.parse(text), hash: await digest(text)};
  }

  async preview() {
    const [local, remote] = await Promise.all([this.localSnapshot(), this.transport.read()]);
    if (!Number.isSafeInteger(remote?.version) || remote.version < 0 ||
        (remote.data !== null && !this.validate(remote.data)))
      throw new UnsafeSnapshot('云端记录无效，未更改本机记录。');
    return {localHash: local.hash, remote};
  }

  // User must explicitly choose to initialize an empty cloud.
  async initialize(preview) {
    if (preview.remote.version !== 0 || preview.remote.data !== null)
      throw new SnapshotConflict('云端已有记录，不能直接覆盖。');
    return this.push({version: 0}, preview.localHash);
  }

  async push(checkpoint, expectedLocalHash = null) {
    if (this.pending) throw new UnsafeSnapshot('已有同步正在进行。');
    if (!checkpoint || !Number.isSafeInteger(checkpoint.version))
      throw new UnsafeSnapshot('请先检查云端并选择同步方式。');
    this.pending = true;
    try {
      const local = await this.localSnapshot();
      if (expectedLocalHash && local.hash !== expectedLocalHash)
        throw new SnapshotConflict('本机记录发生变化，请重新检查。');
      const result = await this.transport.write({baseVersion: checkpoint.version, data: local.data});
      if (!Number.isSafeInteger(result?.version) || result.version !== checkpoint.version + 1)
        throw new UnsafeSnapshot('无法确认云端保存结果，请重新检查，原记录已保留。');
      // local may have changed during the network request. Its hash stays that
      // of the uploaded version, so the caller can detect and push later changes.
      return {version: result.version, hash: local.hash};
    } finally { this.pending = false; }
  }

  // Caller confirms replacement, checks localHash again immediately before
  // committing the change, and persists a backup before writing local state.
  async prepareRestore(preview) {
    if (!preview.remote.data) throw new UnsafeSnapshot('云端没有可恢复的记录。');
    const current = await this.localSnapshot();
    if (current.hash !== preview.localHash)
      throw new SnapshotConflict('本机记录已变化，请重新检查后再导入。');
    const latest = await this.transport.read();
    if (latest.version !== preview.remote.version)
      throw new SnapshotConflict('云端记录已变化，请重新检查。');
    if (!this.validate(latest.data)) throw new UnsafeSnapshot('云端记录无效。');
    const serialized = JSON.stringify(latest.data);
    return {data: JSON.parse(serialized), checkpoint: {version: latest.version, hash: await digest(serialized)}, expectedLocalHash: current.hash};
  }
}
