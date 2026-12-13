import {seal,open} from './encryption.mjs';
const context=(...parts)=>JSON.stringify(parts);
const bytes=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
export function createStore({db,key,owner}) {
 const check=i=>{if(i.userId!==owner)throw new Error('Forbidden');};
 return {
 async insert(r){check(r.identity);const e=await seal(key,r.verifier,context('state',r.digest,owner,r.identity.sessionId,1));const packed=new Uint8Array(12+e.ciphertext.length);packed.set(e.nonce);packed.set(e.ciphertext,12);await db.query('insert into youtube_studio.oauth_states(digest,owner_id,session_id,expires_at,encrypted_verifier) values($1,$2,$3,$4,$5)',[bytes(r.digest),owner,r.identity.sessionId,new Date(r.expiresAt),packed]);},
 async consume(r){check(r.identity);const rows=await db.query('update youtube_studio.oauth_states set consumed_at=clock_timestamp() where digest=$1 and owner_id=$2 and session_id=$3 and consumed_at is null and expires_at>clock_timestamp() returning encrypted_verifier',[bytes(r.digest),owner,r.identity.sessionId]);if(rows.length!==1)return null;const p=rows[0].encrypted_verifier;return {verifier:await open(key,{nonce:p.slice(0,12),ciphertext:p.slice(12)},context('state',r.digest,owner,r.identity.sessionId,1))};},
 async saveConnection(r){check(r.identity);await db.transaction(async tx=>{const rows=await tx.query('insert into youtube_studio.channels(owner_id,youtube_channel_id,display_name) values($1,$2,$3) on conflict(owner_id,youtube_channel_id) do update set display_name=excluded.display_name returning id',[owner,r.channel.id,r.channel.title]);const id=rows[0].id;const e=await seal(key,r.refreshToken,context('credential',owner,id,1));await tx.query('insert into youtube_studio.channel_credentials(channel_id,ciphertext,nonce,key_version) values($1,$2,$3,1) on conflict(channel_id) do update set ciphertext=excluded.ciphertext,nonce=excluded.nonce,key_version=excluded.key_version,updated_at=clock_timestamp()',[id,e.ciphertext,e.nonce]);});}
 };
}
