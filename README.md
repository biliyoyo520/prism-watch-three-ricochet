# 折光哨站 · Prism Watch

一题两关的困难级 Three.js 俯视角射击开发评测。驾驶巡逻车避开扫射，让有限的光弹经过反射镜，击穿两座塔的护盾。镜面会在飞行途中换向，提前或推迟 100 毫秒就可能改变结果。

![双折关第 46 步，巡逻车满血，左右塔耐久均归零](records/frames/dual-46.png)

## 先玩一局

1. 将整个 ZIP 解压到普通目录，保留文件结构。若从 Git 仓库获取，源码根目录可以直接使用。请在本机文件管理器中打开 HTML。
2. 桌面 Chrome 或 Edge 启用 WebGL 2，双击 [reference/index.html](reference/index.html)。无需账号、联网、安装、密钥或本地服务。Three.js r149 随工程提供。若提示无法创建场景，检查图形加速、WebGL 2 与解压目录是否完整。
   也可以单独复制 [offline/play.html](offline/play.html) 试玩或 [offline/checks.html](offline/checks.html) 运行参考规则测试。两个文件各自内嵌所需脚本和样式，适合只想取一个文件的评测者。修改源文件、接入受测实现时请用目录版。
3. 选「02 双折」再点「演示」，不勾单步。约 4.6 秒后应在第 46 步满血获胜，剩 4 发，左右塔耐久均为 0。命中记录依次为第 10、26 步左塔，第 40、46 步右塔。按 R 重开，可立即手玩。
4. 点击「回放与取证」，选「双折 · 早一步发射」，点「播放路线」。对比 [第 23 步向下](records/frames/early-23.png) 和 [第 24 步向上](records/frames/dual-24.png)。这次左塔剩 1 点，车会在第 80 步被扫射摧毁。两次播放只差第二发的发射步号。

## 怎么操作

| 目的 | 键盘 | 屏幕操作 |
| --- | --- | --- |
| 移动 | W A S D | 移动盘上、左、下、右 |
| 开火 | I J K L 或四个方向键 | 开火盘上、左、下、右 |
| 改变 A 镜方向 | Q | 同步转动 A 镜 |
| 暂停、继续、重开 | P、P、R | 操作台、暂停浮层、页首重开 |
| 精确走时 | N 一步、M 五步 | 先勾选单步，再用操作台的步进按钮 |

开局首个战斗按键启动实时计时。一次短按只发出一条命令，长按不连发。三类操作各自冷却，允许同一步依次输入。青色环内是车，红色目标为塔，金色为中继，A 紫、B 蓝。明亮圆点表示在途弹，短暂保留的光迹记录刚经过的路径。格号从左上角的 0 开始。看到橙红色带就离开锁定行或列。点问号查看帮助。

## 给出题与验收人员

| 使用场景 | 文件 | 说明 |
| --- | --- | --- |
| 独立发题 | [task/brief.md](task/brief.md)、[starter/index.html](starter/index.html) | 只分发完整的 task 和 starter 两个同级目录。两关初态可预览，三个规则函数待实现，保留引擎许可 |
| 独立打开 | [offline/play.html](offline/play.html)、[offline/checks.html](offline/checks.html) | 参考游戏与规则测试的同版单文件副本，无外部资源请求。不要将这两个文件交给受测者 |
| 参考答案 | [reference/](reference/) 与 [starter/](starter/) | 使用公共模型、初值和本地引擎。规则、渲染和回放单独实现 |
| 参考自检 | [tests/index.html](tests/index.html) | 双击显示 R1–R5 的 66 条结果、首偏差和逐步状态，支持保存 JSON |
| 受测接入 | [tests/candidate.html](tests/candidate.html)、[测试指引](tests/README.md) | 在评测副本中放入完成的 starter。原始空接口按设计为 0 分 |
| 实操评分 | [agent.md](agent.md) | 任务、按键表、截图点位、核分表。每组的规则与实操都通过才给 2 分，10 分通过 |
| 复盘 | [开发和复测记录](records/development.md)、[战场图](records/frames/) | 设计改版、实际 AI 制作步骤、试玩反馈、5 份对局记录、13 幅场景证据 |
| 授权与完整性 | [许可](LICENSE.md)、[清单](MANIFEST.md)、[来源表](SOURCES.csv) | 版本、创作方式、依赖出处、许可范围、逐文件 SHA-256 |

回放按钮把当前局的输入从头再执行。导出得到 JSON，载入时先验算，格式或结果不符将保留原局。回放中用时间线及 −1、+1 定位，定位后进入单步模式。选择另一关、重开、演示或载入有效记录会替换当前局，保留进度请先导出。保存战场图从当步 WebGL 画布及游戏读数生成 PNG，不读取桌面。

## 复验环境

面向支持 WebGL 2 的新版桌面 Chrome 与 Edge。建议视口至少 1024 × 720，窄窗可滚动。游戏和浏览器测试均为相对路径的普通脚本，不使用 CDN 或 ES 模块加载。只做规则扩展验证时可选用 Node.js 22.18.0，在工程根目录运行 `node tests/verify.cjs`。不需要 npm install。实测环境和覆盖范围详见 [记录](records/development.md)。

本题使用 AI 工具原创。唯一第三方运行库为 three 0.149.0，随附 [引擎许可全文](starter/vendor/THREE-LICENSE.txt)。自制内容许可涵盖模型训练、评测、改写、加工及分发，详细条款见 [LICENSE.md](LICENSE.md)。
