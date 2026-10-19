import { type Dictionary, t } from "intlayer";

/**
 * 中国象棋新手教程的文字和台词（唯一来源）。
 *
 * - `steps.<id>` 对应 xiangqi-course.ts 里的一步：`title`、`say`（进入这一步时
 *   两位小老师说的话）、`task`（任务便签）、`stages`（第 2、3… 个小任务）、
 *   `done`（完成后）、`hint`（提示）、`wrong.<原因>`（这一步特有的走错说明）、
 *   `options`（测验选项）、`outcomes`（应将的三种结果）。
 * - 每个 `{ who, text }` 都是一句配音：`who` 是说话的小老师（a = 豆豆：云夏 /
 *   Ana，b = 米粒：晓伊 / Maisie）。改了文字要重新生成配音：
 *   `pnpm --filter web tutorial:audio`（见 docs/教程开发.md）。
 * - 英文版照样讲汉字棋子，并带英文名。
 */
const a = (zh: string, en: string) => ({ who: "a", text: t({ zh, en }) });
const b = (zh: string, en: string) => ({ who: "b", text: t({ zh, en }) });

const learnXiangqiContent = {
  key: "learn-xiangqi",
  content: {
    steps: {
      welcome: {
        title: t({ zh: "你好，棋盘！", en: "Hello, board!" }),
        say: [
          a(
            "你好呀！我是豆豆，今天我们一起学下中国象棋。",
            "Hi there! I’m Doudou. Today we’re going to learn Xiangqi, Chinese chess!"
          ),
          b(
            "我是米粒！先看看棋盘：它有九条竖线、十条横线。",
            "And I’m Mili! First, look at the board. It has nine lines going up and ten lines going across."
          ),
          a(
            "棋子不放在格子里，而是站在线和线交叉的点上。看，这个炮就站在交叉点上。",
            "The pieces don’t sit inside the squares. They stand where the lines cross. See? This cannon stands on a crossing point."
          ),
          b(
            "绿色小圆点也是交叉点，棋子都可以走到这样的点上。",
            "The little green dots are crossing points too. Pieces move from point to point."
          ),
        ],
        done: [],
      },
      river: {
        title: t({
          zh: "楚河汉界，红先黑后",
          en: "The river, and Red goes first",
        }),
        say: [
          b(
            "棋盘中间这条蓝色的带子叫「楚河汉界」，就是一条河，把棋盘分成两半。",
            "The blue band in the middle is the river. It splits the board into two halves."
          ),
          a(
            "红方在下面，黑方在上面。每一方各有十六个棋子。",
            "Red is at the bottom and Black is at the top. Each side has sixteen pieces."
          ),
          b(
            "下棋的时候红方先走，然后黑方走，一人一步，轮流来。",
            "Red always moves first. Then Black moves. One move each, taking turns."
          ),
          a(
            "看！红方先把炮移到中间，黑方再跳马。这就是一来一回。",
            "Watch! Red moves a cannon to the middle, then Black jumps a horse. One move each!"
          ),
        ],
        done: [],
      },
      general: {
        title: t({
          zh: "帅和将：住在九宫里",
          en: "The General lives in the palace",
        }),
        say: [
          a(
            "这是最重要的棋子：红方叫「帅」，黑方叫「将」。",
            "This is the most important piece: the General. Red’s is 帅, Black’s is 将."
          ),
          b(
            "它住在画了斜线的「九宫」里，一步只能横着或竖着走一格，不能走出九宫。",
            "It lives in the palace, the box with the X in it. It moves one point at a time, straight up, down or sideways, and it never leaves the palace."
          ),
          a(
            "来试试：把帅往前走一步，走到亮起来的点上。",
            "Your turn: move the General one step forward, onto the glowing point."
          ),
        ],
        task: t({
          zh: "把「帅」往前走一步，走到亮点上",
          en: "Move the General (帅) one step forward to the glowing point",
        }),
        stages: [
          {
            say: [
              b(
                "走对啦！现在再往右走一步试试。",
                "That’s it! Now take one step to the right."
              ),
            ],
            task: t({
              zh: "把「帅」往右走一步",
              en: "Move the General one step to the right",
            }),
          },
        ],
        done: [
          a(
            "太棒了！记住：帅和将一步一格，横竖都行，就是不能出九宫。",
            "Great job! Remember: the General moves one point, straight, and always stays in the palace."
          ),
        ],
        hint: b(
          "点一下帅，再点一下亮起来的点。",
          "Tap the General, then tap the glowing point."
        ),
      },
      advisor: {
        title: t({
          zh: "仕和士：斜着走的卫兵",
          en: "The Advisor walks on the X",
        }),
        say: [
          b(
            "这是帅的贴身卫兵：红方叫「仕」，黑方叫「士」。",
            "This is the General’s bodyguard, the Advisor. Red’s is 仕, Black’s is 士."
          ),
          a(
            "仕也住在九宫里，可它只能沿着斜线走，一次走一格。",
            "It lives in the palace too, but it only walks along the slanted lines, one point at a time."
          ),
          b(
            "请把仕斜着走到九宫的中心。",
            "Move the Advisor diagonally to the middle of the palace."
          ),
        ],
        task: t({
          zh: "把「仕」斜着走到九宫中心的亮点",
          en: "Move the Advisor (仕) diagonally to the glowing centre",
        }),
        stages: [
          {
            say: [
              a(
                "对了！从中心还能斜着走到另一个角，试试亮起来的那个角。",
                "Right! From the middle it can go to another corner. Try the glowing one."
              ),
            ],
            task: t({
              zh: "再斜着走到亮起来的角上",
              en: "Now walk diagonally to the glowing corner",
            }),
          },
        ],
        done: [
          b(
            "真厉害！仕一辈子都在九宫的五个点上斜着走。",
            "Brilliant! The Advisor spends its whole life on those five palace points, walking diagonally."
          ),
        ],
        hint: a(
          "仕只走斜线：沿着九宫里的斜线走一格。",
          "The Advisor only follows the slanted lines in the palace, one point at a time."
        ),
      },
      elephant: {
        title: t({
          zh: "相和象：走田字，不过河",
          en: "The Elephant: two diagonal steps",
        }),
        say: [
          a(
            "这是「相」，黑方的叫「象」。它走「田」字：斜着一下走两格。",
            "This is the Elephant. Red’s is 相, Black’s is 象. It moves two points diagonally, corner to corner of a big square, like the character 田."
          ),
          b(
            "可要是田字中间的点被别的棋子占了，相就过不去，这叫「塞象眼」。",
            "But if a piece is sitting in the middle of that square, the Elephant is blocked. We call it a blocked elephant eye."
          ),
          a(
            "看，右边那个马就挡住了相的眼。我们走左边，走到亮点上。",
            "See the horse on the right? It blocks the eye. Let’s go left instead, to the glowing point."
          ),
        ],
        task: t({
          zh: "把「相」走田字，走到亮点上",
          en: "Move the Elephant (相) two diagonal steps to the glowing point",
        }),
        stages: [
          {
            say: [
              b(
                "好！再走一个田字，走到河边去。",
                "Nice! One more big diagonal step, all the way to the river bank."
              ),
            ],
            task: t({
              zh: "走到河边的亮点上",
              en: "Go to the glowing point by the river",
            }),
          },
          {
            say: [
              a(
                "相走到河边就停住了，因为相不能过河！它是守家的。",
                "The Elephant stops at the river, because elephants can never cross it! It stays home to guard."
              ),
              b(
                "现在把它退回家，走到任意一个亮点上。",
                "Now walk it back home to one of the glowing points."
              ),
            ],
            task: t({
              zh: "相不能过河：把它退到亮点上",
              en: "Elephants can’t cross: move it back to a glowing point",
            }),
          },
        ],
        done: [
          a(
            "记住了：相走田字，塞了象眼不能走，也不能过河。",
            "So: the Elephant moves two points diagonally, can’t jump a blocked eye, and never crosses the river."
          ),
        ],
        hint: b(
          "相要斜着走两格，中间的点不能有棋子。",
          "Two points diagonally, and the point in between has to be empty."
        ),
      },
      horse: {
        title: t({
          zh: "马走日，小心蹩马腿",
          en: "The Horse and its blocked leg",
        }),
        say: [
          b(
            "「马」走「日」字：先直走一格，再斜走一格。",
            "The Horse moves like the character 日: one point straight, then one point diagonally."
          ),
          a(
            "要是直走的那一格有棋子挡着，马就跳不过去，这叫「蹩马腿」。",
            "If a piece is right next to it in the direction it wants to go, the horse is stuck. That’s called a hobbled horse leg."
          ),
          b(
            "这匹马往上走被兵挡住了，所以往右跳，跳到亮点上吧。",
            "This horse is blocked going up by the soldier, so jump to the right, onto the glowing point."
          ),
        ],
        task: t({
          zh: "马走日：跳到亮点上",
          en: "Jump the Horse (马) to the glowing point",
        }),
        stages: [
          {
            say: [
              a(
                "跳得好！看到那个黑车了吗？马可以吃掉它！",
                "Nice jump! See that black chariot? Your horse can take it!"
              ),
            ],
            task: t({
              zh: "用马吃掉黑方的车",
              en: "Use your Horse to take Black’s chariot",
            }),
          },
        ],
        done: [
          b(
            "吃到了！走到对方棋子的点上，就把它吃掉了。",
            "Got it! When you move onto an enemy piece’s point, you capture it."
          ),
          a(
            "记住：马走日，先看看马腿有没有被蹩住。",
            "Remember: the Horse moves like 日, but always check if its leg is blocked."
          ),
        ],
        hint: a(
          "先直走一格，再斜走一格，就是日字。",
          "One straight, then one diagonal. That’s the 日 shape."
        ),
        wrong: {
          horse_leg: b(
            "哎呀，蹩马腿啦！兵挡住了马往上走的路，换个方向跳吧。",
            "Oops, the horse’s leg is blocked! The soldier is in the way going up. Try another direction."
          ),
        },
      },
      chariot: {
        title: t({ zh: "车：横冲直撞", en: "The Chariot goes all the way" }),
        say: [
          a(
            "「车」是最厉害的棋子之一。它横着竖着都能走，想走几格就走几格。",
            "The Chariot is one of the strongest pieces. It goes straight across or up and down, as far as it likes."
          ),
          b(
            "但它不能跳过别的棋子。前面有子挡着，就只能停在它前面，或者吃掉对方的子。",
            "But it can’t jump over pieces. If something is in the way, it stops in front, or captures it if it’s an enemy."
          ),
          a(
            "用车一口气冲上去，吃掉黑方的马！",
            "Zoom your chariot straight up and capture Black’s horse!"
          ),
        ],
        task: t({
          zh: "用车吃掉黑方的马",
          en: "Capture Black’s horse with your Chariot (车)",
        }),
        stages: [
          {
            say: [
              b(
                "好快！现在横着冲过去，把黑方的炮也吃掉。",
                "So fast! Now zoom sideways and take Black’s cannon too."
              ),
            ],
            task: t({
              zh: "横着走，吃掉黑方的炮",
              en: "Go sideways and capture the cannon",
            }),
          },
        ],
        done: [
          a(
            "车走直线，路上没有子挡着，多远都能到。",
            "The Chariot moves in straight lines, as far as it wants, as long as nothing is in the way."
          ),
        ],
        hint: b(
          "车只走直线：一直往上，或者一直往旁边。",
          "Straight lines only: all the way up, or all the way across."
        ),
      },
      cannon: {
        title: t({ zh: "炮：隔一个子打", en: "The Cannon jumps to capture" }),
        say: [
          b(
            "「炮」不吃子的时候，走法和车一样，直走，不能跳。",
            "When the Cannon isn’t capturing, it moves just like a chariot: straight, no jumping."
          ),
          a(
            "可它吃子的时候，中间必须正好隔一个棋子，这个子叫「炮架」。",
            "But to capture, it must jump over exactly one piece. That piece is called the cannon’s platform."
          ),
          b(
            "先把炮往前走两格，走到亮点上。",
            "First, move the cannon two points forward to the glowing point."
          ),
        ],
        task: t({
          zh: "炮先像车一样走到亮点上",
          en: "Move the Cannon (炮) like a chariot to the glowing point",
        }),
        stages: [
          {
            say: [
              a(
                "现在炮和黑马之间正好隔着一个兵，兵就是炮架！跳过去，打黑马！",
                "Now there’s exactly one soldier between your cannon and the black horse. That’s the platform! Jump over it and take the horse!"
              ),
            ],
            task: t({
              zh: "隔着炮架，打掉黑方的马",
              en: "Jump over the platform and capture the horse",
            }),
          },
        ],
        done: [
          b(
            "打中啦！炮吃子要隔一个子，不多也不少。",
            "Bullseye! A cannon captures by jumping exactly one piece. Not zero, not two."
          ),
        ],
        hint: a(
          "炮吃子时，中间正好要有一个棋子。",
          "To capture, there must be exactly one piece in between."
        ),
        wrong: {
          cannon_screen: b(
            "炮和黑车中间一个子也没有，没有炮架就打不着。去打黑马吧！",
            "There’s nothing between the cannon and the black chariot, so there’s no platform. Go for the horse!"
          ),
        },
      },
      soldier: {
        title: t({
          zh: "兵：过河以后能横走",
          en: "The Soldier crosses the river",
        }),
        say: [
          a(
            "「兵」，黑方叫「卒」，一次走一格，只能往前，永远不能后退。",
            "This is the Soldier. Red’s is 兵, Black’s is 卒. It moves one point at a time, only forward, and never back."
          ),
          b(
            "等它过了河，就长大啦，可以往左往右走了。",
            "Once it crosses the river, it grows up and can also step left or right."
          ),
          a(
            "先往前走一步，过河！",
            "First, take one step forward. Cross the river!"
          ),
        ],
        task: t({
          zh: "让「兵」往前走一步，过河",
          en: "Move the Soldier (兵) forward across the river",
        }),
        stages: [
          {
            say: [
              b(
                "过河啦！现在它可以横着走了，往旁边吃掉黑马！",
                "You crossed! Now it can move sideways. Step over and capture the black horse!"
              ),
            ],
            task: t({
              zh: "横着走一步，吃掉黑马",
              en: "Step sideways and capture the horse",
            }),
          },
        ],
        done: [
          a(
            "兵只进不退，过了河可以横走，每次只走一格。",
            "Soldiers never go back. After the river they may step sideways too, one point at a time."
          ),
          b(
            "七种棋子都认识啦！接下来学怎么赢棋。",
            "Now you know all seven pieces! Next, let’s learn how to win."
          ),
        ],
        hint: b(
          "兵一次只走一格，没过河只能往前。",
          "One point at a time, and only forward before the river."
        ),
      },
      check: {
        title: t({ zh: "将军！", en: "Check!" }),
        say: [
          b(
            "要赢一盘棋，就要去抓对方的将。",
            "To win a game, you have to catch the other side’s General."
          ),
          a(
            "如果你的棋子下一步就能吃掉对方的将，这就叫「将军」！",
            "When one of your pieces could capture the enemy General on your next move, that’s called check!"
          ),
          b(
            "用你的车走一步，将黑方的军！",
            "Move your chariot to put Black’s General in check!"
          ),
        ],
        task: t({ zh: "走一步棋，将军！", en: "Make a move that gives check" }),
        done: [
          a(
            "将军！被将军的一方必须马上想办法，这叫「应将」。",
            "Check! The side in check has to deal with it right away."
          ),
        ],
        hint: a(
          "让车和黑将站在同一条线上，中间没有别的子。",
          "Put your chariot on the same line as the black General, with nothing in between."
        ),
      },
      "who-checks": {
        title: t({ zh: "谁在将军？", en: "Who’s giving check?" }),
        say: [
          a(
            "黑将被将军了！可是，是哪个红子在将军呢？",
            "Black’s General is in check! But which red piece is doing it?"
          ),
          b(
            "仔细看看，点一下那个正在将军的红色棋子。",
            "Look carefully, and tap the red piece that’s giving check."
          ),
        ],
        task: t({
          zh: "点一下正在将军的红子",
          en: "Tap the red piece giving check",
        }),
        done: [
          b(
            "答对了！是炮，它隔着黑卒，正好打到黑将。",
            "Correct! It’s the cannon. It jumps over the black soldier and hits the General."
          ),
        ],
        hint: b(
          "想想炮是怎么吃子的：隔一个子。",
          "Think about how a cannon captures: by jumping one piece."
        ),
      },
      escape: {
        title: t({ zh: "被将军了怎么办？", en: "Getting out of check" }),
        say: [
          b(
            "现在轮到红帅被将军啦！被将军时，有三个办法。",
            "Uh oh, now the red General is in check! There are three ways out."
          ),
          a(
            "一，把帅走开；二，拿一个子挡在中间；三，把将军的那个子吃掉！",
            "One: move the General away. Two: put a piece in between. Three: capture the piece giving check!"
          ),
          b(
            "你选哪一个？走一步，让帅安全吧。",
            "Which one will you pick? Make a move to keep your General safe."
          ),
        ],
        task: t({
          zh: "走一步，让帅不再被将军",
          en: "Make a move so your General is safe",
        }),
        outcomes: {
          move: a(
            "你把帅走开了，躲得好！",
            "You moved the General away. Nice dodge!"
          ),
          block: a(
            "你用马挡在中间，挡得好！",
            "You blocked with your horse. Great block!"
          ),
          capture: a(
            "你直接吃掉了黑车，最痛快！",
            "You captured the chariot. Best of all!"
          ),
        },
        done: [
          b(
            "走开、挡住、吃掉，三个办法都记住啦。被将军的时候，一定要先应将。",
            "Move away, block, or capture: remember all three. When you’re in check, you must get out of it first."
          ),
        ],
        hint: a(
          "试试用车横着吃掉那个黑车。",
          "Try sliding your chariot sideways to capture the black chariot."
        ),
        wrong: {
          flying_general: b(
            "帅走到那里，就和黑将面对面了，这样不行哦。",
            "If your General goes there, it stares straight at the black General. Not allowed!"
          ),
        },
      },
      flying: {
        title: t({ zh: "将帅不能见面", en: "The Generals must not meet" }),
        say: [
          a(
            "还有一条特别的规则：帅和将不能在同一条直线上面对面，中间什么都没有。",
            "Here’s a special rule: the two Generals may never face each other on the same line with nothing in between."
          ),
          b(
            "现在红马正好挡在它们中间。考考你：红马能跳走吗？",
            "Right now the red horse stands between them. Quiz time: can the red horse jump away?"
          ),
        ],
        task: t({ zh: "红马能跳走吗？", en: "Can the red horse jump away?" }),
        options: [
          t({ zh: "可以，想跳哪儿跳哪儿", en: "Yes, it can jump anywhere" }),
          t({ zh: "不可以，帅和将会见面", en: "No, the Generals would meet" }),
        ],
        done: [
          a(
            "答对了！马一跳走，帅和将就见面了，所以它不能动。",
            "Right! If the horse jumps away, the Generals would meet, so it has to stay."
          ),
          b(
            "这条规则还能帮你将军，下棋时记得用上！",
            "You can even use this rule to help trap the other General!"
          ),
        ],
        hint: a(
          "想一想：马跳走以后，帅和将之间还有东西吗？",
          "Think: after the horse jumps away, is anything left between the Generals?"
        ),
      },
      checkmate: {
        title: t({ zh: "将死：抓住将啦", en: "Checkmate: caught!" }),
        say: [
          b(
            "黑将被红车将军了。它往左、往右、往下，还能逃吗？",
            "The black General is in check from the red chariot. Can it escape left, right or down?"
          ),
          a(
            "看看叉叉的地方，想一想再回答。",
            "Look at the crossed points, then answer."
          ),
        ],
        task: t({ zh: "黑将还能逃吗？", en: "Can the black General escape?" }),
        options: [
          t({ zh: "能逃走", en: "Yes, it can run away" }),
          t({ zh: "逃不掉了：将死！", en: "No: it’s checkmate!" }),
        ],
        done: [
          a(
            "对！被将军了又没办法应将，就叫「将死」，红方赢了！",
            "Yes! In check and no way out: that’s checkmate. Red wins!"
          ),
          b(
            "左边和右边被车管着，前面被兵管着，黑将无路可逃。",
            "The chariot guards left and right, and the soldier guards the front. Nowhere to run!"
          ),
        ],
        hint: b(
          "车管着整条横线，兵能吃到它前面一格。",
          "The chariot covers the whole row, and the soldier covers the point in front of it."
        ),
      },
      stalemate: {
        title: t({ zh: "困毙：动不了也算输", en: "Stuck with no moves" }),
        say: [
          a(
            "这回黑将没有被将军，可它往下走会被兵吃，往右走会和帅见面。",
            "This time Black isn’t in check. But if its General steps down, the soldier takes it, and if it steps right, it meets the red General."
          ),
          b(
            "黑方一步棋也走不了。你猜，这盘棋谁赢了？",
            "Black has no move at all. Guess who wins?"
          ),
        ],
        task: t({
          zh: "黑方一步也走不了，谁赢？",
          en: "Black can’t move. Who wins?",
        }),
        options: [
          t({ zh: "红方赢", en: "Red wins" }),
          t({ zh: "和棋", en: "It’s a draw" }),
          t({ zh: "黑方赢", en: "Black wins" }),
        ],
        done: [
          b(
            "答对了！在中国象棋里，没有棋可走就输了，这叫「困毙」。",
            "Right! In Xiangqi, if you have no legal move, you lose. It’s called being stuck."
          ),
          a(
            "所以将死能赢，困毙也能赢。下面来做三道一步杀的小练习！",
            "So checkmate wins, and leaving your opponent stuck wins too. Now let’s try three one-move puzzles!"
          ),
        ],
        hint: a(
          "中国象棋里，走不了棋的一方就输了。",
          "In Xiangqi, the side that can’t move loses."
        ),
      },
      "drill-1": {
        title: t({ zh: "一步杀 ①：车", en: "Mate in one ①: chariot" }),
        say: [
          b(
            "小练习来啦！只走一步，就把黑将将死。",
            "Puzzle time! Checkmate the black General in just one move."
          ),
          a(
            "想一想刚才学的将死，车该去哪里？",
            "Remember the checkmate you just saw. Where should the chariot go?"
          ),
        ],
        task: t({ zh: "走一步，将死黑方", en: "Checkmate Black in one move" }),
        done: [
          a(
            "将死！车一冲到底，黑将跑不了。",
            "Checkmate! The chariot zooms to the end and the General is trapped."
          ),
        ],
        hint: b(
          "把车一直往上走，走到黑将那一行。",
          "Send the chariot all the way up to the black General’s row."
        ),
      },
      "drill-2": {
        title: t({
          zh: "一步杀 ②：马后炮",
          en: "Mate in one ②: horse and cannon",
        }),
        say: [
          a(
            "这一题要用炮。马已经站好了位置，它管住了黑将的左右两边。",
            "This one uses the cannon. The horse is already in place, guarding both sides of the black General."
          ),
          b(
            "炮该走到哪里，才能隔着马将军呢？",
            "Where should the cannon go to give check by jumping over the horse?"
          ),
        ],
        task: t({ zh: "走一步，将死黑方", en: "Checkmate Black in one move" }),
        done: [
          b(
            "这叫「马后炮」！马在前面当炮架，炮在后面打，是有名的杀法。",
            "That’s the famous horse-and-cannon mate! The horse is the platform and the cannon fires from behind."
          ),
        ],
        hint: a(
          "把炮移到中间那条竖线上，和马、黑将排成一列。",
          "Move the cannon to the middle line, so the cannon, the horse and the General line up."
        ),
      },
      "drill-3": {
        title: t({ zh: "一步杀 ③：双车", en: "Mate in one ③: two chariots" }),
        say: [
          b(
            "两个车一起上！一个车已经管住了黑将前面的一整行。",
            "Two chariots! One of them already guards the whole row in front of the black General."
          ),
          a("另一个车该去哪里？", "Where should the other chariot go?"),
        ],
        task: t({ zh: "走一步，将死黑方", en: "Checkmate Black in one move" }),
        done: [
          a(
            "双车配合，一个管一行，一个将军，漂亮！",
            "Teamwork! One chariot guards a row, the other gives check. Beautiful!"
          ),
          b(
            "你已经学会所有规则啦！最后一关：和教学电脑下一盘真的棋。",
            "You’ve learned all the rules! Last challenge: a real game against the teaching computer."
          ),
        ],
        hint: b(
          "让下面那个车冲到黑将那一行去。",
          "Send the bottom chariot up to the black General’s row."
        ),
      },
      graduation: {
        title: t({ zh: "毕业实战", en: "Graduation game" }),
        say: [
          a(
            "毕业实战开始！你有车和马，黑方只有将和两个士。",
            "Graduation game! You have a chariot and a horse. Black only has its General and two Advisors."
          ),
          b(
            "把黑将将死就能毕业。卡住了就点「提示」，走错了可以「悔棋」。",
            "Checkmate the black General to graduate. Stuck? Tap Hint. Made a mistake? Tap Undo."
          ),
          a("加油，我们相信你！", "Good luck, we believe in you!"),
        ],
        task: t({
          zh: "和教学电脑下棋，把黑将将死",
          en: "Play the teaching computer and checkmate the black General",
        }),
        done: [],
        hint: b(
          "提示的走法已经画在棋盘上了。",
          "I’ve drawn the hint move on the board for you."
        ),
      },
    },

    /** Mistakes: what the page says for each reason (unless the step has its own). */
    why: {
      not_task: b(
        "这步棋可以走，不过这次的任务不是它哦。看看任务便签吧。",
        "That move is allowed, but it’s not today’s task. Have a look at the task note."
      ),
      wrong_piece: b(
        "这次要走的是亮起来的那个棋子哦。",
        "This time, move the piece the lesson is about."
      ),
      not_your_piece: a(
        "那是黑方的棋子，我们执红，走红色的棋子。",
        "That’s a black piece. We’re Red, so move a red one."
      ),
      own_piece: a(
        "那里站着自己的棋子，不能吃自己人哦。",
        "One of your own pieces is standing there. You can’t capture your own team!"
      ),
      general_palace: a(
        "帅不能走出九宫哦。",
        "The General can’t leave the palace."
      ),
      general_step: a(
        "帅一次只能横着或竖着走一格，不能斜着走。",
        "The General moves one point straight, never diagonally."
      ),
      advisor_palace: b(
        "仕不能走出九宫哦。",
        "The Advisor can’t leave the palace."
      ),
      advisor_step: b(
        "仕只能斜着走一格。",
        "The Advisor only moves one point diagonally."
      ),
      elephant_shape: a(
        "相要走田字：斜着走两格。",
        "The Elephant moves exactly two points diagonally."
      ),
      elephant_eye: b(
        "塞象眼啦！田字中间有棋子挡着，相过不去。",
        "Blocked elephant eye! There’s a piece in the middle, so the Elephant can’t go that way."
      ),
      elephant_river: a(
        "相不能过河，它只守在自己家这边。",
        "Elephants can’t cross the river. They stay on their own side."
      ),
      horse_shape: b(
        "马要走日字：先直走一格，再斜走一格。",
        "The Horse moves like 日: one point straight, then one diagonally."
      ),
      horse_leg: b(
        "蹩马腿啦！马要去的方向上，旁边紧挨着一个子挡住了。",
        "The horse’s leg is blocked! A piece right next to it is in the way."
      ),
      chariot_line: a(
        "车只能走直线，不能斜着走。",
        "The Chariot only moves in straight lines, not diagonally."
      ),
      chariot_blocked: a(
        "车不能跳过别的棋子，路上有子挡着呢。",
        "The Chariot can’t jump over pieces. Something’s in the way."
      ),
      cannon_line: b(
        "炮只能走直线，不能斜着走。",
        "The Cannon only moves in straight lines."
      ),
      cannon_blocked: b(
        "炮不吃子的时候不能跳，路上有子挡着呢。",
        "When the Cannon isn’t capturing, it can’t jump. Something’s in the way."
      ),
      cannon_screen: b(
        "炮吃子时，中间要正好隔一个子，不多也不少。",
        "To capture, the Cannon must jump over exactly one piece. Not zero, not two."
      ),
      soldier_back: a(
        "兵只能往前，永远不能后退哦。",
        "Soldiers only go forward. They never step back."
      ),
      soldier_side: a(
        "兵还没过河，只能往前走，过了河才能横着走。",
        "The Soldier hasn’t crossed the river yet, so it can only go forward."
      ),
      soldier_step: a(
        "兵一次只能走一格。",
        "A Soldier moves just one point at a time."
      ),
      flying_general: b(
        "这样走帅和将就面对面了，这是不允许的。",
        "That would leave the two Generals facing each other. Not allowed!"
      ),
      in_check: b(
        "帅正被将军呢！要先应将：走开、挡住，或者吃掉将军的子。",
        "Your General is in check! First get out of it: move away, block, or capture the checking piece."
      ),
      self_check: b(
        "这样走，自己的帅就会被吃掉，换一步吧。",
        "That move would let your own General be captured. Try another."
      ),
    },

    /** Little cheers after a right move. */
    cheer: [
      a("走对了！", "That’s right!"),
      b("太棒了！", "Awesome!"),
      a("真聪明！", "So clever!"),
    ],
    /** Quiz: a wrong option / point. */
    quizWrong: b("不对哦，再想一想。", "Not quite. Have another think!"),
    squareWrong: b(
      "这个子没有在将军哦，再找找。",
      "That piece isn’t giving check. Keep looking!"
    ),
    /** Mate puzzles: a move that isn't mate. */
    notMate: a(
      "这一步还没有将死，黑将还能逃。再试试别的走法！",
      "That’s not checkmate yet. The General can still escape. Try another move!"
    ),
    /** The check lesson: a move that doesn't give check. */
    notCheck: a(
      "这一步没有将军哦，要让车能吃到黑将。",
      "That doesn’t give check. Your chariot needs to aim at the black General."
    ),
    battle: {
      lostPiece: b(
        "哎呀，被吃掉了一个子！点「悔棋」退回去，换一步试试。",
        "Oh no, you lost a piece! Tap Undo and try a different move."
      ),
      win: [
        a("将死啦！你赢了！", "Checkmate! You won!"),
        b(
          "恭喜你从中国象棋新手课毕业！这是你的毕业证书。",
          "Congratulations, you’ve graduated from Xiangqi school! Here’s your certificate."
        ),
      ],
      lose: b(
        "这盘没赢也没关系，点「重来」再下一次吧！",
        "No win this time, and that’s okay. Tap Restart and try again!"
      ),
    },
  },
} satisfies Dictionary;

export default learnXiangqiContent;
