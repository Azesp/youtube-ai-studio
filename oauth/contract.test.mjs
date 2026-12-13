import test from 'node:test';
import assert from 'node:assert/strict';
import {requireOwner,validateState} from './contract.mjs';
const identity={userId:'owner',sessionId:'session'};
const state={...identity,digest:'digest',expiresAt:200,consumed:false};
test('owner only',()=>{assert.doesNotThrow(()=>requireOwner(identity,'owner'));for(const i of [null,{}, {...identity,userId:'other'},{userId:'owner'}])assert.throws(()=>requireOwner(i,'owner'));assert.throws(()=>requireOwner(identity,''));});
test('state rejects replay, expiry and session mismatch',()=>{assert.doesNotThrow(()=>validateState(state,identity,'digest',100));for(const s of [null,{...state,consumed:true},{...state,expiresAt:100},{...state,expiresAt:NaN},{...state,sessionId:'other'},{...state,userId:'other'}])assert.throws(()=>validateState(s,identity,'digest',100));assert.throws(()=>validateState(state,identity,'wrong',100));});
