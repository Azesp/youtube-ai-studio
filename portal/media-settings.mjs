const fields={providerId:"string",model:"string",voice:"string",style:"string",resolution:"string",fps:"number",durationSeconds:"number",musicVolume:"number",soundVolume:"number"};
export function resolveSettings(...layers){
 const result=Object.create(null);
 for(const layer of layers){
  if(layer==null)continue;
  if(typeof layer!=="object"||Array.isArray(layer))throw Error("Invalid settings");
  for(const [key,value] of Object.entries(layer)){
   if(!Object.hasOwn(fields,key)||typeof value!==fields[key])throw Error("Invalid setting");
   if(typeof value==="string"&&(!value.trim()||value.length>200))throw Error("Invalid text");
   if(typeof value==="number"&&(!Number.isFinite(value)||value<0))throw Error("Invalid number");
   if(key==="fps"&&(!Number.isInteger(value)||value<1||value>60))throw Error("Invalid fps");
   if(key==="durationSeconds"&&(value<=0||value>3600))throw Error("Invalid duration");
   if(key.endsWith("Volume")&&value>1)throw Error("Invalid volume");
   result[key]=value;
  }
 }
 return Object.freeze({...result,paidUsageAllowed:false,approvalRequired:true});
}
