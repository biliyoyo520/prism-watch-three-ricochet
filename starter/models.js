/* Prism Watch • geometric kit. This module has no game loop or collision rules. */
(function (root) {
  'use strict'
  const T = root.THREE
  const PI = Math.PI
  const C = {
    ink: 0x0a1428, shell: 0x374963, metal: 0x8190ac, white: 0xebfaff,
    mint: 0x43f9d1, red: 0xff4c63, gold: 0xffc951, A: 0xd7a0ff, B: 0x68cfff
  }
  // One painted deck rather than a separate mesh per floor detail.
  function deck() {
    const canvas = document.createElement('canvas')
    const u = 160
    canvas.width = 12*u
    canvas.height = 10*u
    const c = canvas.getContext('2d')
    const rect = (x,z,w,h,color) => {
      c.fillStyle = color
      c.fillRect(x*u,z*u,w*u,h*u)
    }
    const label = (name,x,z) => {
      c.fillStyle = '#adc7e4'
      c.font = 'bold 36px Consolas, monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(name,x*u,z*u)
    }
    const diamond = (x,z,size,color) => {
      c.save()
      c.translate(x*u,z*u)
      c.rotate(PI/4)
      c.fillStyle = color
      c.fillRect(-size,-size,size*2,size*2)
      c.restore()
    }
    rect(0,0,12,10,'#101d33')
    rect(.47,.47,11.06,9.06,'#54759b')
    rect(.48,.48,11.04,9.04,'#111f36')
    for (let x=0; x<11; x++) {
      label(String(x),x+1,.245)
      rect(.89+x,9.69,.22,.025,'#405476')
      rect(.98+x,9.68,.04,.05,'#89b9e5')
      for (let z=0; z<9; z++) {
        const a = x+.5, b = z+.5
        rect(a+.013,b+.01,.974,.978,'#354b68')
        rect(a+.018,b+.024,.964,.948,(x+z)%2 ? '#202f49':'#24354f')
        rect(a+.078,b+.078,.844,.008,'#2c415f')
        rect(a+.475,b+.494,.05,.012,'#425978')
        rect(a+.494,b+.475,.012,.05,'#425978')
        for (const k of [.1,.89]) rect(a+k,b+.89,.022,.022,'#3f5470')
      }
    }
    for (let z=0; z<9; z++) {
      label(String(z),.233,z+1)
      rect(11.71,.89+z,.025,.22,'#42587a')
      rect(11.7,.98+z,.05,.04,'#89b9e5')
    }
    for (let x=.5; x<12; x++) for (let z=.5; z<10; z++) diamond(x,z,2.2,'#90a9cc')
    for (const x of [.25,11.75]) for (const z of [.24,9.76]) diamond(x,z,10,'#76e3e1')
    for (const x of [1.32,9.32]) {
      for (let k=0; k<9; k++) rect(x+k*.159,9.823,.082,.046,'#485d7f')
    }
    return canvas
  }

  function mount(canvas) {
    if (!T || T.REVISION !== '149') throw new Error('需要随附的 Three.js r149。')
    const context = canvas.getContext('webgl2', {alpha:false, antialias:true, preserveDrawingBuffer:true})
    if (!context) throw new Error('未找到 WebGL 2。')
    T.ColorManagement.legacyMode = false
    const renderer = new T.WebGLRenderer({canvas, context, antialias:true})
    renderer.setClearColor(0x0b1528)
    renderer.outputEncoding = T.sRGBEncoding
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-6.2,6.2,4.925,-4.925,.1,65)
    camera.position.set(5,22,12.6)
    camera.lookAt(5,0,4)
    scene.add(new T.HemisphereLight(0xe4f0ff,0xa0b5da,.88))
    const key = new T.DirectionalLight(0xfff5dc,.78)
    key.position.set(-5,12,7)
    scene.add(key)
    const rim = new T.DirectionalLight(0x8dd7ff,.36)
    rim.position.set(7,4,-5)
    scene.add(rim)
    const geometries = new Map(), materials = new Map()
    const cache = (map,k,make) => {
      if (!map.has(k)) map.set(k,make())
      return map.get(k)
    }
    const shape = (k,make) => cache(geometries,k,make)
    const mat = (color,lit,opacity=1) => cache(materials,[color,lit,opacity].join('/'),() => {
      const type = lit ? T.MeshLambertMaterial : T.MeshBasicMaterial
      return new type({color,opacity,transparent:opacity<1,depthWrite:opacity>=1})
    })
    function put(group,object,x=0,y=0,z=0) {
      object.position.set(x,y,z)
      group.add(object)
      return object
    }
    const group = (parent,x,y,z) => put(parent,new T.Group(),x,y,z)
    function mesh(parent,g,m,x,y,z,w,h,d) {
      const obj = put(parent,new T.Mesh(g,m),x,y,z)
      obj.scale.set(w,h,d)
      return obj
    }
    const boxGeometry = shape('cube',() => new T.BoxGeometry())
    const planeGeometry = shape('plane',() => new T.PlaneGeometry())
    function box(parent,x,y,z,w,h,d,color,lit=true,opacity=1) {
      return mesh(parent,boxGeometry,mat(color,lit,opacity),x,y,z,w,h,d)
    }
    function cap(parent,x,y,z,r,h,color,n=12,lit=true) {
      const g = shape('tube'+n,() => new T.CylinderGeometry(1,1,1,n))
      return mesh(parent,g,mat(color,lit),x,y,z,r,h,r)
    }
    function ring(parent,x,y,z,r,border,color,opacity=1,segments=40) {
      const g = shape('ring'+[r,border,segments],() => new T.RingGeometry(r-border,r,segments))
      const m = put(parent,new T.Mesh(g,mat(color,false,opacity)),x,y,z)
      m.rotation.x = -PI/2
      return m
    }
    function panel(parent,x,y,z,w,d,name,paint) {
      const m = cache(materials,'panel'+name,() => {
        const texture = new T.CanvasTexture(paint())
        texture.encoding = T.sRGBEncoding
        texture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy())
        return new T.MeshBasicMaterial({map:texture,alphaTest:.1})
      })
      const plane = mesh(parent,planeGeometry,m,x,y,z,w,d,1)
      plane.rotation.x = -PI/2
      return plane
    }
    const emblem = (parent,letter,x,y,z,color,size) =>
      panel(parent,x,y,z,size,size,letter,() => {
        const p = document.createElement('canvas')
        p.width = p.height = 128
        const c = p.getContext('2d')
        c.fillStyle = '#0a1428'
        c.fillRect(0,0,128,128)
        c.fillStyle = '#'+color.toString(16).padStart(6,'0')
        c.fillRect(6,6,116,116)
        c.fillStyle = '#081325'
        c.font = '900 101px Arial, sans-serif'
        c.textAlign = 'center'
        c.fillText(letter,64,100)
        return p
      })
    function shadow(parent,w=.86,d=.84) {
      box(parent,.04,.012,.058,w,.015,d,0x050a13,false,.54)
    }
    const base = group(scene)
    box(base,5,-.19,4,12.05,.33,10.06,0x304665)
    panel(base,5,0,4,12,10,'deck',deck)
    for (const x of [-.08,10.08]) {
      box(base,x,-.15,9.035,1.2,.055,.02,0x56bac5,false)
    }
    function wall(parent,[x,z]) {
      const g = group(parent,x,0,z)
      shadow(g,.93,.95)
      box(g,0,.135,0,.91,.26,.88,0x101a2b)
      box(g,0,.29,0,.85,.12,.8,0x50627f)
      box(g,0,.36,0,.7,.045,.65,0x293853)
      for (let k=-1; k<=1; k++) {
        const stripe = box(g,k*.19,.39,0,.09,.019,.35,0x7d8ca5,false)
        stripe.rotation.y = .4
      }
      for (const r of [-1,1]) box(g,.33*r,.205,.44,.11,.056,.02,C.gold,false)
      return g
    }
    function vehicle() {
      const g = group(scene)
      shadow(g,.71,.76)
      ring(g,0,.027,0,.486,.025,C.mint,.84)
      for (const k of [-1,1]) {
        box(g,.272*k,.13,0,.175,.2,.685,C.ink)
        for (const z of [-.23,0,.23]) box(g,.27*k,.248,z,.16,.07,.168,0x347388)
        box(g,.262*k,.294,-.19,.114,.03,.214,C.white,false)
        box(g,.26*k,.291,.23,.1,.043,.114,C.mint,false)
      }
      box(g,0,.18,0,.405,.23,.59,0x21b3a5)
      box(g,0,.315,0,.396,.083,.466,C.mint,false)
      const aim = group(g,0,.36,0)
      cap(aim,0,.02,0,.215,.1,0x0c455f,8)
      box(aim,0,.092,-.198,.138,.101,.509,0xd3ffff)
      box(aim,0,.095,-.383,.167,.11,.115,C.mint,false)
      cap(aim,0,.135,0,.145,.09,0xeaffff,8)
      box(aim,0,.187,.024,.177,.024,.069,C.ink,false)
      box(aim,0,.207,-.064,.055,.024,.057,C.mint,false)
      g.aim = aim
      return g
    }
    function mirror(parent,[x,z],type) {
      const g = group(parent,x,0,z)
      const color = C[type]
      shadow(g)
      cap(g,0,.074,0,.47,.12,0x0c1830,8)
      cap(g,0,.14,0,.405,.04,type==='A'?0x392859:0x133b60,8)
      ring(g,0,.169,0,.429,.027,color,.94,8)
      const pane = group(g,0,.233,0)
      box(pane,0,0,0,.211,.218,.94,C.ink)
      box(pane,0,.118,0,.134,.05,.97,color,false)
      box(pane,0,.152,0,.05,.02,.78,C.white,false)
      for (const k of [-1,1]) {
        cap(pane,0,.025,.443*k,.099,.272,color,8,false)
        cap(pane,0,.17,.443*k,.055,.026,C.ink,8)
      }
      pane.rotation.y = PI/4
      g.pane = pane
      g.label = emblem(g,type,-.369,.435,.409,color,.343)
      return g
    }
    function tower(parent,[x,z],armor) {
      const g = group(parent,x,0,z)
      const live = group(g)
      const wreck = group(g)
      shadow(g,.89,.86)
      cap(live,0,.078,0,.469,.136,0x521d36,8)
      cap(live,0,.17,0,.41,.09,C.red,8,false)
      cap(live,0,.289,0,.364,.194,0x8e233e,8)
      cap(live,0,.418,0,.306,.138,0xeb4c55,6)
      cap(live,0,.5,0,.213,.063,0x661527,6)
      ring(live,0,.54,0,.165,.045,0xffc7b1)
      cap(live,0,.558,0,.084,.03,C.white,12,false)
      for (const k of [-1,1]) {
        box(live,.325*k,.35,0,.124,.23,.414,0x8e3142)
        box(live,.325*k,.48,0,.079,.03,.32,0xff8f84,false)
      }
      ring(live,0,.023,0,.528,.027,0xff656b,.86,8)
      box(live,0,.221,.466,.574,.058,.167,C.ink,false)
      const pips = []
      for (let i=0; i<armor; i++) {
        const w = .492/armor
        pips.push(box(live,(i-(armor-1)/2)*w,.26,.467,w-.036,.034,.105,0xff9f86,false))
      }
      cap(wreck,0,.033,0,.359,.04,0x182338,8)
      ring(wreck,0,.061,0,.381,.043,0x557090,.83,8)
      for (const k of [-1,1]) box(wreck,0,.068,0,.06,.025,.412,0x8094ac,false).rotation.y = k*PI/4
      wreck.visible = false
      return {live,wreck,pips}
    }
    function relay(parent,[x,z]) {
      const g = group(parent,x,0,z)
      shadow(g,.81,.81)
      cap(g,0,.073,0,.485,.117,0x534032,8)
      cap(g,0,.156,0,.408,.082,0x97683c,8)
      cap(g,0,.209,0,.35,.043,0x47332e,8)
      ring(g,0,.236,0,.381,.026,C.gold)
      const crystal = shape('gem',() => new T.OctahedronGeometry(.294))
      mesh(g,crystal,mat(C.gold,true),0,.41,0,1.05,1.2,1.05)
      for (const k of [-1,1]) {
        box(g,.417*k,.27,0,.062,.36,.226,C.gold,false)
        box(g,0,.27,.417*k,.226,.36,.062,C.gold,false)
      }
      box(g,0,.753,0,.147,.024,.147,0xfff5bc,false).rotation.y=PI/4
      return g
    }
    const scenery = group(scene)
    function layout(level,walls) {
      scenery.clear()
      return {
        walls:walls.map(p => wall(scenery,p)),
        towers:level.towers.map(p => tower(scenery,p,level.armor)),
        relay:relay(scenery,level.relay),
        A:level.A.map(p => mirror(scenery,p,'A')),
        B:level.B.map(p => mirror(scenery,p,'B'))
      }
    }
    function render() {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!(w && h)) return
      const pixel = Math.min(2,window.devicePixelRatio || 1,2000/w)
      const cw = Math.round(w*pixel), ch = Math.round(h*pixel)
      if (canvas.width!==cw || canvas.height!==ch) {
        renderer.setSize(cw,ch,false)
        camera.right = Math.max(6.16,4.92*w/h)
        camera.top = Math.max(4.92,6.16*h/w)
        camera.left = -camera.right
        camera.bottom = -camera.top
        camera.updateProjectionMatrix()
      }
      renderer.render(scene,camera)
    }
    function dispose() {
      for (const g of geometries.values()) g.dispose()
      for (const m of materials.values()) {
        if (m.map) m.map.dispose()
        m.dispose()
      }
      renderer.dispose()
    }
    return {scene, camera, renderer, layout, vehicle, box, ring, cap, group, render, dispose, colors:C}
  }
  root.PrismModels = {mount}
})(globalThis)
