import {resolveSettings} from "../portal/media-settings.mjs";
export function createMediaConfig({authenticate,store,ownerId}){
 return async(req,body)=>{
 const identity=await authenticate(req);
 if(!identity||identity.userId!==ownerId)throw Error("Unauthorized");
 const {scope,language,action}=body;
 if(!["global","mindverse","wondertots"].includes(scope)||!["default","en","hi"].includes(language))throw Error("Invalid scope");
 const key={ownerId,scope,language};
 if(action==="get")return store.get(key);
 if(action!=="save"||!Number.isSafeInteger(body.expectedRevision)||body.expectedRevision<0)throw Error("Invalid request");
 const {paidUsageAllowed,approvalRequired,...settings}=resolveSettings(body.settings);
 return store.appendIfRevision(key,body.expectedRevision,settings);
 };
}
