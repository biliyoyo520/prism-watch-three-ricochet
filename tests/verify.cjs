'use strict'
// No install step. Run with Node.js 22 from any working directory.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const suite=require('./suite.js')
const oracle=require('./oracle.js')
const candidate=process.argv.includes('--candidate')
const api=candidate?require('../starter/rules.js'):require('../reference/rules.js')
const report=suite.run(api)
const output=object=>console.log(JSON.stringify(object,null,2))
if (report.total!==report.passed) {
  output(report.results.filter(r=>!r.pass))
  process.exitCode=1
} else if (candidate) {
  output({target:'starter/rules.js',...report})
} else {
  const {results,...fixed}=report
  const local=require('../reference/replay.js')
  const routes=require('../reference/routes.js')
  const extended=exercise()
  const records=checkRecords(local,routes)
  const mutations=require('./mutations.cjs')()
  output({version:'1.0.0',fixed,extended,records,detected:mutations.length,mutations})
}

// Deterministic exploration in addition to the scored cases.
function exercise() {
  let starts=0,commands=0,steps=0,paths=0,seed=6204
  const outcomes={win:0,relay:0,hit:0,time:0}
  const keys='WASDIJKLQ'
  const next=bound=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return Math.floor(seed*bound/4294967296)
  }
  function same(a,b) { assert.deepEqual(suite.view(a),suite.view(b)) }
  function command(a,b,k) {
    commands++
    assert.equal(api.act(a,k),oracle.act(b,k))
    same(a,b)
  }
  function tick(a,b) {
    steps++
    api.tick(a)
    oracle.tick(b)
    same(a,b)
  }
  for (const h of [1,2]) {
    const initial=api.start(h)
    for (let x=0;x<=10;x++) for (let z=0;z<=8;z++) {
      if (api.tile(initial,x,z)!==null) continue
      for (const key of keys) for (const sign of [1,-1]) {
        const a=Object.assign(api.start(h),{x,z,a:sign})
        const b=Object.assign(oracle.start(h),{x,z,a:sign})
        starts++
        command(a,b,key)
        for(let i=0;i<8;i++) tick(a,b)
      }
    }
  }
  for(let n=0;n<2048;n++) {
    const h=1+n%2
    const a=api.start(h),b=oracle.start(h)
    while (!b.end) {
      const length=next(4)
      for (let i=0;i<length;i++) command(a,b,keys[next(keys.length)])
      tick(a,b)
    }
    outcomes[a.end]++
    paths++
  }
  return {seed:6204,placementCases:starts,paths,commands,steps,outcomes}
}

function checkRecords(replay,routes) {
  const stats={routes:0,prefixes:0,files:0,rejected:0}
  for (const [id,r] of Object.entries(routes)) {
    const rec=replay.demonstration(r)
    const source=replay.decode(JSON.stringify(rec))
    assert.deepEqual(source,rec)
    const actual=new replay.Session(r.level)
    const planned=Object.fromEntries(r.inputs)
    for(let t=0;t<=rec.until;t++) {
      for(const key of planned[t]||'') actual.send(key)
      const frame=replay.seek(source,t)
      assert.deepEqual(frame.state,actual.state)
      assert.deepEqual(frame.effects,actual.effects)
      assert.deepEqual(frame.notes,actual.notes)
      assert.deepEqual(frame.aim,actual.aim)
      const short=replay.decode(JSON.stringify(frame.record()))
      assert.deepEqual(replay.seek(short,t).state,frame.state)
      stats.prefixes++
      if (t<rec.until) actual.step()
    }
    const before=JSON.stringify(actual.record())
    assert.equal(actual.send('Q'),false)
    actual.step(7)
    assert.equal(JSON.stringify(actual.record()),before)
    assert.deepEqual(actual.record(),rec)
    const file=path.join(__dirname,'../records',id+'.json')
    assert.deepEqual(replay.decode(fs.readFileSync(file,'utf8')),rec)
    stats.files++
    stats.routes++
  }
  const short=new replay.Session(1)
  for(const key of 'IIA') short.send(key)
  short.step(2)
  const saved=short.record()
  assert.deepEqual(saved.inputs,[[0,'IIA']])
  assert.deepEqual(replay.seek(replay.decode(JSON.stringify(saved)),2).state,short.state)
  const base=replay.demonstration(routes.dual)
  const bad=[
    '{','null','[1]',' '.repeat(32769),'光'.repeat(12000),
    ...[{format:'other'},{level:0},{until:181},{until:-1},{until:14.5},{level:'1'},
       {inputs:[[3,'A'],[3,'D']]},{inputs:[[4,'W'],[1,'D']]},{inputs:[[0,'i']]},
       {inputs:[[0,'NN']]},{inputs:[[0,'']]},{inputs:[[0,'W'.repeat(1025)]]},
       {inputs:[[47,'S']]},{inputs:[[0,'I',null]]},{inputs:[[0.5,'I']]},{inputs:[{}]},
       {outcome:{...base.outcome,ammo:99}},{outcome:{...base.outcome,log:[]}},
       {until:47},{inputs:base.inputs.concat([[46,'I']])},{extra:true}
    ].map(delta=>JSON.stringify({...base,...delta}))
  ]
  for (const text of bad) {
    assert.throws(()=>replay.decode(text))
    assert.deepEqual(short.record(),saved)
    stats.rejected++
  }
  return stats
}
