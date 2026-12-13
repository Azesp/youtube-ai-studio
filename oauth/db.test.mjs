import test from 'node:test';
import assert from 'node:assert/strict';
import {scopedDb} from './db.mjs';
test('owner context is set inside each transaction',async()=>{
 const calls=[];const sql={begin:async fn=>{calls.push('begin');const result=await fn({unsafe:async(q,p)=>{calls.push([q,p]);return [];}});calls.push('commit');return result;}};
 await scopedDb(sql,'owner').query('select 1',[]);
 assert.equal(calls[0],'begin');assert.deepEqual(calls[1][1],['owner']);assert.equal(calls[2][0],'select 1');assert.equal(calls[3],'commit');
});
