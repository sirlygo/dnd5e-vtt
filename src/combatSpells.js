// The game uses the 2014 5e spell slot progression for single-class characters.
const FULL_CASTER_SLOTS = [
  [], [2], [3], [4,2], [4,3], [4,3,2], [4,3,3], [4,3,3,1],
  [4,3,3,2], [4,3,3,3,1], [4,3,3,3,2], [4,3,3,3,2,1],
  [4,3,3,3,2,1], [4,3,3,3,2,1,1], [4,3,3,3,2,1,1],
  [4,3,3,3,2,1,1,1], [4,3,3,3,2,1,1,1], [4,3,3,3,2,1,1,1,1],
  [4,3,3,3,3,1,1,1,1], [4,3,3,3,3,2,1,1,1], [4,3,3,3,3,2,2,1,1]
];

export function spellSlotsFor(className, level = 1) {
  const lv = Math.max(1, Math.min(20, Number(level) || 1));
  if (className === 'Warlock') {
    const slotLevel = Math.min(5, Math.ceil(lv / 2));
    const count = lv === 1 ? 1 : lv < 11 ? 2 : lv < 17 ? 3 : 4;
    return {[slotLevel]: count};
  }
  const full = ['Bard','Cleric','Druid','Sorcerer','Wizard'].includes(className);
  const half = ['Paladin','Ranger'].includes(className);
  if (!full && !half) return {};
  if (half && lv === 1) return {};
  const row = FULL_CASTER_SLOTS[full ? lv : Math.ceil(lv / 2)];
  return Object.fromEntries(row.map((count, index) => [index + 1, count]));
}

export function usedSpellSlots(character, slotLevel) {
  return Number(character.usedSlotsByLevel?.[slotLevel] ?? (slotLevel === 1 ? character.usedSlots : 0)) || 0;
}

export function availableSpellSlot(character, spellLevel) {
  if (!spellLevel) return 0;
  const slots = spellSlotsFor(character.cls, character.level);
  return Object.keys(slots).map(Number).sort((a,b) => a-b)
    .find(level => level >= spellLevel && usedSpellSlots(character, level) < slots[level]) || null;
}

const COMBAT_SPELLS = {
  'Fire Bolt': {kind:'attack',dice:'1d10',damageType:'fire'},
  'Ray of Frost': {kind:'attack',dice:'1d8',damageType:'cold',note:'On a hit, reduce the target speed by 10 ft until your next turn.'},
  'Eldritch Blast': {kind:'attack',dice:'1d10',damageType:'force',beamCantrip:true},
  'Guiding Bolt': {kind:'attack',dice:'4d6',damageType:'radiant',upcastDice:1,note:'On a hit, the next attack against the target has advantage.'},
  'Scorching Ray': {kind:'attack',dice:'2d6',damageType:'fire',rays:3,upcastRays:1},
  'Sacred Flame': {kind:'save',dice:'1d8',damageType:'radiant',save:'DEX'},
  'Vicious Mockery': {kind:'save',dice:'1d4',damageType:'psychic',save:'WIS',note:'On a failed save, the target has disadvantage on its next attack.'},
  'Magic Missile': {kind:'auto',dice:'3d4',damageType:'force',flat:3,upcastDice:1,upcastFlat:1},
  'Cure Wounds': {kind:'heal',dice:'1d8',addAbility:true,upcastDice:1},
  'Healing Word': {kind:'heal',dice:'1d4',addAbility:true,upcastDice:1},
  'Burning Hands': {kind:'save',dice:'3d6',damageType:'fire',save:'DEX',half:true,area:true,upcastDice:1},
  'Thunderwave': {kind:'save',dice:'2d8',damageType:'thunder',save:'CON',half:true,area:true,upcastDice:1,note:'On a failed save, push the target 10 ft away.'},
  'Shatter': {kind:'save',dice:'3d8',damageType:'thunder',save:'CON',half:true,area:true,upcastDice:1},
  'Fireball': {kind:'save',dice:'8d6',damageType:'fire',save:'DEX',half:true,area:true,upcastDice:1},
  'Lightning Bolt': {kind:'save',dice:'8d6',damageType:'lightning',save:'DEX',half:true,area:true,upcastDice:1},
  'Cone of Cold': {kind:'save',dice:'8d8',damageType:'cold',save:'CON',half:true,area:true,upcastDice:1,note:'A creature killed by this spell freezes solid.'}
};

export function combatSpellOption(spell, caster, ability) {
  const rule = COMBAT_SPELLS[spell.n];
  if (!rule || !caster.stats?.[ability] || (spell.cls && !spell.cls.includes(caster.cls))) return null;
  const abilityMod = Math.floor((caster.stats[ability] - 10) / 2);
  const proficiency = Math.floor(((caster.level || 1) - 1) / 4) + 2;
  return {...rule, n:spell.n, spellLevel:spell.l, action:spell.ct === '1 bonus action' ? 'bonus' : 'action',
    b:abilityMod + proficiency, dc:8 + abilityMod + proficiency, abilityMod, casterLevel:caster.level || 1};
}

export function spellDice(option, slotLevel = option.spellLevel) {
  const [,count,sides] = option.dice.match(/^(\d+)d(\d+)$/);
  const extra = Math.max(0, slotLevel - option.spellLevel);
  const cantripDice = !option.spellLevel && !option.beamCantrip ? 1 + (option.casterLevel >= 17 ? 3 : option.casterLevel >= 11 ? 2 : option.casterLevel >= 5 ? 1 : 0) : 1;
  return {count:Number(count) * cantripDice + extra * (option.upcastDice || 0), sides:Number(sides),
    flat:(option.flat || 0) + extra * (option.upcastFlat || 0) + (option.addAbility ? option.abilityMod : 0)};
}

export function spellRayCount(option, slotLevel = option.spellLevel) {
  if (option.beamCantrip) return option.casterLevel >= 17 ? 4 : option.casterLevel >= 11 ? 3 : option.casterLevel >= 5 ? 2 : 1;
  return (option.rays || 1) + Math.max(0, slotLevel - option.spellLevel) * (option.upcastRays || 0);
}
