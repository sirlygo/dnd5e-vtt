import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStoryPrompt, offlineNarration } from './storyEngine.js';

const scene = {t:'The Road to Phandalin',narr:'Two dead horses block the road. Arrows mark the trees.',notes:'Goblin Ambush.',encounter:{monsters:['Goblin','Goblin']}};

test('offline narration responds to the actual action and outcome', () => {
  const action = 'I search the saddlebags for Gundren’s map';
  const response = offlineNarration({action,scene,skill:'Investigation',success:true,clue:'The map case is empty.'});
  assert.match(response, /You search the saddlebags for Gundren’s map/);
  assert.match(response, /The map case is empty/);
  assert.doesNotMatch(response, /fight begins/);
});

test('an authored choice reads as the character taking that action', () => {
  const response = offlineNarration({action:'Investigate the dead horses',scene,skill:'Investigation',success:false});
  assert.match(response, /^You investigate the dead horses\./);
  assert.match(response, /check fails/);
});

test('Claude prompt carries scene context and earlier actions', () => {
  const prompt = buildStoryPrompt({campaign:'Lost Mine',scene,hero:'Aria',party:'Aria the fighter',
    action:'I ask Gundren where the cave is',skill:'Persuasion',total:16,dc:12,success:true,
    journal:[{type:'action',text:'Aria: I picked up the empty map case'},
      {type:'narration',text:'The case bears Gundren’s initials.'}],discoveries:['The horses belong to Gundren.']});
  assert.match(prompt, /I ask Gundren where the cave is/);
  assert.match(prompt, /I picked up the empty map case/);
  assert.match(prompt, /The case bears Gundren’s initials/);
  assert.match(prompt, /The horses belong to Gundren/);
  assert.match(prompt, /Two dead horses block the road/);
});
