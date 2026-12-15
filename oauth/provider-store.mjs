import {validateProvider} from "./provider-config.mjs";
export function providerStore({db,ownerId,registeredIds}){
 return {
 list:()=>db.query("select provider_id as id,enabled,priority,categories from youtube_studio.provider_configuration where owner_id=$1 order by priority,provider_id",[ownerId]),
 save:async input=>{const p=validateProvider(input,registeredIds);await db.query("insert into youtube_studio.provider_configuration(owner_id,provider_id,enabled,priority,categories) values($1,$2,$3,$4,$5::text[]) on conflict(owner_id,provider_id) do update set enabled=excluded.enabled,priority=excluded.priority,categories=excluded.categories",[ownerId,p.id,p.enabled,p.priority,p.categories]);return p;},
 remove:async id=>{if(!registeredIds.includes(id))throw Error("Unknown provider");await db.query("delete from youtube_studio.provider_configuration where owner_id=$1 and provider_id=$2",[ownerId,id]);return {removed:true};}
 };
}
