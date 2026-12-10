import { type Dictionary, insert, t } from "intlayer";

/**
 * API errors in the page's language (lib/orpc.ts `getErrorMessage`).
 * `codes` = `data.code` of our own errors (APP_ERROR_CODES in
 * @papergenerals/common), `http` = oRPC status codes as a fallback.
 */
const appErrorsContent = {
  key: "app-errors",
  content: {
    codes: {
      missing_identity: t({
        zh: "身份信息丢失了，请刷新页面再试",
        en: "We lost track of who you are. Please refresh the page.",
        ja: "ユーザー情報が確認できなくなりました。ページを再読み込みしてください。",
      }),
      room_rate_limited: t({
        zh: "开房间太频繁啦，歇一分钟再来吧",
        en: "That’s a lot of rooms! Take a minute’s break and try again.",
        ja: "ルームの作成が続いています。1分ほど待ってからもう一度お試しください。",
      }),
      room_codes_exhausted: t({
        zh: "房间号用完啦，请重试",
        en: "We ran out of room codes. Please try again.",
        ja: "ルーム番号の空きがありません。もう一度お試しください。",
      }),
      too_many_waiting_rooms: insert(
        t({
          zh: "你已经有 {{limit}} 个房间在等人了，先去那边看看吧",
          en: "You already have {{limit}} rooms waiting for an opponent — check on those first.",
          ja: "すでに対局相手を待っているルームが {{limit}} 件あります。先にそちらをご確認ください。",
        })
      ),
      game_in_progress: t({
        zh: "你还有一局没下完，先把那一盘下完吧",
        en: "You still have a game in progress — finish it first.",
        ja: "対局中のゲームが残っています。先にそちらを終えてください。",
      }),
      feedback_not_found: t({
        zh: "反馈不存在或已被删除",
        en: "This feedback doesn’t exist or was deleted",
        ja: "フィードバックが見つからないか、すでに削除されています",
      }),
      feedback_locked: t({
        zh: "只有待处理的反馈可以修改",
        en: "Only feedback that’s still pending can be edited",
        ja: "対応待ちのフィードバックのみ編集できます",
      }),
      ai_bad_image: t({
        zh: "图片格式不对",
        en: "That picture’s format doesn’t work",
        ja: "対応していない画像形式です",
      }),
      ai_image_too_large: t({
        zh: "图片太大了",
        en: "That picture is too big",
        ja: "画像サイズが大きすぎます",
      }),
      ai_busy: t({
        zh: "上一张还在画呢，等它画完再来～",
        en: "Still painting the last one — wait for it to finish~",
        ja: "前のイラストを描いているところです。仕上がってからもう一度お試しください。",
      }),
      ai_quota: insert(
        t({
          zh: "今天的 AI 润色次数用完啦（每天 {{limit}} 次），明天再来～",
          en: "You’ve used all of today’s AI touch-ups ({{limit}} a day). Come back tomorrow~",
          ja: "本日のAI仕上げ回数を使い切りました（1日{{limit}}回まで）。明日またお試しください。",
        })
      ),
      ai_global_cap: t({
        zh: "今天全站的 AI 润色名额用完啦，明天再来～",
        en: "The AI artist is all booked up for today. Come back tomorrow~",
        ja: "本日のAI仕上げ枠がいっぱいになりました。明日またお試しください。",
      }),
      ai_unavailable: t({
        zh: "AI 润色暂时用不了，请稍后再试",
        en: "AI touch-up isn’t available right now. Please try again later.",
        ja: "AI仕上げは現在ご利用いただけません。しばらくしてからもう一度お試しください。",
      }),
      ai_rate_limited: t({
        zh: "AI 画师忙不过来啦，请一分钟后再试",
        en: "The AI artist is swamped! Try again in a minute.",
        ja: "AI絵師が少し混み合っています。1分ほど待ってからもう一度お試しください。",
      }),
      ai_failed: t({
        zh: "AI 画师走神了，请稍后再试",
        en: "The AI artist got distracted. Please try again in a bit.",
        ja: "AI仕上げに失敗しました。しばらくしてからもう一度お試しください。",
      }),
      user_not_found: t({
        zh: "找不到该用户",
        en: "We can’t find that user",
        ja: "該当するユーザーが見つかりません",
      }),
      avatar_invalid: t({
        zh: "头像数据不对，请重试",
        en: "Something’s off with that avatar. Please try again.",
        ja: "アバターのデータに問題があります。もう一度お試しください。",
      }),
      session_current: t({
        zh: "不能退出当前正在使用的设备",
        en: "You can’t sign out the device you’re using right now",
        ja: "現在使用中の端末からはログアウトできません",
      }),
      session_not_found: t({
        zh: "该登录设备不存在或已退出",
        en: "That device doesn’t exist or is already signed out",
        ja: "その端末は見つからないか、すでにログアウト済みです",
      }),
      password_already_set: t({
        zh: "你已经设置过密码了，请使用「修改密码」",
        en: "You already have a password. Use “Change password” instead.",
        ja: "すでにパスワードが設定されています。「パスワードを変更」をご利用ください。",
      }),
      billing_disabled: t({
        zh: "付费功能暂未开放",
        en: "Paid plans aren’t available yet",
        ja: "有料プランはまだご利用いただけません",
      }),
      billing_needs_email: t({
        zh: "订阅需要先绑定邮箱",
        en: "Add an email address before subscribing",
        ja: "プラン登録の前にメールアドレスを設定してください",
      }),
      name_invalid: t({
        zh: "昵称要 1–20 个字",
        en: "Nicknames are 1–20 characters",
        ja: "ニックネームは1〜20文字で入力してください",
      }),
      name_blocked: t({
        zh: "这个名字不太合适，换一个吧",
        en: "That name isn’t quite right — try another one?",
        ja: "この名前は使用できません。別の名前にしてみてください。",
      }),
      text_blocked: t({
        zh: "这段文字里有不合适的内容，改一改吧",
        en: "Some of that isn’t quite right — could you change it?",
        ja: "不適切な表現が含まれているようです。内容を修正してください。",
      }),
      upload_rate_limited: t({
        zh: "传得太快啦，歇一分钟再试",
        en: "Uploading too fast! Take a minute’s break and try again.",
        ja: "アップロードが続いています。1分ほど待ってからもう一度お試しください。",
      }),
      upload_quota_guest: t({
        zh: "今天上传的图太多啦，明天再来～登录后每天能传更多",
        en: "That’s a lot of pictures for one day! Come back tomorrow~ Log in to upload more each day.",
        ja: "本日のアップロード上限に達しました。明日またお試しください。ログインすると毎日もっとアップロードできます。",
      }),
      upload_quota_user: t({
        zh: "今天上传的图太多啦，明天再来～",
        en: "That’s a lot of pictures for one day! Come back tomorrow~",
        ja: "本日のアップロード上限に達しました。明日またお試しください。",
      }),
      upload_quota_site: t({
        zh: "今天全站的上传名额用完啦，明天再来～",
        en: "The whole site is out of uploads for today. Come back tomorrow~",
        ja: "本日のサイト全体のアップロード上限に達しました。明日またお試しください。",
      }),
      prefs_rate_limited: t({
        zh: "设置保存得太频繁啦，稍后会自动同步",
        en: "Settings are saving too often; they’ll sync a bit later",
        ja: "設定の保存が続いています。しばらくしてから自動で同期されます。",
      }),
      prefs_too_large: t({
        zh: "设置太多了，存不下",
        en: "Too many settings to save",
        ja: "設定データが大きすぎるため保存できません",
      }),
    },
    http: {
      BAD_REQUEST: t({
        zh: "请求有误，请检查后重试",
        en: "Something’s not right with that request. Please check and try again.",
        ja: "リクエストに誤りがあります。ご確認のうえもう一度お試しください。",
      }),
      UNAUTHORIZED: t({
        zh: "请先登录",
        en: "Please log in first",
        ja: "先にログインしてください",
      }),
      FORBIDDEN: t({
        zh: "没有权限执行此操作",
        en: "You’re not allowed to do that",
        ja: "この操作を行う権限がありません",
      }),
      NOT_FOUND: t({
        zh: "内容不存在或已被删除",
        en: "That doesn’t exist or was deleted",
        ja: "内容が見つからないか、すでに削除されています",
      }),
      CONFLICT: t({
        zh: "数据有冲突，请刷新后重试",
        en: "Something changed in the meantime. Please refresh and try again.",
        ja: "データの競合が発生しました。ページを再読み込みしてお試しください。",
      }),
      TOO_MANY_REQUESTS: t({
        zh: "操作太频繁了，请稍后再试",
        en: "Whoa, slow down! Please try again in a moment.",
        ja: "操作が集中しています。しばらくしてからもう一度お試しください。",
      }),
      INTERNAL_SERVER_ERROR: t({
        zh: "服务器开小差了，请稍后再试",
        en: "Our server dozed off. Please try again in a bit.",
        ja: "サーバーでエラーが発生しました。しばらくしてからもう一度お試しください。",
      }),
      SERVICE_UNAVAILABLE: t({
        zh: "服务暂时用不了，请稍后再试",
        en: "This isn’t available right now. Please try again later.",
        ja: "サービスは現在ご利用いただけません。しばらくしてからもう一度お試しください。",
      }),
    },
    network: t({
      zh: "网络连接失败，请检查网络后重试",
      en: "Couldn’t connect. Check your internet and try again.",
      ja: "ネットワークに接続できませんでした。通信環境をご確認のうえお試しください。",
    }),
    fallback: t({
      zh: "操作失败，请稍后再试",
      en: "That didn’t work. Please try again in a bit.",
      ja: "操作に失敗しました。しばらくしてからもう一度お試しください。",
    }),
    loadFailed: t({
      zh: "加载失败，请稍后再试",
      en: "Couldn’t load this. Please try again in a bit.",
      ja: "読み込みに失敗しました。しばらくしてからもう一度お試しください。",
    }),
    retry: t({ zh: "重试", en: "Retry", ja: "再試行" }),
  },
} satisfies Dictionary;

export default appErrorsContent;
