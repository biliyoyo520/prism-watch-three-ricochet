/* Independent specification model. No dependency on any starter or game file.
   It uses character maps, a cardinal-direction table and explicit hazard rounds. */
(function (root) {
  'use strict'
  const field = {
    1:['...........','...........','.L.A.C.A.R.','...........','...........',
       '..#..#..#..','...........','...........','...........'],
    2:['...........','.L.......R.','...........','...........','.B.A.C.A.B.',
       '..#..#..#..','...........','...........','...........']
  }
  const attacks = {
    1:[[20,30,'z'],[50,60,'x'],[80,90,'z'],[110,120,'x'],[140,150,'z'],[170,180,'x']],
    2:[[14,20,'z'],[34,40,'x'],[54,60,'z'],[74,80,'x'],[94,100,'z'],
       [114,120,'x'],[134,140,'z'],[154,160,'x'],[174,180,'z']]
  }
  const slashSteps = [12,36,60,84,108,132,156,180]
  const cardinal = [[0,-1],[1,0],[0,1],[-1,0]]
  const backslash = [3,2,1,0], slash = [1,0,3,2]
  const initial = {
    1:{h:1,t:0,x:5,z:7,hp:2,ammo:12,a:1,b:[1,1],m:0,f:0,q:0,bolts:[],log:[],axis:'',lock:null,end:''},
    2:{h:2,t:0,x:5,z:7,hp:2,ammo:8,a:1,b:[2,2],m:0,f:0,q:0,bolts:[],log:[],axis:'',lock:null,end:''}
  }
  function start(h=1) {
    if (h!==1 && h!==2) throw new RangeError('unknown map')
    return JSON.parse(JSON.stringify(initial[h]))
  }
  function read(s,x,z) {
    const mark=field[s.h][z]?.[x]
    if (mark==='L' && !s.b[0] || mark==='R' && !s.b[1]) return '.'
    return mark || '#'
  }
  function act(s,key) {
    if (s.end || typeof key!=='string' || key.length!==1) return false
    const direction='WDSA'.indexOf(key)
    const shot='ILKJ'.indexOf(key)
    if (direction!==-1 && s.m<=s.t) {
      const col=s.x+cardinal[direction][0], row=s.z+cardinal[direction][1]
      if (read(s,col,row)!=='.') return false
      Object.assign(s,{m:s.t+2,x:col,z:row})
      return true
    }
    if (shot!==-1 && s.f<=s.t && s.ammo>0) {
      s.bolts=s.bolts.concat([[s.x,s.z,...cardinal[shot],0]])
      Object.assign(s,{ammo:s.ammo-1,f:s.t+6})
      return true
    }
    if (key==='Q' && s.q<=s.t) {
      Object.assign(s,{a:s.a===1?-1:1,q:s.t+10})
      return true
    }
    return false
  }
  function tick(s) {
    if (s.end) return
    const instant=s.t+1
    s.t=instant
    const diagonal={A:s.a<0,B:slashSteps.some(first=>instant>=first && instant<first+12)}
    // Remove consumed shots at the current index before progressing to the next.
    for (let phase=0;phase<2;phase++) {
      let i=0
      while (i<s.bolts.length) {
        const [u,v,dx,dz,bounce]=s.bolts[i]
        const x=u+dx,z=v+dz
        const mark=read(s,x,z)
        if (mark==='.') {
          s.bolts[i++]=[x,z,dx,dz,bounce]
          continue
        }
        if ((mark==='A'||mark==='B') && bounce<6) {
          const index=cardinal.findIndex(d=>d[0]===dx && d[1]===dz)
          const outgoing=(diagonal[mark]?slash:backslash)[index]
          s.bolts[i++]=[x,z,...cardinal[outgoing],bounce+1]
          continue
        }
        s.bolts.splice(i,1)
        if (mark==='C') { s.end='relay';return }
        if ((mark==='L'||mark==='R') && bounce>=(s.h===1?1:2)) {
          const target=mark==='L'?0:1
          s.b[target]=s.b[target]-1
          s.log=s.log.concat([[instant,target,s.b[target]]])
          if (s.b[0]+s.b[1]===0) { s.end='win';return }
        }
      }
    }
    for (const [lock,shot,axis] of attacks[s.h]) {
      if (instant===lock) Object.assign(s,{axis,lock:s[axis]})
      if (instant===shot) {
        if (s[axis]===s.lock) s.hp-=1
        s.axis=''
        if (s.hp===0) { s.end='hit';return }
      }
    }
    if (instant===180) s.end='time'
  }
  const api=Object.freeze({start,act,tick})
  if (typeof module!=='undefined' && module.exports) module.exports=api
  else root.PrismOracle=api
})(globalThis)
