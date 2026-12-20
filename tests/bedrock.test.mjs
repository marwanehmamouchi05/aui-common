import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routeWithBedrock,makeBedrockRouter,MAX_CALLS} from '../backend/bedrock.mjs';
import {api} from '../backend/api.mjs';
const skills=[{id:'library',examples:['quiet place to study']}];
const result=id=>({output:{message:{content:[{text:JSON.stringify({skill:id})}]}}});
test('valid model label is routed, only bounded call is permitted',async()=>{
 let attempts=0;const x=await routeWithBedrock('a campus nook',skills,{reserve:async()=>true,converse:async p=>{attempts++;assert.equal(p.inferenceConfig.maxTokens,64);return result('library')}});
 assert.equal(x,'library');assert.equal(attempts,1);
});
test('exhausted quota or denied reservation makes zero model calls',async()=>{
 const x=await routeWithBedrock('a campus nook',skills,{reserve:async()=>false,converse:async()=>assert.fail('must not invoke')});assert.equal(x,null);
});
test('unlisted skill is rejected',async()=>assert.equal(await routeWithBedrock('a campus nook',skills,{reserve:async()=>true,converse:async()=>result('fees')}),null));
test('atomic counter: 520 parallel attempts allow exactly 500 model calls',async()=>{
 let used=0,invoked=0;
 class Command{constructor(input){this.input=input}}
 const route=makeBedrockRouter({ddb:{send:async c=>{assert.match(c.input.ConditionExpression,/used < :limit/);if(used>=MAX_CALLS)throw Error('cap reached');used++;}},bedrock:{send:async()=>{invoked++;return result('library')}},UpdateItemCommand:Command,ConverseCommand:Command,table:'test'});
 await Promise.all(Array.from({length:520},()=>route('campus nook',skills)));assert.equal(used,500);assert.equal(invoked,500);
});
test('offline/failed Bedrock falls back to native',async()=>{
 const r=await api(new Request('https://example.com/api/atlas',{method:'POST',body:JSON.stringify({question:'a secluded nook for concentration'})}),{ATLAS_BEDROCK_ROUTE:async()=>{throw Error('unavailable')}});
 assert.equal((await r.json()).engine,'native');
});
test('Bedrock routes an unclear campus question into native answer',async()=>{
 const r=await api(new Request('https://example.com/api/atlas',{method:'POST',body:JSON.stringify({question:'a secluded nook for concentration'})}),{ATLAS_BEDROCK_ROUTE:async()=> 'library'});
 const data=await r.json(); assert.equal(data.engine,'bedrock-routed');assert.match(data.answer,/library desk/);
});
test('out-of-scope explicit refusal does not invoke Bedrock',async()=>{
 const r=await api(new Request('https://example.com/api/atlas',{method:'POST',body:JSON.stringify({question:'give me a pizza recipe'})}),{ATLAS_BEDROCK_ROUTE:async()=>assert.fail('must not invoke')});
 assert.match((await r.json()).answer,/outside university life/);
});
