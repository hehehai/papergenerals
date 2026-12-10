import { type Dictionary, t } from "intlayer";

/**
 * Why a move is not allowed, on the content pages' 「试一试」 boards: one
 * sentence per reason code of `whyIllegal` (game/why-illegal.ts; the codes
 * of packages/game xiangqi/explain.ts and chess/explain.ts). Same rules as
 * the lessons' `why` lines, written for any reader (no 「我们执红」). A test
 * checks that every code has words.
 */
const illegalMove = {
  key: "illegal-move",
  content: {
    xiangqi: {
      no_piece: t({
        zh: "那里没有棋子。",
        en: "There's no piece there.",
        ja: "そこには駒がありません。",
      }),
      not_your_piece: t({
        zh: "那是对方的棋子，要走自己这一方的。",
        en: "That's the other side's piece. Move one of your own.",
        ja: "それは相手の駒です。自分の駒を動かしてください。",
      }),
      same_square: t({
        zh: "棋子要走到别的点上才行。",
        en: "The piece has to go somewhere else.",
        ja: "駒は別の点へ動かす必要があります。",
      }),
      own_piece: t({
        zh: "那里站着自己的棋子，不能吃自己人。",
        en: "One of your own pieces is there. You can't capture your own team!",
        ja: "そこには自分の駒があります。味方の駒は取れません。",
      }),
      general_palace: t({
        zh: "帅（将）不能走出九宫。",
        en: "The General can't leave the palace.",
        ja: "帥（将）は九宮の外へ出られません。",
      }),
      general_step: t({
        zh: "帅（将）一次只能横着或竖着走一格。",
        en: "The General moves one point straight, never diagonally.",
        ja: "帥（将）は縦か横に1マスだけ進めます（斜めは不可）。",
      }),
      advisor_palace: t({
        zh: "仕（士）不能走出九宫。",
        en: "The Advisor can't leave the palace.",
        ja: "仕（士）は九宮の外へ出られません。",
      }),
      advisor_step: t({
        zh: "仕（士）只能斜着走一格。",
        en: "The Advisor only moves one point diagonally.",
        ja: "仕（士）は斜めに1マスだけ進めます。",
      }),
      elephant_shape: t({
        zh: "相（象）要走田字：斜着走两格。",
        en: "The Elephant moves exactly two points diagonally.",
        ja: "相（象）は「田」の字を描くように斜めへちょうど2マス進みます。",
      }),
      elephant_eye: t({
        zh: "塞象眼了！田字中间有棋子挡着，相过不去。",
        en: "Blocked elephant eye! A piece in the middle is in the way.",
        ja: "象の目が塞がっています！途中の交点に駒があるため通れません。",
      }),
      elephant_river: t({
        zh: "相（象）不能过河。",
        en: "Elephants can't cross the river.",
        ja: "相（象）は河を越えられません。",
      }),
      horse_shape: t({
        zh: "马要走日字：先直走一格，再斜走一格。",
        en: "The Horse moves one point straight, then one diagonally.",
        ja: "馬は「日」の字を描くように、縦横に1マス進んでから斜めに1マス進みます。",
      }),
      horse_leg: t({
        zh: "蹩马腿了！马要去的方向上，旁边紧挨着一个子挡住了。",
        en: "The horse's leg is blocked! A piece right next to it is in the way.",
        ja: "馬の足が塞がっています！進む方向のすぐ隣に駒があるため跳べません。",
      }),
      chariot_line: t({
        zh: "车只能走直线。",
        en: "The Chariot only moves in straight lines.",
        ja: "車は縦横の直線にしか動けません。",
      }),
      chariot_blocked: t({
        zh: "车不能跳过别的棋子，路上有子挡着。",
        en: "The Chariot can't jump over pieces. Something's in the way.",
        ja: "車は他の駒を飛び越えられません。途中に駒があります。",
      }),
      cannon_line: t({
        zh: "炮只能走直线。",
        en: "The Cannon only moves in straight lines.",
        ja: "砲は縦横の直線にしか動けません。",
      }),
      cannon_blocked: t({
        zh: "炮不吃子的时候不能跳，路上有子挡着。",
        en: "When the Cannon isn't capturing, it can't jump. Something's in the way.",
        ja: "砲は駒を取らないときは飛び越えられません。途中に駒があります。",
      }),
      cannon_screen: t({
        zh: "炮吃子时，中间要正好隔一个子（炮架），不多也不少。",
        en: "To capture, the Cannon must jump over exactly one piece — not zero, not two.",
        ja: "砲が駒を取るときは、間にちょうど1つだけ駒（砲台）を挟む必要があります。",
      }),
      soldier_back: t({
        zh: "兵（卒）只能往前，不能后退。",
        en: "Soldiers only go forward, never back.",
        ja: "兵（卒）は前にしか進めず、後退できません。",
      }),
      soldier_side: t({
        zh: "兵（卒）还没过河，只能往前走，过了河才能横着走。",
        en: "The Soldier hasn't crossed the river yet, so it can only go forward.",
        ja: "兵（卒）はまだ河を越えていないため前にしか進めません。河を越えると横にも動けます。",
      }),
      soldier_step: t({
        zh: "兵（卒）一次只能走一格。",
        en: "A Soldier moves just one point at a time.",
        ja: "兵（卒）は1回に1マスずつしか動けません。",
      }),
      flying_general: t({
        zh: "这样走，帅和将就面对面了，这是不允许的。",
        en: "That would leave the two Generals facing each other. Not allowed!",
        ja: "この手を指すと帥と将が一直線に向かい合ってしまうため、反則になります。",
      }),
      in_check: t({
        zh: "帅（将）正被将军！要先应将：走开、挡住，或者吃掉将军的子。",
        en: "Your General is in check! Get out of it first: move away, block, or capture the checking piece.",
        ja: "帥（将）が王手されています！逃げる・合駒をする・王手している駒を取るなどして対処してください。",
      }),
      self_check: t({
        zh: "这样走，自己的帅（将）就会被吃掉，这叫「送将」，不能走。",
        en: "That move would leave your own General open to capture. Not allowed.",
        ja: "この手を指すと自分の帥（将）が取られてしまうため、指せません。",
      }),
    },
    chess: {
      no_piece: t({
        zh: "那里没有棋子。",
        en: "There's no piece there.",
        ja: "そこには駒がありません。",
      }),
      not_your_piece: t({
        zh: "那是对方的棋子，要走自己这一方的。",
        en: "That's the other side's piece. Move one of your own.",
        ja: "それは相手の駒です。自分の駒を動かしてください。",
      }),
      same_square: t({
        zh: "棋子要走到别的格子上才行。",
        en: "The piece has to go somewhere else.",
        ja: "駒は別のマスへ動かす必要があります。",
      }),
      own_piece: t({
        zh: "那里站着自己的棋子，不能吃自己人。",
        en: "One of your own pieces is there. You can't capture your own team!",
        ja: "そこには自分の駒があります。味方の駒は取れません。",
      }),
      king_step: t({
        zh: "王一次只能走一格。",
        en: "The King moves just one square at a time.",
        ja: "キングは1回に1マスずつしか動けません。",
      }),
      castle_moved: t({
        zh: "王或者这个车已经动过了，不能再易位。",
        en: "The King or that Rook has already moved, so castling isn't allowed.",
        ja: "キングまたはこのルークがすでに動いているため、キャスリングはできません。",
      }),
      castle_blocked: t({
        zh: "王和车中间还有棋子，不能易位。",
        en: "There's a piece between the King and the Rook, so you can't castle.",
        ja: "キングとルークの間に駒があるため、キャスリングはできません。",
      }),
      castle_in_check: t({
        zh: "王正被将军，这时候不能易位。",
        en: "The King is in check, so you can't castle right now.",
        ja: "王手されている間はキャスリングできません。",
      }),
      castle_through_check: t({
        zh: "王要经过的格子被对方攻击着，不能易位。",
        en: "The King would pass through a square the enemy attacks. No castling!",
        ja: "キングが通過するマスに相手の利きがあるため、キャスリングはできません。",
      }),
      castle_into_check: t({
        zh: "王易位后落下的格子被对方攻击着，不能易位。",
        en: "The King would land on a square the enemy attacks. No castling!",
        ja: "キャスリング後の移動先マスに相手の利きがあるため、キャスリングはできません。",
      }),
      rook_line: t({
        zh: "车只能走直线。",
        en: "The Rook only moves in straight lines.",
        ja: "ルークは縦横の直線にしか動けません。",
      }),
      rook_blocked: t({
        zh: "车不能跳过别的棋子，路上有子挡着。",
        en: "The Rook can't jump over pieces. Something's in the way.",
        ja: "ルークは他の駒を飛び越えられません。途中に駒があります。",
      }),
      bishop_diagonal: t({
        zh: "象只能斜着走。",
        en: "The Bishop only moves diagonally.",
        ja: "ビショップは斜めにしか動けません。",
      }),
      bishop_blocked: t({
        zh: "象不能跳过别的棋子，斜线上有子挡着。",
        en: "The Bishop can't jump over pieces. Something's on that diagonal.",
        ja: "ビショップは他の駒を飛び越えられません。斜め線上に駒があります。",
      }),
      queen_line: t({
        zh: "后只能走直线或者斜线，不能拐弯。",
        en: "The Queen moves in straight lines or diagonals, never around a corner.",
        ja: "クイーンは縦・横・斜めの直線にだけ動けます。",
      }),
      queen_blocked: t({
        zh: "后也不能跳过别的棋子，路上有子挡着。",
        en: "The Queen can't jump over pieces. Something's in the way.",
        ja: "クイーンも他の駒を飛び越えられません。途中に駒があります。",
      }),
      knight_shape: t({
        zh: "马要走 L 形：先直走两格，再往旁边走一格。",
        en: "The Knight moves in an L: two squares straight, then one to the side.",
        ja: "ナイトはL字型（縦横に2マス進んでから横に1マス）に動きます。",
      }),
      pawn_back: t({
        zh: "兵只能往前，不能后退。",
        en: "Pawns only go forward, never back.",
        ja: "ポーンは前にしか進めず、後退できません。",
      }),
      pawn_sideways: t({
        zh: "兵不能横着走。",
        en: "Pawns can't move sideways.",
        ja: "ポーンは横には動けません。",
      }),
      pawn_step: t({
        zh: "兵一次只能往前走一格，只有第一步可以走两格。",
        en: "A pawn moves one square forward, or two on its very first move.",
        ja: "ポーンは1マスずつ前へ進みます（最初の1手目だけ2マス進めます）。",
      }),
      pawn_double: t({
        zh: "只有兵的第一步才能走两格。",
        en: "Only a pawn's first move can be two squares.",
        ja: "ポーンが2マス進めるのは最初の1手目だけです。",
      }),
      pawn_blocked: t({
        zh: "兵前面有棋子挡着。兵不能直着吃子，只能斜着吃。",
        en: "Something is right in front of the pawn. Pawns capture diagonally, not straight ahead.",
        ja: "ポーンの前に駒があります。ポーンは正面の駒を取れず、斜め前の駒だけ取れます。",
      }),
      pawn_diagonal: t({
        zh: "兵只有吃子的时候，才能斜着走。",
        en: "A pawn may only move diagonally when it captures.",
        ja: "ポーンが斜め前に動けるのは駒を取るときだけです。",
      }),
      en_passant_late: t({
        zh: "吃过路兵要在对方的兵刚走两格之后马上吃，现在已经晚了。",
        en: "En passant only works right after the other pawn's two-square move. It's too late now.",
        ja: "アンパッサンは相手のポーンが2マス進んだ直後の手番にしか行えません。",
      }),
      king_into_check: t({
        zh: "那个格子被对方攻击着，王不能走进去。",
        en: "The enemy attacks that square. The King can't step into danger.",
        ja: "そのマスには相手の利きがあるため、キングは移動できません。",
      }),
      in_check: t({
        zh: "王正被将军！要先应将：走开、挡住，或者吃掉将军的子。",
        en: "Your King is in check! Deal with it first: move away, block, or capture the checking piece.",
        ja: "キングが王手されています！逃げる・合駒をする・王手している駒を取るなどして対処してください。",
      }),
      self_check: t({
        zh: "这个棋子一走开，自己的王就会被将军，不能走。",
        en: "If that piece moves, your own King would be in check. Not allowed.",
        ja: "この駒を動かすと自分のキングに王手がかかってしまうため、指せません。",
      }),
    },
    shogi: {
      out_of_bounds: t({
        zh: "那个位置超出 9×9 棋盘范围了。",
        en: "That square is outside the 9×9 board.",
        ja: "そのマスは 9×9 の将棋盤の外です。",
      }),
      no_piece: t({
        zh: "那里没有棋子。",
        en: "There's no piece there.",
        ja: "そこには駒がありません。",
      }),
      not_your_piece: t({
        zh: "那是对方的棋子，要走自己这一方的。",
        en: "That's your opponent's piece. Move one of your own.",
        ja: "それは相手の駒です。自分の駒を動かしてください。",
      }),
      same_square: t({
        zh: "棋子要走到别的格子上才行。",
        en: "The piece has to move to a different square.",
        ja: "駒は別のマスへ動かす必要があります。",
      }),
      own_piece: t({
        zh: "那里站着自己的棋子，不能吃自己人。",
        en: "One of your own pieces is there. You can't capture your own team!",
        ja: "そこには自分の駒があります。味方の駒は取れません。",
      }),
      no_hand_piece: t({
        zh: "你的持驹里没有这个棋子。",
        en: "You don't have that piece in hand.",
        ja: "その駒は持ち駒にありません。",
      }),
      drop_occupied: t({
        zh: "打入只能放在空格上，那里已经有棋子了。",
        en: "You can only drop a piece onto an empty square.",
        ja: "持ち駒は空いているマスにしか打てません。",
      }),
      drop_cannot_promote: t({
        zh: "打入棋子时不能直接升变。",
        en: "A dropped piece enters unpromoted.",
        ja: "持ち駒を打つときに成ることはできません。",
      }),
      drop_dead_square: t({
        zh: "打入到那里以后这枚棋子就无路可走了（死格禁手）。",
        en: "You can't drop a piece where it would have no legal move left.",
        ja: "行き所のないマスには駒を打てません。",
      }),
      nifu: t({
        zh: "二步禁手！同一纵列上不能打入第二个未升变的步兵。",
        en: "Two Pawns (Nifu)! You already have an unpromoted pawn on that file.",
        ja: "二歩（反則）です！同じ筋に自分の歩を2枚置くことはできません。",
      }),
      uchifuzume: t({
        zh: "打步诘禁手！不能靠直接打入步兵一步将死对方。",
        en: "Drop Pawn Mate (Uchifuzume)! You can't checkmate immediately by dropping a pawn.",
        ja: "打ち歩詰め（反則）です！歩を打って即座に詰ますことはできません。",
      }),
      cannot_promote: t({
        zh: "这步棋没有进入或离开敌阵，或者该棋子不能升变。",
        en: "That piece can't promote on this move.",
        ja: "この手では成ることができません。",
      }),
      must_promote: t({
        zh: "走到这里后如果不升变就无路可走了，必须升变。",
        en: "This piece has no moves left unless it promotes here.",
        ja: "行き所がなくなるため、このマスでは必ず成る必要があります。",
      }),
      king_step: t({
        zh: "玉将一次只能向周围八个方向走一格。",
        en: "The King moves one square in any direction.",
        ja: "玉将は周囲の8方向へ1マスだけ動けます。",
      }),
      rook_line: t({
        zh: "飞车只能横着或竖着走直线。",
        en: "The Rook only moves in straight lines.",
        ja: "飛車は縦横の直線にしか動けません。",
      }),
      rook_blocked: t({
        zh: "飞车不能跳过别的棋子，路上有子挡着。",
        en: "The Rook can't jump over pieces. Something's in the way.",
        ja: "飛車は他の駒を飛び越えられません。途中に駒があります。",
      }),
      bishop_diagonal: t({
        zh: "角行只能斜着走。",
        en: "The Bishop only moves diagonally.",
        ja: "角行は斜めにしか動けません。",
      }),
      bishop_blocked: t({
        zh: "角行不能跳过别的棋子，斜线上有子挡着。",
        en: "The Bishop can't jump over pieces. Something's on that diagonal.",
        ja: "角行は他の駒を飛び越えられません。斜め線上に駒があります。",
      }),
      dragon_step: t({
        zh: "龙王可以走直线任意格，或斜走一格。",
        en: "The Dragon moves any distance straight, or one square diagonally.",
        ja: "龍王は縦横に何マスでも、斜めに1マス動けます。",
      }),
      horse_step: t({
        zh: "龙马可以斜走任意格，或直走一格。",
        en: "The Horse moves any distance diagonally, or one square straight.",
        ja: "龍馬は斜めに何マスでも、縦横に1マス動けます。",
      }),
      gold_step: t({
        zh: "金将（及成金/成银/成桂/成香）不能往斜后方走。",
        en: "Gold (and promoted silver/knight/lance/pawn) can't move diagonally backward.",
        ja: "金将（および成銀・成桂・成香・と金）は斜め後ろには動けません。",
      }),
      silver_step: t({
        zh: "银将只能往前一格或向四个斜方向走一格。",
        en: "The Silver moves one square forward or diagonally.",
        ja: "銀将は前と斜め4方向へ1マスだけ動けます。",
      }),
      knight_shape: t({
        zh: "桂马只能向前跳两格再左或右移一格。",
        en: "The Knight only jumps two squares forward and one to the side.",
        ja: "桂馬は2マス前へ進み、左右どちらかに1マス跳ねます。",
      }),
      lance_line: t({
        zh: "香车只能一直向前走，不能后退或横走。",
        en: "The Lance only moves straight forward.",
        ja: "香車はまっすぐ前にしか進めません。",
      }),
      lance_blocked: t({
        zh: "香车不能跳过别的棋子，前面有子挡着。",
        en: "The Lance can't jump over pieces. Something's ahead.",
        ja: "香車は他の駒を飛び越えられません。前に駒があります。",
      }),
      pawn_step: t({
        zh: "步兵每次只能向前走一格。",
        en: "The Pawn only moves one square straight forward.",
        ja: "歩兵は前に1マスだけ進めます。",
      }),
      in_check: t({
        zh: "玉将正被将军！要先应将：走开、挡住，或者吃掉将军的子。",
        en: "Your King is in check! Move away, block, or capture the checking piece.",
        ja: "王手がかかっています！逃げる・合駒をする・王手している駒を取るなどして対処してください。",
      }),
      self_check: t({
        zh: "这步棋会让自己的玉将陷入被将军状态，不能走。",
        en: "That move leaves your own King in check. Not allowed.",
        ja: "その手を指すと自玉に王手がかかってしまうため、指せません。",
      }),
    },
  },
} satisfies Dictionary;

export default illegalMove;
