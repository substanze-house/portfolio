import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync(new URL('../src/lib/studio-demo-model.ts',import.meta.url),'utf8');
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}});
const {createDemoData,runDemo}=await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('a new scenario creates a linked conversation and increases coverage without changing the old state',()=>{
  const initial=createDemoData();
  const original=JSON.stringify(initial);
  const {data,run}=runDemo(initial,'lucia','precio',3);
  assert.equal(JSON.stringify(initial),original);
  assert.equal(initial.simulations.length,2);
  assert.equal(data.simulations.length,3);
  assert.equal(new Set(data.simulations.map(s=>s.scenario)).size,3);
  const conversation=data.conversations.find(c=>c.id===run.conversation_id);
  assert.equal(conversation.agent_id,run.agent_id);
  assert.equal(run.result.turns,conversation.messages.filter(m=>m.role==='user').length);
  assert.ok(conversation.messages.some(m=>/descuento/.test(m.content)));
});

test('repeating an explored scenario adds activity without inventing additional coverage',()=>{
  const initial=createDemoData();
  const {data}=runDemo(initial,'lucia','soporte',3);
  assert.equal(data.simulations.filter(s=>s.scenario==='soporte').length,2);
  assert.equal(new Set(data.simulations.map(s=>s.scenario)).size,2);
});

test('draft agents retain a failed configuration check and link the run to their project',()=>{
  const initial=createDemoData();
  const {data,run}=runDemo(initial,'mateo','soporte',3);
  assert.equal(data.agents.find(a=>a.id===run.agent_id).project_id,'comercio');
  assert.equal(run.result.checks[0].passed,true);
  assert.equal(run.result.checks[1].passed,false);
});

test('resetting creates fresh independent fixtures; invalid agents and scenarios cannot create runs',()=>{
  const first=createDemoData();first.agents[0].status='draft';
  assert.equal(createDemoData().agents[0].status,'ready');
  assert.throws(()=>runDemo(first,'missing','cita',3));
  assert.throws(()=>runDemo(first,'lucia','missing',3));
});
