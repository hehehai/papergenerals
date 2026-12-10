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
      title: t({
        zh: "有新版本啦",
        en: "A new version is here",
        ja: "新しいバージョンがあります",
      }),
      text: t({
        zh: "刷新一下，就是最新的纸上谈兵。",
        en: "Refresh to get the newest Paper Generals.",
        ja: "再読み込みすると最新の Paper Generals に更新されます。",
      }),
      refresh: t({ zh: "刷新一下", en: "Refresh", ja: "再読み込み" }),
      later: t({ zh: "等会儿", en: "Later", ja: "あとで" }),
    },
    offline: {
      badge: t({ zh: "离线中", en: "Offline", ja: "オフライン" }),
      note: t({
        zh: "没有网络：人机对战和学下棋照常能玩。",
        en: "No internet: you can still play the computer and take lessons.",
        ja: "オフライン中：AI 対戦とルール学習はそのまま遊べます。",
      }),
      close: t({ zh: "知道了", en: "Got it", ja: "わかりました" }),
      needsNet: t({
        zh: "这里要联网才能用，连上网再试试吧。",
        en: "This needs the internet. Try again once you’re back online.",
        ja: "この機能にはインターネット接続が必要です。接続してからもう一度お試しください。",
      }),
      room: {
        title: t({
          zh: "房间要联网",
          en: "Rooms need the internet",
          ja: "ルーム対局には通信が必要です",
        }),
        text: t({
          zh: "和朋友对战要连上网。没网的时候，先和电脑下一盘，或者跟小老师学下棋吧！",
          en: "Playing a friend needs the internet. Until you’re back online, play the computer or take a lesson!",
          ja: "友達との対局にはインターネット接続が必要です。オフラインの間は AI 対戦やルール学習をお楽しみください。",
        }),
        retry: t({ zh: "再试一次", en: "Try again", ja: "もう一度試す" }),
      },
      create: t({
        zh: "开房间要联网，先和电脑下一盘吧。",
        en: "Opening a room needs the internet — play the computer for now.",
        ja: "ルーム作成には通信が必要です。今は AI 対戦をお楽しみください。",
      }),
      signIn: t({
        zh: "登录和注册要联网。不登录也能和电脑下棋、学下棋。",
        en: "Signing in needs the internet. You can play the computer and take lessons without an account.",
        ja: "ログイン・新規登録には通信が必要です。アカウントなしでも AI 対戦やルール学習は遊べます。",
      }),
      polish: t({
        zh: "AI 润色要联网，你画的棋子已经存在这台设备上。",
        en: "AI touch-ups need the internet. Your drawing is kept on this device.",
        ja: "AI 仕上げには通信が必要です。描いた駒はこの端末に保存されています。",
      }),
    },
    install: {
      button: t({
        zh: "安装到桌面",
        en: "Install the app",
        ja: "アプリをインストール",
      }),
      buttonPhone: t({
        zh: "添加到主屏幕",
        en: "Add to Home Screen",
        ja: "ホーム画面に追加",
      }),
      hint: t({
        zh: "像 App 一样从桌面打开，没网也能和电脑下棋",
        en: "Open it like an app — and play the computer even offline",
        ja: "アプリのようにすぐ開けて、オフラインでも AI 対戦が遊べます",
      }),
      done: t({ zh: "装好啦！", en: "Installed!", ja: "追加できました！" }),
      ios: {
        title: t({
          zh: "添加到主屏幕",
          en: "Add to Home Screen",
          ja: "ホーム画面に追加",
        }),
        step1: t({
          zh: "点 Safari 下面（iPad 在上面）的「分享」按钮",
          en: "Tap Safari’s Share button (at the bottom; at the top on iPad)",
          ja: "Safari の下（iPad は上）にある「共有」ボタンをタップ",
        }),
        step2: t({
          zh: "往下找到「添加到主屏幕」",
          en: "Scroll down and tap “Add to Home Screen”",
          ja: "下にスクロールして「ホーム画面に追加」をタップ",
        }),
        step3: t({
          zh: "点右上角「添加」，桌面上就有纸上谈兵啦",
          en: "Tap “Add” — Paper Generals is now on your Home Screen",
          ja: "右上の「追加」をタップするとホーム画面にアイコンが並びます",
        }),
        ok: t({ zh: "知道了", en: "Got it", ja: "わかりました" }),
      },
    },
    about: {
      title: t({
        zh: "装到桌面 · 版本",
        en: "Install · Version",
        ja: "インストール · バージョン",
      }),
      version: insert(
        t({
          zh: "版本 {{version}}",
          en: "Version {{version}}",
          ja: "バージョン {{version}}",
        })
      ),
      offline: t({
        zh: "装好以后，没网也能打开：人机对战、学下棋（看过的课和配音）照常能用。",
        en: "Once installed it opens without the internet too: the computer and the lessons you’ve opened (with their voices) keep working.",
        ja: "ホーム画面に追加すると、オフラインでも AI 対戦や一度開いた学習ページが使えます。",
      }),
      clear: t({
        zh: "清除缓存并重新载入",
        en: "Clear the cache and reload",
        ja: "キャッシュを削除して再読み込み",
      }),
      clearTitle: t({
        zh: "清除缓存？",
        en: "Clear the cache?",
        ja: "キャッシュを削除しますか？",
      }),
      clearText: t({
        zh: "离线用的文件和配音会删掉，页面从网上重新下载。存档、设置和账号都不受影响。",
        en: "The files and voices kept for offline use are removed and the page downloads again. Saved games, settings and your account stay.",
        ja: "オフライン用ファイルと音声キャッシュを削除し、最新データを読み込み直します。対局記録・設定・アカウントは消えません。",
      }),
      clearYes: t({
        zh: "清除并重新载入",
        en: "Clear and reload",
        ja: "削除して再読み込み",
      }),
    },
    offlinePage: {
      title: t({
        zh: "哎呀，断网啦",
        en: "Oops, you’re offline",
        ja: "オフラインになっています",
      }),
      text: t({
        zh: "这一页要联网才能打开。不过别担心：人机对战和学下棋没网也能玩！",
        en: "This page needs the internet. But don’t worry — you can still play the computer and take lessons!",
        ja: "このページを開くにはインターネット接続が必要です。AI 対戦やルール学習はオフラインでも遊べます！",
      }),
      ai: t({
        zh: "和电脑下一盘",
        en: "Play the computer",
        ja: "AI と対局する",
      }),
      learn: t({ zh: "去学下棋", en: "Learn to play", ja: "ルールを学ぶ" }),
      retry: t({ zh: "再试一次", en: "Try again", ja: "もう一度試す" }),
    },
  },
} satisfies Dictionary;

export default pwaContent;
