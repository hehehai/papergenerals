import {
  builtinCounts,
  builtinFilter,
  findContact,
  foldText,
  MASK,
  TextFilter,
} from "@papergenerals/common/moderation";
import { describe, expect, it } from "vite-plus/test";

const f = builtinFilter();
const hits = (text: string, filter = f) =>
  filter.check(text).hits.map((h) => h.word);
const masked = (text: string, filter = f) => filter.mask(text);
const contact = (text: string) => f.check(text).contact?.kind ?? null;

const ZW = String.fromCharCode(0x200b);
const ZWJ = String.fromCharCode(0x200d);
const SOFT_HYPHEN = String.fromCharCode(0x00ad);

describe("folding", () => {
  it("full width, case, accents, invisible characters, traditional", () => {
    expect(foldText("ＦＵＣＫ")).toBe("fuck");
    expect(foldText("FüCK")).toBe("fuck");
    expect(foldText(`f${ZW}u${ZWJ}c${SOFT_HYPHEN}k`)).toBe("fuck");
    expect(foldText("他媽的")).toBe("他妈的");
    expect(foldText("傻逼１２３")).toBe("傻逼123");
  });
});

describe("tricks people use", () => {
  it.each([
    "fuck",
    "FUCK",
    "Fuck you",
    "f.u.c.k",
    "f u c k",
    "f-u-c-k",
    "f*u*c*k",
    "ｆｕｃｋ",
    `fu${ZW}ck`,
    "fuuuuuck",
    "fucking",
    "motherfucker",
    "fuсk", // Cyrillic с
    "sh1t",
    "$hit",
    "sh!t",
    "a$$hole",
    "4ss",
    "assssss",
    "b1tch",
    "biiitch",
    "p0rn",
    "n1gger",
  ])("English: %s", (text) => {
    expect(hits(text).length).toBeGreaterThan(0);
  });

  it.each([
    "傻逼",
    "傻 逼",
    "傻*逼",
    "傻.逼",
    "傻😀逼",
    `傻${ZW}逼`,
    "傻B",
    "傻ｂ",
    "他媽的",
    "幹你娘",
    "卧槽",
    "草泥马",
    "操你妈",
    "你是个脑残",
    "智障",
    "约炮吗",
    "艹",
  ])("Chinese: %s", (text) => {
    expect(hits(text).length).toBeGreaterThan(0);
  });

  it("multi-word entries", () => {
    expect(hits("just kill yourself")).toEqual(["kill yourself"]);
    expect(hits("KYS")).toEqual(["kys"]);
  });
});

describe("no false positives", () => {
  // The Scunthorpe problem: listed words inside ordinary words.
  it.each([
    "assassin",
    "class",
    "classic",
    "Scunthorpe",
    "shiitake",
    "shitake mushrooms",
    "grape",
    "grapes and drapes",
    "skyscraper",
    "therapist",
    "rapeseed oil",
    "cocktail",
    "cockpit",
    "peacock",
    "Hitchcock",
    "analysis",
    "analyst",
    "bass",
    "pass",
    "compass",
    "passage",
    "assess",
    "assist",
    "embarrass",
    "Sussex",
    "Essex",
    "Middlesex",
    "sextant",
    "unisex",
    "Dickens",
    "spicy",
    "spices",
    "cocky",
    "booby trap",
    "hello",
    "shell",
    "button",
    "butter",
    "arsenal",
    "arsenic",
    "Penistone",
    "Matsushita",
    "document",
    "cumulative",
    "circumstance",
    "titanic",
    "title",
    "constitution",
    "pussycat",
    "snigger",
    "niggardly",
    "heroine",
    "method",
    "pedometer",
    "fire retardant",
    "Wankel engine",
    "tardy",
    "Cumberland",
    "scrapbook",
    "Phuket",
    "Fukushima",
    "as",
    "it was a nice game",
    "I have a question",
    "good game, well played",
    "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6",
    "Qxh7+ Kxh7",
    "a1 b2 c3 d4",
    "2B pencil",
  ])("English: %s", (text) => {
    expect(hits(text)).toEqual([]);
  });

  it.each([
    "操作很好",
    "傻瓜式操作",
    "体操你会吗",
    "我操作失误了",
    "操场",
    "早操",
    "我妈的手机",
    "爸妈的房间",
    "其他妈妈都来了",
    "生日你快乐",
    "小草你好",
    "感情色彩",
    "表情色彩丰富",
    "理性交流",
    "异性交往",
    "出口交易",
    "废物利用",
    "过去死了很多棋子",
    "去死海旅游",
    "逼近",
    "逼真",
    "吃鸡吧",
    "几把椅子",
    "打飞机游戏",
    "开个房间",
    "开房间等你",
    "日本",
    "干什么",
    "高潮迭起",
    "小乌龟头",
    "禁区内射门",
    "傻bad",
    "他是傻，逼他认输", // across a comma
    "鸡婆",
    "你全家都好吗",
  ])("Chinese: %s", (text) => {
    expect(hits(text)).toEqual([]);
  });
});

