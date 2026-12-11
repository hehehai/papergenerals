import { type Dictionary, t } from "intlayer";

/**
 * /for-parents 家长指南 (docs/内容页开发.md): starting age and which game
 * first (as suggestions), how to help, screen time (only WHO and AAP, with
 * links; the rest marked as our suggestions), and how safe the site is
 * TODAY — every sentence of `safety` matches the code (rooms: listed by
 * default, spectators, chat filter, quick-phrases-only, uploads; see
 * docs/内容安全.md and the privacy policy). Change the site's behaviour →
 * change this page. Draft, to be reviewed (threads/9.md 人工审阅清单).
 */
const forParentsPage = {
  key: "for-parents-page",
  content: {
    meta: {
      title: t({
        zh: "家长指南：陪孩子学下棋，网站安全吗",
        en: "Parents' guide: kids, chess and safety",
        ja: "保護者ガイド：安全な遊び方と親子の練習",
      }),
      description: t({
        zh: "孩子几岁学棋、先学象棋还是国际象棋、怎么陪练、屏幕时间怎么安排，以及纸上谈兵现在的安全情况：房间、聊天、观战、上传的图片和我们收集什么。",
        en: "When to start, which game first, how to help, screen time, and how safe Paper Generals is today: rooms, chat, spectators, uploads and the data we keep.",
        ja: "紙の上の将軍の保護者ガイド。始め方・スクリーンタイムの目安に加え、広告なし・登録不要で遊べる点や、ルーム公開・チャット・画像アップロードの現状と安全設定を正直にご案内します。",
      }),
      ogAlt: t({
        zh: "纸上谈兵家长指南：陪孩子学棋和网站安全",
        en: "Paper Generals parents' guide: learning together and staying safe",
        ja: "紙の上の将軍 保護者ガイド：親子での学びと安全設定",
      }),
    },
    title: t({
      zh: "家长指南：陪孩子学下棋",
      en: "A Parents' Guide to Paper Generals",
      ja: "保護者ガイド：親子で楽しく安全に遊ぶために",
    }),
    lead: t({
      zh: "纸上谈兵（英文名 Paper Generals）是一个免费的中国象棋和国际象棋网站，不用注册就能玩。这一页写给家长：怎样陪孩子开始学棋，屏幕时间怎么安排，以及**网站现在的安全情况**——哪些地方孩子会碰到别人，我们做了什么、还没做什么，家长可以怎么设置。",
      en: "Paper Generals (纸上谈兵 in Chinese) is a free site for playing and learning chess and xiangqi (Chinese chess), with no account needed. This page is for parents: how to get your child started, how we think about screen time, and **how safe the site is right now** — where your child could meet other people, what we do about it, what we don't do yet, and the settings you can use.",
      ja: "紙の上の将軍（英語名 Paper Generals）は、将棋・チェス・シャンチーを登録不要・無料で遊んで学べるサイトです。このページでは親子の始め方やスクリーンタイムの目安に加え、**現在の安全面の仕組みと限界**——対応していること、まだ未対応のこと、保護者の方ができる設定を正直にお伝えします。",
    }),
    sections: [
      {
        id: "start",
        heading: t({
          zh: "几岁开始，先学哪一种？",
          en: "What age, and which game first?",
          ja: "何歳から、どれから始める？",
        }),
        paragraphs: [
          t({
            zh: "**几岁开始**没有标准答案。比年龄更重要的是：孩子能不能安静地坐十几分钟，分不分得清直走和斜走，输了以后愿不愿意再来一盘。我们的经验是，四五岁可以先玩认棋子、摆棋盘这样的小游戏，能坐住了再下完整的一盘——这只是经验，不是研究结论。",
            en: "**There's no right age.** What matters more is whether your child can sit with a game for ten or fifteen minutes, tell straight from diagonal, and want another go after losing. Our rule of thumb (experience, not research): four- and five-year-olds can start with naming pieces and setting up the board, and move on to whole games once they can sit still.",
            ja: "**決まった年齢はありません。**「10〜15分ほど座っていられる」「縦横と斜めがわかる」「負けてもまたやりたがる」が目安です。経験上（研究結果ではありません）、4〜5歳は駒の名前当てや並べっこから始め、慣れてから1局指すのがおすすめです。",
          }),
          t({
            zh: "**先学哪一种**，看家里谁会下、身边谁在下：家里老人会下象棋、孩子在学中文，先学[中国象棋](/xiangqi-for-kids)很自然；学校有国际象棋社，就先学[国际象棋](/chess-for-kids)。两种棋的目标一样（将死对方的将或王），很多棋子是「亲戚」，学会一种，另一种会快很多。区别在[这一页](/xiangqi-vs-chess)。",
            en: "**Which game first** depends on who your child can play with. If a grandparent plays xiangqi or your child is learning Chinese, [xiangqi](/xiangqi-for-kids) is a natural start; if school has a chess club, start with [chess](/chess-for-kids). Both games share the same goal (checkmate the other side's General or king), many pieces are relatives, and learning one makes the other much quicker. The differences are explained [here](/xiangqi-vs-chess).",
            ja: "**どれから始めるか**は、身近に一緒に指せる人がいる種目が一番です。将棋なら[将棋入門レッスン](/learn/shogi)、チェスなら[子ども向けチェス入門](/chess-for-kids)、シャンチーなら[子ども向けシャンチー入門](/xiangqi-for-kids)へ。どれも相手の玉（キング）を詰ませるゲームなので、1つ覚えると他の種目もぐっと入りやすくなります。",
          }),
          t({
            zh: "两门课程都在[学下棋](/learn)里：[中国象棋](/learn/xiangqi) 19 步、[国际象棋](/learn/chess) 20 步，每一步都有配音，最后和教学电脑下一盘拿证书。",
            en: "Both courses are under [Learn](/learn): [xiangqi](/learn/xiangqi) in 19 steps and [chess](/learn/chess) in 20, every step read aloud, ending with a game against a teaching computer and a certificate.",
            ja: "[学ぶ](/learn)ページに[将棋](/learn/shogi)・[チェス](/learn/chess)・[シャンチー](/learn/xiangqi)の入門レッスンがあり、練習用AIとの卒業対局まで無料で進められます。",
          }),
        ],
      },
      {
        id: "together",
        heading: t({
          zh: "怎样陪孩子学",
          en: "How to help",
          ja: "親子の練習のコツ",
        }),
        paragraphs: [
          t({
            zh: "**一起下，比在旁边看着好。**你不会下也没关系，和孩子一起上课，让孩子当小老师给你讲，往往学得最牢。",
            en: "**Play along rather than watch.** You don't need to know the game: take the lessons together and let your child teach you. Explaining a move is one of the best ways to remember it.",
            ja: "**横で見るより一緒に指す。**大人がルールを知らなくても大丈夫。一緒にレッスンを受け、子どもに説明してもらうと一番身につきます。",
          }),
          t({
            zh: "**短一点，常一点。**每次十几二十分钟，在孩子还想玩的时候停下。",
            en: "**Little and often.** Ten or twenty minutes, and stop while your child still wants more.",
            ja: "**短く、こまめに。**1回10〜20分、「もう少しやりたい」くらいで終えるのが長続きのコツです。",
          }),
          t({
            zh: "**让一让，但不要一直让。**大人可以少摆几个子来下（象棋里叫「让子」），孩子赢多了再加回来；一直故意输，孩子很快就会发现。",
            en: "**Give a head start, not a free win.** Play with fewer pieces yourself and add them back as your child improves. Losing on purpose every time is something kids spot quickly.",
            ja: "**わざと負けず、駒落ちで調整。**わざと負けると子どもはすぐ気づきます。大人が駒を少し減らして指し、上達に合わせて戻しましょう。",
          }),
          t({
            zh: "**夸具体的棋。**「你那步马跳得好」比「你真聪明」更有用。输棋以后一起看看哪一步可以换一种走法。",
            en: "**Praise specific moves.** “Great Horse jump!” helps more than “you're so smart”. After a loss, look back together for one move that could have gone differently.",
            ja: "**具体的な手をほめる。**「頭いいね」より「今の桂馬（ナイト）よかったね！」と伝えると次につながります。負けた後も1手だけ振り返ってみましょう。",
          }),
          t({
            zh: "更多陪练的办法，见[少儿象棋入门](/xiangqi-for-kids)。下棋对孩子到底有什么好处、研究怎么说，见[下棋对孩子的好处](/benefits-of-chess)。",
            en: "More practice ideas are on our [xiangqi for kids](/xiangqi-for-kids) page. What chess does — and doesn't — do for children, according to the research, is on [benefits of chess for kids](/benefits-of-chess).",
            ja: "詳しい練習法は[子ども向けシャンチー入門](/xiangqi-for-kids)・[子ども向けチェス入門](/chess-for-kids)、研究に基づく効果は[チェスが子どもにもたらす効果](/benefits-of-chess)にまとめています。",
          }),
        ],
      },
      {
        id: "screens",
        heading: t({
          zh: "屏幕时间",
          en: "Screen time",
          ja: "スクリーンタイム",
        }),
        paragraphs: [
          t({
            zh: "世界卫生组织（WHO）2019 年针对 **5 岁以下**儿童的指南：1 岁以下不建议看屏幕，1 岁不建议久坐看屏幕；2 到 4 岁，久坐看屏幕的时间每天不超过 1 小时，越少越好。这份指南不管 5 岁以上的孩子（[原文](https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more)）。",
            en: "The World Health Organization's 2019 guidelines are for **children under 5**: no screen time for babies under one, no sedentary screen time at age one, and for ages 2 to 4 no more than one hour a day — less is better. They don't cover older children ([source](https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more)).",
            ja: "WHO（世界保健機関）の2019年ガイドライン（**5歳未満**対象）では、1歳未満は画面を見せず、1歳は座っての画面視聴を避け、2〜4歳は1日1時間以内（少ないほどよい）としています。5歳以上は対象外です（[出典](https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more)）。",
          }),
          t({
            zh: "美国儿科学会（AAP）建议每个家庭一起定一份「家庭媒体计划」，比如吃饭时、写作业时和睡前不用屏幕、给读书和户外活动、家庭游戏留出时间，大人自己也做榜样（[原文](https://www.healthychildren.org/English/family-life/Media/Pages/How-to-Make-a-Family-Media-Use-Plan.aspx)）。",
            en: "The American Academy of Pediatrics suggests a family media plan: screen-free times such as meals, homework and bedtime, room for reading, outdoor play and family games, and grown-ups setting the example ([source](https://www.healthychildren.org/English/family-life/Media/Pages/How-to-Make-a-Family-Media-Use-Plan.aspx)).",
            ja: "米国小児科学会（AAP）は、食事・宿題・就寝前を画面オフにするなど、家族で「メディア計画」を作り大人も手本になることを勧めています（[出典](https://www.healthychildren.org/English/family-life/Media/Pages/How-to-Make-a-Family-Media-Use-Plan.aspx)）。",
          }),
          t({
            zh: "下面是**我们的建议**，不是医学意见：一盘棋是个很好的停止点，约好「下完这一盘就休息」；能一起下就一起下，屏幕前多说话；有时候干脆不用屏幕——打印一套[纸棋盘和棋子](/printables)放在桌上，效果一样。",
            en: "**Our own suggestions**, not medical advice: the end of a game is a natural place to stop, so agree on “one more game, then a break”; sit together and talk while you play; and sometimes skip the screen altogether — a [printed board and pieces](/printables) on the table works just as well.",
            ja: "**当サイトの提案**（医学的助言ではありません）：「1局終わったら休憩」と区切りやすく、親子で話しながら指すのがおすすめです。ときには[無料プリント教材](/printables)を印刷してテーブルの上で遊ぶのも同じように楽しめます。",
          }),
        ],
      },
    ],
    safety: {
      heading: t({
        zh: "网站的安全情况（现在是这样）",
        en: "How safe is the site? (as it works today)",
        ja: "サイトの安全性（現在の仕様）",
      }),
      intro: t({
        zh: "下面写的都是网站现在真实的做法。做法变了，这一页会跟着改。",
        en: "Everything below is how the site works today. When it changes, this page changes with it.",
        ja: "以下は現在の実際の仕様です。仕様が変わったときはこのページも更新します。",
      }),
      items: [
        {
          title: t({
            zh: "不注册也能玩",
            en: "No account needed",
            ja: "登録不要・広告なしで遊べる",
          }),
          text: t({
            zh: "下棋、学棋、画棋子都不用注册。不登录时，游客名字、设置、教程进度和画的棋子都存在这台设备的浏览器里；清除浏览器里本网站的数据，这些就没有了。",
            en: "Playing, learning and drawing pieces all work without an account. As a guest, the guest name, settings, lesson progress and drawings are kept in this browser on this device; clearing the site's data in the browser removes them.",
            ja: "対局・レッスン・駒づくりはすべて登録不要です。ゲスト利用時の名前・設定・進捗・描いた駒はお使いのブラウザ内に保存され、ブラウザのサイトデータを消去すると削除されます。",
          }),
        },
        {
          title: t({
            zh: "一个人玩的地方，碰不到别人",
            en: "Solo play meets nobody",
            ja: "1人練習では他の利用者と接しません",
          }),
          text: t({
            zh: "[新手课程](/learn)和[人机对战](/ai)没有聊天，也不和别人连线；电脑在浏览器里思考，打开过一次以后没网也能下。",
            en: "The [lessons](/learn) and [games against the computer](/ai) have no chat and no other players; the computer runs in the browser and works offline after the first visit.",
            ja: "[学ぶ](/learn)のレッスンと[AI対戦](/ai)にはチャットもオンライン対局もありません。AIはブラウザ内で動くため、一度開けばオフラインでも練習できます。",
          }),
        },
        {
          title: t({
            zh: "房间默认会公开到房间列表",
            en: "New rooms are listed publicly by default",
            ja: "新しいルームは初期設定で一覧に公開されます",
          }),
          text: t({
            zh: "和别人下棋要开房间。开房间时「公开到房间列表」**默认是打开的**：房间会出现在首页的房间列表里，陌生人也能点进来坐下，列表里会显示房主的名字和手绘头像。关掉它，就只有拿到链接、房间号或二维码的人才能进来。",
            en: "Playing another person happens in a room. When you create one, “Show in the room list” is **switched on by default**: the room then appears in the list on the home page, showing the host's name and drawn avatar, and anyone can sit down. Switch it off and only people with the link, room code or QR code can come in.",
            ja: "対人戦のルーム作成時、「ルーム一覧に公開する」は**初期状態でオン**です。オンのままだとトップページの一覧にホストの名前とアバターが表示され、誰でも参加できます。オフにすればリンク・ルーム番号・QRコードを知る人だけが入室できます。",
          }),
        },
        {
          title: t({
            zh: "观战默认允许",
            en: "Spectators are allowed by default",
            ja: "観戦は初期設定で許可されています",
          }),
          text: t({
            zh: "房间默认允许最多 8 人观战。公开的房间开局以后，会出现在首页的「正在对局」里，谁都可以点进去看，看得到双方的名字、头像和棋盘。开房间时可以关掉「允许观战」；房主也可以把观众请出房间。",
            en: "A room lets up to 8 people watch by default. Once a listed room's game starts, it shows on the home page under “Live games”, and anyone can click in to watch; they see both players' names, avatars and the board. You can switch off “Allow watching” when creating the room, and the host can ask spectators to leave.",
            ja: "ルームは初期状態で最大8人まで観戦できます。公開ルームの対局はトップページの「対局中」に表示され、名前・アバター・盤面を誰でも見られます。ルーム作成時に「観戦を許可」をオフにでき、ホストは観戦者を退室させることもできます。",
          }),
        },
        {
          title: t({
            zh: "聊天：有过滤，但不是万能的",
            en: "Chat is filtered, but no filter is perfect",
            ja: "チャット：自動フィルタはありますが通報機能は未実装",
          }),
          text: t({
            zh: "房间里可以发快捷短语、贴图，也可以打字（每条最多 60 个字）。打的字会自动过滤：脏话、侮辱和色情的词会被打码；网址、联系方式（电话、微信号、QQ 号等）和广告整条发不出去。下棋双方的聊天，观众也看得到；观众另有自己的聊天频道，对局进行时下棋的人看不到。现在**还没有**举报或屏蔽某个人的按钮；看到不合适的聊天、名字或棋子图片，请写信到 [york@papergenerals.com](mailto:york@papergenerals.com) 告诉我们，写上大概的时间和对方的名字。",
            en: "In a room players can send quick phrases, stickers and typed messages (up to 60 characters each). Typed messages are filtered automatically: swear words, insults and sexual words are blacked out, and a message with a web address, contact details (phone numbers, messaging IDs) or advertising is not sent at all. Spectators can read the players' chat; they also have their own channel, which the players can't see while their game is on. There is **no** report or block button yet; if you see an unsuitable message, name or piece picture, please email [york@papergenerals.com](mailto:york@papergenerals.com) with roughly when it happened and the other player's name.",
            ja: "ルーム内では定型文・スタンプのほか、1通60文字までの自由入力チャットが使えます。不適切な語句は自動伏せ字になり、URLや連絡先・広告は送信できません。対局者のチャットは観戦者にも見えます（観戦席チャットは終局まで対局者には非表示）。ただし現在、**通報・ブロックボタンはまだありません**。不適切な発言や名前、駒画像を見つけた場合は、おおよその日時と相手の名前を [york@papergenerals.com](mailto:york@papergenerals.com) までお知らせください。",
          }),
        },
        {
          title: t({
            zh: "名字",
            en: "Names",
            ja: "表示名",
          }),
          text: t({
            zh: "对手和观众能看到孩子的游客名字（或账号昵称）和手绘头像。不合适的名字会被拒绝或打码。建议起一个不是真名的名字。",
            en: "Opponents and spectators see your child's guest name (or account nickname) and drawn avatar. Unsuitable names are refused or masked. We suggest a name that isn't your child's real name.",
            ja: "対戦相手と観戦者にはゲスト名（またはニックネーム）と手描きアバターが表示されます。本名ではないニックネームをおすすめします。",
          }),
        },
        {
          title: t({
            zh: "画的棋子和上传的图片",
            en: "Drawn pieces and uploaded pictures",
            ja: "手描き駒とアップロード画像（自動審査なし）",
          }),
          text: t({
            zh: "在[棋子工坊](/workshop)里画的棋子，可以放进自己的照片（「添加图片」）。保存时，做好的棋子图片会上传到网站（游客也一样），下棋时对手和观众会看到它，除非开房间时关掉了「允许自绘棋子」，或者对手选了只看经典棋子。登录的用户，原始照片也会存在自己的账号下，别的用户看不到。上传的图片**目前没有自动审核**，所以请不要把孩子的脸或其他能认出身份的照片做成棋子。",
            en: "Pieces drawn in the [Piece Workshop](/workshop) can include your own photos (“+ Add image”). When the set is saved, the finished piece pictures are uploaded to the site (for guests too), and opponents and spectators see them during a game — unless “Allow hand-drawn pieces” was switched off for the room, or the opponent chose to see classic pieces only. For signed-in users the original photo is also stored with their account, where other users can't see it. Uploaded pictures are **not automatically checked** yet, so please don't turn photos of your child's face, or anything that identifies them, into pieces.",
            ja: "[駒アトリエ](/workshop)では写真を取り込んで駒を作れます。保存すると完成画像がサーバーにアップロードされ（ゲスト含む）、ルームで「手描き駒を許可」がオンのとき対戦相手や観戦者に表示されます。現在、アップロード画像の**自動審査や子ども向け専用モデレーションはありません**。お子さんの顔写真や個人が特定できる画像は使わないでください。",
          }),
        },
        {
          title: t({
            zh: "账号和我们收集什么",
            en: "Accounts and the data we keep",
            ja: "アカウントと収集するデータ",
          }),
          text: t({
            zh: "注册是选填的。不满 13 岁（或当地规定的年龄）的孩子，注册前请先问家长。注册后我们会保存邮箱、昵称、对局记录和画的棋子；游客和有账号的人下棋，这盘棋（包括游客名字）也会记在对方的战绩里；网站用 Google Analytics 统计访问量，没有广告，也没有付费功能。详细的内容和删除办法见[隐私政策](/privacy)。",
            en: "Accounts are optional. Children under 13 (or the age where you live) should ask a parent before signing up. With an account we keep the email address, nickname, game records and drawn pieces; when a guest plays someone with an account, that game (with the guest's name) is also kept in the other player's record; the site uses Google Analytics to count visits, and has no ads and nothing to buy. The details, and how to delete everything, are in our [privacy policy](/privacy).",
            ja: "アカウント登録は任意です。13歳未満（またはお住まいの地域の基準年齢未満）のお子さんは登録前に保護者へご相談ください。登録時はメールアドレス・ニックネーム・対局記録・駒データを保存します。アクセス解析に Google Analytics を使用していますが、**広告や課金機能はありません**。詳細と削除方法は[プライバシーポリシー](/privacy)をご覧ください。",
          }),
        },
      ],
    },
    shot: {
      alt: t({
        zh: "「创建房间」的选项：棋种、计时、执子，以及「允许自绘棋子」「公开到房间列表」「允许观战」「观众可以发贴图」四个开关，默认都是打开的",
        en: "The “New room” options: game, clock and side, then four switches — Allow hand-drawn pieces, Show in the room list, Allow watching, Spectators can send stickers — all on by default",
        ja: "「ルームを作る」の設定画面（英語版）：種目・持ち時間・先後と、手描き駒・一覧公開・観戦・観戦者スタンプの4つのスイッチが初期状態でオンになっている様子",
      }),
      caption: t({
        zh: "开房间时的选项（默认设置）：想只和认识的人下，关掉「公开到房间列表」",
        en: "The room options as they start out: to play only people you know, switch off “Show in the room list”",
        ja: "ルーム作成時の初期設定（画面は英語表示）：知り合いだけで遊ぶときは「ルーム一覧に公開する」をオフに",
      }),
    },
    parentsCan: {
      heading: t({
        zh: "家长可以怎么做",
        en: "What you can do",
        ja: "保護者の方へのおすすめ設定",
      }),
      boxTitle: t({
        zh: "一张小清单",
        en: "A short checklist",
        ja: "安全に遊ぶチェックリスト",
      }),
      items: [
        t({
          zh: "开房间时**关掉「公开到房间列表」**，把链接或二维码只发给认识的人。",
          en: "When creating a room, **switch off “Show in the room list”** and send the link or QR code only to people you know.",
          ja: "ルーム作成時に**「ルーム一覧に公開する」をオフ**にし、リンクやQRコードは知り合いだけに送る。",
        }),
        t({
          zh: "不需要别人看的时候，开房间时**关掉「允许观战」**。",
          en: "If nobody needs to watch, **switch off “Allow watching”** when you create the room.",
          ja: "観戦が不要なときは**「観戦を許可」をオフ**にする。",
        }),
        t({
          zh: "在房间的「专注设置」里打开**「只看快捷语」**：别人打的字会被折叠起来，只显示快捷语和贴图。",
          en: "In the room's Focus settings, turn on **“Quick phrases only”**: typed messages from others are folded away, and only quick phrases and stickers show.",
          ja: "ルームの「集中設定」で**「定型文のみ表示」をオン**にし、自由入力チャットを隠す。",
        }),
        t({
          zh: "想让孩子一个人练，就用[课程](/learn)和[人机对战](/ai)：那里没有别人。",
          en: "For solo practice, use the [lessons](/learn) and the [computer](/ai): nobody else is there.",
          ja: "1人で練習するときは、他の利用者と接しない[学ぶ](/learn)や[AI対戦](/ai)を使う。",
        }),
        t({
          zh: "起一个不是真名的游客名字；不要把孩子的照片做成棋子。",
          en: "Use a guest name that isn't your child's real name, and keep photos of your child out of the Piece Workshop.",
          ja: "本名以外のニックネームを使い、お子さんの顔写真を[駒アトリエ](/workshop)に入れない。",
        }),
        t({
          zh: "小一点的孩子，大人坐在旁边一起下。",
          en: "With younger children, sit next to them while they play.",
          ja: "オンライン対局では、小さいお子さんのそばに保護者の方が付き添う。",
        }),
        t({
          zh: "想删除数据：游客清除浏览器里本网站的数据；有账号的在「我的账户 · 设置」里删除账号。",
          en: "To delete data: guests clear the site's data in the browser; account holders delete the account under My account · Settings.",
          ja: "データを消したいときは、ゲストはブラウザのサイトデータを削除、登録済みの方は「マイアカウント · 設定」からアカウントを削除。",
        }),
      ],
    },
    contact: {
      heading: t({ zh: "有问题？", en: "Questions?", ja: "お問い合わせ" }),
      paragraphs: [
        t({
          zh: "写信到 [york@papergenerals.com](mailto:york@papergenerals.com)：安全问题、不合适的内容、孩子的数据，都可以发到这个邮箱。登录后也可以在「意见反馈」里写给我们，或者在 [GitHub](https://github.com/hehehai) 或 [X](https://x.com/York_981) 上公开联系作者。发现孩子留下了个人信息，写信告诉我们，我们会删除。常见问题在[这里](/faq)。",
          en: "Email us at [york@papergenerals.com](mailto:york@papergenerals.com) about safety, anything unsuitable you have seen, or your child's data. Signed-in users can also write to us under Feedback, or reach the maker publicly on [GitHub](https://github.com/hehehai) or [X](https://x.com/York_981). If your child has left personal information on the site, email us and we will delete it. Common questions are answered in our [FAQ](/faq).",
          ja: "安全面のご相談、不適切な内容の報告、お子さんのデータ削除のご依頼は [york@papergenerals.com](mailto:york@papergenerals.com) までご連絡ください。ログイン後は「ご意見・ご要望」からも送信でき、作者の [GitHub](https://github.com/hehehai) や [X](https://x.com/York_981) でも公開連絡が可能です。よくある質問は[FAQ](/faq)へ。",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default forParentsPage;
