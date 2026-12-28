/* Scene projection. Every mark is derived from model data or recent physics events. */
(function (root) {
  'use strict'
  const pi = Math.PI
  function mount(canvas) {
    const view = PrismModels.mount(canvas)
    const {group,scene,box,cap,ring,colors:color} = view
    const car = view.vehicle()
    const transient = group(scene)
    let stage, levelId
    function line(axis,n,struck,hit) {
      const row = axis==='z'
      const g = group(transient,row?5:n,.039,row?n:4)
      if (!row) g.rotation.y=pi/2
      const width=row?11:9
      const ink = struck ? hit ? 0xff334d : 0x7edddb : 0xff724e
      box(g,0,0,0,width,.018,.92,ink,false,struck?.37:.25)
      for (const k of [-1,1]) {
        box(g,0,.033,k*.443,width,.028,.031,ink,false)
        for(let i=0;i<2;i++) {
          const x=k*(width/2-.16-.18*i)
          for (const z of [-1,1]) {
            box(g,x,.07,.07*z,.052,.04,.205,ink,false).rotation.y=-k*z*.83
          }
        }
      }
      for (let x=1-width/2;x<width/2;x++) {
        box(g,x,.044,0,.17,.022,.035,ink,false)
      }
    }
    function flight(e,age) {
      const x=(e.x+e.x0)/2, z=(e.z+e.z0)/2
      const w=e.x===e.x0?.066:1.04, d=e.z===e.z0?.066:1.04
      const ink=e.reflections>0?0xc1ff6b:0x5effee
      const strength=[.98,.77,.45,.2][age]
      if (strength && e.at!=='edge') {
        box(transient,x,.49,z,w+.117,.028,d+.117,ink,false,strength*.19)
        box(transient,x,.513,z,w,.049,d,ink,false,strength)
      }
      if (e.at===null || e.at==='edge' || age>4) return
      const deflected=e.at==='A'||e.at==='B'
      if (deflected && age>2) return
      const hue=deflected?color[e.at]:e.at==='relay'?color.red:
        e.penetrated?color.gold:0xff916d
      const x1=e.x, z1=e.z
      const r=deflected?.234+age*.07:.29+age*.064
      ring(transient,x1,.654,z1,r,.048,hue,1-age*.19,deflected?12:24)
      if (!deflected) {
        for (let k=0;k<8;k++) {
          const angle=pi*k/4+.2
          const p=r+.134
          const o=box(transient,x1+Math.sin(angle)*p,.61,z1+Math.cos(angle)*p,
            .044,.063,.165,hue,false,1-age*.21)
          o.rotation.y=angle
        }
      }
    }
    function render(session) {
      const s=session.state
      if (levelId!==s.h) {
        levelId=s.h
        stage=view.layout(PrismMaps.levels[s.h],PrismMaps.wall)
      }
      transient.clear()
      car.position.set(s.x,0,s.z)
      car.aim.rotation.y=session.aim*pi/2
      car.visible=s.hp>0
      for (const a of stage.A) a.pane.rotation.y=s.a*pi/4
      for (const b of stage.B) b.pane.rotation.y=PrismRules.autoMirror(s.t)*pi/4
      for (let i=0;i<2;i++) {
        const {live,wreck,pips}=stage.towers[i]
        live.visible=s.b[i]>0
        wreck.visible=!live.visible
        pips.forEach((p,k)=>{p.visible=k<s.b[i]})
      }
      if (s.axis) line(s.axis,s.lock,false,false)
      for (const e of session.effects) {
        const age=s.t-e.t
        if (e.type==='flight') flight(e,age)
        if (e.type==='fire' && age<2) ring(transient,e.x,.413,e.z,.322+age*.13,.045,color.mint,.63)
        if (e.type==='sweep' && age<2) line(e.axis,e.lock,true,e.hit)
      }
      for (const [x,z,dx,dz,bounces] of s.bolts) {
        const hue=bounces?0xc1ff6b:color.mint
        ring(transient,x,.64,z,.223,.053,hue,.9)
        cap(transient,x,.655,z,.12,.038,0xf5ffff,12,false)
        box(transient,x+dx*.27,.657,z+dz*.27,dx?.14:.062,.038,dz?.14:.062,hue,false)
      }
      if (!s.hp) {
        cap(transient,s.x,.064,s.z,.359,.105,0x423242,8)
        ring(transient,s.x,.144,s.z,.424,.032,color.red)
        for (const k of [-1,1]) {
          box(transient,s.x,.186,s.z,.096,.037,.532,color.red,false).rotation.y=k*pi/4
        }
      }
      view.render()
    }
    return {render,dispose:view.dispose}
  }
  root.PrismArena={mount}
})(globalThis)
