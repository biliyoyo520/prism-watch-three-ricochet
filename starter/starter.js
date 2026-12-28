/* Static scene only. Connect PrismRules here to begin development. */
(function () {
  'use strict'
  const el = id => document.getElementById(id)
  function failed(e) {
    el('error').hidden = false
    el('error').textContent = '无法显示场景。请确认文件已完整解压且浏览器支持 WebGL 2。' + e.message
  }
  try {
    const view = PrismModels.mount(el('scene'))
    const car = view.vehicle()
    function preview(h) {
      const map = PrismMaps.levels[h]
      const stage = view.layout(map, PrismMaps.wall)
      car.position.set(PrismMaps.spawn[0], 0, PrismMaps.spawn[1])
      el('first').setAttribute('aria-pressed', String(h === 1))
      el('second').setAttribute('aria-pressed', String(h === 2))
      el('info').textContent = map.name + '　·　11 × 9 格　·　' + map.ammo + ' 发　·　' +
        stage.towers.length + ' 座塔　·　' + (stage.A.length + stage.B.length) + ' 面镜　·　静态预览'
      view.render()
    }
    el('first').onclick = () => preview(1)
    el('second').onclick = () => preview(2)
    el('scene').addEventListener('webglcontextlost', () => failed(new Error('请重新载入。')))
    preview(1)
    new ResizeObserver(() => view.render()).observe(el('dock'))
  } catch (e) { failed(e) }
})()
