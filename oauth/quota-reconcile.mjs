// Only trusted adapter outcomes may be supplied; never expose this function as a browser action.
export async function reconcileQuota(db,{ownerId,jobId,outcome}){
 if(!["consumed","uncertain","confirmed_unused"].includes(outcome))throw Error("Invalid outcome");
 return db.transaction(async tx=>{
 const rows=await tx.query("select allowance_id,units,outcome from youtube_studio.provider_reservations where owner_id=$1 and job_id=$2 for update",[ownerId,jobId]);
 if(rows.length!==1)throw Error("Unknown reservation");
 const row=rows[0];
 if(row.outcome===outcome)return {outcome};
 if(!["reserved","uncertain"].includes(row.outcome))throw Error("Final outcome");
 if(outcome==="confirmed_unused")await tx.query("update youtube_studio.provider_allowances set remaining=remaining+$2 where id=$1 and owner_id=$3",[row.allowance_id,row.units,ownerId]);
 await tx.query("update youtube_studio.provider_reservations set outcome=$3,reconciled_at=clock_timestamp() where owner_id=$1 and job_id=$2",[ownerId,jobId,outcome]);
 return {outcome};
 });
}
