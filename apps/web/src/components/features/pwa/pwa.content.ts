import { type Dictionary, insert, t } from "intlayer";

/**
 * The installable app (PWA): the 「有新版本啦」 banner, offline notes,
 * 「安装到桌面」 and its iPhone guide, the about page's version box, and the
 * offline page (`offlinePage`: written into /offline.html by plugins/pwa.ts).
 */
const pwaContent = {
  key: "pwa",
  content: {
    update: {
      title: t({ zh: "有新版本啦", en: "A new version is here" }),
      text: t({
        zh: "刷新一下，就是最新的纸上谈兵。",
        en: "Refresh to get the newest Paper Generals.",
      }),
      refresh: t({ zh: "刷新一下", en: "Refresh" }),
      later: t({ zh: "等会儿", en: "Later" }),
    },
    offline: {
      badge: t({ zh: "离线中", en: "Offline" }),
      note: t({
        zh: "没有网络：人机对战和学下棋照常能玩。",
        en: "No internet: you can still play the computer and take lessons.",
      }),
      close: t({ zh: "知道了", en: "Got it" }),
      needsNet: t({
        zh: "这里要联网才能用，连上网再试试吧。",
        en: "This needs the internet. Try again once you’re back online.",
      }),
      room: {
        title: t({ zh: "房间要联网", en: "Rooms need the internet" }),
        text: t({
          zh: "和朋友对战要连上网。没网的时候，先和电脑下一盘，或者跟小老师学下棋吧！",
          en: "Playing a friend needs the internet. Until you’re back online, play the computer or take a lesson!",
        }),
        retry: t({ zh: "再试一次", en: "Try again" }),
      },
      create: t({
        zh: "开房间要联网，先和电脑下一盘吧。",
        en: "Opening a room needs the internet — play the computer for now.",
      }),
      signIn: t({
        zh: "登录和注册要联网。不登录也能和电脑下棋、学下棋。",
        en: "Signing in needs the internet. You can play the computer and take lessons without an account.",
      }),
      polish: t({
        zh: "AI 润色要联网，你画的棋子已经存在这台设备上。",
        en: "AI touch-ups need the internet. Your drawing is kept on this device.",
      }),
    },
    install: {
      button: t({ zh: "安装到桌面", en: "Install the app" }),
      buttonPhone: t({ zh: "添加到主屏幕", en: "Add to Home Screen" }),
      hint: t({
        zh: "像 App 一样从桌面打开，没网也能和电脑下棋",
        en: "Open it like an app — and play the computer even offline",
      }),
      done: t({ zh: "装好啦！", en: "Installed!" }),
      ios: {
        title: t({ zh: "添加到主屏幕", en: "Add to Home Screen" }),
        step1: t({
          zh: "点 Safari 下面（iPad 在上面）的「分享」按钮",
          en: "Tap Safari’s Share button (at the bottom; at the top on iPad)",
        }),
        step2: t({
          zh: "往下找到「添加到主屏幕」",
          en: "Scroll down and tap “Add to Home Screen”",
        }),
        step3: t({
          zh: "点右上角「添加」，桌面上就有纸上谈兵啦",
          en: "Tap “Add” — Paper Generals is now on your Home Screen",
        }),
        ok: t({ zh: "知道了", en: "Got it" }),
      },
    },
    about: {
      title: t({ zh: "装到桌面 · 版本", en: "Install · Version" }),
      version: insert(t({ zh: "版本 {{version}}", en: "Version {{version}}" })),
      offline: t({
        zh: "装好以后，没网也能打开：人机对战、学下棋（看过的课和配音）照常能用。",
        en: "Once installed it opens without the internet too: the computer and the lessons you’ve opened (with their voices) keep working.",
      }),
      clear: t({ zh: "清除缓存并重新载入", en: "Clear the cache and reload" }),
      clearTitle: t({ zh: "清除缓存？", en: "Clear the cache?" }),
      clearText: t({
        zh: "离线用的文件和配音会删掉，页面从网上重新下载。存档、设置和账号都不受影响。",
        en: "The files and voices kept for offline use are removed and the page downloads again. Saved games, settings and your account stay.",
      }),
      clearYes: t({ zh: "清除并重新载入", en: "Clear and reload" }),
    },
    offlinePage: {
      title: t({ zh: "哎呀，断网啦", en: "Oops, you’re offline" }),
      text: t({
        zh: "这一页要联网才能打开。不过别担心：人机对战和学下棋没网也能玩！",
        en: "This page needs the internet. But don’t worry — you can still play the computer and take lessons!",
      }),
      ai: t({ zh: "和电脑下一盘", en: "Play the computer" }),
      learn: t({ zh: "去学下棋", en: "Learn to play" }),
      retry: t({ zh: "再试一次", en: "Try again" }),
    },
  },
} satisfies Dictionary;

export default pwaContent;
