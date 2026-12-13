// Driver contract: postgres.js tagged client with begin and unsafe.
export function scopedDb(sql,owner) {
 const scope=async tx=>{await tx.unsafe("select set_config('youtube_studio.owner',$1,true)",[owner]);return {query:(q,p)=>tx.unsafe(q,p)};};
 return {query:(q,p)=>sql.begin(async tx=>(await scope(tx)).query(q,p)),transaction:fn=>sql.begin(async tx=>fn(await scope(tx)))};
}
