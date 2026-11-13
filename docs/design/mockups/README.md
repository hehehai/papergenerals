# 原型图源文件

`00~06-*.html` 是 `docs/design/img/` 里那几张分场景草图的 HTML 源码（rough.js 手绘风）。

- `doodles.js`：手绘组件库——棋子卡通角色 `piece(g, type, side)`（兵、猫头鹰帅、蜜蜂仕、小象、小马、小车、小火炮；设计稿里的兵还是早期的蘑菇造型，网站上已改成橡果兵）、表情、底座、太阳 / 彩虹 / 鲸鱼等装饰，以及 `data-r` 手绘边框。
- `style.css`：方格 / 横线笔记本纸背景、纸张颗粒、便签、胶带等样式。
- `vendor/`：只提交了 `rough.js`；字体（LongCang / MaShanZheng / ZCOOLKuaiLe）和 three.js 体积大没提交，本地查看时从 `@fontsource/*`、`three` 复制即可。
