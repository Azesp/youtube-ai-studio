import test from 'node:test';
import assert from 'node:assert/strict';
import {addChannel, assertReadOnly, scopes} from './registry.mjs';
test('dynamic registry does not mutate input',()=>{const initial=[];const next=addChannel(initial,' Example ','a');assert.equal(initial.length,0);assert.deepEqual(next,[{id:'a',name:'Example',state:'not-connected'}]);assert.equal(addChannel(next,'Other','b').length,2);});
test('reject invalid names and duplicate ids',()=>{assert.throws(()=>addChannel([],' ','a'));assert.throws(()=>addChannel([],'x',''));assert.throws(()=>addChannel(addChannel([],'x','a'),'y','a'));});
test('read-only scope contract rejects escalation and duplicates',()=>{assert.doesNotThrow(()=>assertReadOnly([...scopes]));for(const invalid of [[],[scopes[0],scopes[0]],[scopes[0],'https://www.googleapis.com/auth/youtube.upload'],null])assert.throws(()=>assertReadOnly(invalid));});
