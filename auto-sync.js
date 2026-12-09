/* Automatic, version-checked synchronization. No credentials or learning data are persisted here. */
export class AutoSyncConflict extends Error {}
export class AutoSyncInvalid extends Error {}
export class AutoSyncRetry extends Error {}
class AutoSyncCancelled extends Error {}
const clone = value => JSON.parse(JSON.stringify(value));
export async function snapshotHash(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2,'0')).join('');
}

// bridge.read() MUST throw an error with code LOCAL_STALE if its in-memory data
// differs from actual shared localStorage. Never return stale memory for upload.
// bridge.install({data, expectedLocalHash, remoteHash, canCommit, signal}) MUST,
// immediately before its synchronous commit, call canCommit() and check signal.
// As one synchronous
// commit, recheck the current local hash/revision, persist a recoverable backup,
// validate data and the supplied hash, then replace local state. It returns false
// if anything changed. It must never mutate local state when returning false.
// checkpoint is separate from the learning data: {version, hash}; get/set are
// provided by the caller. setCheckpoint MUST be synchronous. transport.write
// atomically checks baseVersion; read/write receive an {signal} option.
export class AutoSync {
  constructor({transport, bridge, validate, hasRecords, getCheckpoint, setCheckpoint, onStatus=()=>{}, intervalMs=30000}) {
    Object.assign(this,{transport,bridge,validate,hasRecords,getCheckpoint,setCheckpoint,onStatus,intervalMs});
    this.running=null; this.timer=null; this.stopped=false; this.paused=false; this.dirty=false; this.controller=null;
  }
  status(state, message='') { this.onStatus({state,message}); }
  ensure(ctx) { if(this.stopped || ctx.signal.aborted || this.controller!==ctx) throw new AutoSyncCancelled(); }
  checkpoint(value,ctx) { this.ensure(ctx); const result=this.setCheckpoint(value); if(result&&typeof result.then==='function')throw new AutoSyncInvalid('检查点保存必须同步完成。'); }
  async local() {
    const data=clone(this.bridge.read());
    if(!this.validate(data)) throw new AutoSyncInvalid('本机记录无效，已保留原记录。');
    if(new TextEncoder().encode(JSON.stringify(data)).length>1_450_000) throw new AutoSyncInvalid('学习记录过大，已停止同步并保留原记录；请先导出备份。');
    return {data,hash:await snapshotHash(data)};
  }
  async remote(ctx) {
    this.ensure(ctx); const r=await this.transport.read({signal:ctx.signal}); this.ensure(ctx);
    if(!Number.isSafeInteger(r?.version)||r.version<0||((r.version===0)!==(r.data===null))||(r.data!==null&&!this.validate(r.data))) throw new AutoSyncInvalid('云端记录无效，已保留原记录。');
    return {version:r.version,data:r.data===null?null:clone(r.data),hash:r.data===null?null:await snapshotHash(r.data)};
  }
  async once() {
    if(this.stopped) return 'stopped';
    if(this.paused) return 'conflict';
    if(this.running) { this.dirty=true; return this.running; }
    const ctx=new AbortController();this.controller=ctx;this.running=this.perform(ctx);
    try { return await this.running; } finally { this.running=null; if(this.dirty&&!this.stopped){this.dirty=false;queueMicrotask(()=>this.once().catch(()=>{}));} }
  }
  async perform(ctx) {
    this.status('syncing');
    try {
      const [local,remote]=await Promise.all([this.local(),this.remote(ctx)]);this.ensure(ctx);
      const cp=await this.getCheckpoint();
      this.ensure(ctx);
      if(cp!==null && (!Number.isSafeInteger(cp?.version)||cp.version<1||!/^[a-f0-9]{64}$/.test(cp.hash))) throw new AutoSyncInvalid('同步检查点无效，已停止同步。');
      if(!cp) {
        if(remote.version===0) {
          if(!this.hasRecords(local.data)){this.status('empty');return 'empty';}
          return await this.push(local,0,ctx);
        }
        if(remote.hash===local.hash){this.checkpoint({version:remote.version,hash:remote.hash},ctx);this.status('synced');return 'synced';}
        if(!this.hasRecords(local.data)) return await this.pull(local,remote,ctx);
        throw new AutoSyncConflict('云端与本机尚未建立共同记录，请先检查两边的数据。');
      }
      if(remote.version<cp.version || remote.version===0) throw new AutoSyncConflict('云端版本异常，请先检查数据。');
      const localChanged=local.hash!==cp.hash, remoteChanged=remote.version!==cp.version;
      if(!remoteChanged&&remote.hash!==cp.hash) throw new AutoSyncConflict('云端内容与检查点不一致，请先检查数据。');
      if(localChanged&&remoteChanged) {
        if(local.hash===remote.hash){this.checkpoint({version:remote.version,hash:remote.hash},ctx);this.status('synced');return 'synced';}
        throw new AutoSyncConflict('本机和云端都有新记录，已暂停同步并保留两边。');
      }
      if(localChanged) return await this.push(local,remote.version,ctx);
      if(remoteChanged) return await this.pull(local,remote,ctx);
      this.status('synced');return 'synced';
    } catch(error) {
      if(error instanceof AutoSyncCancelled || ctx.signal.aborted || this.controller!==ctx || this.stopped) return 'stopped';
      if(error?.code==='LOCAL_STALE')error=new AutoSyncRetry('另一个页面正在更新记录，稍后重试。');
      if(error instanceof AutoSyncConflict){this.paused=true;this.dirty=false;}
      if(error instanceof AutoSyncRetry){this.dirty=false;this.status('retry',error.message);return 'retry';}
      this.status(error instanceof AutoSyncConflict?'conflict':'error',error.message);throw error;
    }
  }
  async pull(local,remote,ctx) {
    const latest=await this.remote(ctx);
    if(latest.version!==remote.version||latest.hash!==remote.hash) throw new AutoSyncRetry('云端记录正在变化，稍后重试。');
    this.ensure(ctx);
    const canCommit=()=>!this.stopped&&!ctx.signal.aborted&&this.controller===ctx;
    const ok=await this.bridge.install({data:clone(remote.data),expectedLocalHash:local.hash,remoteHash:remote.hash,canCommit,signal:ctx.signal});
    this.ensure(ctx);
    if(!ok) throw new AutoSyncRetry('本机记录正在变化，稍后重试。');
    this.checkpoint({version:remote.version,hash:remote.hash},ctx);
    this.status('synced'); return 'pulled';
  }
  async push(local,version,ctx) {
    // Recheck before network write. If local changes in flight, checkpoint the
    // uploaded copy; a subsequent pass sees the additional local change.
    if((await this.local()).hash!==local.hash) throw new AutoSyncRetry('本机记录正在变化，稍后重试。');this.ensure(ctx);
    let result;try{result=await this.transport.write({baseVersion:version,data:local.data},{signal:ctx.signal});}catch(e){if(e?.name==='SnapshotConflict'||e?.constructor?.name==='SnapshotConflict'||e?.status===409)throw new AutoSyncRetry('云端记录已更新，稍后重试。');throw e;}this.ensure(ctx);
    if(result?.version!==version+1)throw new AutoSyncInvalid('无法确认云端保存结果，已保留本机记录。');
    this.checkpoint({version:result.version,hash:local.hash},ctx);
    if((await this.local()).hash!==local.hash)this.dirty=true;this.ensure(ctx);
    this.status('synced');return 'pushed';
  }
  start(){this.stopped=false;if(!this.timer)this.timer=setInterval(()=>this.once().catch(()=>{}),this.intervalMs);return this.once();}
  notifySaved(){if(this.running){this.dirty=true;return;}return this.once();}
  resume(){this.paused=false;return this.once();}
  stop(){this.stopped=true;this.dirty=false;this.controller?.abort();if(this.timer)clearInterval(this.timer);this.timer=null;}
}
