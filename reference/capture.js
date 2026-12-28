/* Capture the live WebGL drawing buffer with the current instrument readings.
   No desktop, network resources or user profile information are read. */
(function (root) {
  'use strict'
  const el=id=>document.getElementById(id)
  function download(name,blob) {
    const link=document.createElement('a')
    const url=URL.createObjectURL(blob)
    link.href=url
    link.download=name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),4000)
  }
  function frame(name,session,notify) {
    const state=session.state
    const read=id=>el(id).textContent.trim()
    const c=document.createElement('canvas')
    c.width=1680
    c.height=1128
    const ctx=c.getContext('2d')
    const paper='#0b1324',ink='#f2f7ff',gray='#aec2dd',mint='#78f5dc',rose='#ffb39e'
    ctx.scale(1.5,1.5)
    ctx.textBaseline='middle'
    function text(label,x,y,size,color=ink,width=248,bold=650) {
      ctx.font=bold+' '+size+'px "Microsoft YaHei UI",system-ui,sans-serif'
      ctx.fillStyle=color
      ctx.fillText(label,x,y,width)
    }
    function bar(x,y,w,h,fill) {
      ctx.fillStyle=fill
      ctx.fillRect(x,y,w,h)
    }
    bar(0,0,1120,752,paper)
    text('折光哨站',24,39,26)
    text('P R I S M   W A T C H     /     1.0.0',169,42,12,gray)
    text('0'+state.h+'　'+PrismMaps.levels[state.h].name,831,39,21,mint)
    text('第 '+state.t+' 步',993,39,18,ink,96)
    ctx.drawImage(el('battle'),18,78,794,631)
    bar(826,78,276,631,'#17263d')
    const x=842
    const tint=state.end?(state.end==='win'?mint:rose):mint
    text(state.end?PrismReplay.reason[state.end]:read('mode'),x,116,24,tint)
    text(read('position')+'　/　'+(state.end||'active'),x,153,15,gray)
    bar(x,179,241,1,'#36516f')
    for (const [k,v,y,color] of [['生命','hp',212,mint],['弹药','ammo',251,'#ffdf89'],['左塔 / 右塔','towers',290,rose]]) {
      text(k,x,y,15,gray)
      text(read(v),994,y,21,color,90)
    }
    bar(x,316,241,1,'#36516f')
    text(read('mA')+'　'+read('mB'),x,351,15,ink)
    text(read('lock'),x,384,15,state.axis?rose:gray)
    bar(x,412,241,1,'#36516f')
    text('命中记录',x,444,16,mint)
    const rows=Array.from(el('hits').children)
    rows.forEach((row,i)=>text(row.textContent,x,481+i*31,16,ink))
    bar(x,609,241,1,'#36516f')
    text('最近事件',x,638,14,gray)
    text(read('event'),x,674,15,ink,242)
    text('WebGL 2      /      100 ms 每步      /      '+session.pressed+' 个输入',23,730,13,gray,530,500)
    text('战场记录　 /　 '+String(state.t).padStart(3,'0')+'  步',933,730,13,gray,165)
    c.toBlob(blob=>{
      if (!blob) { notify('未能生成战场图，请重试。',true);return }
      download(name+'.png',blob)
      notify('已请求下载 '+name+'.png')
    },'image/png')
  }
  root.PrismCapture={download,frame}
})(globalThis)
