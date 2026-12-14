export function mediaStore(db){
 const args=k=>[k.ownerId,k.scope,k.language];
 const latest=async(tx,k)=> (await tx.query("select revision::text,settings from youtube_studio.media_settings where owner_id=$1 and scope=$2 and language=$3 order by revision desc limit 1",args(k)))[0]??{revision:"0",settings:{}};
 const append=async(k,expected,settings,restore)=>db.transaction(async tx=>{
 await tx.query("select pg_advisory_xact_lock(hashtextextended($1,0))",[JSON.stringify(args(k))]);
 const current=await latest(tx,k);
 if(current.revision!==String(expected))throw Error("Revision conflict");
 if(restore!==undefined){const rows=await tx.query("select settings from youtube_studio.media_settings where owner_id=$1 and scope=$2 and language=$3 and revision=$4",[...args(k),restore]);if(!rows.length)throw Error("Unknown revision");settings=rows[0].settings;}
 return (await tx.query("insert into youtube_studio.media_settings(owner_id,scope,language,revision,settings) values($1,$2,$3,$4,$5::jsonb) returning revision::text,settings",[...args(k),expected+1,JSON.stringify(settings)]))[0];
 });
 return {get:k=>latest(db,k),appendIfRevision:(k,e,s)=>append(k,e,s),restore:(k,e,r)=>append(k,e,null,r),history:k=>db.query("select revision::text,created_at from youtube_studio.media_settings where owner_id=$1 and scope=$2 and language=$3 order by revision desc limit 100",args(k))};
}
