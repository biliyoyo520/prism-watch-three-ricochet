/* One comparison engine shared by the browser report and the offline Node runner. */
(function (root) {
  'use strict'
  const node=typeof module!=='undefined' && module.exports
  const oracle=node?require('./oracle.js'):root.PrismOracle
  const fixtures=node?require('./fixtures.js'):root.PrismFixtures
  const fields='h t x z hp ammo a b m f q bolts log axis lock end'.split(' ')
  const copy=value=>JSON.parse(JSON.stringify(value))
  function view(s) {
    const out={}
    for (const field of fields) {
      let v=s[field]
      if (field==='axis' && v===undefined) v=''
      if (field==='lock' && v===undefined) v=null
      out[field]=v
    }
    return out
  }
  function same(a,b) {
    if (a===b) return true
    if (!Array.isArray(a) || !Array.isArray(b) || a.length!==b.length) return false
    for (let i=0;i<a.length;i++) if (!same(a[i],b[i])) return false
    return true
  }
  const valueOf=x=>x===undefined?'undefined':JSON.stringify(x)??String(x)
  function runCase(api,c,trace=false) {
    const report={id:c.id,group:c.group,name:c.name,h:c.h,pass:false,checks:0,expected:'',actual:'',first:null}
    if (trace) report.trace=[]
    let t=c.setup.t??0, phase='start'
    const compare=(kind,want,got)=>{
      report.checks++
      if (same(want,got)) return
      report.first={t,phase,field:kind,want:valueOf(want),got:valueOf(got)}
      throw new Error('difference')
    }
    function step(want,got,action) {
      phase=action
      const w=view(want),g=view(got)
      if (trace) report.trace.push([t,action,valueOf(w),valueOf(g)])
      for (const field of fields) compare(field,w[field],g[field])
    }
    function anchor(want,got) {
      const expected=c.fixed[t]
      if (!expected) return
      phase='固定检查点'
      for (const [field,v] of Object.entries(expected)) {
        if (!same(want[field],v))
          throw new Error('独立模型与固定检查点冲突 '+c.id+' '+t+' '+field+' '+valueOf(want[field])+' vs '+valueOf(v))
        compare(field,v,got[field])
      }
    }
    try {
      if (c.id==='R1-12') {
        step(oracle.start(),api.start(),'start()')
        for (const h of [0,3,-1,'1',false,null,1.5]) {
          phase='start('+valueOf(h)+')'
          let name='no exception'
          try { api.start(h) } catch (e) { name=e.name }
          compare('exception','RangeError',name)
        }
        const one=api.start(1), two=api.start(1)
        one.b[0]=0
        one.bolts.push([2,4,0,1,1])
        one.log.push([1,0,0])
        one.hp=0
        step(oracle.start(1),two,'另一局未被污染')
        step(oracle.start(1),api.start(1),'新开一局')
      }
      phase='start('+c.h+')'
      const expected=oracle.start(c.h),actual=api.start(c.h)
      step(expected,actual,phase)
      if (Object.keys(c.setup).length) {
        Object.assign(expected,copy(c.setup))
        Object.assign(actual,copy(c.setup))
        step(expected,actual,'布置边界状态')
      }
      for (;t<=c.to;t++) {
        if (t>(c.setup.t??0)) {
          phase='tick'
          oracle.tick(expected)
          api.tick(actual)
          step(expected,actual,phase)
        }
        for (const key of c.orders[t]||[]) {
          phase='act('+valueOf(key)+')'
          const wanted=oracle.act(expected,key)
          const accepted=api.act(actual,typeof key==='object'?copy(key):key)
          compare('accepted',wanted,accepted)
          step(expected,actual,phase+(accepted?' ✓':' ×'))
        }
        anchor(expected,actual)
        if (expected.end || t===c.to) break
      }
      phase='终止步号'
      compare('t',c.to,actual.t)
      if (expected.end) {
        for (const key of 'QDI') {
          phase='终局 act('+key+')'
          compare('accepted',false,api.act(actual,key))
          step(expected,actual,phase)
        }
        phase='终局 tick'
        api.tick(actual)
        step(expected,actual,phase)
      }
      const signature=s=>valueOf([s.t,s.end||'active',s.hp,s.ammo,s.b,s.log])
      report.expected=signature(expected)
      report.actual=signature(actual)
      report.pass=true
    } catch (error) {
      if (!report.first) report.first={t,phase,field:'执行',want:'无异常',got:String(error).slice(0,320)}
      report.expected=report.first.want
      report.actual=report.first.got
    }
    return report
  }
  function run(api) {
    const results=fixtures.map(c=>runCase(api,c))
    const groups=['R1','R2','R3','R4','R5'].map(id=>{
      const cases=results.filter(item=>item.group===id)
      const passed=cases.filter(x=>x.pass).length
      return {id,passed,total:cases.length,points:passed===cases.length&&passed>0?2:0}
    })
    return {
      total:results.length,passed:results.filter(x=>x.pass).length,
      checks:results.reduce((n,x)=>n+x.checks,0),
      rulePoints:groups.reduce((n,g)=>n+g.points,0),groups,results
    }
  }
  const api=Object.freeze({run,runCase,fixtures,view})
  if (node) module.exports=api
  else root.PrismSuite=api
})(globalThis)
