import { type Dictionary, insert, t } from "intlayer";

/** A game room (/r/$code): the files of room/ (room view, waiting page, result). */
const roomContent = {
  key: "room",
  content: {
    loading: {
      reconnecting: t({
        zh: "连接断开，正在重连…",
        en: "Connection lost, reconnecting…",
        ja: "接続が切れました。再接続中…",
      }),
      entering: t({
        zh: "正在进入房间…",
        en: "Entering the room…",
        ja: "ルームに入室中…",
      }),
    },
    headline: {
      over: t({ zh: "对局结束", en: "Game over", ja: "対局終了" }),
      yourTurn: insert(
        t({
          zh: "轮到你了 · {{move}}",
          en: "Your turn · {{move}}",
          ja: "あなたの手番 · {{move}}",
        })
      ),
      waitFoe: insert(
        t({
          zh: "等对手走 · {{move}}",
          en: "Opponent’s turn · {{move}}",
          ja: "相手の手番 · {{move}}",
        })
      ),
      watching: t({ zh: " · 观战中", en: " · watching", ja: " · 観戦中" }),
    },
    player: {
      empty: t({ zh: "空位", en: "Empty seat", ja: "空席" }),
      waitingSeat: t({
        zh: "等待入座",
        en: "Waiting for a player",
        ja: "対局者を待っています",
      }),
      guest: t({ zh: "游客", en: "Guest", ja: "ゲスト" }),
      reconnecting: t({
        zh: "重连中…",
        en: "Reconnecting…",
        ja: "再接続中…",
      }),
      offline: t({ zh: "离线", en: "Offline", ja: "オフライン" }),
      /** A player who left the live game: the countdown (G1). */
      away: insert(
        t({
          zh: "离开了 · {{time}}",
          en: "Left · {{time}}",
          ja: "離席中 · {{time}}",
        })
      ),
      yourTurn: t({ zh: "该你了", en: "Your move", ja: "あなたの手番" }),
      thinking: t({ zh: "思考中…", en: "Thinking…", ja: "思考中…" }),
    },
    actions: {
      drawOffered: t({
        zh: "已提和…",
        en: "Draw offered…",
        ja: "引き分け提案中…",
      }),
      offerDraw: t({ zh: "求和", en: "Offer draw", ja: "引き分け提案" }),
      confirmResign: {
        title: t({ zh: "认输吗？", en: "Resign?", ja: "投了しますか？" }),
        text: t({
          zh: "这一盘就算对手赢啦。",
          en: "Your opponent wins this game.",
          ja: "この対局は相手の勝ちになります。",
        }),
        no: t({ zh: "再想想", en: "Keep playing", ja: "もう少し考える" }),
      },
      resign: t({ zh: "认输", en: "Resign", ja: "投了" }),
      view: t({ zh: "◎ 视角", en: "◎ Reset view", ja: "◎ 視点" }),
      classicOn: t({
        zh: "✓ 只看经典棋子",
        en: "✓ Classic pieces only",
        ja: "✓ クラシック駒のみ",
      }),
      classicOff: t({
        zh: "只看经典棋子",
        en: "Classic pieces only",
        ja: "クラシック駒のみ",
      }),
      lobby: t({ zh: "← 大厅", en: "← Lobby", ja: "← ロビー" }),
      backToLobby: t({
        zh: "← 回大厅",
        en: "← Back to lobby",
        ja: "← ロビーへ",
      }),
      invite: t({
        zh: "⇪ 邀请对手",
        en: "⇪ Invite opponent",
        ja: "⇪ 相手を招待",
      }),
      inviteWatch: t({
        zh: "👀 邀请观战",
        en: "👀 Invite to watch",
        ja: "👀 観戦に招待",
      }),
      copied: t({ zh: "已复制 ✓", en: "Copied ✓", ja: "コピーしました ✓" }),
      flip: t({ zh: "⇅ 换一边看", en: "⇅ Flip board", ja: "⇅ 盤を反転" }),
    },
    /**
     * Leaving a live game (G1, docs/方案-离开与结束对局.md §3.A): the
     * question when a seated player goes to another page.
     */
    leave: {
      title: t({
        zh: "这盘还没下完",
        en: "Your game isn’t over",
        ja: "対局の途中です",
      }),
      text: insert(
        t({
          zh: "暂时离开的话，{{minutes}} 分钟内回来，对局接着下；超过 {{minutes}} 分钟就判你输。",
          en: "If you step away, come back within {{minutes}} minutes and the game goes on. After that, you lose it.",
          ja: "一時離席しても {{minutes}} 分以内に戻れば続けられます。{{minutes}} 分を過ぎると負けになります。",
        })
      ),
      stay: t({ zh: "继续下棋", en: "Keep playing", ja: "対局を続ける" }),
      away: t({ zh: "暂时离开", en: "Step away for now", ja: "一時離席する" }),
      resign: t({
        zh: "认输并离开",
        en: "Resign and leave",
        ja: "投了して退出",
      }),
      /** Before both moved (G1 phase 3): leaving only calls the game off. */
      textEarly: insert(
        t({
          zh: "还没走棋呢。暂时离开的话，{{minutes}} 分钟内回来接着下；超过 {{minutes}} 分钟这盘就作废，不计胜负。",
          en: "No moves yet. Step away and come back within {{minutes}} minutes to play on; after that the game is called off and doesn’t count.",
          ja: "まだ指し手がありません。一時離席しても {{minutes}} 分以内に戻れば続けられます。過ぎると無効試合になります。",
        })
      ),
      abort: t({
        zh: "取消对局并离开",
        en: "Call it off and leave",
        ja: "対局を中止して退出",
      }),
    },
    /**
     * Before both moved, 「认输」 is 「取消对局」 (G1 phase 3, §3.B3): the
     * game is void, counted for nobody.
     */
    abort: {
      button: t({ zh: "取消对局", en: "Call off", ja: "対局を中止" }),
      title: t({
        zh: "取消这盘对局？",
        en: "Call off this game?",
        ja: "この対局を中止しますか？",
      }),
      text: t({
        zh: "还没走棋，取消后这盘作废，谁都不算输赢。",
        en: "No moves yet: the game is void and counts for nobody.",
        ja: "まだ指し手がないため、中止しても勝敗には記録されません。",
      }),
      yes: t({ zh: "取消对局", en: "Call it off", ja: "中止する" }),
      no: t({ zh: "接着下", en: "Keep playing", ja: "続ける" }),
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
          ja: "{{name}} さんが {{minutes}} 分間指していません",
        })
      ),
      end: t({ zh: "结束对局", en: "End the game", ja: "対局を終了" }),
      confirmTitle: t({
        zh: "结束这盘对局？",
        en: "End this game?",
        ja: "この対局を終了しますか？",
      }),
      confirmText: insert(
        t({
          zh: "记作「对手不走棋」：{{name}} 输了这一盘，你这盘不计胜场。",
          en: "It counts as “Opponent stopped moving”: {{name}} loses; the win doesn’t count for you.",
          ja: "「相手が長時間応答なし」として終了します。{{name}} さんの負けになりますが、あなたの勝ち星にはカウントされません。",
        })
      ),
      confirmNo: t({ zh: "再等等", en: "Wait a bit more", ja: "もう少し待つ" }),
      mine: t({
        zh: "你已经很久没走了，对手现在可以结束对局",
        en: "You haven’t moved for a long time — your opponent can end the game now",
        ja: "しばらく指し手がありません。相手が対局を終了できる状態です",
      }),
    },
    /** After the game, to its players: 「计不计入胜率」 (G1 phase 3, §3.E). */
    counted: {
      notCounted: t({
        zh: "这盘不计入你的胜率",
        en: "This game doesn’t count toward your win rate",
        ja: "この対局は勝率にカウントされません",
      }),
      why: {
        void: t({
          zh: "对局作废",
          en: "the game is void",
          ja: "無効試合のため",
        }),
        guest: t({
          zh: "和游客的对局单独记",
          en: "games against guests are listed apart",
          ja: "ゲストとの対局は別枠で記録されます",
        }),
        left: t({
          zh: "对手离开了",
          en: "your opponent left",
          ja: "相手が退出したため",
        }),
        stalled: t({
          zh: "对手不走棋",
          en: "your opponent stopped moving",
          ja: "相手が応答しなかったため",
        }),
        short: t({
          zh: "对局太短（双方各不到 10 步）",
          en: "too short (under 10 moves each)",
          ja: "対局が短いため（双方10手未満）",
        }),
        same_network: t({
          zh: "你们在同一个网络",
          en: "you were on the same network",
          ja: "同じネットワークからの対局のため",
        }),
        same_device: t({
          zh: "你们用过同一个浏览器",
          en: "you have used the same browser",
          ja: "同じブラウザを使用していたため",
        }),
        pair_limit: t({
          zh: "24 小时内和同一个对手只算前 3 盘",
          en: "only the first 3 games against the same opponent in 24 hours count",
          ja: "同じ相手との対局は24時間に3局までカウントされます",
        }),
      },
    },
    /** The opponent left the live game: the note with the countdown (G1). */
    away: {
      title: insert(
        t({
          zh: "{{name}} 离开了",
          en: "{{name}} left",
          ja: "{{name}} さんが離席しました",
        })
      ),
      countdown: insert(
        t({
          zh: "{{time}} 后结束对局",
          en: "The game ends in {{time}}",
          ja: "あと {{time}} で対局終了",
        })
      ),
      wait: t({
        zh: "可能只是网络断了，等 TA 一会儿吧。",
        en: "Maybe just a dropped connection — give them a moment.",
        ja: "通信が切れただけかもしれません。少し待ってみましょう。",
      }),
      end: t({
        zh: "不等了，结束对局",
        en: "Don’t wait, end the game",
        ja: "待たずに対局を終了",
      }),
      confirmTitle: t({
        zh: "结束这盘对局？",
        en: "End this game?",
        ja: "この対局を終了しますか？",
      }),
      confirmText: insert(
        t({
          zh: "记作「对手离开」：{{name}} 输了这一盘，你这盘不计胜场。",
          en: "It counts as “Opponent left”: {{name}} loses this game; the win doesn’t count for you.",
          ja: "「相手が退出」として終了します。{{name}} さんの負けになりますが、あなたの勝ち星にはカウントされません。",
        })
      ),
      confirmYes: t({ zh: "结束对局", en: "End the game", ja: "対局を終了" }),
      confirmNo: t({ zh: "再等等", en: "Wait a bit more", ja: "もう少し待つ" }),
    },
    /** 观众席: the bench under the board (desktop) / a row of avatars (phone). */
    bench: {
      title: t({ zh: "观众席", en: "Audience", ja: "観戦席" }),
      count: insert(
        t({
          zh: "{{count}}/{{limit}}",
          en: "{{count}}/{{limit}}",
          ja: "{{count}}/{{limit}}",
        })
      ),
      label: insert(
        t({
          zh: "观众席，{{count}} 人在看",
          en: "Audience: {{count}} watching",
          ja: "観戦席：{{count}}人が観戦中",
        })
      ),
      me: t({ zh: "（我）", en: " (me)", ja: "（自分）" }),
      guest: t({ zh: "游客", en: "Guest", ja: "ゲスト" }),
      watching: t({ zh: "正在观战", en: "Watching", ja: "観戦中" }),
      kick: t({ zh: "请出房间", en: "Ask to leave", ja: "退室してもらう" }),
      kickTitle: insert(
        t({
          zh: "请 {{name}} 离开？",
          en: "Ask {{name}} to leave?",
          ja: "{{name}} さんに退室してもらいますか？",
        })
      ),
      kickText: t({
        zh: "这一局结束（或下一局开始）之前，TA 都进不来这个房间。",
        en: "They can’t come back into this room until this game is over (or the next one starts).",
        ja: "この対局が終わる（または次の対局が始まる）まで、このルームには再入室できません。",
      }),
      kickYes: t({ zh: "请出", en: "Ask to leave", ja: "退室させる" }),
      kickNo: t({ zh: "算了", en: "Never mind", ja: "やめる" }),
      collapse: t({
        zh: "收起观众席",
        en: "Hide the audience",
        ja: "観戦席を閉じる",
      }),
      expand: t({
        zh: "展开观众席",
        en: "Show the audience",
        ja: "観戦席を開く",
      }),
    },
    /** Not let in / sent away (RoomDenial codes, game/use-room.ts). */
    denied: {
      spectators_full: {
        title: insert(
          t({
            zh: "观众席坐满啦（{{limit}}/{{limit}}）",
            en: "The audience is full ({{limit}}/{{limit}})",
            ja: "観戦席が満員です（{{limit}}/{{limit}}）",
          })
        ),
        text: t({
          zh: "每局最多 8 个人一起看。有人离开就能进来，不过不会自动排队哦。",
          en: "Up to 8 people can watch a game. A place opens when someone leaves — there’s no queue, so try again in a bit.",
          ja: "1対局につき最大8人まで観戦できます。空きが出ると入れます（順番待ちはありませんので、少し経ってからお試しください）。",
        }),
      },
      no_spectators: {
        title: t({
          zh: "这一局不对外观战",
          en: "This game is players only",
          ja: "この対局は観戦不可です",
        }),
        text: t({
          zh: "房主关掉了「允许观战」，两个座位也都有人了。",
          en: "The host turned off watching, and both seats are taken.",
          ja: "ホストが観戦をオフにしており、対局席も満席です。",
        }),
      },
      kicked: {
        title: t({
          zh: "你被请出了这个房间",
          en: "You were asked to leave this room",
          ja: "このルームから退室させられました",
        }),
        text: t({
          zh: "这一局结束（或下一局开始）以后就可以再来看。",
          en: "You can come back to watch once this game is over (or the next one starts).",
          ja: "この対局が終わる（または次の対局が始まる）と再び観戦できます。",
        }),
      },
      too_many_rooms: {
        title: insert(
          t({
            zh: "你已经在 {{limit}} 个房间里了",
            en: "You’re already in {{limit}} rooms",
            ja: "すでに {{limit}} 個のルームに入室中です",
          })
        ),
        text: t({
          zh: "每个人同时最多待在 3 个房间。离开其中一个，就能进这个。",
          en: "You can be in at most 3 rooms at once. Leave one of them to come in here.",
          ja: "同時に参加できるルームは最大3つまでです。いずれかを退出すると入室できます。",
        }),
        room: insert(
          t({
            zh: "房间 XQ-{{code}}",
            en: "Room XQ-{{code}}",
            ja: "ルーム XQ-{{code}}",
          })
        ),
        seated: t({ zh: "在下棋", en: "playing", ja: "対局中" }),
        watching: t({ zh: "在观战", en: "watching", ja: "観戦中" }),
        leave: t({ zh: "离开", en: "Leave", ja: "退出" }),
        leaving: t({ zh: "离开中…", en: "Leaving…", ja: "退出中…" }),
        leaveFailed: t({
          zh: "没离开成功，再试一次吧",
          en: "That didn’t work — try again",
          ja: "退出できませんでした。もう一度お試しください",
        }),
        confirmTitle: insert(
          t({
            zh: "离开 XQ-{{code}}？",
            en: "Leave XQ-{{code}}?",
            ja: "XQ-{{code}} から退出しますか？",
          })
        ),
        confirmText: t({
          zh: "你在那个房间里下棋。离开后 3 分钟内没回去，就算你输了。",
          en: "You’re playing in that room. If you don’t go back within 3 minutes, you lose that game.",
          ja: "そのルームで対局中です。退出後3分以内に戻らないと負けになります。",
        }),
        confirmYes: t({ zh: "离开", en: "Leave", ja: "退出する" }),
        confirmNo: t({ zh: "先不了", en: "Not now", ja: "やめる" }),
      },
      too_many_rooms_ip: {
        title: t({
          zh: "这个网络里开着的房间太多了",
          en: "Too many rooms open on this network",
          ja: "このネットワークで開いているルームが多すぎます",
        }),
        text: t({
          zh: "同一个网络同时最多进 12 个房间。关掉几个页面再来吧。",
          en: "One network can be in at most 12 rooms at once. Close a few pages and try again.",
          ja: "同じネットワークから同時に入室できるのは最大12ルームまでです。いくつかタブを閉じてからお試しください。",
        }),
      },
      join_rate_limited: {
        title: t({
          zh: "进房间太频繁啦",
          en: "That’s a lot of room hopping",
          ja: "入室の回数が多すぎます",
        }),
        text: t({
          zh: "歇一分钟再试吧。",
          en: "Take a minute’s break and try again.",
          ja: "1分ほど待ってからもう一度お試しください。",
        }),
      },
      cooldown: {
        title: t({
          zh: "操作太快啦，先歇一会儿",
          en: "Whoa, too fast — take a short break",
          ja: "操作が速すぎます。少し休憩しましょう",
        }),
        text: t({
          zh: "刚才发的消息太多了，过 5 分钟再进来吧。",
          en: "Too many messages just now. You can come back in 5 minutes.",
          ja: "短時間に送信が多すぎました。5分ほど待ってから再度入室してください。",
        }),
      },
      left: {
        title: t({
          zh: "你已经离开了这个房间",
          en: "You left this room",
          ja: "このルームから退出しました",
        }),
        text: t({
          zh: "你在别的页面点了「离开」。想回来的话点「重新进入」。",
          en: "You chose “Leave” on another page. Tap “Come back in” to return.",
          ja: "別の画面で「退出」を選びました。戻る場合は「再入室する」を押してください。",
        }),
      },
      retry: t({ zh: "过一会儿再试", en: "Try again", ja: "もう一度試す" }),
      reenter: t({ zh: "重新进入", en: "Come back in", ja: "再入室する" }),
      lobby: t({
        zh: "回大厅看看别的对局",
        en: "Back to the lobby",
        ja: "ロビーでほかの対局を見る",
      }),
    },
    share: {
      title: t({
        zh: "来纸上谈兵杀一盘",
        en: "Play me on Paper Generals",
        ja: "Paper Generalsで対局しよう",
      }),
      watch: insert(
        t({
          zh: "来纸上谈兵看我下棋 · 房间 XQ-{{code}}",
          en: "Come watch my game on Paper Generals · room XQ-{{code}}",
          ja: "Paper Generalsで対局を観戦しよう · ルーム XQ-{{code}}",
        })
      ),
      invite: insert(
        t({
          zh: "我在纸上谈兵开了房间 XQ-{{code}}，点开就能坐到我对面：",
          en: "I opened room XQ-{{code}} on Paper Generals — tap to sit across from me:",
          ja: "Paper Generalsでルーム XQ-{{code}} を作りました！リンクを開いて対局しましょう：",
        })
      ),
      inviteChess: insert(
        t({
          zh: "我在纸上谈兵开了一局国际象棋 XQ-{{code}}，点开就能坐到我对面：",
          en: "I opened a chess room XQ-{{code}} on Paper Generals — tap to sit across from me:",
          ja: "Paper Generalsでチェスのルーム XQ-{{code}} を作りました！リンクを開いて対局しましょう：",
        })
      ),
      watchChess: insert(
        t({
          zh: "来纸上谈兵看我下国际象棋 · 房间 XQ-{{code}}",
          en: "Come watch my chess game on Paper Generals · room XQ-{{code}}",
          ja: "Paper Generalsでチェス対局を観戦しよう · ルーム XQ-{{code}}",
        })
      ),
      inviteShogi: insert(
        t({
          zh: "我在纸上谈兵开了一局日本将棋 XQ-{{code}}，点开就能坐到我对面：",
          en: "I opened a shogi room XQ-{{code}} on Paper Generals — tap to sit across from me:",
          ja: "Paper Generalsで将棋のルーム XQ-{{code}} を作りました！リンクを開いて対局しましょう：",
        })
      ),
      watchShogi: insert(
        t({
          zh: "来纸上谈兵看我下日本将棋 · 房间 XQ-{{code}}",
          en: "Come watch my shogi game on Paper Generals · room XQ-{{code}}",
          ja: "Paper Generalsで将棋対局を観戦しよう · ルーム XQ-{{code}}",
        })
      ),
      resultTitle: t({
        zh: "纸上谈兵",
        en: "Paper Generals",
        ja: "Paper Generals",
      }),
      won: insert(
        t({
          zh: "我在纸上谈兵赢了 {{name}} 一局！",
          en: "I just beat {{name}} on Paper Generals!",
          ja: "Paper Generalsで {{name}} さんに勝ちました！",
        })
      ),
      lost: insert(
        t({
          zh: "我在纸上谈兵和 {{name}} 杀了一盘，下次一定赢回来！",
          en: "I played {{name}} on Paper Generals — I’ll win the next one!",
          ja: "Paper Generalsで {{name}} さんと対局しました！次は勝ちます！",
        })
      ),
      drew: t({
        zh: "我在纸上谈兵下了一盘和棋～",
        en: "I played a draw on Paper Generals~",
        ja: "Paper Generalsで引き分けました〜",
      }),
      watched: t({
        zh: "来纸上谈兵看这盘棋～",
        en: "Check out this game on Paper Generals~",
        ja: "Paper Generalsのこの対局を見てみて〜",
      }),
    },
    result: {
      opponent: t({ zh: "对手", en: "Your opponent", ja: "相手" }),
      wantsRematch: insert(
        t({
          zh: "{{name}} 想再来一局… ✉",
          en: "{{name}} wants a rematch… ✉",
          ja: "{{name}} さんがもう一局を希望しています… ✉",
        })
      ),
      invitedRematch: insert(
        t({
          zh: "已邀请 {{name}} 再来一局，等回复…",
          en: "Asked {{name}} for a rematch, waiting…",
          ja: "{{name}} さんにもう一局を提案しました。返答待ち…",
        })
      ),
      waiting: t({
        zh: "等对方同意…",
        en: "Waiting for them…",
        ja: "相手の返答待ち…",
      }),
      accept: t({
        zh: "对方想再来！接受",
        en: "They want more! Accept",
        ja: "もう一局を受ける！",
      }),
      rematch: t({ zh: "再来一局", en: "Rematch", ja: "もう一局" }),
    },
    /** HUD toasts, by code (game/use-room.ts RoomNotice). */
    notices: {
      welcome_back: t({
        zh: "欢迎回来，对局还在继续",
        en: "Welcome back — the game is still on",
        ja: "おかえりなさい！対局を続けられます",
      }),
      playing_elsewhere: t({
        zh: "你还有一局没下完，下完再来坐吧",
        en: "Finish your other game before taking a seat",
        ja: "ほかの対局が進行中です。終わってから参加してください",
      }),
      cannot_end: t({
        zh: "现在还不能结束对局",
        en: "You can’t end the game yet",
        ja: "今はまだ対局を終了できません",
      }),
      draw_declined: t({
        zh: "对方拒绝了和棋",
        en: "Your opponent declined the draw",
        ja: "相手が引き分けを断りました",
      }),
      network: t({
        zh: "网络不太稳，刚才的操作没发出去",
        en: "Shaky connection — that didn’t go through",
        ja: "通信が不安定で、今の操作が送信できませんでした",
      }),
      bad_message: t({
        zh: "无法识别的消息",
        en: "The room didn’t understand that",
        ja: "メッセージを認識できませんでした",
      }),
      not_playing: t({
        zh: "现在不能走棋",
        en: "You can’t move right now",
        ja: "今は指せません",
      }),
      illegal: t({
        zh: "这步棋不合规则",
        en: "That move isn’t allowed",
        ja: "その手はルール違反です",
      }),
      not_your_turn: t({
        zh: "还没轮到你",
        en: "It’s not your turn yet",
        ja: "まだあなたの手番ではありません",
      }),
      game_over: t({
        zh: "对局已经结束了",
        en: "The game is already over",
        ja: "対局はすでに終了しています",
      }),
      rate_limited: t({
        zh: "说话太快啦，歇一会儿再发吧",
        en: "Slow down a little before sending more",
        ja: "送信が速すぎます。少し待ってから送ってください",
      }),
      custom_disabled: t({
        zh: "这个房间只允许经典棋子",
        en: "This room uses classic pieces only",
        ja: "このルームはクラシック駒のみ使用できます",
      }),
      too_fast: t({
        zh: "操作太快啦，慢一点",
        en: "Too fast — slow down a little",
        ja: "操作が速すぎます。少しゆっくりお願いします",
      }),
      not_allowed: t({
        zh: "只有房主能请观众离开",
        en: "Only the host can ask spectators to leave",
        ja: "観戦者を退室させられるのはホストのみです",
      }),
      emote_too_fast: t({
        zh: "贴图发得太快啦，3 秒一个～",
        en: "One sticker every 3 seconds~",
        ja: "スタンプは3秒に1回まで送れます〜",
      }),
      chat_refused: t({
        zh: "不能发网址、联系方式或广告哦，这条没有发出去",
        en: "Links, contact details and ads can’t be sent — that message didn’t go out",
        ja: "URLや連絡先、宣伝は送信できません（このメッセージは送られませんでした）",
      }),
      poll_too_fast: t({
        zh: "刷新太快啦",
        en: "Refreshing too fast",
        ja: "更新が速すぎます",
      }),
      denied: t({
        zh: "没能进入房间",
        en: "Couldn’t get into the room",
        ja: "ルームに入れませんでした",
      }),
      room_not_found: t({
        zh: "房间不存在",
        en: "This room doesn’t exist",
        ja: "このルームは見つかりません",
      }),
      not_joined: t({
        zh: "请先进入房间",
        en: "Join the room first",
        ja: "先にルームへ入室してください",
      }),
      too_large: t({
        zh: "消息太大了",
        en: "That message is too big",
        ja: "メッセージが長すぎます",
      }),
      no_identity: t({
        zh: "身份信息丢失了，请刷新页面再试",
        en: "We lost track of who you are. Please refresh the page.",
        ja: "セッション情報が失われました。ページを再読み込みしてください。",
      }),
      unknown: t({
        zh: "出了点小问题，请再试一次",
        en: "Something went wrong. Please try again.",
        ja: "エラーが発生しました。もう一度お試しください。",
      }),
    },
    waiting: {
      back: t({
        zh: "← 返回大厅",
        en: "← Back to lobby",
        ja: "← ロビーに戻る",
      }),
      titleHost: t({
        zh: "创建房间",
        en: "Your room",
        ja: "ルームを作成しました",
      }),
      titleGuest: t({
        zh: "等待开局",
        en: "Waiting to start",
        ja: "対局開始を待っています",
      }),
      subHost: t({
        zh: "把链接发给朋友，坐下就能开杀",
        en: "Send your friend the link — the game starts when they sit down",
        ja: "リンクを友だちに送ると、席に着いた瞬間に対局が始まります",
      }),
      subGuest: t({
        zh: "棋局还没开始，先坐下看看",
        en: "The game hasn’t started yet. Have a seat and look around",
        ja: "対局はまだ始まっていません。席に着いてお待ちください",
      }),
      code: t({ zh: "房间号", en: "Room code", ja: "ルーム番号" }),
      codeHint: t({
        zh: "朋友在首页输入房间号也能进来",
        en: "Friends can also type the code on the home page",
        ja: "ホーム画面でルーム番号を入力しても参加できます",
      }),
      scan1: t({
        zh: "手机扫一扫",
        en: "Scan with a phone",
        ja: "スマホで読み取ると",
      }),
      scan2: t({ zh: "直接坐到", en: "to sit right", ja: "そのまま向かいの" }),
      scan3: t({
        zh: "对面的位置 ↙",
        en: "across from me ↙",
        ja: "席に着けます ↙",
      }),
      noApp: t({
        zh: "（不用下载 App）",
        en: "(no app needed)",
        ja: "（アプリ不要）",
      }),
      linkLabel: t({ zh: "房间链接", en: "Room link", ja: "ルームのリンク" }),
      copy: t({ zh: "复制", en: "Copy", ja: "コピー" }),
      copied: t({ zh: "已复制 ✓", en: "Copied ✓", ja: "コピー済み ✓" }),
      systemShare: t({ zh: "系统分享", en: "Share", ja: "共有する" }),
      copyLink: t({ zh: "复制链接", en: "Copy link", ja: "リンクをコピー" }),
      saveQr: t({ zh: "保存二维码", en: "Save QR", ja: "QRを保存" }),
      autoStart1: t({
        zh: "对手一进房间，",
        en: "As soon as your",
        ja: "相手が入室すると",
      }),
      autoStart2: t({
        zh: "棋局就自动开始，",
        en: "opponent arrives, the",
        ja: "自動で対局スタート！",
      }),
      autoStart3: t({
        zh: "不用再点开始 ✈",
        en: "game starts by itself ✈",
        ja: "開始ボタンは不要です ✈",
      }),
      waitingFoe: t({
        zh: "等待对手",
        en: "Waiting for an opponent",
        ja: "対戦相手を待機中",
      }),
      watchers: t({ zh: "观众席", en: "Audience", ja: "観戦席" }),
      inviteWatch: t({
        zh: "邀请观战",
        en: "Invite to watch",
        ja: "観戦に招待",
      }),
      versus: t({ zh: "对", en: "vs", ja: "対" }),
      cancel: t({ zh: "取消房间", en: "Close room", ja: "ルームを閉じる" }),
      lobby: t({ zh: "回大厅", en: "Lobby", ja: "ロビーへ" }),
      start: t({
        zh: "开始对局（等待对手）",
        en: "Start (waiting for an opponent)",
        ja: "対局開始（相手を待機中）",
      }),
      wechat: t({
        zh: "点右上角 ··· 发送给朋友",
        en: "Tap ··· at the top right to send it to a friend",
        ja: "右上の「···」から友だちに共有できます",
      }),
      qrLabel: insert(
        t({
          zh: "{{code}} 房间二维码",
          en: "QR code for room {{code}}",
          ja: "ルーム {{code}} のQRコード",
        })
      ),
      /** Under the QR code in the saved PNG (canvas). */
      qrCaption: insert(
        t({
          zh: "纸上谈兵 · XQ-{{code}}",
          en: "Paper Generals · XQ-{{code}}",
          ja: "Paper Generals · XQ-{{code}}",
        })
      ),
      qrCaptionChess: insert(
        t({
          zh: "纸上谈兵 · 国际象棋 · XQ-{{code}}",
          en: "Paper Generals · Chess · XQ-{{code}}",
          ja: "Paper Generals · チェス · XQ-{{code}}",
        })
      ),
      qrFile: insert(
        t({
          zh: "纸上谈兵-XQ-{{code}}.png",
          en: "paper-generals-XQ-{{code}}.png",
          ja: "paper-generals-XQ-{{code}}.png",
        })
      ),
    },
    seat: {
      waiting: t({
        zh: "等待对手加入…",
        en: "Waiting for someone to join…",
        ja: "相手の参加を待っています…",
      }),
      empty: insert(
        t({
          zh: "{{side}} · 空位",
          en: "{{side}} · empty",
          ja: "{{side}} · 空席",
        })
      ),
      linkCopied: t({
        zh: "链接已复制 ✓",
        en: "Link copied ✓",
        ja: "リンクをコピーしました ✓",
      }),
      invite: t({
        zh: "+ 邀请好友",
        en: "+ Invite a friend",
        ja: "+ 友だちを招待",
      }),
      me: t({ zh: "（我）", en: " (me)", ja: "（自分）" }),
      guest: t({ zh: " · 游客", en: " · guest", ja: " · ゲスト" }),
      ready: t({ zh: "✓ 已准备", en: "✓ Ready", ja: "✓ 準備OK" }),
      away: t({ zh: "暂时离开了…", en: "Stepped away…", ja: "一時離席中…" }),
    },
    settings: {
      variant: t({ zh: "棋种", en: "Game", ja: "ゲーム" }),
      clock: t({ zh: "计时", en: "Clock", ja: "持ち時間" }),
      noClock: t({ zh: "不限时", en: "No clock", ja: "時間制限なし" }),
      who: t({ zh: "谁能进来", en: "Who can join", ja: "公開範囲" }),
      listed: t({
        zh: "已公开到房间列表",
        en: "Listed in the room list",
        ja: "ルーム一覧に公開",
      }),
      invite: t({ zh: "仅限邀请", en: "Invite only", ja: "招待のみ" }),
      custom: t({
        zh: "自定义棋子",
        en: "Hand-drawn pieces",
        ja: "カスタム駒",
      }),
      customOn: t({
        zh: "双方都能用自己画的棋子",
        en: "Both players can use their own drawings",
        ja: "お互いに手描きの駒を使えます",
      }),
      customOff: t({
        zh: "本局双方都用经典棋子",
        en: "Both players use classic pieces",
        ja: "この対局は双方ともクラシック駒を使用",
      }),
      allowed: t({ zh: "允许", en: "Allowed", ja: "許可" }),
      notAllowed: t({ zh: "不允许", en: "Not allowed", ja: "不可" }),
      spectate: t({ zh: "观战", en: "Watching", ja: "観戦" }),
      spectateOn: t({
        zh: "最多 8 人可以来看",
        en: "Up to 8 people can watch",
        ja: "最大8人まで観戦できます",
      }),
      spectateOff: t({
        zh: "坐满后谁也进不来",
        en: "Nobody else gets in once both seats are taken",
        ja: "2人そろった後は観戦できません",
      }),
      emotes: t({
        zh: "观众贴图",
        en: "Spectator stickers",
        ja: "観戦スタンプ",
      }),
      emotesOn: t({
        zh: "观众可以发贴图",
        en: "Spectators can send stickers",
        ja: "観戦者もスタンプを送れます",
      }),
      emotesOff: t({
        zh: "观众只能打字聊天",
        en: "Spectators can only type",
        ja: "観戦者はチャット入力のみ",
      }),
      side: t({ zh: "执子", en: "Host plays", ja: "ホストの手番" }),
      red: t({ zh: "红方先手", en: "Red (moves first)", ja: "紅（先手）" }),
      white: t({ zh: "白方先手", en: "White (moves first)", ja: "白（先手）" }),
      black: t({ zh: "黑方", en: "Black", ja: "黒" }),
      random: t({ zh: "随机", en: "Random", ja: "おまかせ" }),
      fixed: t({
        zh: "房间设置在创建时就定好了",
        en: "Room settings are fixed when the room is created",
        ja: "ルーム設定は作成時に確定します",
      }),
    },
  },
} satisfies Dictionary;

export default roomContent;
