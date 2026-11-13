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
    title: t({ zh: "棋子工坊", en: "Piece Workshop" }),
    modes: t({ zh: "工坊模式", en: "Workshop mode" }),
    modeDraw: t({ zh: "✎ 绘制", en: "✎ Draw" }),
    modeDecorate: t({ zh: "✿ 装饰 & 套装", en: "✿ Decorate & sets" }),
    /** Leaving with unsaved changes (G1, docs/方案-离开与结束对局.md §7). */
    leave: {
      title: t({ zh: "还有修改没保存", en: "You have unsaved changes" }),
      text: t({
        zh: "现在离开的话，这些修改就没了。",
        en: "If you leave now, these changes will be lost.",
      }),
      stay: t({ zh: "继续编辑", en: "Keep editing" }),
      save: t({ zh: "保存后离开", en: "Save and leave" }),
      discard: t({ zh: "不保存，离开", en: "Leave without saving" }),
    },
    save: {
      button: t({ zh: "保存我的套装", en: "Save my set" }),
      saving: t({ zh: "保存中…", en: "Saving…" }),
      savedAccount: t({ zh: "已保存到账号 ✓", en: "Saved to your account ✓" }),
      savedLocal: t({ zh: "已保存到本机 ✓", en: "Saved on this device ✓" }),
      savedOffline: t({
        zh: "离线中：先存在这台设备上，联网后再保存到账号",
        en: "Offline: saved on this device; save to your account once you’re online",
      }),
      failed: t({ zh: "保存失败，请重试", en: "Couldn’t save. Try again?" }),
      quotaShort: t({
        zh: "今天传不了更多图了",
        en: "No more uploads today",
      }),
      quotaTitle: t({ zh: "今天的纸用完啦", en: "Out of paper for today" }),
      tooFastTitle: t({ zh: "慢一点点", en: "A little slower" }),
      keptLocal: t({
        zh: "套装先存在这台设备上了；明天再点一次保存，图片就能传上去。",
        en: "Your set is kept on this device for now — save again tomorrow to upload its pictures.",
      }),
      quotaLogin: t({ zh: "去登录", en: "Log in" }),
      dirty: t({ zh: "有未保存的修改", en: "Unsaved changes" }),
      toMyPieces: t({ zh: "保存到我的棋子", en: "Save to my pieces" }),
    },
    crumb: t({ zh: "我的套装 ›", en: "My set ›" }),
    crumbNote: t({
      zh: "（红方 / 黑方共用造型，自动换色）",
      en: "(Red and Black share the look, colors swap automatically)",
    }),
    crumbNoteChess: t({
      zh: "（白方 / 黑方共用造型，自动换色）",
      en: "(White and Black share the look, colors swap automatically)",
    }),
    variant: {
      label: t({ zh: "给哪种棋做：", en: "Pieces for:" }),
      aria: t({ zh: "棋种", en: "Game" }),
      shared: t({
        zh: "王、车、马、象、兵和中国象棋的帅、车、马、相、兵是同一份设计",
        en: "King, rook, knight, bishop and pawn are the same designs as xiangqi’s general, chariot, horse, elephant and soldier",
      }),
      sharedShort: t({
        zh: "两种棋共用 5 种棋子",
        en: "5 pieces shared by both games",
      }),
    },
    pickPiece: t({ zh: "选择棋子", en: "Choose a piece" }),
    previewSide: t({ zh: "预览阵营", en: "Preview side" }),
    redLook: t({ zh: "红方看看", en: "See Red" }),
    whiteLook: t({ zh: "白方看看", en: "See White" }),
    blackLook: t({ zh: "黑方看看", en: "See Black" }),
    tools: {
      label: t({ zh: "画笔工具", en: "Drawing tools" }),
      pencil: t({ zh: "铅笔", en: "Pencil" }),
      pencilHint: t({ zh: "细细的铅笔线", en: "Thin pencil lines" }),
      marker: t({ zh: "马克笔", en: "Marker" }),
      markerHint: t({ zh: "粗粗的马克笔", en: "Thick marker lines" }),
      crayon: t({ zh: "彩铅", en: "Crayon" }),
      crayonHint: t({ zh: "中等粗细的彩铅", en: "Medium colored pencil" }),
      eraser: t({ zh: "橡皮", en: "Eraser" }),
      eraserHint: t({
        zh: "点一下线条就擦掉它",
        en: "Tap a line to erase it",
      }),
      undo: t({ zh: "撤销", en: "Undo" }),
      redo: t({ zh: "重做", en: "Redo" }),
      clear: t({ zh: "清空", en: "Clear" }),
      clearHint: t({
        zh: "清空线条（没画就用经典棋子）",
        en: "Clear all lines (empty = classic piece)",
      }),
    },
    colors: {
      auto: t({ zh: "阵营色", en: "Team color" }),
      autoMark: t({ zh: "阵", en: "T" }),
      originalMark: t({ zh: "原", en: "O" }),
      red: t({ zh: "红", en: "Red" }),
      orange: t({ zh: "橙", en: "Orange" }),
      yellow: t({ zh: "黄", en: "Yellow" }),
      green: t({ zh: "绿", en: "Green" }),
      blue: t({ zh: "蓝", en: "Blue" }),
      purple: t({ zh: "紫", en: "Purple" }),
      brown: t({ zh: "棕", en: "Brown" }),
      ink: t({ zh: "墨", en: "Ink" }),
    },
    canvas: {
      drawAria: insert(
        t({ zh: "画布：画一只{{piece}}", en: "Canvas: draw a {{piece}}" })
      ),
      decorAria: insert(
        t({ zh: "给{{piece}}贴贴纸", en: "Put stickers on the {{piece}}" })
      ),
      builtinNote: insert(
        t({
          zh: "现在是{{set}}的「{{character}}」，画一笔就换成你画的",
          en: "This is {{character}} from {{set}} — draw a line to switch to your own",
        })
      ),
      paperNote: t({
        zh: "现在显示 AI 纸片版 · 改了线稿可以再润色一张",
        en: "Showing the AI cut-out · change the doodle to touch up a new one",
      }),
      drawNote: insert(
        t({
          zh: "画布 · 一笔一笔画出你的{{piece}}",
          en: "Canvas · draw your {{piece}} line by line",
        })
      ),
      strokes: insert(
        t({ zh: "笔画 {{n}}/{{max}}", en: "Lines {{n}}/{{max}}" })
      ),
      unsaved: t({ zh: " · 还没保存", en: " · not saved" }),
      tipWire: t({
        zh: "提示：线条闭合越完整，3D 线稿越好看～",
        en: "Tip: closed shapes make the nicest 3D wire~",
      }),
      tipSketch: t({
        zh: "提示：画完整一点，剪出来的纸片更好看～",
        en: "Tip: complete shapes make the nicest cut-outs~",
      }),
      maxStrokes: insert(
        t({ zh: "最多 {{max}} 笔", en: "{{max}} lines at most" })
      ),
      full: t({
        zh: "这只棋子已经画得够满啦",
        en: "This piece is full of drawing already",
      }),
      maxStickers: insert(
        t({
          zh: "每个棋子最多 {{max}} 张贴纸",
          en: "{{max}} stickers per piece at most",
        })
      ),
      color: t({ zh: "颜色", en: "Color" }),
      width: t({ zh: "线宽", en: "Width" }),
      trace: t({ zh: "模板描摹", en: "Tracing guide" }),
      traceHint: t({
        zh: "（显示淡淡的参考轮廓，照着描就行）",
        en: "(shows a faint outline to trace)",
      }),
      sample: t({ zh: "用示例线稿", en: "Use the sample" }),
    },
    preview: {
      title: t({ zh: "实时 3D 预览", en: "Live 3D preview" }),
      drag: t({ zh: " · 拖动旋转", en: " · drag to spin" }),
      spin: t({ zh: "↻ 360° 旋转", en: "↻ 360° spin" }),
      style: t({ zh: "风格", en: "Style" }),
      styleAria: t({ zh: "显示风格", en: "Display style" }),
      sketch: t({ zh: "纸片", en: "Cut-out" }),
      wire: t({ zh: "彩色铁丝", en: "Wire" }),
      builtin: t({ zh: "内置角色", en: "Character" }),
      paper: t({ zh: "AI 纸片", en: "AI cut-out" }),
      sourceSketch: t({ zh: "纸片风格", en: "Paper cut-out" }),
      sourceWire: t({ zh: "彩色铁丝风格", en: "Colored wire" }),
      sourceBuiltin: t({ zh: "内置角色纸片", en: "Character cut-out" }),
      sourcePaper: t({ zh: "AI 纸片立牌", en: "AI paper standee" }),
      decorSpin: t({
        zh: "↻ 拖动旋转 · 看看动画",
        en: "↻ Drag to spin · watch it move",
      }),
    },
    ai: {
      open: t({ zh: "✦ AI 润色", en: "✦ AI touch-up" }),
      close: t({ zh: "收起 AI 润色", en: "Hide AI touch-up" }),
      /** On the button, signed in: today's touch-ups left. */
      left: insert(t({ zh: "剩 {{remaining}} 次", en: "{{remaining}} left" })),
    },
    decor: {
      title: t({ zh: "装饰：", en: "Decorate: " }),
      aiPaper: t({ zh: "AI 纸片", en: "AI cut-out" }),
      classic: t({ zh: "经典棋子", en: "Classic piece" }),
      sameLook: t({
        zh: " · 红方 / 黑方同款，自动换色",
        en: " · same look for Red and Black, colors swap",
      }),
      sameLookChess: t({
        zh: " · 白方 / 黑方同款，自动换色",
        en: " · same look for White and Black, colors swap",
      }),
      confirmTheme: {
        title: insert(
          t({ zh: "换上「{{theme}}」？", en: "Dress up as “{{theme}}”?" })
        ),
        text: insert(
          t({
            zh: "会换掉全部棋子上已经贴的 {{count}} 张贴纸。",
            en: "It replaces the {{count}} stickers already on your pieces.",
          })
        ),
        yes: t({ zh: "换上", en: "Dress up" }),
      },
      confirmClear: {
        title: t({ zh: "撕掉全部贴纸？", en: "Peel off every sticker?" }),
        text: insert(
          t({
            zh: "全部棋子上的 {{count}} 张贴纸都会撕掉。",
            en: "All {{count}} stickers come off your pieces.",
          })
        ),
        yes: t({ zh: "撕掉", en: "Peel off" }),
      },
      themes: t({ zh: "一键装扮", en: "Dress-up themes" }),
      themesNote: t({
        zh: "全部棋子（含后）一起换上，再逐个微调",
        en: "Dress all your pieces (queen too) at once, then fine-tune",
      }),
      clearThemes: t({ zh: "✕ 清除装饰", en: "✕ Remove all" }),
      /** Badge on a holiday theme when the holiday is near (game/stickers/holidays.ts). */
      inSeason: t({ zh: "应节", en: "Seasonal" }),
      stickers: t({ zh: "贴纸", en: "Stickers" }),
      stickersNote: insert(
        t({
          zh: "已贴 {{n}}/{{max}} · 先点贴纸，再点画布放上去；拖动摆放，滚轮缩放",
          en: "{{n}}/{{max}} placed · pick a sticker, then tap the canvas; drag to move, scroll to resize",
        })
      ),
      stickerTabs: t({ zh: "贴纸分类", en: "Sticker groups" }),
      color: t({ zh: "颜色", en: "Color" }),
      colorSelected: insert(
        t({
          zh: "点缀色 · 选中的「{{sticker}}」",
          en: "Tint · selected: {{sticker}}",
        })
      ),
      colorHint: t({
        zh: "先点画布上的贴纸选中它，再换颜色",
        en: "Tap a sticker on the canvas first, then pick a color",
      }),
      size: t({ zh: "大小", en: "Size" }),
      rotate: t({ zh: "旋转", en: "Rotate" }),
      remove: t({ zh: "删除这张（Delete）", en: "Remove this one (Delete)" }),
      clear: t({ zh: "撕掉全部贴纸", en: "Peel off all stickers" }),
      idle: t({ zh: "待机动画", en: "Idle animation" }),
      idleNote: t({ zh: "整套棋子一起", en: "For the whole set" }),
      idleAnims: {
        breathe: t({ zh: "呼吸 ◌", en: "Breathe ◌" }),
        breatheHint: t({ zh: "鼓起来又瘪下去", en: "Puffs up and down" }),
        sway: t({ zh: "摇摆 ≈", en: "Sway ≈" }),
        swayHint: t({ zh: "左右晃悠", en: "Rocks side to side" }),
        bounce: t({ zh: "跳跳 ⌒", en: "Bounce ⌒" }),
        bounceHint: t({ zh: "原地蹦蹦跳", en: "Hops in place" }),
        still: t({ zh: "不动 ·", en: "Still ·" }),
        stillHint: t({ zh: "站得笔直", en: "Stands nice and still" }),
      },
      capture: t({ zh: "吃子动画", en: "Capture animation" }),
      captureNote: t({
        zh: "你的棋子吃掉对手时的演出",
        en: "What happens when your piece captures one",
      }),
      captureAnims: {
        scribble: t({ zh: "墨迹涂掉", en: "Scribble out" }),
        scribbleHint: t({
          zh: "一团墨线划掉，转着圈飞走",
          en: "Scribbled over in ink, then spins away",
        }),
        crumple: t({ zh: "纸团飞走", en: "Crumple & toss" }),
        crumpleHint: t({
          zh: "揉成纸团，扔到一边",
          en: "Crumpled into a ball and tossed aside",
        }),
        eraser: t({ zh: "橡皮擦除", en: "Erase" }),
        eraserHint: t({
          zh: "橡皮从上往下擦掉",
          en: "Rubbed out from top to bottom",
        }),
      },
      previewCapture: t({ zh: "▶ 预览吃子动画", en: "▶ Preview capture" }),
      save: t({ zh: "保存装饰", en: "Save decorations" }),
    },
    sound: {
      title: t({ zh: "声音", en: "Sound" }),
      note: insert(
        t({
          zh: "「{{piece}}」走动时的叫声 · 对手也听得到",
          en: "The noise {{piece}} makes when it moves · your opponent hears it too",
        })
      ),
      preview: t({ zh: "▶ 试听", en: "▶ Listen" }),
      voiceOff: t({
        zh: " · 棋子语音已关闭（对局里点 🔊 打开）",
        en: " · piece voices are off (turn them on with 🔊 in a game)",
      }),
      /** What 默认 sounds like per piece type. */
      defaults: {
        K: t({ zh: "猫头鹰「呼呼」", en: "Owl “hoo-hoo”" }),
        A: t({ zh: "小蜜蜂「嗡嗡」", en: "Bee “bzzz”" }),
        B: t({ zh: "小象「嘟——」", en: "Elephant “toot!”" }),
        N: t({ zh: "小马「哒哒·咴」", en: "Pony “clip-clop, neigh”" }),
        R: t({ zh: "小木车「咕噜噜」", en: "Cart “rumble-rumble”" }),
        C: t({ zh: "小火炮「嘭·啵」", en: "Cannon “boom-pop”" }),
        P: t({ zh: "小兵「嘿！」", en: "Soldier “hey!”" }),
        Q: t({
          zh: "女王的竖琴「叮铃铃~」",
          en: "Queen’s harp “tinkle-tinkle~”",
        }),
      },
      /** Voice presets (SOUND_PRESETS ids): name + what it sounds like. */
      presets: {
        default: {
          name: t({ zh: "默认", en: "Default" }),
          hint: t({
            zh: "每种棋子自己的叫声",
            en: "Each piece’s own noise",
          }),
        },
        spring: {
          name: t({ zh: "弹簧", en: "Spring" }),
          hint: t({ zh: "boing~ 弹一下", en: "boing~ a little bounce" }),
        },
        woodblock: {
          name: t({ zh: "木鱼", en: "Woodblock" }),
          hint: t({ zh: "笃笃，清脆的木头声", en: "tok-tok, crisp wood" }),
        },
        whistle: {
          name: t({ zh: "口哨", en: "Whistle" }),
          hint: t({ zh: "滑音口哨", en: "A slide whistle" }),
        },
        drum: {
          name: t({ zh: "小鼓", en: "Drum" }),
          hint: t({
            zh: "咚！吃子时打一串",
            en: "Dum! A drum roll when it captures",
          }),
        },
        bubble: {
          name: t({ zh: "啵啵", en: "Bubbles" }),
          hint: t({ zh: "冒两个泡泡", en: "Two little bubbles" }),
        },
        bell: {
          name: t({ zh: "铃铛", en: "Bell" }),
          hint: t({ zh: "叮～", en: "Ding~" }),
        },
        mute: {
          name: t({ zh: "静音", en: "Silent" }),
          hint: t({ zh: "这个棋子不出声", en: "This piece stays quiet" }),
        },
        meow: {
          name: t({ zh: "喵", en: "Meow" }),
          hint: t({
            zh: "小猫叫一声，吃子时喵喵",
            en: "A kitty meow, meow-meow when it captures",
          }),
        },
        dingdong: {
          name: t({ zh: "叮咚", en: "Ding-dong" }),
          hint: t({ zh: "甜甜的两声门铃", en: "A sweet two-note doorbell" }),
        },
        gong: {
          name: t({ zh: "小锣", en: "Gong" }),
          hint: t({ zh: "哐～ 鸣锣开道", en: "Bwong~ make way!" }),
        },
        wardrum: {
          name: t({ zh: "战鼓", en: "War drum" }),
          hint: t({ zh: "咚！擂鼓出征", en: "Boom! Off to battle" }),
        },
        beep: {
          name: t({ zh: "哔哔", en: "Beep" }),
          hint: t({ zh: "小机器人哔哔叫", en: "A little robot beeping" }),
        },
        roar: {
          name: t({ zh: "嗷呜", en: "Roar" }),
          hint: t({
            zh: "小恐龙奶声奶气地吼",
            en: "A baby dino’s tiny roar",
          }),
        },
      },
    },
    setCard: {
      title: t({ zh: "我的套装", en: "My set" }),
      done: t({ zh: "已完成", en: "Done" }),
      builtinCount: insert(
        t({ zh: " · 角色 {{n}}", en: " · characters {{n}}" })
      ),
      emptyCount: insert(t({ zh: " · 未绘制 {{n}}", en: " · empty {{n}}" })),
      progress: insert(
        t({
          zh: "{{total}} 种棋子里画好了 {{n}} 种",
          en: "{{n}} of {{total}} pieces drawn",
        })
      ),
      status: {
        drawn: t({ zh: "已完成 ✓", en: "Done ✓" }),
        ai: t({ zh: "AI 纸片", en: "AI cut-out" }),
        builtin: t({ zh: "角色", en: "Character" }),
        classic: t({ zh: "未绘制", en: "Empty" }),
      },
      drawnPaper: t({ zh: "自绘纸片", en: "My drawing" }),
      drawnWire: t({ zh: "自绘铁丝", en: "My wire" }),
      aiPaper: t({ zh: "AI 纸片", en: "AI cut-out" }),
      classic: t({ zh: "经典棋子", en: "Classic" }),
      stickers: t({
        zh: plural({ one: "{{count}} 张贴纸", other: "{{count}} 张贴纸" }),
        en: plural({ one: "{{count}} sticker", other: "{{count}} stickers" }),
      }),
      goDraw: t({ zh: "+ 去绘制", en: "+ Draw it" }),
      tip: t({
        zh: "小贴士：底座永远保留汉字，对手一眼就认得出是什么棋～",
        en: "Tip: the base always keeps its Chinese character, so your opponent knows which piece it is~",
      }),
      tipChess: t({
        zh: "小贴士：国际象棋的底座是棋子剪影，对手一眼就认得出是什么棋～",
        en: "Tip: in chess the base always shows the piece’s silhouette, so your opponent knows which piece it is~",
      }),
      tipSignIn: t({
        zh: " 登录后套装存到账号，换设备也能用。",
        en: " Log in to keep your set in your account on any device.",
      }),
      blackRow: t({ zh: "黑方预览", en: "Black preview" }),
      blackPiece: insert(t({ zh: "黑方 {{piece}}", en: "Black {{piece}}" })),
      footer1: t({
        zh: "每种棋子只画一次，「阵营色」的线在红 / 黑方自动换成",
        en: "Draw each piece once: “team color” lines turn into",
      }),
      vermilion: t({ zh: "朱红彩铅", en: "vermilion pencil" }),
      indigo: t({ zh: "靛蓝圆珠笔", en: "indigo ballpoint" }),
      footer2: t({
        zh: "配色 · 没画的棋子用经典棋子补",
        en: " for Red / Black · empty pieces use classic ones",
      }),
      footer1Chess: t({
        zh: "每种棋子只画一次，「阵营色」的线在白 / 黑方自动换成",
        en: "Draw each piece once: “team color” lines turn into",
      }),
      footer2Chess: t({
        zh: "配色 · 没画的棋子用经典棋子补",
        en: " for White / Black · empty pieces use classic ones",
      }),
    },
    gallery: {
      title: t({ zh: "套装画廊", en: "Set gallery" }),
      note: t({
        zh: "点一套换上 · 也可以在上面每种棋子的「角色▾」里混搭",
        en: "Tap a set to use it · or mix and match with each piece’s “Character ▾”",
      }),
      all: t({ zh: "全部", en: "All" }),
      plain: t({ zh: "简约", en: "Simple" }),
      lines: t({ zh: "线条套装", en: "Line Set" }),
      linesHint: t({ zh: "会转的 3D 线条", en: "Spinning 3D lines" }),
      classic: t({ zh: "经典棋子", en: "Classic Pieces" }),
      classicHint: t({ zh: "朴素的木头棋子", en: "Plain wooden discs" }),
      /** Under the gallery: the Forest set is open (CC BY 4.0, /pieces). */
      openSet: t({
        zh: "森林套装的棋子可以免费下载：",
        en: "The Forest Friends pieces are free to download:",
      }),
      openSetLink: t({ zh: "CC BY 4.0 · 下载", en: "CC BY 4.0 · Download" }),
      confirm: {
        title: insert(
          t({ zh: "换成「{{set}}」？", en: "Switch to “{{set}}”?" })
        ),
        text: t({
          zh: "会替换现在整套棋子（两种棋的全部棋子：自绘、贴纸、AI 图的选择都会换掉）。",
          en: "It replaces your whole set (the pieces of both games: drawings, stickers and AI pictures).",
        }),
        yes: t({ zh: "换上", en: "Switch" }),
      },
    },
    source: {
      label: t({ zh: "显示方式", en: "Shown as" }),
      builtinOpen: t({ zh: "角色▾", en: "Character▾" }),
      builtin: t({ zh: "角色", en: "Character" }),
      builtinHint: t({
        zh: "内置套装的角色 · 再点一下换别的套装",
        en: "A built-in character · tap again to pick another set",
      }),
      drawing: t({ zh: "自绘", en: "Mine" }),
      drawingEmpty: t({
        zh: "我画的棋子（没画就用经典棋子）",
        en: "My drawing (empty = classic piece)",
      }),
      drawingWire: t({
        zh: "我画的线稿 · 彩色铁丝（风格在「绘制」页切换）",
        en: "My doodle · colored wire (change the style on “Draw”)",
      }),
      drawingPaper: t({
        zh: "我画的线稿 · 纸片（风格在「绘制」页切换）",
        en: "My doodle · paper cut-out (change the style on “Draw”)",
      }),
      ai: t({ zh: "AI", en: "AI" }),
      aiHint: t({ zh: "AI 纸片版", en: "AI cut-out" }),
      pickOther: insert(
        t({
          zh: "{{label}} · 换别的套装的角色",
          en: "{{label}} · pick a character from another set",
        })
      ),
      swap: t({ zh: "换角色 ·", en: "Swap character ·" }),
    },
  },
} satisfies Dictionary;

export default workshopContent;
