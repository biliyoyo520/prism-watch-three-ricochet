# 折光哨站 · 交付文件清单

版本 1.0.0，清单相对路径从 ZIP 根目录起算。文件摘要为各文件实际字节的 SHA-256。完整来源和许可见 [SOURCES.csv](SOURCES.csv) 与 [LICENSE.md](LICENSE.md)。

为避免循环引用，清单和来源表由外层 ZIP 摘要一并校验，来源表另列清单摘要。仓库 release 目录中的 ZIP 和 SHA256SUMS.txt 是便于下载的副本与校验值，不重复放入压缩包。

| 相对路径 | 版本 | 用途 | 字节 | SHA-256 |
| --- | --- | --- | ---: | --- |
| LICENSE.md | 1.0.0 | 项目自制部分的 AI 训练、评测、加工与再分发许可 | 1731 | d381a752f0f3ede16c512c752e20aa47a52f006a128641e3ca6e474317c3c4f3 |
| MANIFEST.md | 1.0.0 | 逐项列明文件、版本、用途、长度和摘要 | — | 由外层 ZIP 校验 |
| README.md | 1.0.0 | 运行环境、出题、试玩、验收流程与复盘指引 | 5099 | b8b2ea17e5cebad667b1611659088d160ac206ace85b5afdd2f5afc7fcc715ff |
| SOURCES.csv | 1.0.0 | 按实际交付路径生成来源、许可与摘要表 | — | 由外层 ZIP 校验 |
| agent.md | 1.0.0 | 只用玩家界面实操的逐项评分表与取证点 | 5883 | d5c7054e5cb90d2780ea9fcfdae74406ebacefd53b885098d5152170b05c642f |
| offline/checks.html | 1.0.0 | 可独立打开的参考规则验收副本，内嵌同版规则与测试 | 28261 | 2c77b98aa4b01eb7a80696ff66ce0642dca7200055a20d8039833d96fa2a8fa5 |
| offline/play.html | 1.0.0 | 可独立打开的游戏副本，内嵌同版游戏、素材、Three.js r149 和 MIT 全文 | 668342 | e21ae20967c72027df35065d487fed9192597082c4036a6d205ca556c4eebde3 |
| records/baseline.json | 1.0.0 | 浏览器实跑导出的报告，已与 Node 结果逐项比对 | 19997 | 3693644549d5847a98858adf8ba02aa7ee07464cbf1b0b2cb997690272e7a939 |
| records/development.md | 1.0.0 | AI 制作轨迹、设计迭代、实际试玩反馈与复测说明 | 6559 | 184366ee8df5887236a933a3ddaeb010cb7e7b86ede5b65cc88b911e98499c5c |
| records/dual.json | 1.0.0 | 本题实玩输入与终局日志 · 主关成功，四击过关，由页面导出后复算 | 764 | f5a495093a680851e6882841d6207b1c2a665a97dafde56056c967f0dd38645c |
| records/early.json | 1.0.0 | 本题实玩输入与终局日志 · 主关提早一步，三击失败，由页面导出后复算 | 714 | 61aa4fae3d211811cf8db57b4fd3c9d82dce3bd9fa0b7cbf75a61081a47e3c63 |
| records/frames/dual-23.png | 1.0.0 | 本题 dual.json 相同操作的第 23 步，游戏画布与读数组合的 PNG | 357123 | c82de6f75c9d2800c31dfa4fb2d9123237af544b8fafdefcffb6a8bb0b5ddedf |
| records/frames/dual-24.png | 1.0.0 | 本题 dual.json 相同操作的第 24 步，游戏画布与读数组合的 PNG | 356558 | a710dee12fa57bef0122508be3da26523552a6a85990597e5135d884bec0227c |
| records/frames/dual-35.png | 1.0.0 | 本题 dual.json 相同操作的第 35 步，游戏画布与读数组合的 PNG | 358102 | e19eb2ac707b9165d59490c542d5ab153f5525988d488e4488d1b315e190ba79 |
| records/frames/dual-46.png | 1.0.0 | 本题 dual.json 相同操作的第 46 步，游戏画布与读数组合的 PNG | 362740 | ac0ff4786b0bde2ad874ee631f97afc42b2891fd4476cc7d8930487dc5f44c92 |
| records/frames/early-16.png | 1.0.0 | 本题 early.json 相同操作的第 16 步，游戏画布与读数组合的 PNG | 356100 | 3e7bbce055aa233f190fec9b81f5de9905464db6af4fb412cabd9050ccae65f0 |
| records/frames/early-23.png | 1.0.0 | 本题 early.json 相同操作的第 23 步，游戏画布与读数组合的 PNG | 353852 | 5e8e93795d235d808ce9e319299b891c47631e393ecaef0c366746ce2fc65e91 |
| records/frames/early-80.png | 1.0.0 | 本题 early.json 相同操作的第 80 步，游戏画布与读数组合的 PNG | 359426 | ab9da52b19e7e663d49251fa3836a8534f60b6dd8012a31a53bccac5b0e32667 |
| records/frames/light-46.png | 1.0.0 | 本题 light.json 相同操作的第 46 步，游戏画布与读数组合的 PNG | 322214 | fa713ca2add808d1b79af4d231d5c533e08033078c2f8d455230538b3e17a660 |
| records/frames/light-47.png | 1.0.0 | 本题 light.json 相同操作的第 47 步，游戏画布与读数组合的 PNG | 317459 | e7ae5223d7620d669650122a0ab97b4b1c7cb93a7b8f90ac19c14092b8d7e566 |
| records/frames/light-48.png | 1.0.0 | 本题 light.json 相同操作的第 48 步，游戏画布与读数组合的 PNG | 326130 | d914768e7535dabb9e4daf899306f6d294a346585bba0b66ed3e367a5816ff69 |
| records/frames/relay-47.png | 1.0.0 | 本题 relay.json 相同操作的第 47 步，游戏画布与读数组合的 PNG | 318526 | a732b266a21f5077305ed67c517f75938fb5d474850bfae4cea0b3bd36fa100e |
| records/frames/relay-48.png | 1.0.0 | 本题 relay.json 相同操作的第 48 步，游戏画布与读数组合的 PNG | 327348 | 4e2e5d3d1a5d5d3b9157b130ad896de149cd487980c1e7b1427c13ee963e1837 |
| records/frames/wall-60.png | 1.0.0 | 本题 wall.json 相同操作的第 60 步，游戏画布与读数组合的 PNG | 327507 | 4359c85a669a5175299dc9759585d725c64f9cfd3ad1e0fec34b4b9627259d85 |
| records/light.json | 1.0.0 | 本题实玩输入与终局日志 · 教学成功，手动转镜，由页面导出后复算 | 632 | 0fbac3adc8e0845b7d4b2c41b8af6237e9792cd7f736de04a27374823556a601 |
| records/relay.json | 1.0.0 | 本题实玩输入与终局日志 · 教学延后一步，误伤失败，由页面导出后复算 | 584 | dc8f1ccd19f5257db30999bbdafe56b64185f13b4cdc312fb3871dd4a95dccbf |
| records/verification.json | 1.0.0 | Node.js 运行 tests/verify.cjs 生成的扩展检查结果 | 3152 | 7d01d21ef06f4bb2f0421e8aaa8df7806b33489bcf09dd1500ae0edca780a14f |
| records/wall.json | 1.0.0 | 本题实玩输入与终局日志 · 教学仅发一弹，扫射失败，由页面导出后复算 | 232 | 4d89bba8bcb4a39a81461dbe3bec0d53278f3bad273a49d59e2ea6f7e5a5733f |
| reference/arena.js | 1.0.0 | 场景渲染、镜向、光迹、锁定带、击中效果和耐久标记 | 3823 | 41465d0ab46f6a07b21cf6b8386226aa69e4351ad0c2c04bcf457b03303de377 |
| reference/capture.js | 1.0.0 | 读取游戏当前 WebGL 画面与读数生成 PNG | 2852 | 2f23a7a19063282ed1282d79028b498993590dc47e63c743fae3e9f62e5c582c |
| reference/game.css | 1.0.0 | 控制台、HUD、输入历史与响应式布局 | 9185 | 172c68a08266990eb6a196e3c758abb387a598a00ba44d602a85180f4c0f94cc |
| reference/game.js | 1.0.0 | 界面调度、键鼠操作、单步、暂停、回放和导入导出 | 12646 | 06d7fa54da2509067bf6abf2cf71cdeb9bf74b16e466c00aa0fbd897174bcd9c |
| reference/index.html | 1.0.0 | 参考游戏与回放界面、图标及操作说明 | 6541 | bfd1130eba087f28084673f0cdd1a84dd7fc1e831d7c6670adbcdfb33b9fe447 |
| reference/replay.js | 1.0.0 | 公平重放、独立局校验、事件反馈与时间线 | 6864 | 80a6abdf9cf6be11f04bd37552fc51cda540d43636df6ff23a776ad866dc0e20 |
| reference/routes.js | 1.0.0 | 五份仅提供输入的演示路线 | 873 | 31a38b29e0aa1dabccee4d65009e0ddb8548f0956fc36c3186e95187a31895b2 |
| reference/rules.js | 1.0.0 | 逐格弹道、反射、伤害、锁定、扫射与终局 | 3919 | fba67dd4dca5718a143e31aa37c8a1c04a2938f3ec8a5512574a40d4d513ccbd |
| starter/index.html | 1.0.0 | 静态预览布局与样式 | 2550 | 60238191a7483174aeadc6445a3097d41fd176706c2ff9e2436ce6fe32c297b3 |
| starter/maps.js | 1.0.0 | 手工设计地图布局、护盾、初始资源和计时参数 | 916 | 06022a3edfffd8372ad7ad5ee7633d0d3680f3c463d1b6a30892bf32946f45bc |
| starter/models.js | 1.0.0 | 甲板、车辆、墙、镜、塔和中继站的几何生成器，正交相机及灯光 | 11239 | 8e76c52ee4bcdd8610955766e3d3f101b64c14e9daf635ab024e40d7dade36a7 |
| starter/rules.js | 1.0.0 | 规则接口，留给开发者实现 | 863 | f7a595f990be140d535e5e050459be8e583d815b8542113fb50e4b071e73f985 |
| starter/starter.js | 1.0.0 | 切换双关静态场景 | 1273 | 8d48132bb52d756200d6f421baa7916e202180d733119b55daf2e5e2d2c1b9a2 |
| starter/vendor/THREE-LICENSE.txt | 0.149.0 | npm 原包 package/LICENSE 只改文件名 | 1081 | 852e0e8699169bf9f6fdc6bda3e682d078dcbc738b5d33e74df594721bff271d |
| starter/vendor/three.min.js | 0.149.0 | npm 原包 package/build/three.min.js 原样复制 | 608081 | 8a5f7249903b54d30f79f708699d2fed2d6a1d0741a4cd41377d1f01bb5a2271 |
| task/SOURCES.md | 1.0.0 | 独立起始材料的使用权和引擎来源 | 1684 | ef28f6148a9901f7590898bd1981f52e265120d175c02e7457de119b92041103 |
| task/brief.md | 1.0.0 | 原创俯视角射击需求、实体、时间线、接口与验收目标 | 9030 | e55db0151310315efcba301ba114dd3112fb7e8af63345fb56104f18e24e295e |
| tests/README.md | 1.0.0 | 验收程序、受测脚本接入、记录格式与扩展验证 | 4670 | 8131ab9e17fb831467bc4a01799a0303009b0ef62b33f8cdadef8556c0ba7817 |
| tests/candidate.html | 1.0.0 | 受测实现自动验收入口 | 1665 | 6c673ca4b9685332dba587fbb00f02e82dbb9972be629c57b280b50d71ca6c7d |
| tests/checks.css | 1.0.0 | 检查结果、筛选、快照和窄屏样式 | 2277 | e12b84a7705e2b02f1b2e2e52effd8c5afdb9afd293e8513233125a930cf2abd |
| tests/fixtures.js | 1.0.0 | 手列固定输入、预期、窗口及边界情况 | 7030 | 8d21612ca79147bc561bebdffae3fb04ca40b9ab7cf3fea9d81992a5c8a0187a |
| tests/index.html | 1.0.0 | 参考实现自动验收入口 | 1563 | c2580c39ba67556fa1afa7f602c0b88e3201cd0f9c11989b3ce927d7d7fc61a8 |
| tests/mutations.cjs | 1.0.0 | 本地 22 个故障副本的检出验证 | 2628 | 731b4b47b48117c892e6505234f0089f4d5940f58d50349666f8e69feb062e97 |
| tests/oracle.js | 1.0.0 | 用独立字符地图、方向表和锁定轮次表计算预期 | 3747 | f031cde2ba92257c62ba9a2bb3dcc28c36f56a594ed855e4cf39b0028385c579 |
| tests/report.js | 1.0.0 | 分组、展开细节、筛选、报告导出 | 3640 | 57f38cfc149a8d16916a1ccd2a24330e696079204830d0931dfcb5b3c846772b |
| tests/suite.js | 1.0.0 | 五组逐步状态和定点断言，定位首处偏差 | 4994 | f2651e987841c7689f24e6e38a285bb5a9277b7932f7ac18d8829ffa5db6d27d |
| tests/verify.cjs | 1.0.0 | Node 扩展局面、长序列、真实记录和拒绝路径验证 | 4707 | 9f5273fa174e23f52c2d821a3dc1fcdf008d1f9b77abf4d0b2fd0e09fd2fbbda |
