# 分享卡片（OG 图）

`apps/web/public/images/og.jpg`（1200×630）由这里的 `og.html` 拼出来：两张棋盘截图（中国象棋 / 国际象棋）贴在笔记本纸上，加上抠好的角色贴纸和中英标题。

重新生成：`CHROME=<chromium 路径> node docs/design/og/shot.mjs`，再把 `og.png` 转成 JPEG（质量 88）覆盖 `apps/web/public/images/og.jpg`。
