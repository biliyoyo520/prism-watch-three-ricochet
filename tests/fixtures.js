/* Fixed test vectors, hand-written checkpoints and timing windows.
   No route, map or output is imported from the submission. */
(function (root) {
  'use strict'
  const all=[]
  const add=(group,name,h,to,orders,fixed,setup={})=>{
    const n=1+all.filter(c=>c.group===group).length
    all.push({group,id:group+'-'+String(n).padStart(2,'0'),name,h,to,orders,fixed,setup})
  }
  const a={0:'A',5:'A',10:'I',15:'D',20:'D',25:'W',30:'D',35:'D',45:'I'}
  const b={0:'A',3:'A',6:'I',16:'W',22:'I',26:'D',29:'D',32:'D',35:'DQ',36:'I',42:'I'}
  const firstHit=[[14,0,0]], twoHits=[[14,0,0],[48,1,0]]
  const winLog=[[10,0,1],[26,0,0],[40,1,1],[46,1,0]]
  const lossLog=[[10,0,1],[40,1,1],[46,1,0]]
  const light={end:'win',hp:2,ammo:10,b:[0,0],log:twoHits}
  const relay={end:'relay',hp:2,ammo:10,b:[0,1],log:firstHit}
  const dual={end:'win',hp:2,ammo:4,b:[0,0],log:winLog}
  const loss={end:'hit',hp:0,ammo:4,b:[1,0],log:lossLog}

  add('R1','初始上射 · 第二子步遇墙',1,1,{0:'I'},{
    0:{ammo:11,f:6,bolts:[[5,7,0,-1,0]]},1:{ammo:11,bolts:[],log:[]}
  })
  add('R1','三种独立冷却 · 拒绝重按与边界恢复',1,10,
    {0:'AIQDIQ',1:'DIQ',2:'D',5:'QK',6:'KQ',9:'Q',10:'Q'},{
      0:{x:4,z:7,m:2,f:6,q:10,a:-1,ammo:11},2:{x:5,m:4},
      5:{ammo:11,q:10},6:{ammo:10,f:12},9:{a:-1},10:{a:1,q:20}
    })
  add('R1','撞墙不占冷却 · 同步改向',1,3,{0:'W',2:'WA'},{2:{x:4,z:6,m:4}})
  add('R1','越界与不同射向 · 先射后移',1,8,{0:'JA',2:'A',4:'A',6:'LA',8:'A'},{
    0:{x:0,bolts:[[1,0,-1,0,0]]},1:{bolts:[]},2:{x:0,m:2},6:{bolts:[[0,0,1,0,0]]}
  },{x:1,z:0})
  add('R1','B 镜与相邻墙都不可通行',2,14,{0:'W',2:'D',4:'W',6:'D',8:'W',10:'D',12:'W',14:'D'},{
    0:{x:1,z:5,m:0},2:{x:1,m:0},14:{x:1,z:5,m:0}
  },{x:1,z:5})
  for (const [label,x,z] of [['A 镜',3,5],['中继站',5,3],['左塔',1,2]]) {
    const key=label==='中继站'?'S':'W'
    add('R1',label+' 禁止进入',2,1,{0:key},{0:{x,z,m:0}},{x,z})
  }
  add('R1','已毁塔让出通路',2,1,{0:'W'},{0:{x:1,z:1,m:2}},{x:1,z:2,b:[0,2]})
  add('R1','空弹仍可走位转镜',2,2,{0:'IAQ',2:'SI'},{
    0:{x:4,a:-1,ammo:0,f:0,q:10},2:{x:4,z:8,ammo:0,bolts:[]}
  },{ammo:0})
  add('R1','非法输入无副作用',1,1,{0:['','i','AA',null,7,{},' ','N','P','🏁']},{
    0:{x:5,z:7,m:0,f:0,q:0,ammo:12,a:1}
  })
  add('R1','启动接口、非法关卡与多局隔离',1,0,{},{})

  add('R2','借光 · 提前转镜满血过关',1,48,{...a,46:'Q'},{
    10:{x:3,z:7,bolts:[[3,7,0,-1,0]]},
    13:{bolts:[[2,2,-1,0,1]]},14:{log:firstHit,b:[0,1]},
    45:{x:7,z:6,bolts:[[7,6,0,-1,0]]},
    46:{a:-1,bolts:[[7,4,0,-1,0]]},47:{bolts:[[7,2,1,0,1]]},48:light
  })
  add('R2','教学直射消耗光弹但无法破盾',1,1,{0:'I'},{1:{ammo:11,b:[1,1],log:[],bolts:[]}},{x:1,z:4})
  add('R2','第六次折射保留，第七次立即移除',1,1,{},{
    1:{bolts:[[2,2,-1,0,6]]}
  },{bolts:[[3,3,0,-1,5],[7,3,0,-1,6]]})
  add('R2','两弹同格 · 前弹破塔后后弹穿过',1,1,{},{
    1:{log:[[1,0,0]],b:[0,1],bolts:[[2,2,1,0,1]]}
  },{bolts:[[1,3,0,-1,1],[0,2,1,0,1]]})
  for (const sign of [1,-1]) {
    const suffix=sign===1?'╲':'╱'
    const incoming=[[3,3,0,-1,0],[3,1,0,1,0],[2,2,1,0,0],[4,2,-1,0,0]]
    const left=[2,2,-1,0,1],right=[4,2,1,0,1],down=[3,3,0,1,1],up=[3,1,0,-1,1]
    add('R2','同一子步四向入镜 '+suffix,1,1,{},{
      1:{bolts:sign===1?[left,right,down,up]:[right,left,up,down]}
    },{a:sign,bolts:incoming})
  }

  add('R3','晚一步转镜 · 右塔幸存',1,48,{...a,47:'Q'},{
    45:{x:7,z:6},46:{a:1,bolts:[[7,4,0,-1,0]]},
    47:{a:-1,bolts:[[7,2,-1,0,1]]},48:relay
  })
  for (let t=36;t<=48;t++) {
    const orders={...a,[t]:(a[t]||'')+'Q'}
    add('R3','A 镜窗口 · t='+t,1,48,orders,{48:t<=46?light:relay})
  }
  add('R3','先中中继 · 同子步停止后弹',1,1,{},{
    1:{end:'relay',bolts:[[1,3,0,-1,1]],b:[1,0],log:[]}
  },{b:[1,0],bolts:[[5,3,0,-1,0],[1,3,0,-1,1]]})
  add('R3','两次移动分子步 · 后弹先到中继',1,1,{},{
    1:{end:'relay',bolts:[[1,3,0,-1,1]],b:[1,0],log:[]}
  },{b:[1,0],bolts:[[1,4,0,-1,1],[5,3,0,-1,0]]})
  add('R3','第 180 步 · 最后一塔先于误伤、打击及超时',1,180,{},{
    180:{end:'win',hp:1,axis:'x',lock:5,b:[0,0],log:[[180,0,0]],bolts:[[5,3,0,-1,0]]}
  },{t:179,hp:1,b:[1,0],axis:'x',lock:5,bolts:[[1,3,0,-1,1],[5,3,0,-1,0]]})
  add('R4','双折 · 四次破盾',2,46,b,{
    9:{bolts:[[1,3,0,-1,2]]},10:{b:[1,2],log:[[10,0,1]]},
    22:{ammo:6,x:3,z:6},23:{bolts:[[3,4,-1,0,1]]},24:{bolts:[[1,4,0,-1,2]]},
    26:{b:[0,2]},35:{x:7,z:6,a:-1,m:37,q:45},40:{hp:2,b:[0,1]},46:dual
  })
  add('R4','主关直射、仅一次反射均无效',2,1,{},{
    1:{b:[2,2],bolts:[],log:[]}
  },{bolts:[[1,3,0,-1,0],[9,3,0,-1,1]]})
  add('R4','一发多次反射只扣一点',2,1,{},{
    1:{b:[1,2],bolts:[],log:[[1,0,1]]}
  },{bolts:[[1,2,0,-1,5]]})
  for (let at=12;at<=25;at++) {
    const orders={...b}
    delete orders[22]
    orders[at]=(at===16?'W':'')+'I'
    const victory=at>=22
    const to=victory?46:80
    const expected=victory?{...dual,log:[[10,0,1],[at+4,0,0],[40,1,1],[46,1,0]]}:loss
    add('R4','第二发窗口 · t='+at,2,to,orders,{[to]:expected})
  }
  for (const [t,dz] of [[11,-1],[12,1],[23,1],[24,-1],[35,-1],[36,1]]) {
    add('R4','B 镜到达时换向 · 第 '+t+' 步',2,t,{},{
      [t]:{bolts:[[1,4+dz,0,dz,2]]}
    },{t:t-1,bolts:[[2,4,-1,0,1]]})
  }
  add('R5','教学只开一枪 · 第 60 步损毁',1,60,{0:'I'},{
    1:{ammo:11,bolts:[]},20:{axis:'z',lock:7},30:{hp:1,axis:'',lock:7},
    50:{axis:'x',lock:5},60:{hp:0,ammo:11,b:[1,1],end:'hit',log:[]}
  })
  add('R5','第二发早一步 · 左塔余一，第 80 步损毁',2,80,{...b,21:'I',22:''},{
    14:{axis:'z',lock:7},16:{z:6,lock:7},20:{hp:2,axis:''},
    23:{bolts:[[1,4,0,1,2]]},24:{bolts:[[1,6,0,1,2]]},26:{b:[1,2]},
    34:{axis:'x',lock:6},35:{x:7,lock:6},40:{hp:2,axis:''},
    60:{hp:1},74:{axis:'x',lock:7},80:loss
  })
  add('R5','打击前一步离开 · 回避成功',2,20,{19:'W'},{
    14:{axis:'z',lock:7},19:{z:6,lock:7},20:{hp:2,axis:'',lock:7}
  })
  add('R5','打击同号才移动 · 已受伤',2,21,{20:'W'},{20:{z:6,hp:1,axis:''}})
  add('R5','离开又折返 · 锁定不跟随',1,30,{21:'W',29:'S'},{
    21:{z:6,lock:7},29:{z:7,lock:7},30:{hp:1,axis:''}
  })
  add('R5','六轮避让 · 180 步满血超时',1,180,{25:'W',55:'A',85:'S',115:'D',145:'W',175:'A'},{
    180:{x:4,z:6,hp:2,axis:'',lock:5,end:'time'}
  })
  add('R5','打击优先于超时',2,180,{},{
    180:{end:'hit',hp:0,axis:'',lock:7}
  },{t:179,hp:1,axis:'z',lock:7})
  add('R5','弹药耗尽后仍可继续走位',2,50,{0:'K',6:'K',12:'K',16:'W',18:'K',24:'K',30:'K',35:'D',36:'K',42:'K',48:'IQD'},{
    42:{ammo:0},48:{ammo:0,x:7,a:-1,f:48,hp:2},50:{end:'',hp:2}
  })
  function seal(obj) {
    if (obj && typeof obj==='object') {
      Object.freeze(obj)
      Object.values(obj).forEach(seal)
    }
  }
  seal(all)
  if (typeof module!=='undefined' && module.exports) module.exports=all
  else root.PrismFixtures=all
})(globalThis)
