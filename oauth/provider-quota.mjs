// Trusted server evidence only; never accept eligibility flags from a generation request.
export function quotaStore(db){
 return {reserve:async({ownerId,providerId,category,model,unit,units,jobId})=>{
 if(!Number.isSafeInteger(units)||units<=0||typeof jobId!=="string"||!/^[a-zA-Z0-9-]{1,128}$/.test(jobId))throw Error("Invalid reservation");
 return db.transaction(async tx=>{
 const args=[ownerId,providerId,category,model,unit];
 const rows=await tx.query("select id,remaining from youtube_studio.provider_allowances where owner_id=$1 and provider_id=$2 and category=$3 and model=$4 and unit=$5 and enabled and hard_free_verified and commercial_verified and verified_until>clock_timestamp() and period_end>clock_timestamp() and period_start<=clock_timestamp() for update",args);
 if(rows.length!==1)return null;
 const a=rows[0];
 const prior=await tx.query("select allowance_id,units from youtube_studio.provider_reservations where owner_id=$1 and job_id=$2",[ownerId,jobId]);
 if(prior.length)throw Error("Duplicate job; reconcile before retry");
 if(BigInt(a.remaining)<BigInt(units))return null;
 await tx.query("insert into youtube_studio.provider_reservations(owner_id,job_id,allowance_id,units) values($1,$2,$3,$4)",[ownerId,jobId,a.id,units]);
 await tx.query("update youtube_studio.provider_allowances set remaining=remaining-$2 where id=$1",[a.id,units]);
 return {providerId,jobId,units};
 });
 }};
}
export async function reserveFirst({candidates,job,quota}){
 for(const candidate of candidates){
 if(candidate.enabled!==true||candidate.category!==job.category||candidate.model!==job.model||candidate.unit!==job.unit)continue;
 const result=await quota.reserve({...job,providerId:candidate.providerId});
 if(result)return result;
 }
 return null;
}