describe("masking", () => {
  it("replaces each hit with ***, keeps the rest", () => {
    expect(masked("you are a fucking idiot")).toBe(`you are a ${MASK} idiot`);
    expect(masked("傻 逼你好")).toBe(`${MASK}你好`);
    expect(masked("f u c k off")).toBe(`${MASK} off`);
    expect(masked("hello")).toBe("hello");
  });

  it("a line of nothing but swearing is still masked, not dropped", () => {
    expect(masked("fuck shit")).toBe(`${MASK} ${MASK}`);
    expect(f.check("fuck shit").refuse).toBe(false);
  });

  it("overlapping hits are one mask", () => {
    expect(masked("操你妈")).toBe(MASK);
  });
});

describe("引流广告", () => {
  it.each([
    ["visit evil.com", "url"],
    ["www.example.org", "url"],
    ["https://bad.example", "url"],
    ["xx点com", "url"],
    ["abc dot com", "url"],
    ["abc 。com", "url"],
    ["mail me a@b.com", "email"],
    ["13812345678", "phone"],
    ["138 1234 5678", "phone"],
    ["+1 555 123 4567", "phone"],
    ["1234567", "phone"],
    ["加我微信", "contact"],
    ["加v领福利", "contact"],
    ["进群", "contact"],
    ["vx: abc123", "contact"],
    ["微信 abcd88", "contact"],
    ["我的QQ是 12345", "contact"],
    ["discord: cool#1234", "contact"],
    ["add me on snap", "contact"],
    ["ＱＱ：９８７６５", "contact"],
  ])("%s → %s", (text, kind) => {
    expect(contact(text)).toBe(kind);
    expect(f.check(text).refuse).toBe(true);
  });

  it.each([
    "papergenerals.com/r/7K3P",
    "https://papergenerals.com/zh/r/7K3P",
    "1. e4 e5 2. Nf3",
    "rating 1500-1600",
    "1500 1600 1700",
    "2026-10-21",
    "ok.so what",
    "nice.gg",
    "game.in the end",
    "你有QQ吗",
    "我在线",
    "online now",
    "line 3 is weak",
    "10:00 + 5",
    "QQ糖",
  ])("not an ad: %s", (text) => {
    expect(contact(text)).toBeNull();
  });

  it("spam words refuse the whole line", () => {
    const r = f.check("代练上分");
    expect(r.refuse).toBe(true);
    expect(r.hits[0]?.category).toBe("spam");
  });

  it("findContact on folded text", () => {
    expect(findContact("x.com")?.kind).toBe("url");
    expect(findContact("x.com", ["x.com"])).toBeNull();
  });
});

describe("moderators' words", () => {
  it("custom block words (Latin whole words, Chinese anywhere)", () => {
    const g = new TextFilter([
      { word: "noob", kind: "block" },
      { word: "菜狗", kind: "block" },
      { word: "loser*", kind: "block" },
    ]);
    expect(hits("you noob", g)).toEqual(["noob"]);
    expect(hits("noobs", g)).toEqual(["noob"]);
    expect(hits("snoob", g)).toEqual([]);
    expect(hits("你个 菜 狗", g)).toEqual(["菜狗"]);
    expect(hits("losers", g)).toEqual(["loser*"]);
    expect(g.check("you noob").hits[0]!.source).toBe("custom");
    expect(hits("you noob")).toEqual([]); // not in the built-in filter
  });

  it("allow-list words undo a built-in hit (误伤)", () => {
    expect(hits("牛逼")).toEqual(["牛逼"]);
    const g = new TextFilter([
      { word: "牛逼", kind: "allow" },
      { word: "Scunthorpe", kind: "allow" },
      { word: "sexy", kind: "allow" },
    ]);
    expect(hits("牛逼", g)).toEqual([]);
    expect(hits("sexy", g)).toEqual([]);
    expect(hits("傻逼", g)).toEqual(["傻逼"]);
  });

  it("an allowed domain may be shared", () => {
    expect(f.check("see lichess.org").refuse).toBe(true);
    const g = new TextFilter([{ word: "lichess.org", kind: "allow" }]);
    expect(g.check("see lichess.org").refuse).toBe(false);
  });

  it("a spam-category custom word refuses the line", () => {
    const g = new TextFilter([
      { word: "free gems", kind: "block", category: "spam" },
    ]);
    expect(g.check("get FREE gems now").refuse).toBe(true);
  });
});

describe("lists", () => {
  it("are short, in both languages", () => {
    const c = builtinCounts();
    const en = Object.values(c.en).reduce((a, b) => a + b, 0);
    const zh = Object.values(c.zh).reduce((a, b) => a + b, 0);
    expect(en).toBeGreaterThan(100);
    expect(en).toBeLessThan(400);
    expect(zh).toBeGreaterThan(100);
    expect(zh).toBeLessThan(400);
  });

  it("is fast enough for every chat line", () => {
    const line = "这一步棋走得真好 nice move, well played! 1. e4 e5 2. Nf3";
    const t0 = performance.now();
    for (let i = 0; i < 2000; i++) f.check(line);
    expect((performance.now() - t0) / 2000).toBeLessThan(1);
  });
});
