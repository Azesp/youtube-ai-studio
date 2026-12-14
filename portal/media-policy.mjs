export const categories=Object.freeze(["voice","image","video","music","sound"]);
export const providers=Object.freeze([
 {id:"elevenlabs",categories:["voice","sound"],commercialFree:false},
 {id:"azure",categories:["voice"],commercialFree:null},
 {id:"google",categories:["voice","image","video"],commercialFree:null},
 {id:"polly",categories:["voice"],commercialFree:null},
 {id:"renderer",categories:["video","image"],commercialFree:null}
]);
export function eligible(p,job,now=Date.now()){
 return !!p && p.enabled===true && categories.includes(job.category) &&
 p.categories.includes(job.category) && p.verifiedUntil>now &&
 p.hardFreeLimitVerified===true && p.rightsVerified===true &&
 (!job.commercial || p.commercialFree===true) &&
 Number.isFinite(job.units) && job.units>0 &&
 Number.isFinite(p.remaining) && p.remaining>=job.units;
}
export function selectProvider(configs,job,now=Date.now()){
 return configs.find(p=>eligible(p,job,now))?.id??null;
}
