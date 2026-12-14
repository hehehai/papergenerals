import { type Dictionary, insert, plural, t } from "intlayer";

/**
 * 棋子工坊 (/workshop): the files of components/features/game/workshop/
 * (workshop-view, workshop-draw-tools, workshop-set-card, piece-set-picker,
 * workshop-decor-panel, workshop-sound-panel, piece-labels).
 * Set, sticker and theme names: game/sets/sets.content.ts,
 * game/stickers/stickers.content.ts.
 */
const workshopContent = {
  key: "workshop",
  content: {
    title: t({ zh: "棋子工坊", en: "Piece Workshop", ja: "駒アトリエ" }),
    modes: t({
      zh: "工坊模式",
      en: "Workshop mode",
      ja: "アトリエモード",
    }),
    modeDraw: t({ zh: "✎ 绘制", en: "✎ Draw", ja: "✎ 描く" }),
    modeDecorate: t({
      zh: "✿ 装饰 & 套装",
      en: "✿ Decorate & sets",
      ja: "✿ 飾り＆セット",
    }),
    /** Leaving with unsaved changes (G1, docs/方案-离开与结束对局.md §7). */
    leave: {
      title: t({
        zh: "还有修改没保存",
        en: "You have unsaved changes",
        ja: "保存していない変更があります",
      }),
      text: t({
        zh: "现在离开的话，这些修改就没了。",
        en: "If you leave now, these changes will be lost.",
        ja: "このまま移動すると、変更内容は失われます。",
      }),
      stay: t({ zh: "继续编辑", en: "Keep editing", ja: "編集を続ける" }),
      save: t({ zh: "保存后离开", en: "Save and leave", ja: "保存して移動" }),
      discard: t({
        zh: "不保存，离开",
        en: "Leave without saving",
        ja: "保存せずに移動",
      }),
    },
    save: {
      button: t({
        zh: "保存我的套装",
        en: "Save my set",
        ja: "マイセットを保存",
      }),
      saving: t({ zh: "保存中…", en: "Saving…", ja: "保存しています…" }),
      savedAccount: t({
        zh: "已保存到账号 ✓",
        en: "Saved to your account ✓",
        ja: "アカウントに保存しました ✓",
      }),
      savedLocal: t({
        zh: "已保存到本机 ✓",
        en: "Saved on this device ✓",
        ja: "この端末に保存しました ✓",
      }),
      savedOffline: t({
        zh: "离线中：先存在这台设备上，联网后再保存到账号",
        en: "Offline: saved on this device; save to your account once you’re online",
        ja: "オフラインです：この端末に一時保存しました。オンラインになったらアカウントに保存できます",
      }),
      failed: t({
        zh: "保存失败，请重试",
        en: "Couldn’t save. Try again?",
        ja: "保存できませんでした。もう一度お試しください",
      }),
      quotaShort: t({
        zh: "今天传不了更多图了",
        en: "No more uploads today",
        ja: "本日の画像アップロード上限です",
      }),
      quotaTitle: t({
        zh: "今天的纸用完啦",
        en: "Out of paper for today",
        ja: "本日の画用紙を使い切りました",
      }),
      tooFastTitle: t({
        zh: "慢一点点",
        en: "A little slower",
        ja: "少しゆっくりお試しください",
      }),
      keptLocal: t({
        zh: "套装先存在这台设备上了；明天再点一次保存，图片就能传上去。",
        en: "Your set is kept on this device for now — save again tomorrow to upload its pictures.",
        ja: "セットはいったんこの端末に保存しました。明日もう一度保存を押すと画像をアップロードできます。",
      }),
      quotaLogin: t({ zh: "去登录", en: "Log in", ja: "ログイン" }),
      dirty: t({
        zh: "有未保存的修改",
        en: "Unsaved changes",
        ja: "未保存の変更があります",
      }),
      toMyPieces: t({
        zh: "保存到我的棋子",
        en: "Save to my pieces",
        ja: "マイ駒に保存",
      }),
    },
    crumb: t({ zh: "我的套装 ›", en: "My set ›", ja: "マイセット ›" }),
    crumbNote: t({
      zh: "（红方 / 黑方共用造型，自动换色）",
      en: "(Red and Black share the look, colors swap automatically)",
      ja: "（赤・黒で同じ形を使い、色が自動で切り替わります）",
    }),
    crumbNoteChess: t({
      zh: "（白方 / 黑方共用造型，自动换色）",
      en: "(White and Black share the look, colors swap automatically)",
      ja: "（白・黒で同じ形を使い、色が自動で切り替わります）",
    }),
    crumbNoteShogi: t({
      zh: "（先手 / 后手共用造型，底盘自动区分方向与配色）",
      en: "(Sente and Gote share the look, base direction and colors swap)",
      ja: "（先手・後手で同じ形を使い、向きと配色が自動で切り替わります）",
    }),
    variant: {
      label: t({ zh: "给哪种棋做：", en: "Pieces for:", ja: "作るゲーム：" }),
      aria: t({ zh: "棋种", en: "Game", ja: "ゲームの種類" }),
      shared: t({
        zh: "王/玉、车/飞车、马/桂马、象/角行、兵/步兵在三种棋里共用同一份设计",
        en: "King, rook, knight, bishop and pawn share the same designs across chess, xiangqi and shogi",
        ja: "王・飛・桂・角・歩（キング・ルーク・ナイト・ビショップ・ポーン）は3つのゲームで共通のデザインです",
      }),
      sharedShort: t({
        zh: "三种棋共用 5 种棋子",
        en: "5 pieces shared across games",
        ja: "3つのゲームで5種類の駒を共用",
      }),
    },
    pickPiece: t({ zh: "选择棋子", en: "Choose a piece", ja: "駒を選ぶ" }),
    previewSide: t({
      zh: "预览阵营",
      en: "Preview side",
      ja: "陣営プレビュー",
    }),
    redLook: t({ zh: "红方看看", en: "See Red", ja: "赤を見る" }),
    whiteLook: t({ zh: "白方看看", en: "See White", ja: "白を見る" }),
    blackLook: t({ zh: "黑方看看", en: "See Black", ja: "黒を見る" }),
    senteLook: t({ zh: "先手看看", en: "See Sente", ja: "先手を見る" }),
    goteLook: t({ zh: "后手看看", en: "See Gote", ja: "後手を見る" }),
    tools: {
      label: t({ zh: "画笔工具", en: "Drawing tools", ja: "描画ツール" }),
      pencil: t({ zh: "铅笔", en: "Pencil", ja: "鉛筆" }),
      pencilHint: t({
        zh: "细细的铅笔线",
        en: "Thin pencil lines",
        ja: "細い鉛筆の線",
      }),
      marker: t({ zh: "马克笔", en: "Marker", ja: "マーカー" }),
      markerHint: t({
        zh: "粗粗的马克笔",
        en: "Thick marker lines",
        ja: "太めのマーカー線",
      }),
      crayon: t({ zh: "彩铅", en: "Crayon", ja: "色鉛筆" }),
      crayonHint: t({
        zh: "中等粗细的彩铅",
        en: "Medium colored pencil",
        ja: "ほどよい太さの色鉛筆",
      }),
      eraser: t({ zh: "橡皮", en: "Eraser", ja: "消しゴム" }),
      eraserHint: t({
        zh: "点一下线条就擦掉它",
        en: "Tap a line to erase it",
        ja: "線をタップして消せます",
      }),
      undo: t({ zh: "撤销", en: "Undo", ja: "元に戻す" }),
      redo: t({ zh: "重做", en: "Redo", ja: "やり直す" }),
      clear: t({ zh: "清空", en: "Clear", ja: "クリア" }),
      clearHint: t({
        zh: "清空线条（没画就用经典棋子）",
        en: "Clear all lines (empty = classic piece)",
        ja: "線をすべて消します（未描画はクラシック駒になります）",
      }),
    },
    colors: {
      auto: t({ zh: "阵营色", en: "Team color", ja: "陣営カラー" }),
      autoMark: t({ zh: "阵", en: "T", ja: "陣" }),
      originalMark: t({ zh: "原", en: "O", ja: "元" }),
      red: t({ zh: "红", en: "Red", ja: "赤" }),
      orange: t({ zh: "橙", en: "Orange", ja: "橙" }),
      yellow: t({ zh: "黄", en: "Yellow", ja: "黄" }),
      green: t({ zh: "绿", en: "Green", ja: "緑" }),
      blue: t({ zh: "蓝", en: "Blue", ja: "青" }),
      purple: t({ zh: "紫", en: "Purple", ja: "紫" }),
      brown: t({ zh: "棕", en: "Brown", ja: "茶" }),
      ink: t({ zh: "墨", en: "Ink", ja: "墨" }),
    },
    canvas: {
      drawAria: insert(
        t({
          zh: "画布：画一只{{piece}}",
          en: "Canvas: draw a {{piece}}",
          ja: "キャンバス：{{piece}}を描く",
        })
      ),
      decorAria: insert(
        t({
          zh: "给{{piece}}贴贴纸",
          en: "Put stickers on the {{piece}}",
          ja: "{{piece}}にシールを貼る",
        })
      ),
      builtinNote: insert(
        t({
          zh: "现在是{{set}}的「{{character}}」，画一笔就换成你画的",
          en: "This is {{character}} from {{set}} — draw a line to switch to your own",
          ja: "現在は{{set}}の「{{character}}」です。線を描くと手描きに切り替わります",
        })
      ),
      paperNote: t({
        zh: "现在显示 AI 纸片版 · 改了线稿可以再润色一张",
        en: "Showing the AI cut-out · change the doodle to touch up a new one",
        ja: "AI紙スタンドを表示中 · 線画を直してもう一度AI仕上げできます",
      }),
      drawNote: insert(
        t({
          zh: "画布 · 一笔一笔画出你的{{piece}}",
          en: "Canvas · draw your {{piece}} line by line",
          ja: "キャンバス · {{piece}}を一筆ずつ描いてみましょう",
        })
      ),
      strokes: insert(
        t({
          zh: "笔画 {{n}}/{{max}}",
          en: "Lines {{n}}/{{max}}",
          ja: "線 {{n}}/{{max}}",
        })
      ),
      unsaved: t({ zh: " · 还没保存", en: " · not saved", ja: " · 未保存" }),
      tipWire: t({
        zh: "提示：线条闭合越完整，3D 线稿越好看～",
        en: "Tip: closed shapes make the nicest 3D wire~",
        ja: "ヒント：線をしっかり閉じると、3Dワイヤーがきれいに見えます",
      }),
      tipSketch: t({
        zh: "提示：画完整一点，剪出来的纸片更好看～",
        en: "Tip: complete shapes make the nicest cut-outs~",
        ja: "ヒント：輪郭をしっかり描くと、切り抜いた紙スタンドがきれいに見えます",
      }),
      maxStrokes: insert(
        t({
          zh: "最多 {{max}} 笔",
          en: "{{max}} lines at most",
          ja: "最大{{max}}本まで",
        })
      ),
      full: t({
        zh: "这只棋子已经画得够满啦",
        en: "This piece is full of drawing already",
        ja: "この駒はもう十分に描き込まれています",
      }),
      maxStickers: insert(
        t({
          zh: "每个棋子最多 {{max}} 张贴纸",
          en: "{{max}} stickers per piece at most",
          ja: "1つの駒につきシールは最大{{max}}枚までです",
        })
      ),
      color: t({ zh: "颜色", en: "Color", ja: "色" }),
      width: t({ zh: "线宽", en: "Width", ja: "太さ" }),
      trace: t({ zh: "模板描摹", en: "Tracing guide", ja: "下絵ガイド" }),
      traceHint: t({
        zh: "（显示淡淡的参考轮廓，照着描就行）",
        en: "(shows a faint outline to trace)",
        ja: "（うすい輪郭を表示します。なぞるだけで描けます）",
      }),
      sample: t({
        zh: "用示例线稿",
        en: "Use the sample",
        ja: "サンプル線画を使う",
      }),
    },
    preview: {
      title: t({
        zh: "实时 3D 预览",
        en: "Live 3D preview",
        ja: "リアルタイム3Dプレビュー",
      }),
      title2d: t({
        zh: "实时 2D 预览",
        en: "Live 2D preview",
        ja: "リアルタイム2Dプレビュー",
      }),
      drag: t({
        zh: " · 拖动旋转",
        en: " · drag to spin",
        ja: " · ドラッグで回転",
      }),
      spin: t({
        zh: "↻ 360° 旋转",
        en: "↻ 360° spin",
        ja: "↻ 360°回転",
      }),
      style: t({ zh: "风格", en: "Style", ja: "スタイル" }),
      styleAria: t({
        zh: "显示风格",
        en: "Display style",
        ja: "表示スタイル",
      }),
      sketch: t({ zh: "纸片", en: "Cut-out", ja: "紙スタンド" }),
      wire: t({ zh: "彩色铁丝", en: "Wire", ja: "カラーワイヤー" }),
      builtin: t({ zh: "内置角色", en: "Character", ja: "収録キャラ" }),
      paper: t({ zh: "AI 纸片", en: "AI cut-out", ja: "AI紙スタンド" }),
      sourceSketch: t({
        zh: "纸片风格",
        en: "Paper cut-out",
        ja: "紙スタンド風",
      }),
      sourceWire: t({
        zh: "彩色铁丝风格",
        en: "Colored wire",
        ja: "カラーワイヤー風",
      }),
      sourceBuiltin: t({
        zh: "内置角色纸片",
        en: "Character cut-out",
        ja: "収録キャラ紙スタンド",
      }),
      sourcePaper: t({
        zh: "AI 纸片立牌",
        en: "AI paper standee",
        ja: "AI紙スタンド",
      }),
      decorSpin: t({
        zh: "↻ 拖动旋转 · 看看动画",
        en: "↻ Drag to spin · watch it move",
        ja: "↻ ドラッグで回転 · 動きを確認",
      }),
    },
    ai: {
      open: t({ zh: "✦ AI 润色", en: "✦ AI touch-up", ja: "✦ AI仕上げ" }),
      close: t({
        zh: "收起 AI 润色",
        en: "Hide AI touch-up",
        ja: "AI仕上げを閉じる",
      }),
      loadFailed: t({
        zh: "无法打开 AI 润色，请重试。",
        en: "Couldn’t open AI touch-up. Try again?",
        ja: "AI仕上げを開けませんでした。もう一度お試しください。",
      }),
      /** On the button, signed in: today's touch-ups left. */
      left: insert(
        t({
          zh: "剩 {{remaining}} 次",
          en: "{{remaining}} left",
          ja: "残り{{remaining}}回",
        })
      ),
    },
    decor: {
      title: t({ zh: "装饰：", en: "Decorate: ", ja: "飾り：" }),
      aiPaper: t({ zh: "AI 纸片", en: "AI cut-out", ja: "AI紙スタンド" }),
      classic: t({
        zh: "经典棋子",
        en: "Classic piece",
        ja: "クラシック駒",
      }),
      sameLook: t({
        zh: " · 红方 / 黑方同款，自动换色",
        en: " · same look for Red and Black, colors swap",
        ja: " · 赤・黒共通デザイン（自動で配色変更）",
      }),
      sameLookChess: t({
        zh: " · 白方 / 黑方同款，自动换色",
        en: " · same look for White and Black, colors swap",
        ja: " · 白・黒共通デザイン（自動で配色変更）",
      }),
      sameLookShogi: t({
        zh: " · 先手 / 后手同款，自动换边色与朝向",
        en: " · same look for Sente and Gote, colors swap",
        ja: " · 先手・後手共通デザイン（向きと配色が自動で切替）",
      }),
      confirmTheme: {
        title: insert(
          t({
            zh: "换上「{{theme}}」？",
            en: "Dress up as “{{theme}}”?",
            ja: "「{{theme}}」に着せ替えますか？",
          })
        ),
        text: insert(
          t({
            zh: "会换掉全部棋子上已经贴的 {{count}} 张贴纸。",
            en: "It replaces the {{count}} stickers already on your pieces.",
            ja: "すべての駒に貼られている{{count}}枚のシールが置き換わります。",
          })
        ),
        yes: t({ zh: "换上", en: "Dress up", ja: "着せ替える" }),
      },
      confirmClear: {
        title: t({
          zh: "撕掉全部贴纸？",
          en: "Peel off every sticker?",
          ja: "シールをすべてはがしますか？",
        }),
        text: insert(
          t({
            zh: "全部棋子上的 {{count}} 张贴纸都会撕掉。",
            en: "All {{count}} stickers come off your pieces.",
            ja: "すべての駒から{{count}}枚のシールをはがします。",
          })
        ),
        yes: t({ zh: "撕掉", en: "Peel off", ja: "はがす" }),
      },
      themes: t({
        zh: "一键装扮",
        en: "Dress-up themes",
        ja: "まとめて着せ替え",
      }),
      themesNote: t({
        zh: "全部棋子（含后）一起换上，再逐个微调",
        en: "Dress all your pieces (queen too) at once, then fine-tune",
        ja: "すべての駒（クイーン含む）を一括で着せ替えてから細かく調整できます",
      }),
      clearThemes: t({
        zh: "✕ 清除装饰",
        en: "✕ Remove all",
        ja: "✕ 飾りをすべて外す",
      }),
      /** Badge on a holiday theme when the holiday is near (game/stickers/holidays.ts). */
      inSeason: t({ zh: "应节", en: "Seasonal", ja: "季節限定" }),
      stickers: t({ zh: "贴纸", en: "Stickers", ja: "シール" }),
      stickersNote: insert(
        t({
          zh: "已贴 {{n}}/{{max}} · 先点贴纸，再点画布放上去；拖动摆放，滚轮缩放",
          en: "{{n}}/{{max}} placed · pick a sticker, then tap the canvas; drag to move, scroll to resize",
          ja: "{{n}}/{{max}}枚 · シールを選んでキャンバスをタップすると配置できます。ドラッグで移動、ホイールで拡大縮小",
        })
      ),
      stickerTabs: t({
        zh: "贴纸分类",
        en: "Sticker groups",
        ja: "シールカテゴリ",
      }),
      color: t({ zh: "颜色", en: "Color", ja: "色" }),
      colorSelected: insert(
        t({
          zh: "点缀色 · 选中的「{{sticker}}」",
          en: "Tint · selected: {{sticker}}",
          ja: "アクセント色 · 選択中「{{sticker}}」",
        })
      ),
      colorHint: t({
        zh: "先点画布上的贴纸选中它，再换颜色",
        en: "Tap a sticker on the canvas first, then pick a color",
        ja: "まずキャンバス上のシールをタップして選択してから色を選んでください",
      }),
      size: t({ zh: "大小", en: "Size", ja: "大きさ" }),
      rotate: t({ zh: "旋转", en: "Rotate", ja: "回転" }),
      remove: t({
        zh: "删除这张（Delete）",
        en: "Remove this one (Delete)",
        ja: "このシールを削除（Delete）",
      }),
      clear: t({
        zh: "撕掉全部贴纸",
        en: "Peel off all stickers",
        ja: "シールをすべてはがす",
      }),
      idle: t({
        zh: "待机动画",
        en: "Idle animation",
        ja: "待機アニメーション",
      }),
      idleNote: t({
        zh: "整套棋子一起",
        en: "For the whole set",
        ja: "セット全体に適用",
      }),
      idleAnims: {
        breathe: t({ zh: "呼吸 ◌", en: "Breathe ◌", ja: "呼吸 ◌" }),
        breatheHint: t({
          zh: "鼓起来又瘪下去",
          en: "Puffs up and down",
          ja: "ふくらんだり縮んだりします",
        }),
        sway: t({ zh: "摇摆 ≈", en: "Sway ≈", ja: "ゆらゆら ≈" }),
        swayHint: t({
          zh: "左右晃悠",
          en: "Rocks side to side",
          ja: "左右にゆらゆら揺れます",
        }),
        bounce: t({ zh: "跳跳 ⌒", en: "Bounce ⌒", ja: "ぴょんぴょん ⌒" }),
        bounceHint: t({
          zh: "原地蹦蹦跳",
          en: "Hops in place",
          ja: "その場でぴょんぴょん跳ねます",
        }),
        still: t({ zh: "不动 ·", en: "Still ·", ja: "静止 ·" }),
        stillHint: t({
          zh: "站得笔直",
          en: "Stands nice and still",
          ja: "まっすぐ静かに立ちます",
        }),
      },
      capture: t({
        zh: "吃子动画",
        en: "Capture animation",
        ja: "駒取り演出",
      }),
      captureNote: t({
        zh: "你的棋子吃掉对手时的演出",
        en: "What happens when your piece captures one",
        ja: "相手の駒を取ったときの演出です",
      }),
      captureAnims: {
        scribble: t({
          zh: "墨迹涂掉",
          en: "Scribble out",
          ja: "インクで塗りつぶし",
        }),
        scribbleHint: t({
          zh: "一团墨线划掉，转着圈飞走",
          en: "Scribbled over in ink, then spins away",
          ja: "インクの線でぐるっと消えて飛んでいきます",
        }),
        crumple: t({
          zh: "纸团飞走",
          en: "Crumple & toss",
          ja: "紙くずにしてポイ",
        }),
        crumpleHint: t({
          zh: "揉成纸团，扔到一边",
          en: "Crumpled into a ball and tossed aside",
          ja: "くしゃっと丸めて横へ飛ばします",
        }),
        eraser: t({
          zh: "橡皮擦除",
          en: "Erase",
          ja: "消しゴムで消去",
        }),
        eraserHint: t({
          zh: "橡皮从上往下擦掉",
          en: "Rubbed out from top to bottom",
          ja: "消しゴムで上から下へきれいに消します",
        }),
      },
      previewCapture: t({
        zh: "▶ 预览吃子动画",
        en: "▶ Preview capture",
        ja: "▶ 駒取り演出をプレビュー",
      }),
      save: t({ zh: "保存装饰", en: "Save decorations", ja: "飾りを保存" }),
    },
    sound: {
      title: t({ zh: "声音", en: "Sound", ja: "サウンド" }),
      note: insert(
        t({
          zh: "「{{piece}}」走动时的叫声 · 对手也听得到",
          en: "The noise {{piece}} makes when it moves · your opponent hears it too",
          ja: "「{{piece}}」が動くときの音 · 対戦相手にも聞こえます",
        })
      ),
      preview: t({ zh: "▶ 试听", en: "▶ Listen", ja: "▶ 試聴" }),
      voiceOff: t({
        zh: " · 棋子语音已关闭（对局里点 🔊 打开）",
        en: " · piece voices are off (turn them on with 🔊 in a game)",
        ja: " · 駒ボイスはオフです（対局画面の 🔊 でオンにできます）",
      }),
      /** What 默认 sounds like per piece type. */
      defaults: {
        K: t({
          zh: "猫头鹰「呼呼」",
          en: "Owl “hoo-hoo”",
          ja: "フクロウ「ホーホー」",
        }),
        A: t({
          zh: "小蜜蜂「嗡嗡」",
          en: "Bee “bzzz”",
          ja: "ミツバチ「ブーン」",
        }),
        B: t({
          zh: "小象「嘟——」",
          en: "Elephant “toot!”",
          ja: "こぞう「パオーン！」",
        }),
        N: t({
          zh: "小马「哒哒·咴」",
          en: "Pony “clip-clop, neigh”",
          ja: "こうま「パカパカ・ヒヒーン」",
        }),
        R: t({
          zh: "小木车「咕噜噜」",
          en: "Cart “rumble-rumble”",
          ja: "木車「ゴロゴロ」",
        }),
        C: t({
          zh: "小火炮「嘭·啵」",
          en: "Cannon “boom-pop”",
          ja: "大砲「ドーン・ポン」",
        }),
        P: t({
          zh: "小兵「嘿！」",
          en: "Soldier “hey!”",
          ja: "兵士「えいっ！」",
        }),
        Q: t({
          zh: "女王的竖琴「叮铃铃~」",
          en: "Queen’s harp “tinkle-tinkle~”",
          ja: "女王のハープ「ポロロン♪」",
        }),
      },
      /** Voice presets (SOUND_PRESETS ids): name + what it sounds like. */
      presets: {
        default: {
          name: t({ zh: "默认", en: "Default", ja: "デフォルト" }),
          hint: t({
            zh: "每种棋子自己的叫声",
            en: "Each piece’s own noise",
            ja: "それぞれの駒の固有ボイス",
          }),
        },
        spring: {
          name: t({ zh: "弹簧", en: "Spring", ja: "ばね" }),
          hint: t({
            zh: "boing~ 弹一下",
            en: "boing~ a little bounce",
            ja: "びよーん、と弾む音",
          }),
        },
        woodblock: {
          name: t({ zh: "木鱼", en: "Woodblock", ja: "ウッドブロック" }),
          hint: t({
            zh: "笃笃，清脆的木头声",
            en: "tok-tok, crisp wood",
            ja: "コンコン、軽やかな木の音",
          }),
        },
        whistle: {
          name: t({ zh: "口哨", en: "Whistle", ja: "ホイッスル" }),
          hint: t({
            zh: "滑音口哨",
            en: "A slide whistle",
            ja: "ぴゅーっと鳴るスライド笛",
          }),
        },
        drum: {
          name: t({ zh: "小鼓", en: "Drum", ja: "小太鼓" }),
          hint: t({
            zh: "咚！吃子时打一串",
            en: "Dum! A drum roll when it captures",
            ja: "ドン！駒を取ると連打します",
          }),
        },
        bubble: {
          name: t({ zh: "啵啵", en: "Bubbles", ja: "シャボン玉" }),
          hint: t({
            zh: "冒两个泡泡",
            en: "Two little bubbles",
            ja: "ぽこぽこと泡が弾ける音",
          }),
        },
        bell: {
          name: t({ zh: "铃铛", en: "Bell", ja: "すず" }),
          hint: t({ zh: "叮～", en: "Ding~", ja: "チリン♪" }),
        },
        mute: {
          name: t({ zh: "静音", en: "Silent", ja: "ミュート" }),
          hint: t({
            zh: "这个棋子不出声",
            en: "This piece stays quiet",
            ja: "この駒は音を出さない",
          }),
        },
        meow: {
          name: t({ zh: "喵", en: "Meow", ja: "にゃー" }),
          hint: t({
            zh: "小猫叫一声，吃子时喵喵",
            en: "A kitty meow, meow-meow when it captures",
            ja: "子猫の声。駒を取るとにゃーにゃー",
          }),
        },
        dingdong: {
          name: t({ zh: "叮咚", en: "Ding-dong", ja: "ピンポン" }),
          hint: t({
            zh: "甜甜的两声门铃",
            en: "A sweet two-note doorbell",
            ja: "やさしい2音のチャイム",
          }),
        },
        gong: {
          name: t({ zh: "小锣", en: "Gong", ja: "どら" }),
          hint: t({
            zh: "哐～ 鸣锣开道",
            en: "Bwong~ make way!",
            ja: "ジャーン！威勢のいい銅鑼",
          }),
        },
        wardrum: {
          name: t({ zh: "战鼓", en: "War drum", ja: "陣太鼓" }),
          hint: t({
            zh: "咚！擂鼓出征",
            en: "Boom! Off to battle",
            ja: "ドーン！出陣の太鼓",
          }),
        },
        beep: {
          name: t({ zh: "哔哔", en: "Beep", ja: "ピポッ" }),
          hint: t({
            zh: "小机器人哔哔叫",
            en: "A little robot beeping",
            ja: "小さなロボットの電子音",
          }),
        },
        roar: {
          name: t({ zh: "嗷呜", en: "Roar", ja: "がおー" }),
          hint: t({
            zh: "小恐龙奶声奶气地吼",
            en: "A baby dino’s tiny roar",
            ja: "赤ちゃん恐竜のかわいい咆哮",
          }),
        },
      },
    },
    setCard: {
      title: t({ zh: "我的套装", en: "My set", ja: "マイセット" }),
      done: t({ zh: "已完成", en: "Done", ja: "完成" }),
      builtinCount: insert(
        t({
          zh: " · 角色 {{n}}",
          en: " · characters {{n}}",
          ja: " · キャラ {{n}}",
        })
      ),
      emptyCount: insert(
        t({
          zh: " · 未绘制 {{n}}",
          en: " · empty {{n}}",
          ja: " · 未描画 {{n}}",
        })
      ),
      progress: insert(
        t({
          zh: "{{total}} 种棋子里画好了 {{n}} 种",
          en: "{{n}} of {{total}} pieces drawn",
          ja: "{{total}}種類中 {{n}}種類の駒を描きました",
        })
      ),
      status: {
        drawn: t({ zh: "已完成 ✓", en: "Done ✓", ja: "完成 ✓" }),
        ai: t({ zh: "AI 纸片", en: "AI cut-out", ja: "AI紙スタンド" }),
        builtin: t({ zh: "角色", en: "Character", ja: "キャラ" }),
        classic: t({ zh: "未绘制", en: "Empty", ja: "未描画" }),
      },
      drawnPaper: t({
        zh: "自绘纸片",
        en: "My drawing",
        ja: "手描き紙スタンド",
      }),
      drawnWire: t({
        zh: "自绘铁丝",
        en: "My wire",
        ja: "手描きワイヤー",
      }),
      aiPaper: t({ zh: "AI 纸片", en: "AI cut-out", ja: "AI紙スタンド" }),
      classic: t({ zh: "经典棋子", en: "Classic", ja: "クラシック駒" }),
      stickers: t({
        zh: plural({ one: "{{count}} 张贴纸", other: "{{count}} 张贴纸" }),
        en: plural({ one: "{{count}} sticker", other: "{{count}} stickers" }),
        ja: plural({ one: "シール{{count}}枚", other: "シール{{count}}枚" }),
      }),
      goDraw: t({ zh: "+ 去绘制", en: "+ Draw it", ja: "+ 描いてみる" }),
      tip: t({
        zh: "小贴士：底座永远保留汉字，对手一眼就认得出是什么棋～",
        en: "Tip: the base always keeps its Chinese character, so your opponent knows which piece it is~",
        ja: "ヒント：台座には漢字が常に残るので、相手にもどの駒かひと目で分かります。",
      }),
      tipChess: t({
        zh: "小贴士：国际象棋的底座是棋子剪影，对手一眼就认得出是什么棋～",
        en: "Tip: in chess the base always shows the piece’s silhouette, so your opponent knows which piece it is~",
        ja: "ヒント：チェスの台座には駒のシルエットが残るので、相手にもどの駒かひと目で分かります。",
      }),
      tipShogi: t({
        zh: "小贴士：日本将棋底座永远保留五边形与朝向，升变后立牌会自动戴上金色小皇冠～",
        en: "Tip: in shogi the pentagonal base always shows direction, and promoted standees automatically wear a golden crown~",
        ja: "ヒント：将棋の五角形の台座は向きを保ち、成ると紙スタンドに金の王冠が自動で付きます。",
      }),
      tipSignIn: t({
        zh: " 登录后套装存到账号，换设备也能用。",
        en: " Log in to keep your set in your account on any device.",
        ja: " ログインするとアカウントに保存され、別の端末でも使えます。",
      }),
      blackRow: t({
        zh: "黑方预览",
        en: "Black preview",
        ja: "黒のプレビュー",
      }),
      blackPiece: insert(
        t({
          zh: "黑方 {{piece}}",
          en: "Black {{piece}}",
          ja: "黒 {{piece}}",
        })
      ),
      footer1: t({
        zh: "每种棋子只画一次，「阵营色」的线在红 / 黑方自动换成",
        en: "Draw each piece once: “team color” lines turn into",
        ja: "各駒を1回描くだけで、「陣営カラー」の線は赤・黒に合わせて自動で",
      }),
      vermilion: t({
        zh: "朱红彩铅",
        en: "vermilion pencil",
        ja: "朱色の色鉛筆",
      }),
      indigo: t({
        zh: "靛蓝圆珠笔",
        en: "indigo ballpoint",
        ja: "藍色のボールペン",
      }),
      footer2: t({
        zh: "配色 · 没画的棋子用经典棋子补",
        en: " for Red / Black · empty pieces use classic ones",
        ja: "に切り替わります · 描いていない駒はクラシック駒になります",
      }),
      footer1Chess: t({
        zh: "每种棋子只画一次，「阵营色」的线在白 / 黑方自动换成",
        en: "Draw each piece once: “team color” lines turn into",
        ja: "各駒を1回描くだけで、「陣営カラー」の線は白・黒に合わせて自動で",
      }),
      footer2Chess: t({
        zh: "配色 · 没画的棋子用经典棋子补",
        en: " for White / Black · empty pieces use classic ones",
        ja: "に切り替わります · 描いていない駒はクラシック駒になります",
      }),
      footer1Shogi: t({
        zh: "每种棋子只画一次，「阵营色」的线在先手 / 后手自动换成",
        en: "Draw each piece once: “team color” lines turn into",
        ja: "各駒を1回描くだけで、「陣営カラー」の線は先手・後手に合わせて自動で",
      }),
      footer2Shogi: t({
        zh: "配色 · 没画的棋子用经典五边形木牌补",
        en: " for Sente / Gote · empty pieces use classic koma",
        ja: "に切り替わります · 描いていない駒はクラシック駒になります",
      }),
    },
    gallery: {
      title: t({ zh: "套装画廊", en: "Set gallery", ja: "セットギャラリー" }),
      note: t({
        zh: "点一套换上 · 也可以在上面每种棋子的「角色▾」里混搭",
        en: "Tap a set to use it · or mix and match with each piece’s “Character ▾”",
        ja: "タップして着せ替え · 上の各駒の「キャラ▾」から自由に組み合わせることもできます",
      }),
      all: t({ zh: "全部", en: "All", ja: "すべて" }),
      plain: t({ zh: "简约", en: "Simple", ja: "シンプル" }),
      lines: t({ zh: "线条套装", en: "Line Set", ja: "ラインセット" }),
      linesHint: t({
        zh: "会转的 3D 线条",
        en: "Spinning 3D lines",
        ja: "くるくる回る3Dライン",
      }),
      classic: t({
        zh: "经典棋子",
        en: "Classic Pieces",
        ja: "クラシック駒",
      }),
      classicHint: t({
        zh: "朴素的木头棋子",
        en: "Plain wooden discs",
        ja: "素朴な木製ディスク",
      }),
      /** Under the gallery: the Forest set is open (CC BY 4.0, /pieces). */
      openSet: t({
        zh: "森林套装的棋子可以免费下载：",
        en: "The Forest Friends pieces are free to download:",
        ja: "森のなかまセットの駒は無料でダウンロードできます：",
      }),
      openSetLink: t({
        zh: "CC BY 4.0 · 下载",
        en: "CC BY 4.0 · Download",
        ja: "CC BY 4.0 · ダウンロード",
      }),
      confirm: {
        title: insert(
          t({
            zh: "换成「{{set}}」？",
            en: "Switch to “{{set}}”?",
            ja: "「{{set}}」に切り替えますか？",
          })
        ),
        text: t({
          zh: "会替换现在整套棋子（两种棋的全部棋子：自绘、贴纸、AI 图的选择都会换掉）。",
          en: "It replaces your whole set (the pieces of both games: drawings, stickers and AI pictures).",
          ja: "現在のセット全体が置き換わります（両ゲームのすべての駒について、手描き・シール・AI画像の選択が切り替わります）。",
        }),
        yes: t({ zh: "换上", en: "Switch", ja: "切り替える" }),
      },
    },
    source: {
      label: t({ zh: "显示方式", en: "Shown as", ja: "表示方法" }),
      builtinOpen: t({ zh: "角色▾", en: "Character▾", ja: "キャラ▾" }),
      builtin: t({ zh: "角色", en: "Character", ja: "キャラ" }),
      builtinHint: t({
        zh: "内置套装的角色 · 再点一下换别的套装",
        en: "A built-in character · tap again to pick another set",
        ja: "収録セットのキャラ · もう一度タップして別セットに変更",
      }),
      drawing: t({ zh: "自绘", en: "Mine", ja: "手描き" }),
      drawingEmpty: t({
        zh: "我画的棋子（没画就用经典棋子）",
        en: "My drawing (empty = classic piece)",
        ja: "手描きの駒（未描画はクラシック駒）",
      }),
      drawingWire: t({
        zh: "我画的线稿 · 彩色铁丝（风格在「绘制」页切换）",
        en: "My doodle · colored wire (change the style on “Draw”)",
        ja: "手描き線画 · カラーワイヤー（「描く」タブでスタイル変更）",
      }),
      drawingPaper: t({
        zh: "我画的线稿 · 纸片（风格在「绘制」页切换）",
        en: "My doodle · paper cut-out (change the style on “Draw”)",
        ja: "手描き線画 · 紙スタンド（「描く」タブでスタイル変更）",
      }),
      ai: t({ zh: "AI", en: "AI", ja: "AI" }),
      aiHint: t({ zh: "AI 纸片版", en: "AI cut-out", ja: "AI紙スタンド" }),
      pickOther: insert(
        t({
          zh: "{{label}} · 换别的套装的角色",
          en: "{{label}} · pick a character from another set",
          ja: "{{label}} · 別のセットのキャラを選ぶ",
        })
      ),
      swap: t({ zh: "换角色 ·", en: "Swap character ·", ja: "キャラ変更 ·" }),
    },
  },
} satisfies Dictionary;

export default workshopContent;
