# 账号邮件的样式

验证码、重置密码、登录链接这几封邮件（`packages/email/src/templates/auth/`）用的是网站的笔记本纸风格：方格纸背景、`纸上谈兵` 字标、胶带贴住的纸卡片、手写标题加红铅笔下划线、角色贴纸（验证码=猫头鹰、重置密码=小马、登录链接=孔雀女王）、验证码写在一张张纸条上、红色铅笔斜线按钮。

- 颜色、字体、圆角：`templates/auth/theme.ts`（取自 `apps/web/src/components/doodle/doodle.css`）。
- 图片在 `apps/web/public/images/email/`，由这里的 `assets.html` 截出来：
  `CHROME=<chromium 路径> node docs/design/email/make-assets.mjs`（需要能 import `playwright-core`，见 docs/性能.md；字标用 Google Fonts，要联网）。
  邮件里的图片地址是线上的 `https://papergenerals.com/images/email/…`，**改了图片要先部署**，已发出去的邮件也会跟着变，所以尽量只加不改。
- 手写字体从 Google Fonts 加载：Apple Mail / iOS 邮件能显示；Gmail、Outlook 不加载网页字体，会退到楷体 / 系统字体，布局不变。胶带的倾斜、阴影在不支持的客户端里会变平，不影响阅读。
- 预览：`BASE_URL=http://localhost:3020 pnpm --filter @papergenerals/email previews <目录>` 把每封邮件的中英文都渲染成 HTML（本地要有服务提供 `/images/email/`，开发服务器或 `python3 -m http.server -d apps/web/public` 都行）。截图见 `docs/screenshots/email/`。
- 纯文本版本（`render(…, { plainText: true })`）一起发送；验证码在纯文本里是连在一起的 6 位数字。
