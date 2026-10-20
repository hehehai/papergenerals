import { type Dictionary, insert, t } from "intlayer";

/** A game room (/r/$code): the files of room/ (room view, waiting page, result). */
const roomContent = {
  key: "room",
  content: {
    loading: {
      reconnecting: t({
        zh: "连接断开，正在重连…",
        en: "Connection lost, reconnecting…",
      }),
      entering: t({ zh: "正在进入房间…", en: "Entering the room…" }),
    },
    headline: {
      over: t({ zh: "对局结束", en: "Game over" }),
      yourTurn: insert(
        t({ zh: "轮到你了 · {{move}}", en: "Your turn · {{move}}" })
      ),
      waitFoe: insert(
        t({ zh: "等对手走 · {{move}}", en: "Opponent’s turn · {{move}}" })
      ),
      watching: t({ zh: " · 观战中", en: " · watching" }),
    },
    player: {
      empty: t({ zh: "空位", en: "Empty seat" }),
      waitingSeat: t({ zh: "等待入座", en: "Waiting for a player" }),
      guest: t({ zh: "游客", en: "Guest" }),
      reconnecting: t({ zh: "重连中…", en: "Reconnecting…" }),
      offline: t({ zh: "离线", en: "Offline" }),
      yourTurn: t({ zh: "该你了", en: "Your move" }),
      thinking: t({ zh: "思考中…", en: "Thinking…" }),
    },
    actions: {
      drawOffered: t({ zh: "已提和…", en: "Draw offered…" }),
      offerDraw: t({ zh: "求和", en: "Offer draw" }),
      confirmResign: {
        title: t({ zh: "认输吗？", en: "Resign?" }),
        text: t({
          zh: "这一盘就算对手赢啦。",
          en: "Your opponent wins this game.",
        }),
        no: t({ zh: "再想想", en: "Keep playing" }),
      },
      resign: t({ zh: "认输", en: "Resign" }),
      view: t({ zh: "◎ 视角", en: "◎ Reset view" }),
      classicOn: t({ zh: "✓ 只看经典棋子", en: "✓ Classic pieces only" }),
      classicOff: t({ zh: "只看经典棋子", en: "Classic pieces only" }),
      lobby: t({ zh: "← 大厅", en: "← Lobby" }),
      backToLobby: t({ zh: "← 回大厅", en: "← Back to lobby" }),
      invite: t({ zh: "⇪ 邀请", en: "⇪ Invite" }),
      copied: t({ zh: "已复制 ✓", en: "Copied ✓" }),
    },
    share: {
      title: t({ zh: "来纸上谈兵杀一盘", en: "Play me on Paper Generals" }),
      watch: insert(
        t({
          zh: "来纸上谈兵看我下棋 · 房间 XQ-{{code}}",
          en: "Come watch my game on Paper Generals · room XQ-{{code}}",
        })
      ),
      invite: insert(
        t({
          zh: "我在纸上谈兵开了房间 XQ-{{code}}，点开就能坐到我对面：",
          en: "I opened room XQ-{{code}} on Paper Generals — tap to sit across from me:",
        })
      ),
      inviteChess: insert(
        t({
          zh: "我在纸上谈兵开了一局国际象棋 XQ-{{code}}，点开就能坐到我对面：",
          en: "I opened a chess room XQ-{{code}} on Paper Generals — tap to sit across from me:",
        })
      ),
      watchChess: insert(
        t({
          zh: "来纸上谈兵看我下国际象棋 · 房间 XQ-{{code}}",
          en: "Come watch my chess game on Paper Generals · room XQ-{{code}}",
        })
      ),
      resultTitle: t({ zh: "纸上谈兵", en: "Paper Generals" }),
      won: insert(
        t({
          zh: "我在纸上谈兵赢了 {{name}} 一局！",
          en: "I just beat {{name}} on Paper Generals!",
        })
      ),
      lost: insert(
        t({
          zh: "我在纸上谈兵和 {{name}} 杀了一盘，下次一定赢回来！",
          en: "I played {{name}} on Paper Generals — I’ll win the next one!",
        })
      ),
      drew: t({
        zh: "我在纸上谈兵下了一盘和棋～",
        en: "I played a draw on Paper Generals~",
      }),
      watched: t({
        zh: "来纸上谈兵看这盘棋～",
        en: "Check out this game on Paper Generals~",
      }),
    },
    result: {
      opponent: t({ zh: "对手", en: "Your opponent" }),
      wantsRematch: insert(
        t({
          zh: "{{name}} 想再来一局… ✉",
          en: "{{name}} wants a rematch… ✉",
        })
      ),
      invitedRematch: insert(
        t({
          zh: "已邀请 {{name}} 再来一局，等回复…",
          en: "Asked {{name}} for a rematch, waiting…",
        })
      ),
      waiting: t({ zh: "等对方同意…", en: "Waiting for them…" }),
      accept: t({ zh: "对方想再来！接受", en: "They want more! Accept" }),
      rematch: t({ zh: "再来一局", en: "Rematch" }),
    },
    /** HUD toasts, by code (game/use-room.ts RoomNotice). */
    notices: {
      draw_declined: t({
        zh: "对方拒绝了和棋",
        en: "Your opponent declined the draw",
      }),
      network: t({
        zh: "网络不太稳，刚才的操作没发出去",
        en: "Shaky connection — that didn’t go through",
      }),
      bad_message: t({
        zh: "无法识别的消息",
        en: "The room didn’t understand that",
      }),
      not_playing: t({ zh: "现在不能走棋", en: "You can’t move right now" }),
      illegal: t({
        zh: "这步棋不合规则",
        en: "That move isn’t allowed",
      }),
      not_your_turn: t({ zh: "还没轮到你", en: "It’s not your turn yet" }),
      game_over: t({ zh: "对局已经结束了", en: "The game is already over" }),
      rate_limited: t({
        zh: "说话太快啦，歇一会儿再发吧",
        en: "Slow down a little before sending more",
      }),
      custom_disabled: t({
        zh: "这个房间只允许经典棋子",
        en: "This room uses classic pieces only",
      }),
      room_not_found: t({
        zh: "房间不存在",
        en: "This room doesn’t exist",
      }),
      not_joined: t({
        zh: "请先进入房间",
        en: "Join the room first",
      }),
      too_large: t({ zh: "消息太大了", en: "That message is too big" }),
      no_identity: t({
        zh: "身份信息丢失了，请刷新页面再试",
        en: "We lost track of who you are. Please refresh the page.",
      }),
      unknown: t({
        zh: "出了点小问题，请再试一次",
        en: "Something went wrong. Please try again.",
      }),
    },
    waiting: {
      back: t({ zh: "← 返回大厅", en: "← Back to lobby" }),
      titleHost: t({ zh: "创建房间", en: "Your room" }),
      titleGuest: t({ zh: "等待开局", en: "Waiting to start" }),
      subHost: t({
        zh: "把链接发给朋友，坐下就能开杀",
        en: "Send your friend the link — the game starts when they sit down",
      }),
      subGuest: t({
        zh: "棋局还没开始，先坐下看看",
        en: "The game hasn’t started yet. Have a seat and look around",
      }),
      code: t({ zh: "房间号", en: "Room code" }),
      codeHint: t({
        zh: "朋友在首页输入房间号也能进来",
        en: "Friends can also type the code on the home page",
      }),
      scan1: t({ zh: "手机扫一扫", en: "Scan with a phone" }),
      scan2: t({ zh: "直接坐到", en: "to sit right" }),
      scan3: t({ zh: "对面的位置 ↙", en: "across from me ↙" }),
      noApp: t({ zh: "（不用下载 App）", en: "(no app needed)" }),
      linkLabel: t({ zh: "房间链接", en: "Room link" }),
      copy: t({ zh: "复制", en: "Copy" }),
      copied: t({ zh: "已复制 ✓", en: "Copied ✓" }),
      systemShare: t({ zh: "系统分享", en: "Share" }),
      copyLink: t({ zh: "复制链接", en: "Copy link" }),
      saveQr: t({ zh: "保存二维码", en: "Save QR" }),
      autoStart1: t({ zh: "对手一进房间，", en: "As soon as your" }),
      autoStart2: t({ zh: "棋局就自动开始，", en: "opponent arrives, the" }),
      autoStart3: t({ zh: "不用再点开始 ✈", en: "game starts by itself ✈" }),
      waitingFoe: t({ zh: "等待对手", en: "Waiting for an opponent" }),
      spectators: insert(
        t({ zh: "{{count}} 人在围观", en: "{{count}} watching" })
      ),
      versus: t({ zh: "对", en: "vs" }),
      cancel: t({ zh: "取消房间", en: "Close room" }),
      lobby: t({ zh: "回大厅", en: "Lobby" }),
      start: t({
        zh: "开始对局（等待对手）",
        en: "Start (waiting for an opponent)",
      }),
      wechat: t({
        zh: "点右上角 ··· 发送给朋友",
        en: "Tap ··· at the top right to send it to a friend",
      }),
      qrLabel: insert(
        t({ zh: "{{code}} 房间二维码", en: "QR code for room {{code}}" })
      ),
      /** Under the QR code in the saved PNG (canvas). */
      qrCaption: insert(
        t({ zh: "纸上谈兵 · XQ-{{code}}", en: "Paper Generals · XQ-{{code}}" })
      ),
      qrCaptionChess: insert(
        t({
          zh: "纸上谈兵 · 国际象棋 · XQ-{{code}}",
          en: "Paper Generals · Chess · XQ-{{code}}",
        })
      ),
      qrFile: insert(
        t({
          zh: "纸上谈兵-XQ-{{code}}.png",
          en: "paper-generals-XQ-{{code}}.png",
        })
      ),
    },
    seat: {
      waiting: t({ zh: "等待对手加入…", en: "Waiting for someone to join…" }),
      empty: insert(t({ zh: "{{side}} · 空位", en: "{{side}} · empty" })),
      linkCopied: t({ zh: "链接已复制 ✓", en: "Link copied ✓" }),
      invite: t({ zh: "+ 邀请好友", en: "+ Invite a friend" }),
      me: t({ zh: "（我）", en: " (me)" }),
      guest: t({ zh: " · 游客", en: " · guest" }),
      ready: t({ zh: "✓ 已准备", en: "✓ Ready" }),
      away: t({ zh: "暂时离开了…", en: "Stepped away…" }),
    },
    settings: {
      variant: t({ zh: "棋种", en: "Game" }),
      clock: t({ zh: "计时", en: "Clock" }),
      noClock: t({ zh: "不限时", en: "No clock" }),
      who: t({ zh: "谁能进来", en: "Who can join" }),
      listed: t({ zh: "已公开到房间列表", en: "Listed in the room list" }),
      invite: t({ zh: "仅限邀请", en: "Invite only" }),
      custom: t({ zh: "自定义棋子", en: "Hand-drawn pieces" }),
      customOn: t({
        zh: "双方都能用自己画的棋子",
        en: "Both players can use their own drawings",
      }),
      customOff: t({
        zh: "本局双方都用经典棋子",
        en: "Both players use classic pieces",
      }),
      allowed: t({ zh: "允许", en: "Allowed" }),
      notAllowed: t({ zh: "不允许", en: "Not allowed" }),
      side: t({ zh: "执子", en: "Host plays" }),
      red: t({ zh: "红方先手", en: "Red (moves first)" }),
      white: t({ zh: "白方先手", en: "White (moves first)" }),
      black: t({ zh: "黑方", en: "Black" }),
      random: t({ zh: "随机", en: "Random" }),
      fixed: t({
        zh: "房间设置在创建时就定好了",
        en: "Room settings are fixed when the room is created",
      }),
    },
  },
} satisfies Dictionary;

export default roomContent;
