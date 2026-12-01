import {buildMapGeometry, shortestMapPath} from './mapGeometry.js';

export function validatedMapMove(sceneData, combatState, camp, chars, move, ownedIds) {
  const {id,col,row} = move || {};
  if (typeof id !== 'string' || !Number.isInteger(col) || !Number.isInteger(row) ||
      (ownedIds && !ownedIds.has(id))) return null;
  const index = chars.findIndex(c => c.id === id);
  if (index < 0) return null;
  const sceneKey = `${camp?.n || 'sandbox'}|${sceneData.sceneIdx || 0}`;
  const map = camp?.scenes?.[sceneData.sceneIdx]?.map;
  const before = sceneData.mapTokens?.[sceneKey] || {};
  const origin = before[id] || {col:(map?.pc?.x ?? 2) + index,row:map?.pc?.y ?? 2};
  if (Object.entries(before).some(([other,pos]) => other !== id && pos?.col === col && pos?.row === row)) return null;
  const steps = shortestMapPath({x:origin.col,y:origin.row},{x:col,y:row},
    buildMapGeometry(map),new Set(sceneData.mapWalls?.[sceneKey] || []));
  if (steps === null || steps === 0) return null;
  const distance = steps * 5;
  let nextCombat = combatState;
  if (combatState?.live) {
    const active = combatState.combatants?.[combatState.turn];
    if (active?.id !== id) return null;
    const speed = (Number.parseInt(active.sp,10) || active.speed || 30) * (active.dashing ? 2 : 1);
    if ((active.moved || 0) + distance > speed) return null;
    nextCombat = {...combatState,combatants:combatState.combatants.map(c => c.id === id ? {...c,moved:(c.moved || 0) + distance} : c)};
  }
  return {sceneData:{...sceneData,mapTokens:{...sceneData.mapTokens,
    [sceneKey]:{...before,[id]:{col,row}}}},combatState:nextCombat,distance};
}
