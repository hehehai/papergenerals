import { type Dictionary, t } from "intlayer";

/**
 * 国际象棋新手教程的文字和台词（唯一来源）。结构同 xiangqi.content.ts：
 *
 * - `steps.<id>` 对应 chess-course.ts 里的一步：`title`、`say`、`task`、
 *   `stages`、`done`、`hint`、`wrong.<原因>`、`options`、`outcomes`。
 * - 每个 `{ who, text }` 都是一句配音（a = 豆豆：云夏 / Ana，b = 米粒：晓伊 /
 *   Maisie）。第三个参数是可选的朗读文本（读音覆盖，只改送给 TTS 的文字，
 *   字幕不变），如 `a("…", "…", { zh: "…" })`；按语言的读音替换表在
 *   voices.ts `TTS_READINGS`。改了文字要重新生成配音：
 *   `pnpm --filter web tutorial:audio -- --course chess`（见 docs/教程开发.md）。
 */
type Tts = { zh?: string; en?: string };
const line = (who: "a" | "b", zh: string, en: string, tts?: Tts) =>
  tts
    ? {
        who,
        text: t({ zh, en }),
        tts: t({ zh: tts.zh ?? zh, en: tts.en ?? en }),
      }
    : { who, text: t({ zh, en }) };
const a = (zh: string, en: string, tts?: Tts) => line("a", zh, en, tts);
const b = (zh: string, en: string, tts?: Tts) => line("b", zh, en, tts);

