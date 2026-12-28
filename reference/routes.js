/* Demonstrations are ordinary input streams. No state, hits or results are supplied. */
(function (root) {
  'use strict'
  const teaching = [[0,'A'],[5,'A'],[10,'I'],[15,'D'],[20,'D'],[25,'W'],[30,'D'],[35,'D'],[45,'I']]
  const double = n => [[0,'A'],[3,'A'],[6,'I'],[16,'W'],[n,'I'],[26,'D'],[29,'D'],[32,'D'],[35,'DQ'],[36,'I'],[42,'I']]
  const routes = {
    light: {title:'借光 · 提前转镜',level:1,inputs:[...teaching,[46,'Q']]},
    relay: {title:'借光 · 晚一步转镜',level:1,inputs:[...teaching,[47,'Q']]},
    wall:  {title:'借光 · 撞墙后留守',level:1,inputs:[[0,'I']]},
    dual:  {title:'双折 · 等待换向',level:2,inputs:double(22)},
    early: {title:'双折 · 早一步发射',level:2,inputs:double(21)}
  }
  if (typeof module!=='undefined' && module.exports) module.exports=routes
  else root.PrismRoutes=routes
})(globalThis)
