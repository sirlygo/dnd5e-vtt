import test from 'node:test';
import assert from 'node:assert/strict';
import {availableSpellSlot, combatSpellOption, spellDice, spellRayCount, spellSlotsFor} from './combatSpells.js';

test('spell slots follow full caster, half caster, and pact progressions', () => {
  assert.deepEqual(spellSlotsFor('Wizard',1), {1:2});
  assert.deepEqual(spellSlotsFor('Wizard',5), {1:4,2:3,3:2});
  assert.deepEqual(spellSlotsFor('Paladin',1), {});
  assert.deepEqual(spellSlotsFor('Paladin',5), {1:4,2:2});
  assert.deepEqual(spellSlotsFor('Warlock',5), {3:2});
});

test('spent slots prevent casting and warlocks use their current pact slot level', () => {
  assert.equal(availableSpellSlot({cls:'Wizard',level:1,usedSlots:2},1), null);
  assert.equal(availableSpellSlot({cls:'Wizard',level:3,usedSlotsByLevel:{1:4}},1), 2);
  assert.equal(availableSpellSlot({cls:'Warlock',level:5,usedSlotsByLevel:{3:1}},1), 3);
});

test('healing and saving throw spells are not attacks', () => {
  const caster = {cls:'Cleric',level:3,stats:{WIS:16}};
  const heal = combatSpellOption({n:'Cure Wounds',l:1,ct:'1 action'},caster,'WIS');
  const save = combatSpellOption({n:'Sacred Flame',l:0,ct:'1 action'},caster,'WIS');
  assert.equal(heal.kind,'heal');
  assert.equal(save.kind,'save');
  assert.equal(save.dc,13);
  assert.equal(combatSpellOption({n:'Bless',l:1},caster,'WIS'),null);
  assert.deepEqual(spellDice(heal,2),{count:2,sides:8,flat:3});
});

test('cantrips scale and ray spells use separate attacks', () => {
  const caster = {cls:'Warlock',level:11,stats:{CHA:16}};
  const blast = combatSpellOption({n:'Eldritch Blast',l:0,ct:'1 action'},caster,'CHA');
  assert.equal(spellRayCount(blast),3);
  assert.deepEqual(spellDice(blast),{count:1,sides:10,flat:0});
});
