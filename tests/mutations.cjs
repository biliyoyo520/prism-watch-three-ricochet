'use strict'
// Test the tests on disposable in-memory copies of our own reference code.
// Never write over an engine, solution or candidate file.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const suite=require('./suite.js')
const source=fs.readFileSync(path.join(__dirname,'../reference/rules.js'),'utf8')
const changes=[
  ['move-short','R1','s.t + cd.move','s.t + cd.move - 1'],
  ['fire-late','R1','s.t + cd.fire','s.t + cd.fire + 1'],
  ['turn-early','R1','s.t + cd.flip','s.t + cd.flip - 1'],
  ['free-shot','R1','s.ammo--','s.ammo-=0'],
  ['ignore-wall','R1',"return 'wall'","return null"],
  ['one-cell','R1','sub<=2','sub<=1'],
  ['solid-wreck','R1','s.b[tower]>0','s.b[tower]>=0'],
  ['shield-off','R2','p[4]>=maps.levels[s.h].needed','true'],
  ['five-only','R2','p[4]>maps.maxReflections','p[4]>=maps.maxReflections'],
  ['seven-allowed','R2','p[4]>maps.maxReflections','p[4]>maps.maxReflections+1'],
  ['no-flip','R3','s.a = -s.a','s.a = s.a'],
  ['safe-relay','R3',"s.end = 'relay'","s.end = ''"],
  ['reverse-order','R3','of s.bolts)','of s.bolts.slice().reverse())'],
  ['advance-past-win','R3','if (s.end) return events','if (false) return events'],
  ['main-weak','R4','p[4]>=maps.levels[s.h].needed','p[4]>=1'],
  ['B-early','R4','Math.floor(time/maps.mirrorPeriod)','Math.floor((time+1)/maps.mirrorPeriod)'],
  ['B-late','R4','Math.floor(time/maps.mirrorPeriod)','Math.floor((time-1)/maps.mirrorPeriod)'],
  ['lock-follows-car','R5','s[s.axis]===s.lock','true'],
  ['column-first','R5',"? 'x' : 'z'","? 'z' : 'x'"],
  ['immune','R5','hit && --s.hp===0','false && --s.hp===0'],
  ['timeout-first','R5','s.t===maps.limit && !s.end','s.t===maps.limit'],
  ['timeout-late','R5','s.t===maps.limit','s.t===maps.limit+1']
]
function run() {
  return changes.map(([name,group,before,after])=>{
    const changed=source.replace(before,after)
    assert.notEqual(changed,source,name+' edit missing')
    const privateModule={exports:{}}
    const localRequire=file=>{
      assert.equal(file,'../starter/maps.js')
      return require('../starter/maps.js')
    }
    Function('module','require',changed)(privateModule,localRequire)
    const failures=suite.run(privateModule.exports).results.filter(r=>!r.pass && r.group===group)
    assert(failures.length,name+' was not detected in '+group)
    const first=failures[0]
    assert.notEqual(first.first.field,'执行',name+' must produce a behavioral difference')
    return {name,by:first.id,t:first.first.t,field:first.first.field}
  })
}
if (require.main===module) console.table(run())
module.exports=run
