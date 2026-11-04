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
      no_piece: t({ zh: "那里没有棋子。", en: "There's no piece there." }),
      not_your_piece: t({
        zh: "那是对方的棋子，要走自己这一方的。",
        en: "That's the other side's piece. Move one of your own.",
      }),
      same_square: t({
        zh: "棋子要走到别的点上才行。",
        en: "The piece has to go somewhere else.",
      }),
      own_piece: t({
        zh: "那里站着自己的棋子，不能吃自己人。",
        en: "One of your own pieces is there. You can't capture your own team!",
      }),
      general_palace: t({
        zh: "帅（将）不能走出九宫。",
        en: "The General can't leave the palace.",
      }),
      general_step: t({
        zh: "帅（将）一次只能横着或竖着走一格。",
        en: "The General moves one point straight, never diagonally.",
      }),
      advisor_palace: t({
        zh: "仕（士）不能走出九宫。",
        en: "The Advisor can't leave the palace.",
      }),
      advisor_step: t({
        zh: "仕（士）只能斜着走一格。",
        en: "The Advisor only moves one point diagonally.",
      }),
      elephant_shape: t({
        zh: "相（象）要走田字：斜着走两格。",
        en: "The Elephant moves exactly two points diagonally.",
      }),
      elephant_eye: t({
        zh: "塞象眼了！田字中间有棋子挡着，相过不去。",
        en: "Blocked elephant eye! A piece in the middle is in the way.",
      }),
      elephant_river: t({
        zh: "相（象）不能过河。",
        en: "Elephants can't cross the river.",
      }),
      horse_shape: t({
        zh: "马要走日字：先直走一格，再斜走一格。",
        en: "The Horse moves one point straight, then one diagonally.",
      }),
      horse_leg: t({
        zh: "蹩马腿了！马要去的方向上，旁边紧挨着一个子挡住了。",
        en: "The horse's leg is blocked! A piece right next to it is in the way.",
      }),
      chariot_line: t({
        zh: "车只能走直线。",
        en: "The Chariot only moves in straight lines.",
      }),
      chariot_blocked: t({
        zh: "车不能跳过别的棋子，路上有子挡着。",
        en: "The Chariot can't jump over pieces. Something's in the way.",
      }),
      cannon_line: t({
        zh: "炮只能走直线。",
        en: "The Cannon only moves in straight lines.",
      }),
      cannon_blocked: t({
        zh: "炮不吃子的时候不能跳，路上有子挡着。",
        en: "When the Cannon isn't capturing, it can't jump. Something's in the way.",
      }),
      cannon_screen: t({
        zh: "炮吃子时，中间要正好隔一个子（炮架），不多也不少。",
        en: "To capture, the Cannon must jump over exactly one piece — not zero, not two.",
      }),
      soldier_back: t({
        zh: "兵（卒）只能往前，不能后退。",
        en: "Soldiers only go forward, never back.",
      }),
      soldier_side: t({
        zh: "兵（卒）还没过河，只能往前走，过了河才能横着走。",
        en: "The Soldier hasn't crossed the river yet, so it can only go forward.",
      }),
      soldier_step: t({
        zh: "兵（卒）一次只能走一格。",
        en: "A Soldier moves just one point at a time.",
      }),
      flying_general: t({
        zh: "这样走，帅和将就面对面了，这是不允许的。",
        en: "That would leave the two Generals facing each other. Not allowed!",
      }),
      in_check: t({
        zh: "帅（将）正被将军！要先应将：走开、挡住，或者吃掉将军的子。",
        en: "Your General is in check! Get out of it first: move away, block, or capture the checking piece.",
      }),
      self_check: t({
        zh: "这样走，自己的帅（将）就会被吃掉，这叫「送将」，不能走。",
        en: "That move would leave your own General open to capture. Not allowed.",
      }),
    },
    chess: {
      no_piece: t({ zh: "那里没有棋子。", en: "There's no piece there." }),
      not_your_piece: t({
        zh: "那是对方的棋子，要走自己这一方的。",
        en: "That's the other side's piece. Move one of your own.",
      }),
      same_square: t({
        zh: "棋子要走到别的格子上才行。",
        en: "The piece has to go somewhere else.",
      }),
      own_piece: t({
        zh: "那里站着自己的棋子，不能吃自己人。",
        en: "One of your own pieces is there. You can't capture your own team!",
      }),
      king_step: t({
        zh: "王一次只能走一格。",
        en: "The King moves just one square at a time.",
      }),
      castle_moved: t({
        zh: "王或者这个车已经动过了，不能再易位。",
        en: "The King or that Rook has already moved, so castling isn't allowed.",
      }),
      castle_blocked: t({
        zh: "王和车中间还有棋子，不能易位。",
        en: "There's a piece between the King and the Rook, so you can't castle.",
      }),
      castle_in_check: t({
        zh: "王正被将军，这时候不能易位。",
        en: "The King is in check, so you can't castle right now.",
      }),
      castle_through_check: t({
        zh: "王要经过的格子被对方攻击着，不能易位。",
        en: "The King would pass through a square the enemy attacks. No castling!",
      }),
      castle_into_check: t({
        zh: "王易位后落下的格子被对方攻击着，不能易位。",
        en: "The King would land on a square the enemy attacks. No castling!",
      }),
      rook_line: t({
        zh: "车只能走直线。",
        en: "The Rook only moves in straight lines.",
      }),
      rook_blocked: t({
        zh: "车不能跳过别的棋子，路上有子挡着。",
        en: "The Rook can't jump over pieces. Something's in the way.",
      }),
      bishop_diagonal: t({
        zh: "象只能斜着走。",
        en: "The Bishop only moves diagonally.",
      }),
      bishop_blocked: t({
        zh: "象不能跳过别的棋子，斜线上有子挡着。",
        en: "The Bishop can't jump over pieces. Something's on that diagonal.",
      }),
      queen_line: t({
        zh: "后只能走直线或者斜线，不能拐弯。",
        en: "The Queen moves in straight lines or diagonals, never around a corner.",
      }),
      queen_blocked: t({
        zh: "后也不能跳过别的棋子，路上有子挡着。",
        en: "The Queen can't jump over pieces. Something's in the way.",
      }),
      knight_shape: t({
        zh: "马要走 L 形：先直走两格，再往旁边走一格。",
        en: "The Knight moves in an L: two squares straight, then one to the side.",
      }),
      pawn_back: t({
        zh: "兵只能往前，不能后退。",
        en: "Pawns only go forward, never back.",
      }),
      pawn_sideways: t({
        zh: "兵不能横着走。",
        en: "Pawns can't move sideways.",
      }),
      pawn_step: t({
        zh: "兵一次只能往前走一格，只有第一步可以走两格。",
        en: "A pawn moves one square forward, or two on its very first move.",
      }),
      pawn_double: t({
        zh: "只有兵的第一步才能走两格。",
        en: "Only a pawn's first move can be two squares.",
      }),
      pawn_blocked: t({
        zh: "兵前面有棋子挡着。兵不能直着吃子，只能斜着吃。",
        en: "Something is right in front of the pawn. Pawns capture diagonally, not straight ahead.",
      }),
      pawn_diagonal: t({
        zh: "兵只有吃子的时候，才能斜着走。",
        en: "A pawn may only move diagonally when it captures.",
      }),
      en_passant_late: t({
        zh: "吃过路兵要在对方的兵刚走两格之后马上吃，现在已经晚了。",
        en: "En passant only works right after the other pawn's two-square move. It's too late now.",
      }),
      king_into_check: t({
        zh: "那个格子被对方攻击着，王不能走进去。",
        en: "The enemy attacks that square. The King can't step into danger.",
      }),
      in_check: t({
        zh: "王正被将军！要先应将：走开、挡住，或者吃掉将军的子。",
        en: "Your King is in check! Deal with it first: move away, block, or capture the checking piece.",
      }),
      self_check: t({
        zh: "这个棋子一走开，自己的王就会被将军，不能走。",
        en: "If that piece moves, your own King would be in check. Not allowed.",
      }),
    },
  },
} satisfies Dictionary;

export default illegalMove;
