/* A recording is data only. Replaying a recording always starts from a new model. */
(function (root) {
  'use strict'
  const node = typeof module !== 'undefined' && module.exports
  const rules = node ? require('./rules.js') : root.PrismRules
  const maps = node ? require('../starter/maps.js') : root.PrismMaps
  const fmt = 'prism-watch/1'
  const maxBytes = 32768
  const keyLimit = 1024
  const validKey = key => typeof key==='string' && /^[WASDIJKLQ]$/.test(key)
  const cell = (x,z) => '('+x+','+z+')'
  const axisName = e => (e.axis==='z'?'行 z=':'列 x=')+e.lock
  const direction = key => '上左下右'['WASDIJKL'.indexOf(key)%4]
  const tower = n => n===0?'左塔':'右塔'
  const mirror = n => n===1?'╲':'╱'
  const reason = {win:'双塔清除',relay:'中继站被击中',hit:'巡逻车损毁',time:'时间耗尽'}
  const verdict = s => ({
    end:s.end, hp:s.hp, ammo:s.ammo, towers:s.b.slice(), log:s.log.map(row=>row.slice())
  })

  class Session {
    constructor(level, source=null) {
      this.state=rules.start(level)
      this.source=source
      this.order=0
      this.inputs=[]
      this.pressed=0
      this.aim=0
      this.effects=[]
      this.notes=[]
      this.feedback=''
      this.blocked=false
      this.inject()
    }
    get finished() {
      return !!this.state.end || !!this.source && this.state.t>=this.source.until
    }
    note(message) {
      this.notes.push([this.state.t,message])
    }
    effect(event) {
      this.effects.push({...event,t:this.state.t})
    }
    inject() {
      if (!this.source || this.state.end) return
      const row = this.source.inputs[this.order]
      if (!row || row[0]!==this.state.t) return
      for (const k of row[1]) this.apply(k)
      this.order++
    }
    send(key) {
      if (this.source || this.finished || !validKey(key)) return false
      return this.apply(key)
    }
    apply(key) {
      if (this.pressed>=keyLimit) {
        this.feedback='已达本局按键上限，请重开'
        this.blocked=true
        return false
      }
      const s=this.state
      this.pressed++
      const tail=this.inputs.at(-1)
      if (tail && tail[0]===s.t) tail[1]+=key
      else this.inputs.push([s.t,key])
      const ok=rules.act(s,key)
      const move='WASD'.includes(key)
      const fire='IJKL'.includes(key)
      this.blocked=!ok
      if (!ok) {
        const cd=(move?s.m:fire?s.f:s.q)-s.t
        this.feedback=key+' · '+(fire&&!s.ammo?'弹药用尽':cd>0?'冷却还剩 '+cd+' 步':'前方无法通行')
      } else if (move) {
        this.feedback=key+' · 向'+direction(key)+'移至 '+cell(s.x,s.z)
      } else if (fire) {
        this.aim='IJKL'.indexOf(key)
        this.feedback=key+' · 从 '+cell(s.x,s.z)+' 向'+direction(key)+'开火'
        this.effect({type:'fire',x:s.x,z:s.z})
      } else {
        this.feedback='Q · A 镜已转为 '+mirror(s.a)
      }
      this.note(this.feedback)
      return ok
    }
    describe(e) {
      const s=this.state
      if (e.type==='lock') return '锁定'+axisName(e)
      if (e.type==='sweep') return axisName(e)+(e.hit?' · 扫中，生命剩 '+s.hp:' · 躲避成功')
      if (e.type!=='flight' || e.at===null) return ''
      if (e.at==='wall') return '光弹撞墙 '+cell(e.x,e.z)
      if (e.at==='edge') return '光弹飞出边界'
      if (e.at==='relay') return '误伤金色中继站'
      if (typeof e.at==='number') return tower(e.at)+(e.penetrated?'被命中':'护盾挡下直射或反射不足的光弹')
      if (e.expired) return '反射超过 6 次，光弹消散'
      const [dx,dz]=e.direction
      return e.at+' 镜 '+cell(e.x,e.z)+' · 第 '+e.reflections+' 折，向'+(dx===1?'右':dx===-1?'左':dz===1?'下':'上')
    }
    step(count=1) {
      const s=this.state
      for (let i=0; i<count && !this.finished; i++) {
        const events=rules.tick(s)
        this.effects=this.effects.filter(e => s.t-e.t<=5)
        for (const e of events) {
          this.effect(e)
          const line=this.describe(e)
          if (line) this.note(line)
        }
        if (s.end) this.note(reason[s.end])
        this.inject()
      }
      return this
    }
    record() {
      const s=this.state
      return {format:fmt,level:s.h,until:s.t,inputs:this.inputs.map(row=>row.slice()),outcome:verdict(s)}
    }
  }

  // Report fields are compared to a fresh run, never copied into the game.
  function equal(left,right) {
    if (left===right) return true
    if (!left || !right || typeof left!=='object' || typeof right!=='object') return false
    const keys=Object.keys(left)
    return Array.isArray(left)===Array.isArray(right) && keys.length===Object.keys(right).length &&
      keys.every(k=>Object.hasOwn(right,k) && equal(left[k],right[k]))
  }
  function decode(text) {
    if (typeof text!=='string' || text.length>maxBytes || new TextEncoder().encode(text).length>maxBytes)
      throw new Error('记录超过 32 KiB')
    let rec
    try { rec=JSON.parse(text) } catch { throw new Error('JSON 无法解析') }
    if (!rec || rec.format!==fmt || ![1,2].includes(rec.level) ||
        !Number.isInteger(rec.until) || rec.until<0 || rec.until>maps.limit ||
        !Array.isArray(rec.inputs) || rec.inputs.length>maps.limit+1 ||
        Object.keys(rec).some(k=>!['format','level','until','inputs','outcome'].includes(k)))
      throw new Error('记录格式、关卡或终止步号不正确')
    let last=-1, size=0
    for (const row of rec.inputs) {
      if (!Array.isArray(row) || row.length!==2 || !Number.isInteger(row[0]) ||
          row[0]<=last || row[0]>rec.until || typeof row[1]!=='string' || !/^[WASDIJKLQ]+$/.test(row[1]))
        throw new Error('按键必须按步号严格递增，同一步请合并')
      size+=row[1].length
      if (size>keyLimit) throw new Error('记录超过 1024 次按键')
      last=row[0]
    }
    const test=new Session(rec.level,rec).step(rec.until)
    if (test.order!==rec.inputs.length || test.state.t!==rec.until)
      throw new Error('存在终局后的输入或时间')
    const actual=test.record()
    if (Object.hasOwn(rec,'outcome') && !equal(actual.outcome,rec.outcome))
      throw new Error('结果或命中日志与重新演算不符')
    return actual
  }
  function demonstration(route) {
    const src = {level:route.level,inputs:route.inputs,until:maps.limit}
    const session = new Session(src.level,src).step(maps.limit)
    if (session.order!==src.inputs.length) throw new Error('演示包含终局后的输入')
    return session.record()
  }
  function seek(rec,t=0) {
    if (!Number.isInteger(t) || t<0 || t>rec.until) throw new RangeError('超出记录范围')
    return new Session(rec.level,rec).step(t)
  }
  const api={Session,decode,demonstration,seek,reason,mirror,axisName,maxBytes}
  if (node) module.exports=api
  else root.PrismReplay=api
})(globalThis)
