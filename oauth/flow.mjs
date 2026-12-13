import {requireOwner} from './contract.mjs';
const scopes=['https://www.googleapis.com/auth/youtube.readonly','https://www.googleapis.com/auth/yt-analytics.readonly'];
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
const b64url=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function createFlow({owner,clientId,redirectUri,store,google,clock=Date.now}) {
 const uri=new URL(redirectUri);
 if(uri.protocol!=='https:' || uri.hash || uri.search || uri.username || uri.password || !clientId) throw new Error('Invalid configuration');
 return {
 async start(identity) {
 requireOwner(identity,owner);
 const state=random(),verifier=random();
 await store.insert({digest:hex(await hash(state)),identity,verifier,expiresAt:clock()+300000});
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
 url.search=new URLSearchParams({client_id:clientId,redirect_uri:redirectUri,response_type:'code',scope:scopes.join(' '),state,code_challenge:b64url(await hash(verifier)),code_challenge_method:'S256',access_type:'offline',prompt:'consent'}).toString();
 return url.toString();
 },
 async callback(identity,{state,code}) {
 requireOwner(identity,owner);
 if(typeof state!=='string'|| !/^[a-f0-9]{64}$/.test(state)||typeof code!=='string'||!code||code.length>4096) throw new Error('Invalid callback');
 const record=await store.consume({digest:hex(await hash(state)),identity,now:clock()});
 if(!record) throw new Error('Invalid state');
 const token=await google.exchange({code,verifier:record.verifier,redirectUri});
 if(!token.refresh_token || !token.access_token) throw new Error('Missing credentials');
 const granted=new Set((token.scope||'').split(/\s+/));
 if(scopes.some(s=>!granted.has(s))||[...granted].some(s=>!scopes.includes(s))) throw new Error('Unexpected scopes');
 const channels=await google.channels(token.access_token);
 if(channels.length!==1 || !channels[0].id) throw new Error('Ambiguous channel');
 await store.saveConnection({identity,channel:channels[0],refreshToken:token.refresh_token});
 return {channelId:channels[0].id,title:channels[0].title};
 }
 };
}
