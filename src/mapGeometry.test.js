import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMapGeometry, shortestMapPath } from './mapGeometry.js';

test('indoor rooms have blocking walls and walkable corridors', () => {
  const map = buildMapGeometry({t:'dungeon',r:[{x:2,y:2,w:3,h:3},{x:7,y:2,w:3,h:3}],c:[[5,3,6,3]],pc:{x:3,y:3},mn:{x:8,y:3}});
  assert.equal(map.floor.has('3-3'), true);
  assert.equal(map.walls.has('2-1'), true);
  assert.equal(map.floor.has('2-1'), false);
  assert.equal(shortestMapPath({x:3,y:3},{x:8,y:3},map), 5);
  assert.equal(shortestMapPath({x:3,y:3},{x:2,y:1},map), null);
});

test('outdoor areas are walkable beyond the marked road', () => {
  const map = buildMapGeometry({t:'road',r:[{x:0,y:6,w:30,h:6}],pc:{x:1,y:8}});
  assert.ok(map.cols >= 31);
  assert.equal(map.floor.has('4-2'), true);
  assert.equal(map.paths.has('4-2'), false);
  assert.equal(shortestMapPath({x:1,y:8},{x:4,y:2},map), 9);
});

test('placed walls block movement', () => {
  const map = buildMapGeometry({t:'dungeon',r:[{x:1,y:1,w:3,h:1}],pc:{x:1,y:1}});
  assert.equal(shortestMapPath({x:1,y:1},{x:3,y:1},map,new Set(['2-1'])), null);
});

test('authored rooms with a missing corridor are joined for play', () => {
  const map = buildMapGeometry({t:'cave',r:[{x:1,y:1,w:2,h:2},{x:9,y:1,w:2,h:2}],pc:{x:1,y:1},mn:{x:9,y:1}});
  assert.notEqual(shortestMapPath({x:1,y:1},{x:9,y:1},map), null);
});
