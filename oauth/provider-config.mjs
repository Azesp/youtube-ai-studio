const categories=new Set(["voice","image","video","music","sound"]);
export function validateProvider(input,registeredIds){
 if(!input||!registeredIds.includes(input.id)||typeof input.enabled!=="boolean"||!Number.isSafeInteger(input.priority)||input.priority<0||input.priority>10000||!Array.isArray(input.categories)||!input.categories.length||input.categories.some(c=>!categories.has(c)))throw Error("Invalid provider configuration");
 return {id:input.id,enabled:input.enabled,priority:input.priority,categories:[...new Set(input.categories)]};
}
export function orderedProviders(configs){return configs.filter(p=>p.enabled).sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));}
