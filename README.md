# 生日网站（环节 1–6）

## 运行
- 本地：在本文件夹执行 `python3 -m http.server 8080`，打开 http://localhost:8080
- Netlify：把整个文件夹拖到 https://app.netlify.com/drop（无需构建）。所有文件名均为英文/数字（避免中文名在解压或部署时乱码）。
- 调试：`index.html?part6` 直接进入环节 6；`index.html?medal=狮子座` 直接看星座项链。
- 算法测试：`node tests/algorithm.test.js`

## 流程
1 封面「我们的五年」→ 2 自转地球（程序生成）+ 文案 → ↓ → 两张合照（照片下方标注“最早的合照 / 2022年4月”与“最近的合照 / 2026年10月”）→ ENTER → 3 「你的21岁，我参与了多少？」→ 微信年度回顾（进入前预加载，wrapped/ 最后一页下箭头触发下一环节）→ 4 成就勋章「六出海浪」→ ENTER → 5 盲盒 → 有线耳机 → Claim → 6 THE FLOWER ZODIAC（开场文字 → 视频 → … → 星座项链 → 续写缘分 → 合照）

## 音乐 / 音效
- Dance With Me：进站即播，环节 6 的视频开始播放时淡出（assets/dance-with-me.mp3）
- Babylon：从花卡展示起播放到最后（assets/bgm-babylon.mp3）
- 点击音效：assets/sfx-click.mp3，所有按钮 / 花卡 / 盲盒 / 勋章共用

## 常改位置
- 星座项链路径：`js/medal-data.js`（assets/medals/aries.png … pisces.png）
- 项链位置/大小：`js/flower-data.js` 的 `medalLayout`
- 微信回顾：`wrapped/index.html`（只在最后一页加了下箭头按钮）
