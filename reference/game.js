/* Desktop control layer. A step is an integer and the timer is never the source of a hit. */
(function () {
  'use strict'
  const $=id=>document.getElementById(id)
  const set=(id,value)=>{ if ($(id).textContent!==String(value)) $(id).textContent=value }
  const pad=t=>String(t).padStart(3,'0')
  const write=(text,bad=false)=>{
    set('notice',text)
    $('notice').classList.toggle('error',bad)
  }
  function fail(error) {
    $('fault').hidden=false
    set('fault','场景无法运行。请确认已完整解压并启用 WebGL 2，再重新载入。'+error.message)
  }
  $('fault').hidden=false
  try { main() } catch (error) { fail(error) }

  function main() {
    const {Session,seek,decode,demonstration,reason,mirror,axisName,maxBytes}=PrismReplay
    const arena=PrismArena.mount($('battle'))
    let run,active=false,paused=false,practice=false,busy=false,lost=false
    let label='',clock=performance.now(),fraction=0
    const state=()=>run.state
    const complete=()=>run.finished
    const cooldown=(id,deadline,empty=false)=>{
      const left=Math.max(0,deadline-state().t)
      set(id,empty?'无弹':left?'冷却 '+left:'就绪')
      $(id).classList.toggle('busy',left>0||empty)
    }
    function dashboard() {
      const s=state(), level=PrismMaps.levels[s.h]
      $('easy').setAttribute('aria-pressed',String(s.h===1))
      $('hard').setAttribute('aria-pressed',String(s.h===2))
      set('hp',s.hp+' / 2')
      set('ammo',s.ammo)
      set('towers',s.b.join(' / '))
      set('tick',pad(s.t))
      set('goal',s.h===1?'借光 · 单次反射':'双折 · 两次反射')
      set('objective',s.h===1?
        '每塔需要 1 发反射弹。移动到 A 镜下方朝上射击，避开金色中继站。':
        '每塔需要 2 发双折弹。先瞄准 A 镜，再借 B 镜换向。保护金色中继站。')
      set('position','位置 ('+s.x+','+s.z+')')
      set('mA','A '+mirror(s.a)+' 手动')
      const period=PrismMaps.mirrorPeriod
      set('mB',s.h===1?'双镜同步':'B '+mirror(PrismRules.autoMirror(s.t))+' · '+(period-s.t%period)+' 步后转')
      const wait=level.sweep-s.t%level.sweep
      const strike=run.effects.find(e=>e.type==='sweep' && e.t===s.t)
      let danger=s.axis?'锁定'+axisName(s)+'　'+wait+' 步后打击':
        '距锁定 '+(Math.floor(s.t/level.sweep)%2?'列':'行')+' 还有 '+(wait-level.warn)+' 步'
      if (strike) danger=axisName(strike)+(strike.hit?' · 被击中 −1':' · 成功避开')
      if (s.end && !strike) danger=reason[s.end]+' · 战场已锁定'
      set('lock',danger)
      $('lock').classList.toggle('warn',!!s.axis || !!strike?.hit || !!s.end && s.end!=='win')
      cooldown('moveCD',s.m)
      cooldown('fireCD',s.f,!s.ammo)
      cooldown('turnCD',s.q)
      $('battle').setAttribute('aria-label',level.name+'，第 '+s.t+' 步，车在 '+s.x+'，'+s.z+
        '，生命 '+s.hp+'，弹药 '+s.ammo+'，左右塔 '+s.b.join(' 和 ')+'，'+danger)
    }
    function banner() {
      const s=state(), source=!!run.source
      let tone='', mode=practice?'单步':'实时', hint=''
      if (s.end) {
        mode=s.end==='win'?'胜利':'失败'
        tone=s.end==='win'?'good':'bad'
        hint=reason[s.end]+' · 第 '+s.t+' 步 · 命中 '+s.log.length+' 发　R 重开'
      } else if (complete()) {
        mode='回放结束'
        hint='已到记录末尾 · R 重开'
      } else if (paused) {
        mode='暂停'
        hint='时间已冻结 · P 继续，R 重开'
      } else if (source) {
        mode=practice?'单步回放':'回放'
        hint=label+' · '+(practice?'N / M 推进':'按输入重新演算')
      } else if (!active) {
        mode='待命'
        hint=practice?'先操作，再按 N 走 1 步或 M 走 5 步。':'按移动、射击或转镜开始。可先勾选单步。'
      } else {
        const current=run.inputs.at(-1)?.[0]===s.t
        hint=current?run.feedback:practice?'单步练习 · N 走 1 步，M 走 5 步。':
          s.axis?'预警线已固定，请在打击前离开。':'移动、开火、转镜可同时操作。'
        if (current && run.blocked) tone='bad'
      }
      set('mode',mode)
      set('hint',hint)
      $('strip').dataset.tone=tone
      $('resume').hidden=!paused||complete()
      $('practice').checked=practice
      $('practice').disabled=busy || active && !complete() && !source
      $('pause').disabled=busy || !active || complete()
      set('pause',paused?'继续 P':'暂停 P')
      $('one').disabled=$('five').disabled=busy || !practice || complete() || paused
      $('replay').disabled=busy || !source && !run.pressed && !s.t
      for (const id of ['demo','easy','hard','load','restart','save','photo','import']) $(id).disabled=busy
      for (const button of document.querySelectorAll('button[data-key]')) {
        button.disabled=busy || paused || complete() || source
      }
    }
    function list(id,rows,empty) {
      const parent=$(id)
      const items=(rows.length?rows:[empty]).map(text=>{
        const li=document.createElement('li')
        if (!rows.length) li.className='empty'
        li.textContent=text
        return li
      })
      parent.replaceChildren(...items)
    }
    function log() {
      const s=state()
      list('hits',s.log.map(([t,index,hp])=>pad(t)+' '+(index?'右':'左')+' · 余 '+hp),'还未击穿护盾')
      const last=run.notes.at(-1)
      set('event',last?pad(last[0])+'　'+last[1]:'命中后显示步号、目标和剩余耐久。')
      set('inputs',run.inputs.map(([t,k])=>pad(t)+' '+k).join('　') || '尚无战斗输入')
      set('travel','剩余 '+((PrismMaps.limit-s.t)/10).toFixed(1)+' 秒')
      $('elapsed').value=s.t
      const recent=run.inputs.slice(-5).map(([time,keys])=>{
        const chip=document.createElement('span')
        const step=document.createElement('small')
        step.textContent=pad(time)
        chip.append(step,document.createTextNode(keys))
        return chip
      })
      $('recent').replaceChildren(...(recent.length?recent:['步号和按键会按操作顺序显示。']))
      const notes=$('notes')
      const follow=notes.scrollHeight-notes.scrollTop-notes.clientHeight<8
      list('notes',run.notes.map(([t,text])=>pad(t)+'　'+text),'等待首个动作')
      if (follow || !s.t) notes.scrollTop=notes.scrollHeight
      $('seek').max=run.source?.until||0
      $('seek').value=run.source?s.t:0
      $('seek').disabled=busy || !run.source || !run.source.until
      $('back').disabled=$('seek').disabled || !s.t
      $('next').disabled=$('seek').disabled || complete()
      set('at',run.source?pad(s.t)+' / '+pad(run.source.until):'选择回放')
    }
    function draw() {
      if (lost) return
      dashboard()
      banner()
      log()
      arena.render(run)
    }
    function resetClock() { clock=performance.now();fraction=0 }
    function create(h,record=null,title='') {
      if (busy) return
      run=record?seek(record):new Session(h)
      label=title
      paused=false
      active=!!record
      if (!record) $('route').value=h===1?'light':'dual'
      write('')
      draw()
      resetClock()
    }
    function jump(t) {
      if (busy || !run.source) return
      run=seek(run.source,t)
      paused=false
      practice=true
      active=true
      resetClock()
      draw()
    }
    function sync() {
      const now=performance.now(), delta=now-clock
      clock=now
      if (!active || paused || practice || busy || complete() || lost) return
      fraction+=delta
      const n=Math.floor(fraction/PrismMaps.stepMs)
      if (n>0) {
        fraction-=n*PrismMaps.stepMs
        run.step(n)
        draw()
      }
    }
    function loop() {
      sync()
      if (!lost) requestAnimationFrame(loop)
    }
    function pauseIfLive() {
      sync()
      if (active && !complete() && !practice && !paused) {
        paused=true
        draw()
      }
    }
    function handle(key) {
      if (busy || lost || $('manual').open) return
      sync()
      if (key==='R') { create(state().h);return }
      if (complete()) return
      if (key==='P') {
        if (active) {
          paused=!paused
          clock=performance.now()
          draw()
        }
        return
      }
      if (paused) return
      if (key==='N' || key==='M') {
        if (practice) {
          active=true
          run.step(key==='N'?1:5)
          draw()
        }
        return
      }
      if (run.source) return
      if (!active) { active=true;resetClock() }
      run.send(key)
      draw()
    }
    const top=()=>window.scrollTo({top:0,behavior:'instant'})
    function play(name) {
      const route=PrismRoutes[name]
      $('route').value=name
      create(route.level,demonstration(route),route.title)
      top()
    }
    function filename() {
      const s=state()
      return 'prism-'+s.h+'-'+pad(s.t)+'-'+(s.end||'active')
    }
    for (const [id,keys] of [['move','WASD'],['fire','IJKL']]) {
      for (let i=0;i<keys.length;i++) {
        const button=document.createElement('button')
        button.dataset.key=keys[i]
        button.textContent=keys[i]+'↑←↓→'[i]
        button.setAttribute('aria-label',(id==='move'?'移动':'射击')+'上左下右'[i]+' '+keys[i])
        $(id).append(button)
      }
    }
    for (const button of document.querySelectorAll('button[data-key]')) {
      button.onclick=()=>handle(button.dataset.key)
    }
    for (const [id,key] of Object.entries({one:'N',five:'M',pause:'P',resume:'P',restart:'R'})) {
      $(id).onclick=()=>handle(key)
    }
    for (const [name,route] of Object.entries(PrismRoutes)) {
      $('route').append(new Option(route.title,name))
    }
    $('easy').onclick=()=>create(1)
    $('hard').onclick=()=>create(2)
    $('practice').onchange=()=>{
      const checked=$('practice').checked
      sync()
      practice=checked
      resetClock()
      draw()
    }
    $('demo').onclick=()=>play(state().h===1?'light':'dual')
    $('load').onclick=()=>play($('route').value)
    $('replay').onclick=()=>{
      sync()
      const rec=run.source||run.record()
      create(rec.level,rec,'本局回放')
      top()
    }
    $('back').onclick=()=>jump(state().t-1)
    $('next').onclick=()=>jump(state().t+1)
    $('seek').oninput=()=>jump(Number($('seek').value))
    $('help').onclick=()=>{ pauseIfLive();$('manual').showModal() }
    $('close').onclick=()=>$('manual').close()
    $('review').onclick=()=>{
      pauseIfLive()
      $('archive').focus({preventScroll:true})
      $('archive').scrollIntoView({block:'start'})
    }
    $('return').onclick=top
    $('save').onclick=()=>{
      sync()
      const blob=new Blob([JSON.stringify(run.record(),null,2)+'\n'],{type:'application/json'})
      const name=filename()+'.json'
      PrismCapture.download(name,blob)
      write('已请求下载 '+name)
    }
    $('photo').onclick=()=>{
      sync()
      try {
        arena.render(run)
        PrismCapture.frame(filename(),run,write)
      } catch { write('战场图生成失败，请重试。',true) }
    }
    $('import').onclick=()=>{ pauseIfLive();$('file').click() }
    $('file').onchange=async()=>{
      const file=$('file').files[0]
      if (!file || busy) return
      pauseIfLive()
      busy=true
      draw()
      try {
        if (file.size>maxBytes) throw new Error('文件超过 32 KiB')
        const rec=decode(await file.text())
        busy=false
        create(rec.level,rec,'载入回放')
        write('已验证记录，终止步号 '+rec.until+'。')
        top()
      } catch (e) {
        write('载入失败，已保留原局。'+e.message,true)
      } finally {
        busy=false
        $('file').value=''
        draw()
      }
    }
    document.addEventListener('keydown',e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || $('manual').open) return
      const arrows={ArrowUp:'I',ArrowLeft:'J',ArrowDown:'K',ArrowRight:'L'}
      if (e.target.tagName==='SELECT' && e.key.length>1) return
      if (e.target.type==='range' && Object.hasOwn(arrows,e.key)) return
      const key=arrows[e.key]||e.key.toUpperCase()
      if (key.length!==1 || !'WASDIJKLQRPNM'.includes(key)) return
      e.preventDefault()
      if (!e.repeat) handle(key)
    })
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) pauseIfLive() })
    $('battle').addEventListener('webglcontextlost',()=>{
      lost=true
      fail(new Error('图形上下文已丢失。'))
    })
    new ResizeObserver(()=>{ if (run && !lost) arena.render(run) }).observe($('dock'))
    create(1)
    $('fault').hidden=true
    requestAnimationFrame(loop)
  }
})()
