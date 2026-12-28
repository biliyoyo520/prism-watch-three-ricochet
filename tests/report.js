(function () {
  'use strict'
  const $=id=>document.getElementById(id)
  const names=['控制与冷却','借光与反射','转镜与终局','双折与换向','扫射与时限']
  let result
  function item(tag,parent,text='',cls='') {
    const n=document.createElement(tag)
    n.textContent=text
    if (cls) n.className=cls
    parent.append(n)
    return n
  }
  function filter() {
    const hide=$('failOnly').checked
    for (const row of $('rows').children) row.hidden=hide && row.dataset.pass==='true'
    if (hide && result.passed===result.total) item('p',$('rows'),'没有失败的用例。','ok').dataset.empty='1'
    if (!hide) $('rows').querySelector('[data-empty]')?.remove()
  }
  function expand(root,fixture) {
    const report=PrismSuite.runCase(window.PrismRules,fixture,true)
    const panel=item('div',root,'','data')
    item('code',panel,'关卡 '+fixture.h+'　初态覆盖 '+JSON.stringify(fixture.setup))
    item('code',panel,'输入 '+JSON.stringify(fixture.orders))
    item('code',panel,'固定检查点 '+JSON.stringify(fixture.fixed))
    if (report.first) item('code',panel,'首个偏差 '+JSON.stringify(report.first),'bad')
    if (!report.trace.length) return
    const handle=item('div',panel,'','scroll')
    handle.tabIndex=0
    const table=item('table',handle)
    const head=item('tr',item('thead',table))
    for (const name of ['步号 / 动作','独立预期','实测状态']) item('th',head,name)
    const body=item('tbody',table)
    for (const [t,op,want,got] of report.trace) {
      const row=item('tr',body)
      item('td',row,t+'　'+op)
      item('code',item('td',row),want)
      item('code',item('td',row),got,want===got?'':'bad')
    }
  }
  function run() {
    $('groups').replaceChildren()
    $('rows').replaceChildren()
    $('export').disabled=true
    const score=$('total')
    if (!window.PrismSuite) {
      score.textContent='测试文件缺失，请重新解压。'
      return
    }
    result=PrismSuite.run(window.PrismRules)
    score.textContent=result.passed+' / '+result.total+' 用例通过　·　'+result.checks+
      ' 次断言　·　规则分 '+result.rulePoints+' / 10'
    score.className=result.passed===result.total?'ok':'bad'
    result.groups.forEach((g,i)=>{
      const block=item('div',$('groups'),'',g.points?'ok':'bad')
      item('strong',block,g.id+'　'+names[i])
      item('span',block,g.passed+' / '+g.total+' 通过　'+g.points+' 分')
    })
    result.results.forEach((r,i)=>{
      const row=item('details',$('rows'))
      row.dataset.pass=String(r.pass)
      const title=item('summary',row,r.id+'　'+r.name+'　')
      const msg=r.first?'首偏差在第 '+r.first.t+' 步 · '+r.first.phase+' / '+r.first.field:
        '通过 · '+r.checks+' 次断言 · 无偏差'
      item('span',title,msg,r.pass?'ok':'bad')
      const group=item('div',row,'','compare')
      item('code',group,'预期　'+r.expected)
      item('code',group,'实测　'+r.actual,r.pass?'':'bad')
      row.addEventListener('toggle',()=>{
        if (row.open && !row.querySelector('.data')) expand(row,PrismSuite.fixtures[i])
      })
    })
    filter()
    $('export').disabled=false
  }
  $('failOnly').onchange=filter
  $('again').onclick=run
  $('export').onclick=()=>{
    const blob=new Blob([JSON.stringify({name:document.title,...result},null,2)+'\n'],{type:'application/json'})
    const ref=URL.createObjectURL(blob)
    const a=document.createElement('a')
    a.href=ref
    a.download='prism-rule-report.json'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(ref),4000)
  }
  run()
})()
