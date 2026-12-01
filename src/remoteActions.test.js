import test from 'node:test';
import assert from 'node:assert/strict';
import {remoteCombatUpdateAllowed,remoteSceneUpdateKind} from './remoteActions.js';

test('player scene action cannot change DM map controls or campaign progress', () => {
  const current = {sceneIdx:0,journal:[],playerActions:[],choiceMade:false,waitingForDM:false,progress:0,mapFog:{}};
  const action = {player:'Alice',choice:'Search',ts:1};
  const next = {...current,journal:[{type:'action',text:'Alice: Search'}],playerActions:[action],choiceMade:true,waitingForDM:true};
  assert.equal(remoteSceneUpdateKind(current,next,new Set(),'Campaign|0','Alice'),'action');
  assert.equal(remoteSceneUpdateKind(current,{...next,progress:99},new Set(),'Campaign|0','Alice'),null);
  assert.equal(remoteSceneUpdateKind(current,{...next,mapFog:{'Campaign|0':['0-0']}},new Set(),'Campaign|0','Alice'),null);
});

test('map move requires ownership of the moved character', () => {
  const current = {sceneIdx:0,journal:[],playerActions:[],choiceMade:false,waitingForDM:false,mapTokens:{}};
  const next = {...current,mapTokens:{'Campaign|0':{'hero-1':{col:3,row:2}}}};
  assert.equal(remoteSceneUpdateKind(current,next,new Set(['hero-1']),'Campaign|0','Alice'),'move');
  assert.equal(remoteSceneUpdateKind(current,next,new Set(['hero-2']),'Campaign|0','Alice'),null);
  assert.equal(remoteSceneUpdateKind({...current,mapTokens:{'Campaign|0':{'hero-2':{col:2,row:2}}}},next,new Set(['hero-1']),'Campaign|0','Alice'),null);
});

test('player cannot replace or end combat state', () => {
  const hero = {id:'hero-1',isMon:false,hp:10,mhp:10,actA:false,actB:false,actR:false,moved:0};
  const monster = {id:'goblin',isMon:true,hp:7,curHp:7,actA:false,actB:false,actR:false,moved:0};
  const current = {live:true,round:1,turn:0,combatants:[hero,monster]};
  const owned = new Set(['hero-1']);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,live:false},owned),false);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[hero,{...monster,id:'new-monster'}]},owned),false);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[hero,{...monster,curHp:0}]},owned),false);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[{...hero,actA:true},{...monster,curHp:3}]},owned),true);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[{...hero,actA:true},{...monster,curHp:3}]},new Set()),false);
});

test('Dash and Dodge require the action and expire on the next turn', () => {
  const hero = {id:'hero',isMon:false,hp:10,mhp:10,actA:false,actB:false,actR:false,moved:0,speed:30};
  const goblin = {id:'goblin',isMon:true,hp:7,curHp:7,actA:false,actB:false,actR:false,moved:0};
  const current = {live:true,round:1,turn:0,combatants:[hero,goblin]};
  const owned = new Set(['hero']);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[{...hero,actA:true,dashing:true,moved:40},goblin]},owned),true);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[{...hero,dashing:true,moved:40},goblin]},owned),false);
  assert.equal(remoteCombatUpdateAllowed(current,{...current,combatants:[{...hero,actA:true,dodging:true},goblin]},owned),true);
});
