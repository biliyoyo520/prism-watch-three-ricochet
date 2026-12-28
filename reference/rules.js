/* One mutable model for interactive play, input replay and headless tests.
   Returning visual events is optional. No view is needed to run a tick. */
(function (root) {
  'use strict'
  const node = typeof module !== 'undefined' && module.exports
  const maps = node ? require('../starter/maps.js') : root.PrismMaps
  const vectors = [[0,-1],[-1,0],[0,1],[1,0]]
  function start(h=1) {
    if (h!==1 && h!==2) throw new RangeError('Level must be 1 or 2')
    const level = maps.levels[h]
    return {h, t:0, x:maps.spawn[0], z:maps.spawn[1], hp:maps.hp, ammo:level.ammo,
      a:1, b:[level.armor,level.armor], m:0, f:0, q:0,
      bolts:[], log:[], axis:'', lock:null, end:''}
  }

  const here = (point,x,z) => point[0]===x && point[1]===z
  const has = (cells,x,z) => cells.some(p => here(p,x,z))
  function tile(s,x,z) {
    if (x<0 || z<0 || x>=maps.width || z>=maps.height) return 'edge'
    if (has(maps.wall,x,z)) return 'wall'
    const level = maps.levels[s.h]
    if (here(level.relay,x,z)) return 'relay'
    if (has(level.A,x,z)) return 'A'
    if (has(level.B,x,z)) return 'B'
    const tower = level.towers.findIndex(p => here(p,x,z))
    return tower>=0 && s.b[tower]>0 ? tower : null
  }
  function autoMirror(time) {
    return Math.floor(time/maps.mirrorPeriod)%2 ? -1 : 1
  }
  function act(s,key) {
    if (s.end || typeof key!=='string' || key.length!==1) return false
    const cd = maps.cooldown
    if (key==='Q') {
      if (s.t<s.q) return false
      s.a = -s.a
      s.q = s.t + cd.flip
      return true
    }
    const index = 'WASDIJKL'.indexOf(key)
    if (index<0) return false
    const [dx,dz] = vectors[index%4]
    if (index<4) {
      if (s.t<s.m || tile(s,s.x+dx,s.z+dz)!==null) return false
      s.x += dx
      s.z += dz
      s.m = s.t + cd.move
    } else {
      if (s.t<s.f || !s.ammo) return false
      s.bolts.push([s.x,s.z,dx,dz,0])
      s.ammo--
      s.f = s.t + cd.fire
    }
    return true
  }

  // Advance exactly one cell. The next substep will see any changed heading.
  function moveBolt(s,p,events,sub) {
    const [x0,z0,dx,dz] = p
    const x = p[0] += dx
    const z = p[1] += dz
    const at = tile(s,x,z)
    const event = {type:'flight',sub,x0,z0,x,z,at,reflections:p[4]}
    events.push(event)
    if (at===null) return true
    if (at==='A' || at==='B') {
      const turn = at==='A' ? s.a : autoMirror(s.t)
      p[2] = turn * dz || 0
      p[3] = turn * dx || 0
      event.direction = [p[2],p[3]]
      event.reflections = ++p[4]
      event.expired = p[4]>maps.maxReflections
      return !event.expired
    }
    if (at==='relay') s.end = 'relay'
    if (typeof at==='number') {
      event.penetrated = p[4]>=maps.levels[s.h].needed
      if (event.penetrated) {
        s.b[at]--
        s.log.push([s.t,at,s.b[at]])
        if (s.b[0]===0 && s.b[1]===0) s.end = 'win'
      }
    }
    return false
  }
  function tick(s) {
    const events = []
    if (s.end) return events
    const level = maps.levels[s.h]
    s.t++
    for (let sub=1; sub<=2; sub++) {
      const kept = []
      for (const bolt of s.bolts) {
        // Preserve untouched later projectiles if this substep ends the game.
        if (s.end || moveBolt(s,bolt,events,sub)) kept.push(bolt)
      }
      s.bolts = kept
      if (s.end) return events
    }
    const phase = s.t%level.sweep
    if (phase===level.sweep-level.warn) {
      s.axis = Math.floor(s.t/level.sweep)%2 ? 'x' : 'z'
      s.lock = s[s.axis]
      events.push({type:'lock',axis:s.axis,lock:s.lock})
    }
    if (phase===0) {
      const hit = s[s.axis]===s.lock
      events.push({type:'sweep',axis:s.axis,lock:s.lock,hit})
      if (hit && --s.hp===0) s.end='hit'
      s.axis = ''
    }
    if (s.t===maps.limit && !s.end) s.end='time'
    return events
  }
  const api = Object.freeze({start,act,tick,autoMirror,tile})
  if (node) module.exports=api
  else root.PrismRules=api
})(globalThis)
