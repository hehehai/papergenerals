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
      /** A player who left the live game: the countdown (G1). */
      away: insert(t({ zh: "离开了 · {{time}}", en: "Left · {{time}}" })),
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
      invite: t({ zh: "⇪ 邀请对手", en: "⇪ Invite opponent" }),
      inviteWatch: t({ zh: "👀 邀请观战", en: "👀 Invite to watch" }),
      copied: t({ zh: "已复制 ✓", en: "Copied ✓" }),
      flip: t({ zh: "⇅ 换一边看", en: "⇅ Flip board" }),
    },
    /**
     * Leaving a live game (G1, docs/方案-离开与结束对局.md §3.A): the
     * question when a seated player goes to another page.
     */
    leave: {
      title: t({ zh: "这盘还没下完", en: "Your game isn’t over" }),
      text: insert(
        t({
          zh: "暂时离开的话，{{minutes}} 分钟内回来，对局接着下；超过 {{minutes}} 分钟就判你输。",
          en: "If you step away, come back within {{minutes}} minutes and the game goes on. After that, you lose it.",
        })
      ),
      stay: t({ zh: "继续下棋", en: "Keep playing" }),
      away: t({ zh: "暂时离开", en: "Step away for now" }),
      resign: t({ zh: "认输并离开", en: "Resign and leave" }),
      /** Before both moved (G1 phase 3): leaving only calls the game off. */
      textEarly: insert(
        t({
          zh: "还没走棋呢。暂时离开的话，{{minutes}} 分钟内回来接着下；超过 {{minutes}} 分钟这盘就作废，不计胜负。",
          en: "No moves yet. Step away and come back within {{minutes}} minutes to play on; after that the game is called off and doesn’t count.",
        })
      ),
      abort: t({ zh: "取消对局并离开", en: "Call it off and leave" }),
    },
    /**
     * Before both moved, 「认输」 is 「取消对局」 (G1 phase 3, §3.B3): the
     * game is void, counted for nobody.
     */
    abort: {
      button: t({ zh: "取消对局", en: "Call off" }),
      title: t({ zh: "取消这盘对局？", en: "Call off this game?" }),
      text: t({
        zh: "还没走棋，取消后这盘作废，谁都不算输赢。",
        en: "No moves yet: the game is void and counts for nobody.",
      }),
      yes: t({ zh: "取消对局", en: "Call it off" }),
      no: t({ zh: "接着下", en: "Keep playing" }),
    },
    /**
     * Untimed games: the side to move has not moved for 10 minutes (G1
     * phase 3, §3.B5). To the one waiting: may end it; to the slow one: a nudge.
     */
    stall: {
      title: insert(
        t({
          zh: "{{name}} 已经 {{minutes}} 分钟没走棋了",
          en: "{{name}} hasn’t moved for {{minutes}} minutes",
        })
      ),
      end: t({ zh: "结束对局", en: "End the game" }),
      confirmTitle: t({ zh: "结束这盘对局？", en: "End this game?" }),
      confirmText: insert(
        t({
          zh: "记作「对手不走棋」：{{name}} 输了这一盘，你这盘不计胜场。",
          en: "It counts as “Opponent stopped moving”: {{name}} loses; the win doesn’t count for you.",
        })
      ),
      confirmNo: t({ zh: "再等等", en: "Wait a bit more" }),
      mine: t({
        zh: "你已经很久没走了，对手现在可以结束对局",
        en: "You haven’t moved for a long time — your opponent can end the game now",
      }),
    },
    /** After the game, to its players: 「计不计入胜率」 (G1 phase 3, §3.E). */
    counted: {
      notCounted: t({
        zh: "这盘不计入你的胜率",
        en: "This game doesn’t count toward your win rate",
      }),
      why: {
        void: t({ zh: "对局作废", en: "the game is void" }),
        guest: t({
          zh: "和游客的对局单独记",
          en: "games against guests are listed apart",
        }),
        left: t({ zh: "对手离开了", en: "your opponent left" }),
        stalled: t({ zh: "对手不走棋", en: "your opponent stopped moving" }),
        short: t({
          zh: "对局太短（双方各不到 10 步）",
          en: "too short (under 10 moves each)",
        }),
        same_network: t({
          zh: "你们在同一个网络",
          en: "you were on the same network",
        }),
        same_device: t({
          zh: "你们用过同一个浏览器",
          en: "you have used the same browser",
        }),
        pair_limit: t({
          zh: "24 小时内和同一个对手只算前 3 盘",
          en: "only the first 3 games against the same opponent in 24 hours count",
        }),
      },
    },
    /** The opponent left the live game: the note with the countdown (G1). */
    away: {
      title: insert(t({ zh: "{{name}} 离开了", en: "{{name}} left" })),
      countdown: insert(
        t({ zh: "{{time}} 后结束对局", en: "The game ends in {{time}}" })
      ),
      wait: t({
        zh: "可能只是网络断了，等 TA 一会儿吧。",
        en: "Maybe just a dropped connection — give them a moment.",
      }),
      end: t({ zh: "不等了，结束对局", en: "Don’t wait, end the game" }),
      confirmTitle: t({ zh: "结束这盘对局？", en: "End this game?" }),
      confirmText: insert(
        t({
          zh: "记作「对手离开」：{{name}} 输了这一盘，你这盘不计胜场。",
          en: "It counts as “Opponent left”: {{name}} loses this game; the win doesn’t count for you.",
        })
      ),
      confirmYes: t({ zh: "结束对局", en: "End the game" }),
      confirmNo: t({ zh: "再等等", en: "Wait a bit more" }),
    },
    /** 观众席: the bench under the board (desktop) / a row of avatars (phone). */
    bench: {
      title: t({ zh: "观众席", en: "Audience" }),
      count: insert(
        t({ zh: "{{count}}/{{limit}}", en: "{{count}}/{{limit}}" })
      ),
      label: insert(
        t({
          zh: "观众席，{{count}} 人在看",
          en: "Audience: {{count}} watching",
        })
      ),
      me: t({ zh: "（我）", en: " (me)" }),
      guest: t({ zh: "游客", en: "Guest" }),
      watching: t({ zh: "正在观战", en: "Watching" }),
      kick: t({ zh: "请出房间", en: "Ask to leave" }),
      kickTitle: insert(
        t({ zh: "请 {{name}} 离开？", en: "Ask {{name}} to leave?" })
      ),
      kickText: t({
        zh: "这一局结束（或下一局开始）之前，TA 都进不来这个房间。",
        en: "They can’t come back into this room until this game is over (or the next one starts).",
      }),
      kickYes: t({ zh: "请出", en: "Ask to leave" }),
      kickNo: t({ zh: "算了", en: "Never mind" }),
      collapse: t({ zh: "收起观众席", en: "Hide the audience" }),
      expand: t({ zh: "展开观众席", en: "Show the audience" }),
    },
    /** Not let in / sent away (RoomDenial codes, game/use-room.ts). */
    denied: {
      spectators_full: {
        title: insert(
          t({
            zh: "观众席坐满啦（{{limit}}/{{limit}}）",
            en: "The audience is full ({{limit}}/{{limit}})",
          })
        ),
        text: t({
          zh: "每局最多 8 个人一起看。有人离开就能进来，不过不会自动排队哦。",
          en: "Up to 8 people can watch a game. A place opens when someone leaves — there’s no queue, so try again in a bit.",
        }),
      },
      no_spectators: {
        title: t({
          zh: "这一局不对外观战",
          en: "This game is players only",
        }),
        text: t({
          zh: "房主关掉了「允许观战」，两个座位也都有人了。",
          en: "The host turned off watching, and both seats are taken.",
        }),
      },
      kicked: {
        title: t({
          zh: "你被请出了这个房间",
          en: "You were asked to leave this room",
        }),
        text: t({
          zh: "这一局结束（或下一局开始）以后就可以再来看。",
          en: "You can come back to watch once this game is over (or the next one starts).",
        }),
      },
      too_many_rooms: {
        title: insert(
          t({
            zh: "你已经在 {{limit}} 个房间里了",
            en: "You’re already in {{limit}} rooms",
          })
        ),
        text: t({
          zh: "每个人同时最多待在 3 个房间。离开其中一个，就能进这个。",
          en: "You can be in at most 3 rooms at once. Leave one of them to come in here.",
        }),
        room: insert(t({ zh: "房间 XQ-{{code}}", en: "Room XQ-{{code}}" })),
        seated: t({ zh: "在下棋", en: "playing" }),
        watching: t({ zh: "在观战", en: "watching" }),
        leave: t({ zh: "离开", en: "Leave" }),
        leaving: t({ zh: "离开中…", en: "Leaving…" }),
        leaveFailed: t({
          zh: "没离开成功，再试一次吧",
          en: "That didn’t work — try again",
        }),
        confirmTitle: insert(
          t({
            zh: "离开 XQ-{{code}}？",
            en: "Leave XQ-{{code}}?",
          })
        ),
        confirmText: t({
          zh: "你在那个房间里下棋。离开后 3 分钟内没回去，就算你输了。",
          en: "You’re playing in that room. If you don’t go back within 3 minutes, you lose that game.",
        }),
        confirmYes: t({ zh: "离开", en: "Leave" }),
        confirmNo: t({ zh: "先不了", en: "Not now" }),
      },
      too_many_rooms_ip: {
        title: t({
          zh: "这个网络里开着的房间太多了",
          en: "Too many rooms open on this network",
        }),
        text: t({
          zh: "同一个网络同时最多进 12 个房间。关掉几个页面再来吧。",
          en: "One network can be in at most 12 rooms at once. Close a few pages and try again.",
        }),
      },
      join_rate_limited: {
        title: t({
          zh: "进房间太频繁啦",
          en: "That’s a lot of room hopping",
        }),
        text: t({
          zh: "歇一分钟再试吧。",
          en: "Take a minute’s break and try again.",
        }),
      },
      cooldown: {
        title: t({
          zh: "操作太快啦，先歇一会儿",
          en: "Whoa, too fast — take a short break",
        }),
        text: t({
          zh: "刚才发的消息太多了，过 5 分钟再进来吧。",
          en: "Too many messages just now. You can come back in 5 minutes.",
        }),
      },
      left: {
        title: t({
          zh: "你已经离开了这个房间",
          en: "You left this room",
        }),
        text: t({
          zh: "你在别的页面点了「离开」。想回来的话点「重新进入」。",
          en: "You chose “Leave” on another page. Tap “Come back in” to return.",
        }),
      },
      retry: t({ zh: "过一会儿再试", en: "Try again" }),
      reenter: t({ zh: "重新进入", en: "Come back in" }),
      lobby: t({
        zh: "回大厅看看别的对局",
        en: "Back to the lobby",
      }),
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
      inviteShogi: insert(
        t({
          zh: "我在纸上谈兵开了一局日本将棋 XQ-{{code}}，点开就能坐到我对面：",
          en: "I opened a shogi room XQ-{{code}} on Paper Generals — tap to sit across from me:",
        })
      ),
      watchShogi: insert(
        t({
          zh: "来纸上谈兵看我下日本将棋 · 房间 XQ-{{code}}",
          en: "Come watch my shogi game on Paper Generals · room XQ-{{code}}",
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
      welcome_back: t({
        zh: "欢迎回来，对局还在继续",
        en: "Welcome back — the game is still on",
      }),
      playing_elsewhere: t({
        zh: "你还有一局没下完，下完再来坐吧",
        en: "Finish your other game before taking a seat",
      }),
      cannot_end: t({
        zh: "现在还不能结束对局",
        en: "You can’t end the game yet",
      }),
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
      too_fast: t({
        zh: "操作太快啦，慢一点",
        en: "Too fast — slow down a little",
      }),
      not_allowed: t({
        zh: "只有房主能请观众离开",
        en: "Only the host can ask spectators to leave",
      }),
      emote_too_fast: t({
        zh: "贴图发得太快啦，3 秒一个～",
        en: "One sticker every 3 seconds~",
      }),
      chat_refused: t({
        zh: "不能发网址、联系方式或广告哦，这条没有发出去",
        en: "Links, contact details and ads can’t be sent — that message didn’t go out",
      }),
      poll_too_fast: t({
        zh: "刷新太快啦",
        en: "Refreshing too fast",
      }),
      denied: t({
        zh: "没能进入房间",
        en: "Couldn’t get into the room",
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
      watchers: t({ zh: "观众席", en: "Audience" }),
      inviteWatch: t({ zh: "邀请观战", en: "Invite to watch" }),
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
      spectate: t({ zh: "观战", en: "Watching" }),
      spectateOn: t({
        zh: "最多 8 人可以来看",
        en: "Up to 8 people can watch",
      }),
      spectateOff: t({
        zh: "坐满后谁也进不来",
        en: "Nobody else gets in once both seats are taken",
      }),
      emotes: t({ zh: "观众贴图", en: "Spectator stickers" }),
      emotesOn: t({
        zh: "观众可以发贴图",
        en: "Spectators can send stickers",
      }),
      emotesOff: t({
        zh: "观众只能打字聊天",
        en: "Spectators can only type",
      }),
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
