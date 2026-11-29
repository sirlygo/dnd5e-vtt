const key = (x, y) => `${x}-${y}`;
const outdoor = new Set(['road', 'forest', 'town']);

function connectedRegions(tiles) {
  const remaining = new Set(tiles);
  const regions = [];
  while (remaining.size) {
    const first = remaining.values().next().value;
    const region = [first];
    remaining.delete(first);
    for (let i = 0; i < region.length; i++) {
      const [x, y] = region[i].split('-').map(Number);
      for (const neighbor of [key(x - 1, y), key(x + 1, y), key(x, y - 1), key(x, y + 1)]) {
        if (remaining.delete(neighbor)) region.push(neighbor);
      }
    }
    regions.push(region);
  }
  return regions;
}

export function buildMapGeometry(sceneMap) {
  const points = [sceneMap?.pc, sceneMap?.mn, ...(sceneMap?.f || [])].filter(Boolean);
  const rooms = sceneMap?.r || [];
  const corridors = sceneMap?.c || [];
  const cols = Math.max(24, ...rooms.map(r => r.x + r.w + 1), ...corridors.flatMap(c => [c[0] + 2, c[2] + 2]), ...points.map(p => p.x + 2));
  const rows = Math.max(18, ...rooms.map(r => r.y + r.h + 1), ...corridors.flatMap(c => [c[1] + 2, c[3] + 2]), ...points.map(p => p.y + 2));
  const paths = new Set();
  const features = new Map();

  rooms.forEach(r => {
    for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) paths.add(key(x, y));
  });
  corridors.forEach(([x1, y1, x2, y2]) => {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++)
      for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) paths.add(key(x, y));
  });
  (sceneMap?.f || []).forEach(f => {
    features.set(key(f.x, f.y), { emoji: f.t, label: f.l || '' });
    if (!outdoor.has(sceneMap?.t)) paths.add(key(f.x, f.y));
  });
  for (const spawn of [sceneMap?.pc, sceneMap?.mn]) if (spawn) paths.add(key(spawn.x, spawn.y));

  // Some authored rooms omit a connecting corridor. Join the nearest regions so
  // every part of an indoor tactical map can be reached without teleporting.
  if (sceneMap && !outdoor.has(sceneMap.t)) {
    let regions = connectedRegions(paths);
    while (regions.length > 1) {
      let closest = null;
      for (const a of regions[0]) for (let i = 1; i < regions.length; i++) for (const b of regions[i]) {
        const [ax, ay] = a.split('-').map(Number);
        const [bx, by] = b.split('-').map(Number);
        const distance = Math.abs(ax - bx) + Math.abs(ay - by);
        if (!closest || distance < closest.distance) closest = {ax, ay, bx, by, distance};
      }
      for (let x = Math.min(closest.ax, closest.bx); x <= Math.max(closest.ax, closest.bx); x++) paths.add(key(x, closest.ay));
      for (let y = Math.min(closest.ay, closest.by); y <= Math.max(closest.ay, closest.by); y++) paths.add(key(closest.bx, y));
      regions = connectedRegions(paths);
    }
  }

  const floor = new Set(paths);
  if (!sceneMap || outdoor.has(sceneMap.t)) {
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) floor.add(key(x, y));
  }

  const walls = new Set();
  if (sceneMap && !outdoor.has(sceneMap.t)) {
    for (const tile of floor) {
      const [x, y] = tile.split('-').map(Number);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !floor.has(key(nx, ny))) walls.add(key(nx, ny));
      }
    }
  }
  return { cols, rows, floor, walls, paths, features };
}

export function shortestMapPath(start, end, geometry, blocked = new Set()) {
  const destination = key(end.x, end.y);
  const origin = key(start.x, start.y);
  if (!geometry.floor.has(origin) || !geometry.floor.has(destination) || blocked.has(destination)) return null;
  if (origin === destination) return 0;
  const queue = [[start.x, start.y, 0]];
  const seen = new Set([origin]);
  for (let i = 0; i < queue.length; i++) {
    const [x, y, distance] = queue[i];
    for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      const next = key(nx, ny);
      if (seen.has(next) || !geometry.floor.has(next) || blocked.has(next)) continue;
      if (next === destination) return distance + 1;
      seen.add(next);
      queue.push([nx, ny, distance + 1]);
    }
  }
  return null;
}
