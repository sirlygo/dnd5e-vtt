import test from 'node:test';
import assert from 'node:assert/strict';
import {validatedMapMove} from './mapMove.js';

const camp = {n:'Test',scenes:[{map:{t:'road',r:[{x:0,y:0,w:20,h:10}],pc:{x:1,y:1}}}]};
const scene = {sceneIdx:0,mapTokens:{'Test|0':{hero:{col:1,row:1}}}};
const chars = [{id:'hero'}];
const hero = {id:'hero',speed:30,moved:0,actA:false};
const combat = {live:true,turn:0,combatants:[hero]};

test('host movement validates ownership, distance, and updates position and movement together', () => {
  assert.equal(validatedMapMove(scene,combat,camp,chars,{id:'hero',col:9,row:1},new Set(['hero'])),null);
  assert.equal(validatedMapMove(scene,combat,camp,chars,{id:'hero',col:2,row:1},new Set()),null);
  const result = validatedMapMove(scene,combat,camp,chars,{id:'hero',col:3,row:1},new Set(['hero']));
  assert.deepEqual(result.sceneData.mapTokens['Test|0'].hero,{col:3,row:1});
  assert.equal(result.combatState.combatants[0].moved,10);
  assert.equal(validatedMapMove(result.sceneData,result.combatState,camp,chars,{id:'hero',col:8,row:1},new Set(['hero'])),null);
});

test('Dash doubles the validated movement allowance', () => {
  const dashed = {...combat,combatants:[{...hero,actA:true,dashing:true}]};
  const result = validatedMapMove(scene,dashed,camp,chars,{id:'hero',col:9,row:1},new Set(['hero']));
  assert.equal(result.combatState.combatants[0].moved,40);
});
