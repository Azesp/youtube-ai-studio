// Adapters are trusted server code, never arbitrary URLs supplied by the browser.
export function providerRegistry(adapters=[]){
 const map=new Map();
 for(const a of adapters){
 if(!a||typeof a.id!=="string"||! /^[a-z0-9-]{1,64}$/.test(a.id)||map.has(a.id)||typeof a.testConnection!=="function")throw Error("Invalid adapter");
 map.set(a.id,a);
 }
 return {list:()=>Array.from(map.values(),a=>({id:a.id,categories:[...a.categories]})),
 test:async(id,credential)=>{const a=map.get(id);if(!a||a.nonBillableConnectionTest!==true)return {status:"unavailable"};try{return {status:await a.testConnection(credential)===true?"connected":"rejected"};}catch{return {status:"rejected"};}}};
}