const learnChessContent = {
  key: "learn-chess",
  content: {
    steps: {
      welcome: {
        title: t({ zh: "你好，国际象棋！", en: "Hello, chess!" }),
        say: [
          a(
            "你好呀！我是豆豆。今天我们来学国际象棋，全世界的小朋友都在下哦！",
            "Hi there! I’m Doudou. Today we’re going to learn chess, a game kids play all over the world!"
          ),
          b(
            "我是米粒！先看棋盘：八行八列，一共六十四个格子，深色浅色一个隔一个。",
            "And I’m Mili! Look at the board: eight rows and eight columns, sixty-four squares, dark and light taking turns."
          ),
          a(
            "和中国象棋不一样，国际象棋的棋子站在格子里面，不站在线上。",
            "If you know Xiangqi, here’s a difference: chess pieces stand inside the squares, not on the lines."
          ),
          b(
            "摆棋盘有个小窍门：白方的右下角一定是浅色格，左下角是深色格。",
            "A little trick for setting up: the bottom-right corner on White’s side is always a light square, and the bottom-left corner is dark."
          ),
          a(
            "中间这四个绿点是棋盘的中心，下棋的时候大家都想占住这里。",
            "The four green dots mark the centre of the board. Everyone wants to control it!"
          ),
        ],
        done: [],
      },
      setup: {
        title: t({
          zh: "摆好棋子，白方先走",
          en: "Setting up, and White goes first",
        }),
        say: [
          b(
            "白方在下面，黑方在上面，每方都有十六个棋子。",
            "White is at the bottom and Black is at the top. Each side has sixteen pieces."
          ),
          a(
            "最后一行从左到右是：车、马、象、后、王、象、马、车；前面一排是八个兵。",
            "The back row, from left to right: rook, knight, bishop, queen, king, bishop, knight, rook. In front of them stand eight pawns."
          ),
          b(
            "记住「后站同色格」：白后站在浅色格上，黑后站在深色格上，王就站在后的旁边。",
            "Remember: the queen goes on her own colour. The white queen stands on a light square, the black queen on a dark one, and each king stands next to his queen."
          ),
          a(
            "下棋时白方先走，然后黑方走，一人一步。看，白兵先走两格，黑兵也走两格！",
            "White always moves first, then Black, one move each. Watch: a white pawn moves two squares, then a black pawn does too!"
          ),
        ],
        done: [],
      },
      king: {
        title: t({
          zh: "王：一次一格，哪个方向都行",
          en: "The King: one square, any direction",
        }),
        say: [
          a(
            "这是最重要的棋子：王。王一次走一格，横着、竖着、斜着都可以。",
            "This is the most important piece: the King. It moves one square at a time, straight or diagonally, in any direction."
          ),
          b(
            "但是王不能走到会被对方吃掉的格子上。看，打叉的格子被黑兵盯着呢。",
            "But the King may never step onto a square where it could be captured. See the crossed square? The black pawn is watching it."
          ),
          a(
            "来，把王斜着走一格，走到亮起来的格子上。",
            "Your turn: move the King one square diagonally, onto the glowing square."
          ),
        ],
        task: t({
          zh: "把「王」斜着走一格，走到亮格上",
          en: "Move the King one square diagonally to the glowing square",
        }),
        stages: [
          {
            say: [
              b(
                "走得好！王也能吃子：往旁边走一格，吃掉黑兵！",
                "Well done! The King can capture too. Step sideways and take the black pawn!"
              ),
            ],
            task: t({
              zh: "用王吃掉黑兵",
              en: "Capture the black pawn with your King",
            }),
          },
        ],
        done: [
          a(
            "太棒了！王一次一格，八个方向都能走，就是不能走进危险的格子。",
            "Great job! The King moves one square in any of eight directions, but never into danger."
          ),
        ],
        hint: b(
          "点一下王，再点一下亮起来的格子。",
          "Tap the King, then tap the glowing square."
        ),
        wrong: {
          king_into_check: b(
            "不行哦，那个格子被黑兵盯着，王走过去就会被吃掉。",
            "Not there! The black pawn guards that square, so the King would be captured."
          ),
        },
      },
      rook: {
        title: t({ zh: "车：横冲直撞", en: "The Rook goes straight" }),
        say: [
          b(
            "这是「车」，样子像一座城堡。它横着竖着都能走，想走几格就走几格。",
            "This is the Rook. It looks like a castle tower. It moves straight across or up and down, as far as it likes."
          ),
          a(
            "但车不能跳过别的棋子，前面有子挡着就过不去。",
            "But it can’t jump over other pieces. If something is in the way, it has to stop."
          ),
          b(
            "用车一口气冲上去，吃掉黑方的马！",
            "Zoom your rook straight up and capture Black’s knight!"
          ),
        ],
        task: t({
          zh: "用车吃掉黑方的马",
          en: "Capture Black’s knight with your Rook",
        }),
        stages: [
          {
            say: [
              a(
                "好快！现在横着冲过去，把黑象也吃掉。",
                "So fast! Now zoom sideways and take the black bishop too."
              ),
            ],
            task: t({
              zh: "横着走，吃掉黑象",
              en: "Go sideways and capture the bishop",
            }),
          },
        ],
        done: [
          b(
            "车走直线，只要路上没有子挡着，多远都能到。",
            "The Rook moves in straight lines, as far as it wants, as long as nothing is in the way."
          ),
        ],
        hint: a(
          "车只走直线：一直往上，或者一直往旁边。",
          "Straight lines only: all the way up, or all the way across."
        ),
      },
      bishop: {
        title: t({ zh: "象：斜着走", en: "The Bishop goes diagonally" }),
        say: [
          a(
            "这是「象」，头上像戴着一顶尖帽子。它只能斜着走，想走几格就走几格。",
            "This is the Bishop, with a pointy hat. It only moves diagonally, as far as it likes."
          ),
          b(
            "斜着走永远不会换颜色：这个象站在浅色格上，一辈子都只走浅色格。",
            "Moving diagonally, it never changes colour. This bishop stands on a light square, so it stays on light squares forever."
          ),
          a(
            "它右边的路被自己的兵挡住了，往左上走，走到亮格上吧。",
            "Its path to the right is blocked by its own pawn, so go up and to the left, to the glowing square."
          ),
        ],
        task: t({
          zh: "把「象」斜着走到亮格上",
          en: "Move the Bishop diagonally to the glowing square",
        }),
        stages: [
          {
            say: [
              b(
                "对了！看到那匹黑马了吗？沿着斜线冲过去，吃掉它！",
                "That’s it! See the black knight? Slide along the diagonal and capture it!"
              ),
            ],
            task: t({
              zh: "斜着走，吃掉黑马",
              en: "Slide diagonally and capture the knight",
            }),
          },
        ],
        done: [
          a(
            "象走斜线，不能拐弯，也不能跳过别的棋子。",
            "The Bishop goes diagonally, never turns a corner, and never jumps over pieces."
          ),
        ],
        hint: b(
          "象只走斜线，就像沿着同一种颜色的格子滑过去。",
          "Diagonals only, like sliding along squares of the same colour."
        ),
        wrong: {
          bishop_blocked: a(
            "那条斜线被自己的兵挡住了，换一条斜线吧。",
            "Your own pawn blocks that diagonal. Try the other one."
          ),
        },
      },
      queen: {
        title: t({
          zh: "后：最厉害的棋子",
          en: "The Queen, the strongest piece",
        }),
        say: [
          b(
            "这是「后」，戴着漂亮的王冠。她是最厉害的棋子！",
            "This is the Queen, with a beautiful crown. She’s the strongest piece of all!"
          ),
          a(
            "后既能像车一样走直线，又能像象一样走斜线，想走几格就走几格。",
            "She moves like a rook in straight lines and like a bishop on diagonals, as far as she likes."
          ),
          b(
            "先往上直冲，吃掉黑马！",
            "First, zoom straight up and capture the black knight!"
          ),
        ],
        task: t({
          zh: "用后吃掉黑马",
          en: "Capture the black knight with your Queen",
        }),
        stages: [
          {
            say: [
              a(
                "厉害！现在斜着冲，把黑象也吃掉！",
                "Amazing! Now slide diagonally and take the black bishop too!"
              ),
            ],
            task: t({
              zh: "斜着走，吃掉黑象",
              en: "Go diagonally and capture the bishop",
            }),
          },
        ],
        done: [
          b(
            "后就是车加象，直线斜线都能走。她这么厉害，可别轻易丢了！",
            "The Queen is a rook and a bishop in one: straight lines and diagonals. She’s so strong, so don’t lose her!"
          ),
        ],
        hint: a(
          "后可以直走，也可以斜走，但是不能拐弯。",
          "The Queen goes straight or diagonally, but never around a corner."
        ),
      },
      knight: {
        title: t({
          zh: "马：走 L 形，还会跳",
          en: "The Knight jumps in an L",
        }),
        say: [
          a(
            "这是「马」。它走一个 L 形：先直走两格，再往旁边走一格。",
            "This is the Knight. It moves in an L shape: two squares straight, then one square to the side."
          ),
          b(
            "和中国象棋的马不一样，国际象棋的马不会被蹩马腿，它能跳过任何棋子！",
            "It’s the only piece that can jump over other pieces. Nothing can block a knight!"
          ),
          a(
            "看，马前面站着自己的兵也没关系，直接跳到亮格上！",
            "See? Its own pawns stand in front, but that’s no problem. Jump straight to the glowing square!"
          ),
        ],
        task: t({
          zh: "让「马」跳到亮格上",
          en: "Jump the Knight to the glowing square",
        }),
        stages: [
          {
            say: [
              b(
                "跳得好！再跳一个 L，吃掉黑车！",
                "Nice jump! One more L, and take the black rook!"
              ),
            ],
            task: t({
              zh: "用马吃掉黑车",
              en: "Capture the black rook with your Knight",
            }),
          },
        ],
        done: [
          a(
            "记住：马走 L 形，可以跳过别的棋子。",
            "Remember: the Knight moves in an L and can jump over other pieces."
          ),
        ],
        hint: b(
          "先直走两格，再往旁边一格，就是 L 形。",
          "Two squares straight, then one to the side. That’s the L."
        ),
      },
      pawn: {
        title: t({
          zh: "兵：第一步可以走两格",
          en: "The Pawn: two squares on its first move",
        }),
        say: [
          b(
            "这是「兵」。兵只能往前走，一次一格，永远不能后退。",
            "This is the Pawn. Pawns only move forward, one square at a time, and never back."
          ),
          a(
            "不过每个兵走第一步的时候，可以一下子走两格！",
            "But on its very first move, a pawn may go two squares!"
          ),
          b(
            "试试看，让兵一次走两格，走到亮格上。",
            "Try it: move the pawn two squares, to the glowing square."
          ),
        ],
        task: t({
          zh: "让「兵」一次走两格",
          en: "Move the Pawn two squares forward",
        }),
        stages: [
          {
            say: [
              a(
                "兵被黑兵挡住了，因为兵不能直着吃子。可是兵能斜着吃！吃掉斜前方的黑马吧！",
                "Now a black pawn blocks the way: pawns can’t capture straight ahead. But they capture diagonally! Take the knight diagonally in front of you!"
              ),
            ],
            task: t({
              zh: "斜着吃掉黑马",
              en: "Capture the knight diagonally",
            }),
          },
        ],
        done: [
          b(
            "兵直着走，斜着吃，只进不退。",
            "Pawns move straight, capture diagonally, and never go back."
          ),
          a(
            "六种棋子都认识啦！接下来学几个特别的走法。",
            "Now you know all six pieces! Next, a few special moves."
          ),
        ],
        hint: b(
          "兵吃子的时候，斜着往前走一格。",
          "To capture, a pawn steps one square diagonally forward."
        ),
      },
      castling: {
        title: t({ zh: "王车易位", en: "Castling" }),
        say: [
          a(
            "现在学一个特别的走法：王车易位。王和车一起动，一步就把王藏进角落，车也出来干活。",
            "Here’s a special move: castling. The King and a Rook move together in one turn. The King hides in the corner and the Rook comes out to work."
          ),
          b(
            "方法是：把王往车那边走两格，车跳过王，站到王的另一边。",
            "Here’s how: move the King two squares toward the Rook, and the Rook hops over to the King’s other side."
          ),
          a(
            "可是王和车中间不能有别的棋子。现在象挡在中间，先把象走开吧。",
            "But nothing may stand between them. The bishop is in the way, so move it out first."
          ),
        ],
        task: t({
          zh: "先把挡路的「象」走开",
          en: "First move the bishop out of the way",
        }),
        stages: [
          {
            say: [
              b(
                "路通了！现在点王，往右走两格，王车易位！",
                "The path is clear! Now tap the King and move it two squares to the right. Castle!"
              ),
            ],
            task: t({
              zh: "点王，往右走两格：王车易位",
              en: "Tap the King and move it two squares right: castle",
            }),
          },
        ],
        done: [
          a(
            "易位成功！王躲进了角落，车也站到了中间。",
            "You castled! The King is safe in the corner and the Rook is ready to go."
          ),
        ],
        hint: b(
          "象可以斜着走开。易位的时候，点王，再点王右边隔一格的格子。",
          "The bishop can slide away diagonally. To castle, tap the King, then the square two to its right."
        ),
        wrong: {
          castle_blocked: b(
            "王和车中间还站着象呢，先把象走开。",
            "The bishop is still between them. Move it first."
          ),
          not_task: a(
            "易位的时候，王要一下子走两格，不是一格哦。",
            "When castling, the King moves two squares at once, not one."
          ),
        },
      },
      "castle-rules": {
        title: t({ zh: "什么时候不能易位？", en: "When you can’t castle" }),
        say: [
          b(
            "王车易位有几条规矩：王和这个车都还没动过，中间也没有棋子。",
            "Castling has rules: the King and that Rook must not have moved yet, and nothing may stand between them."
          ),
          a(
            "还有：王正被将军的时候不能易位，王经过的格子和落下的格子也不能被对方攻击。",
            "Also, you can’t castle while you’re in check, and the King may not pass through or land on a square the enemy attacks."
          ),
          b(
            "看，黑象盯着这个打叉的格子。那么往哪边易位才行呢？",
            "Look, the black bishop is watching the crossed square. So which way can you castle?"
          ),
        ],
        task: t({
          zh: "选对方向，王车易位",
          en: "Castle on the side that’s allowed",
        }),
        done: [
          a(
            "对啦！往右要经过被黑象盯着的格子，所以只能往左易位。",
            "Right! Going right, the King would pass a square the bishop attacks, so you castle to the left."
          ),
          b(
            "往左易位，王也是走两格，车跳过来站在王的右边。",
            "Castling to the left, the King still moves two squares, and the Rook hops over to its right."
          ),
        ],
        hint: b(
          "往左边易位：点王，再点王左边隔一格的格子。",
          "Castle to the left: tap the King, then the square two to its left."
        ),
        wrong: {
          castle_through_check: b(
            "往右易位，王要经过打叉的格子，那里被黑象盯着，不行哦！",
            "Castling right, the King would pass the crossed square, and the bishop attacks it. Not allowed!"
          ),
          king_into_check: a(
            "那个格子被黑象盯着，王不能走过去。",
            "The bishop attacks that square. The King can’t go there."
          ),
          not_task: a(
            "这次要王车易位：王一下子走两格。",
            "This time, castle: the King moves two squares at once."
          ),
        },
      },
      "en-passant": {
        title: t({ zh: "吃过路兵", en: "En passant" }),
        say: [
          a(
            "还有一个最奇妙的规则，叫「吃过路兵」。",
            "Here’s the most surprising rule of all. It’s called en passant, which is French for “in passing”."
          ),
          b(
            "先把你的兵往前走一格，走到亮格上，看看会发生什么。",
            "First, move your pawn one square forward to the glowing square, and watch what happens."
          ),
        ],
        task: t({
          zh: "把兵往前走一格",
          en: "Move your pawn one square forward",
        }),
        stages: [
          {
            say: [
              a(
                "黑兵一下子走了两格，想从你的兵旁边溜过去！",
                "The black pawn jumped two squares, trying to sneak past your pawn!"
              ),
              b(
                "这时你可以斜着走到它身后的格子，把它吃掉，就像它只走了一格一样。这就是吃过路兵！",
                "Now you may move diagonally to the square behind it and capture it, as if it had moved only one square. That’s en passant!"
              ),
            ],
            task: t({
              zh: "斜着走到亮格，吃过路兵",
              en: "Move diagonally to the glowing square: en passant",
            }),
          },
        ],
        done: [
          b(
            "抓到啦！黑兵被吃掉了，虽然你的兵没有走到它站的格子上。",
            "Gotcha! The black pawn is gone, even though you didn’t land on its square."
          ),
          a(
            "记住：吃过路兵只能在对方的兵刚走两格之后马上吃，过了这一步就不行了。",
            "Remember: you can only do it right after the other pawn’s two-square move. Wait one turn and the chance is gone."
          ),
        ],
        hint: a(
          "斜着往前走一格，走到黑兵身后的格子。",
          "Step diagonally forward to the square just behind the black pawn."
        ),
        wrong: {
          not_task: b(
            "这一步要吃过路兵：斜着走到黑兵身后的亮格。",
            "This time, capture en passant: step diagonally to the glowing square behind the black pawn."
          ),
        },
      },
      promotion: {
        title: t({
          zh: "升变：兵变成后",
          en: "Promotion: a pawn becomes a queen",
        }),
        say: [
          b(
            "兵一直往前走，走到最后一行，就能变成别的棋子，这叫「升变」！",
            "When a pawn walks all the way to the last row, it turns into another piece. That’s called promotion!"
          ),
          a(
            "可以变成后、车、象或者马。大多数时候，大家都选最厉害的后。",
            "It can become a queen, a rook, a bishop or a knight. Most of the time, everyone picks the mighty queen."
          ),
          b(
            "把兵走到最后一行，然后选一个棋子吧！",
            "Move your pawn to the last row, then pick a piece!"
          ),
        ],
        task: t({
          zh: "把兵走到最后一行，选一个棋子",
          en: "Move the pawn to the last row and pick a piece",
        }),
        outcomes: {
          queen: a(
            "你选了后！小兵变成了最厉害的棋子。",
            "You picked a queen! The little pawn became the strongest piece."
          ),
          other: a(
            "你选了别的棋子，也可以哦！不过大多数时候，后是最好的选择。",
            "You picked another piece. That’s allowed! But most of the time, the queen is the best choice."
          ),
        },
        done: [
          b(
            "升变成功！所以小兵也很重要，说不定哪个兵就变成后了呢。",
            "Promoted! That’s why pawns matter: any one of them might become a queen."
          ),
        ],
        hint: b(
          "兵往前走一格就到最后一行啦，然后点「后」。",
          "One step forward reaches the last row. Then tap the queen."
        ),
      },
      check: {
        title: t({ zh: "将军！", en: "Check!" }),
        say: [
          a(
            "国际象棋的目标，是抓住对方的王。",
            "The goal of chess is to trap the other side’s King."
          ),
          b(
            "如果你的棋子下一步就能吃掉对方的王，这就叫「将军」！",
            "When one of your pieces could capture the enemy King on your next move, that’s called check!"
          ),
          a(
            "用你的车走一步，将黑王的军！小心，中间有子挡着就不算哦。",
            "Move your Rook to put the black King in check! Careful: if something is in the way, it doesn’t count."
          ),
        ],
        task: t({ zh: "走一步棋，将军！", en: "Make a move that gives check" }),
        done: [
          b(
            "将军！被将军的一方必须马上想办法。",
            "Check! The side in check has to deal with it right away."
          ),
        ],
        hint: b(
          "黑王在第七行，让车也走到第七行去。",
          "The black King is on the seventh row. Put your Rook on that row too."
        ),
      },
      escape: {
        title: t({ zh: "被将军了怎么办？", en: "Getting out of check" }),
        say: [
          b(
            "现在轮到白王被将军啦！被将军的时候，有三个办法。",
            "Uh oh, now the white King is in check! There are three ways out."
          ),
          a(
            "一，把王走开；二，拿一个子挡在中间；三，把将军的那个子吃掉！",
            "One: move the King away. Two: put a piece in between. Three: capture the piece giving check!"
          ),
          b(
            "你选哪一个？走一步，让王安全吧。",
            "Which one will you pick? Make a move to keep your King safe."
          ),
        ],
        task: t({
          zh: "走一步，让王不再被将军",
          en: "Make a move so your King is safe",
        }),
        outcomes: {
          move: a(
            "你把王走开了，躲得好！",
            "You moved the King away. Nice dodge!"
          ),
          block: a(
            "你用马挡在中间，挡得好！",
            "You blocked with your knight. Great block!"
          ),
          capture: a(
            "你直接吃掉了黑车，最痛快！",
            "You captured the rook. Best of all!"
          ),
        },
        done: [
          b(
            "走开、挡住、吃掉，三个办法都记住啦。被将军的时候，一定要先解决它。",
            "Move away, block, or capture: remember all three. When you’re in check, you must get out of it first."
          ),
        ],
        hint: a(
          "试试用车横着吃掉那个黑车。",
          "Try sliding your Rook sideways to capture the black rook."
        ),
        wrong: {
          king_into_check: b(
            "那里还在黑车的那条线上，王走过去还是会被吃掉。",
            "That square is still on the black rook’s line. The King would still be in danger."
          ),
        },
      },
      checkmate: {
        title: t({ zh: "将死：抓住王啦", en: "Checkmate: caught!" }),
        say: [
          b(
            "黑王被白车将军了。往左往右都在车的线上，往前又被自己的兵挡住了。",
            "The black King is in check from the white Rook. Left and right are on the Rook’s line, and its own pawns block the way forward."
          ),
          a("它还能逃吗？想一想再回答。", "Can it escape? Think, then answer."),
        ],
        task: t({ zh: "黑王还能逃吗？", en: "Can the black King escape?" }),
        options: [
          t({ zh: "能逃走", en: "Yes, it can run away" }),
          t({ zh: "逃不掉了：将死！", en: "No: it’s checkmate!" }),
        ],
        done: [
          a(
            "对！被将军了又没办法解开，就叫「将死」，白方赢了！",
            "Yes! In check and no way out: that’s checkmate. White wins!"
          ),
          b(
            "这种被自己的兵关在最后一行的将死，叫「底线杀」，很常见哦。",
            "When the King is shut in on the back row by its own pawns, it’s called a back-rank mate. It happens a lot!"
          ),
        ],
        hint: b(
          "车管着整条最后一行，黑王前面又是自己的兵。",
          "The Rook covers the whole back row, and the King’s own pawns are in front of it."
        ),
      },
      stalemate: {
        title: t({
          zh: "逼和：没棋走是和棋！",
          en: "Stalemate: no moves is a draw!",
        }),
        say: [
          a(
            "这回黑王没有被将军，可它往哪儿走都会被白后吃掉，黑方一步棋也走不了。",
            "This time the black King is not in check, but every square it could go to is attacked by the white Queen. Black has no legal move."
          ),
          b("你猜，这盘棋谁赢了？", "Guess who wins?"),
        ],
        task: t({
          zh: "黑方一步也走不了，谁赢？",
          en: "Black can’t move. Who wins?",
        }),
        options: [
          t({ zh: "白方赢", en: "White wins" }),
          t({ zh: "和棋", en: "It’s a draw" }),
          t({ zh: "黑方赢", en: "Black wins" }),
        ],
        done: [
          b(
            "答对了！在国际象棋里，没被将军却没棋可走，叫「逼和」，是和棋！",
            "Right! In chess, having no move while not in check is called stalemate, and it’s a draw!"
          ),
          a(
            "中国象棋里没棋走就算输，国际象棋却是和棋。所以快赢的时候要小心，别把对方逼得没棋走！",
            "In Xiangqi you’d lose if you can’t move, but in chess it’s a draw. So when you’re winning, be careful not to leave your opponent with no moves!"
          ),
        ],
        hint: a(
          "想一想：黑王有没有被将军？",
          "Think: is the black King in check?"
        ),
      },
      "drill-1": {
        title: t({
          zh: "一步杀 ①：底线杀",
          en: "Mate in one ①: the back rank",
        }),
        say: [
          b(
            "小练习来啦！只走一步，就把黑王将死。",
            "Puzzle time! Checkmate the black King in just one move."
          ),
          a(
            "黑王被自己的兵关在最后一行，想想刚才学的底线杀。",
            "The black King is shut in by its own pawns. Remember the back-rank mate?"
          ),
        ],
        task: t({ zh: "走一步，将死黑方", en: "Checkmate Black in one move" }),
        done: [
          a(
            "将死！车冲到最后一行，黑王逃不掉了。",
            "Checkmate! The Rook reaches the back row and the King can’t escape."
          ),
        ],
        hint: b(
          "把车一直往上走，走到黑王那一行。",
          "Send the Rook all the way up to the black King’s row."
        ),
      },
      "drill-2": {
        title: t({
          zh: "一步杀 ②：王和后",
          en: "Mate in one ②: King and Queen",
        }),
        say: [
          a(
            "这一题用后。白王已经站好位置，帮后管住了黑王旁边的格子。",
            "This one uses the Queen. Your King is already close, guarding squares next to the black King."
          ),
          b(
            "后走到哪里能将死黑王？小心，别走成逼和！",
            "Where can the Queen go to checkmate? Careful not to make it stalemate!"
          ),
        ],
        task: t({ zh: "走一步，将死黑方", en: "Checkmate Black in one move" }),
        done: [
          b(
            "漂亮！后将军，白王在旁边保护她，黑王无路可逃。",
            "Beautiful! The Queen gives check, your King protects her, and the black King has nowhere to go."
          ),
        ],
        hint: a(
          "让后沿着这一行冲过去，站到黑王旁边，白王会保护她。",
          "Slide the Queen along her row, right next to the black King. Your King will protect her."
        ),
      },
      "drill-3": {
        title: t({
          zh: "一步杀 ③：闷杀",
          en: "Mate in one ③: smothered mate",
        }),
        say: [
          b(
            "最后一题用马！黑王被自己的车和兵围得紧紧的。",
            "The last one uses the Knight! The black King is packed in tight by its own rook and pawns."
          ),
          a(
            "马会跳，谁也挡不住它。马跳到哪里能将死黑王？",
            "Knights jump, so nobody can block them. Where should the Knight jump to checkmate?"
          ),
        ],
        task: t({ zh: "走一步，将死黑方", en: "Checkmate Black in one move" }),
        done: [
          a(
            "这叫「闷杀」！黑王被自己人闷住了，马一将军就赢了。",
            "That’s a smothered mate! The King is smothered by its own pieces, and one knight check wins."
          ),
          b(
            "你已经学会所有规则啦！最后一关：和教学电脑下一盘真的棋。",
            "You’ve learned all the rules! Last challenge: a real game against the teaching computer."
          ),
        ],
        hint: b(
          "马跳到黑车左下方的那个格子。",
          "Jump the Knight to the square just below and to the left of the black rook."
        ),
      },
      graduation: {
        title: t({ zh: "毕业实战", en: "Graduation game" }),
        say: [
          a(
            "毕业实战开始！你有后和车，黑方只剩一个王。",
            "Graduation game! You have a Queen and a Rook. Black only has its King."
          ),
          b(
            "把黑王将死就能毕业。小窍门：后和车轮流将军，把黑王一行一行赶到边上去。",
            "Checkmate the black King to graduate. A tip: let the Queen and the Rook take turns giving check, pushing the King back row by row to the edge."
          ),
          a(
            "小心别逼和！卡住了就点「提示」，走错了可以「悔棋」。加油！",
            "Watch out for stalemate! Stuck? Tap Hint. Made a mistake? Tap Undo. Good luck!"
          ),
        ],
        task: t({
          zh: "和教学电脑下棋，把黑王将死",
          en: "Play the teaching computer and checkmate the black King",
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
        "That move is allowed, but it’s not the task this time. Have a look at the task note."
      ),
      wrong_piece: b(
        "这次要走的是任务便签上说的那个棋子哦。",
        "This time, move the piece the task note talks about."
      ),
      not_your_piece: a(
        "那是黑方的棋子，我们执白，走白色的棋子。",
        "That’s a black piece. We’re White, so move a white one."
      ),
      own_piece: a(
        "那里站着自己的棋子，不能吃自己人哦。",
        "One of your own pieces is standing there. You can’t capture your own team!"
      ),
      king_step: a(
        "王一次只能走一格。",
        "The King moves just one square at a time."
      ),
      castle_moved: b(
        "王或者这个车已经动过了，就不能再易位啦。",
        "The King or that Rook has already moved, so castling isn’t allowed any more."
      ),
      castle_blocked: b(
        "王和车中间还有棋子，不能易位。",
        "There’s a piece between the King and the Rook, so you can’t castle."
      ),
      castle_in_check: b(
        "王正被将军，这时候不能易位。",
        "Your King is in check, so you can’t castle right now."
      ),
      castle_through_check: b(
        "王要经过的格子被对方盯着，不能易位。",
        "The King would pass through a square the enemy attacks. No castling!"
      ),
      castle_into_check: b(
        "王易位后落下的格子被对方盯着，不能易位。",
        "The King would land on a square the enemy attacks. No castling!"
      ),
      rook_line: a(
        "车只能走直线，不能斜着走。",
        "The Rook only moves in straight lines, not diagonally."
      ),
      rook_blocked: a(
        "车不能跳过别的棋子，路上有子挡着呢。",
        "The Rook can’t jump over pieces. Something’s in the way."
      ),
      bishop_diagonal: b(
        "象只能斜着走哦。",
        "The Bishop only moves diagonally."
      ),
      bishop_blocked: b(
        "象不能跳过别的棋子，斜线上有子挡着呢。",
        "The Bishop can’t jump over pieces. Something’s on that diagonal."
      ),
      queen_line: a(
        "后只能走直线或者斜线，不能拐弯。",
        "The Queen moves in straight lines or diagonals, never around a corner."
      ),
      queen_blocked: a(
        "后也不能跳过别的棋子，路上有子挡着呢。",
        "The Queen can’t jump over pieces either. Something’s in the way."
      ),
      knight_shape: b(
        "马要走 L 形：先直走两格，再往旁边走一格。",
        "The Knight moves in an L: two squares straight, then one to the side."
      ),
      pawn_back: a(
        "兵只能往前，永远不能后退哦。",
        "Pawns only go forward. They never step back."
      ),
      pawn_sideways: a(
        "兵不能横着走，只能往前走。",
        "Pawns can’t move sideways, only forward."
      ),
      pawn_step: a(
        "兵一次只能往前走一格，只有第一步可以走两格。",
        "A pawn moves one square forward, or two on its very first move."
      ),
      pawn_double: a(
        "只有兵的第一步才能走两格，现在只能走一格啦。",
        "Only a pawn’s first move can be two squares. Now it’s one at a time."
      ),
      pawn_blocked: b(
        "兵前面有棋子挡着。兵不能直着吃子，只能斜着吃。",
        "Something is right in front of the pawn. Pawns can’t capture straight ahead, only diagonally."
      ),
      pawn_diagonal: b(
        "兵只有吃子的时候，才能斜着走。",
        "A pawn may only move diagonally when it captures."
      ),
      en_passant_late: b(
        "吃过路兵要在对方的兵刚走两格之后马上吃，现在已经晚啦。",
        "En passant only works right after the other pawn’s two-square move. It’s too late now."
      ),
      king_into_check: b(
        "那个格子被对方盯着，王不能走进去。",
        "The enemy attacks that square. The King can’t step into danger."
      ),
      in_check: b(
        "王正被将军呢！要先解决：走开、挡住，或者吃掉将军的子。",
        "Your King is in check! Deal with it first: move away, block, or capture the checking piece."
      ),
      self_check: b(
        "这个棋子一走开，自己的王就会被将军，换一步吧。",
        "If that piece moves, your own King would be in check. Try another move."
      ),
      stalemate: a(
        "哎呀，这样黑王没被将军，却一步也走不了，是逼和！和棋不算赢，换一步吧。",
        "Oops! Then the black King isn’t in check but can’t move: that’s stalemate, a draw. Try another move!"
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
      "不是这个格子哦，再找找。",
      "Not that square. Keep looking!"
    ),
    /** Mate puzzles: a move that isn't mate. */
    notMate: a(
      "这一步还没有将死，黑王还能逃。再试试别的走法！",
      "That’s not checkmate yet. The King can still escape. Try another move!"
    ),
    /** The check lesson: a move that doesn't give check. */
    notCheck: a(
      "这一步没有将军哦。要让车能吃到黑王，中间不能有子挡着。",
      "That doesn’t give check. Your Rook needs a clear line to the black King."
    ),
    battle: {
      lostPiece: b(
        "哎呀，被吃掉了一个子！点「悔棋」退回去，换一步试试。",
        "Oh no, you lost a piece! Tap Undo and try a different move."
      ),
      win: [
        a("将死啦！你赢了！", "Checkmate! You won!"),
        b(
          "恭喜你从国际象棋新手课毕业！这是你的毕业证书。",
          "Congratulations, you’ve graduated from chess school! Here’s your certificate."
        ),
      ],
      lose: b(
        "这盘没赢也没关系，点「重来」再下一次吧！",
        "No win this time, and that’s okay. Tap Restart and try again!"
      ),
      draw: b(
        "哎呀，和棋了！黑王没被将军、却一步也走不了，就是逼和。点「悔棋」退回去，换一步把它将死吧！",
        "Oh no, it’s a draw! When the black King isn’t in check but can’t move, that’s stalemate. Tap Undo and find a checkmate instead!"
      ),
    },
  },
} satisfies Dictionary;

export default learnChessContent;
