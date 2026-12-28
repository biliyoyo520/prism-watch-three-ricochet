/* Coordinates are [x, z]. No routes or update rules here. */
(function (root) {
  'use strict'
  function freeze(obj) {
    for (const v of Object.values(obj)) {
      if (v && typeof v === 'object') freeze(v)
    }
    return Object.freeze(obj)
  }
  const maps = freeze({
    width: 11, height: 9, spawn: [5, 7], hp: 2, limit: 180, stepMs: 100,
    wall: [[2,5],[5,5],[8,5]], cooldown: {move: 2, fire: 6, flip: 10},
    maxReflections: 6, mirrorPeriod: 12,
    levels: {
      1: {name: '借光', ammo: 12, armor: 1, needed: 1, sweep: 30, warn: 10,
          towers: [[1,2],[9,2]], relay: [5,2], A: [[3,2],[7,2]], B: []},
      2: {name: '双折', ammo: 8, armor: 2, needed: 2, sweep: 20, warn: 6,
          towers: [[1,1],[9,1]], relay: [5,4], A: [[3,4],[7,4]], B: [[1,4],[9,4]]}
    }
  })
  if (typeof module !== 'undefined' && module.exports) module.exports = maps
  else root.PrismMaps = maps
})(globalThis)
