import {spellSlotsFor, usedSpellSlots} from './combatSpells.js';

const same = (a,b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export function remoteSceneUpdateKind(current, next, ownedIds, sceneKey, playerName) {
  if (!next || next.sceneIdx !== current.sceneIdx) return null;
  const mutable = new Set(['journal','playerActions','choiceMade','waitingForDM','mapTokens']);
  for (const field of new Set([...Object.keys(current),...Object.keys(next)])) {
    if (mutable.has(field)) continue;
    if (!same(current[field],next[field])) return null;
  }
  if (!same(current.mapTokens,next.mapTokens)) {
    if (!same(current.journal,next.journal) || !same(current.playerActions,next.playerActions) ||
        current.choiceMade !== next.choiceMade || current.waitingForDM !== next.waitingForDM) return null;
    const before = current.mapTokens || {}, after = next.mapTokens || {};
    if ([...new Set([...Object.keys(before),...Object.keys(after)])].some(key => key !== sceneKey && !same(before[key],after[key]))) return null;
    const oldPositions = before[sceneKey] || {}, newPositions = after[sceneKey] || {};
    const changed = [...new Set([...Object.keys(oldPositions),...Object.keys(newPositions)])].filter(id => !same(oldPositions[id],newPositions[id]));
    if (changed.length !== 1 || !ownedIds.has(changed[0])) return null;
    const pos = newPositions[changed[0]];
    return Number.isInteger(pos?.col) && Number.isInteger(pos?.row) ? 'move' : null;
  }
  if (!same(current.journal,next.journal) || !same(current.playerActions,next.playerActions)) {
    const journal = current.journal || [], actions = current.playerActions || [];
    if (next.journal?.length !== journal.length + 1 || next.playerActions?.length !== actions.length + 1 ||
        !same(next.journal.slice(0,-1),journal) || !same(next.playerActions.slice(0,-1),actions) ||
        next.journal.at(-1)?.type !== 'action' || next.playerActions.at(-1)?.player !== playerName ||
        next.choiceMade !== true || next.waitingForDM !== true) return null;
    return 'action';
  }
  return null;
}

export function remoteCombatUpdateAllowed(current, next, ownedIds) {
  if (!current?.live || !next?.live || !Array.isArray(next.combatants) ||
      next.combatants.length !== current.combatants.length) return false;
  const active = current.combatants[current.turn];
  if (!active || active.isMon || !ownedIds.has(active.id)) return false;
  if (next.combatants.some((c,i) => c.id !== current.combatants[i].id)) return false;
  const nextTurn = (current.turn + 1) % current.combatants.length;
  if (next.turn === nextTurn && next.round === current.round + (nextTurn === 0 ? 1 : 0)) {
    return next.combatants.every((c,i) => {
      const old = current.combatants[i];
      if (i !== nextTurn) return same(c,old);
      return same({...c,actA:old.actA,actB:old.actB,actR:old.actR,moved:old.moved,
        dashing:old.dashing,dodging:old.dodging},old) &&
        c.actA === false && c.actB === false && c.actR === false && c.moved === 0 &&
        !c.dashing && !c.dodging;
    });
  }
  if (next.turn !== current.turn || next.round !== current.round) return false;
  const nextActive = next.combatants[current.turn];
  const tookAction = (!active.actA && nextActive.actA) || (!active.actB && nextActive.actB);
  let hpChanged = false;
  const valid = next.combatants.every((c,i) => {
    const old = current.combatants[i];
    if (i === current.turn) {
      const speed = (Number.parseInt(old.sp,10) || old.speed || 30) * (c.dashing ? 2 : 1);
      const slots = spellSlotsFor(old.cls,old.level);
      const slotChanges = Object.keys(slots).map(Number).map(level => usedSpellSlots(c,level)-usedSpellSlots(old,level));
      if (!Number.isFinite(c.moved) || c.moved < (old.moved || 0) || c.moved > speed ||
          (old.actA && !c.actA) || (old.actB && !c.actB) || (old.actR && !c.actR) ||
          c.hp < 0 || c.hp > c.mhp ||
          (c.dashing !== old.dashing && (!c.dashing || old.actA || !c.actA)) ||
          (c.dodging !== old.dodging && (!c.dodging || old.actA || !c.actA)) ||
          (c.dashing && c.dodging) || slotChanges.some(delta => delta < 0 || delta > 1) ||
          slotChanges.reduce((a,b)=>a+b,0) > 1 ||
          Object.keys(slots).some(level => usedSpellSlots(c,level) > slots[level])) return false;
      if (c.hp !== old.hp || slotChanges.some(delta => delta > 0)) hpChanged = true;
      return same({...c,actA:old.actA,actB:old.actB,actR:old.actR,moved:old.moved,
        dashing:old.dashing,dodging:old.dodging,
        hp:old.hp,usedSlots:old.usedSlots,usedSlotsByLevel:old.usedSlotsByLevel},old);
    }
    if (same(c,old)) return true;
    hpChanged = true;
    const hp = c.isMon ? c.curHp : c.hp;
    const max = c.isMon ? c.hp : c.mhp;
    return Number.isFinite(hp) && hp >= 0 && hp <= max &&
      same({...c,hp:old.hp,curHp:old.curHp},old);
  });
  return valid && (!hpChanged || tookAction);
}
