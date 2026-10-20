/**
 * The built-in word lists (docs/内容安全.md §3). Written for this project
 * (not copied from a third-party list), short on purpose: the words people
 * actually type in a game chat or a nickname. No political words.
 *
 * Latin entries are matched against whole words (so 「class」「assassin」
 * 「Scunthorpe」 never hit):
 * - `word` — the word, or the word + s / es / ed / ing / er / ers / y;
 * - `word*` — words starting with it; `*word` — ending with it;
 *   `*word*` — containing it (only for stems no ordinary word contains);
 * - `two words` — those words one after another.
 * Chinese entries (any Han character) are matched anywhere, skipping
 * spaces and symbols in between (「傻 逼」「傻*逼」); a Latin letter at the
 * edge of a Chinese entry (「傻b」) must end a word there.
 *
 * Moderators add their own words and allow-list words in /panel/moderation
 * (D1 `moderation_words`), same syntax.
 */

export type WordCategory =
  /** 脏话 */
  | "profanity"
  /** 侮辱、歧视 */
  | "insult"
  /** 色情 */
  | "sexual"
  /** 毒品、自残 */
  | "harm"
  /** 引流广告（关键词；网址和联系方式另外按规则查，见 contact.ts） */
  | "spam";

export const WORD_CATEGORIES: readonly WordCategory[] = [
  "profanity",
  "insult",
  "sexual",
  "harm",
  "spam",
];

const words = (s: string) =>
  s
    .split("\n")
    .flatMap((line) => line.split(/[,，]/))
    .map((w) => w.trim())
    .filter(Boolean);

/** English. */
export const EN_WORDS: Record<WordCategory, readonly string[]> = {
  profanity: words(`
    *fuck*, fuk, fuks, fukk, fukin, fuking, fukker, fcuk*, fck, fcks, fcking, fckin, phuck*, fuq, fuqing, fucc*, fvck*, effing
    shit*, *shit, shite, sh1t
    ass, asshole*, *asshole, arse, arsehole*, jackass*, dumbass*, smartass*, fatass*, asswipe*, asshat*, assclown*, kissass, lardass
    bitch*, *bitch, biatch, beotch
    bastard, cunt*, twat*, wank*, wanker, tosser, bollocks, bellend, knobhead
    dick, dickhead*, dickface, dickwad, dickweed, cock, cocks, cocksucker*, cockhead
    piss, pissoff, pisshead, pissed off
    douche*, motherf*, mofo, goddamn*, godamn*, sonofabitch
    stfu, gtfo, wtf, omfg, fml
    cnm, cnmb, nmsl, nmb, tmd, mlgb, sb, rnm, wcnm, caonima, shabi, cao ni ma, sha bi
    jerkoff, jackoff, scumbag*, shithead*, dipshit*, moron
  `),
  insult: words(`
    nigger*, nigga, niggas, niggaz, niggah, n1gger, nigg3r
    chink, chinks, gook*, kike*, wetback*, beaner*, paki, pakis, raghead*, towelhead*, sandnigger*
    fag, fags, faggot*, faggy, dyke, dykes, tranny, trannies, shemale*
    retard, retards, retarded, spaz, spazz, mongoloid
    whore*, slut*, skank*, thot, thots
    kys, kill yourself, kill urself, kill ur self, go die, hope you die, neck yourself
  `),
  sexual: words(`
    porn*, p0rn*, pr0n, xxxporn, pornhub
    sex, sexy, sexting, sexual, sexually, nsfw
    boob, boobs, boobies, tits, titty, titties, pussy, pussies, penis, penises, vagina, vaginas, clit, clits, clitoris
    dildo*, orgasm*, orgy, orgies, horny, nude, nudes, nudity, naked pics
    blowjob*, handjob*, rimjob*, cum, cums, cumming, cumshot*, jizz*, boner, boners, masturbat*, fap, fapping, fapped
    milf, milfs, dilf, dilfs, hentai*, camgirl*, stripper, strippers, hooker, hookers, prostitut*
    rape, rapes, raped, raping, rapist*, molest*, pedo, pedos, pedophil*, paedo, paedophil*
    anal, anus, butthole*, buttplug*, deepthroat*, threesome*, gangbang*, bdsm
    suck my dick, suck my cock, send nudes
  `),
  harm: words(`
    cocaine, heroin, meth
  `),
  spam: words(`
    onlyfans, free robux, free vbucks, free v bucks, crypto giveaway, airdrop, bitcoin giveaway
  `),
};

/** Chinese (simplified; the filter folds traditional and full-width first). */
export const ZH_WORDS: Record<WordCategory, readonly string[]> = {
  profanity: words(`
    操你, 操你妈, 操你娘, 操你大爷, 操你祖宗, 操他妈, 操死你, 操蛋, 我操, 卧槽, 握草, 窝草
    草你妈, 草你娘, 草泥马, 草拟吗, 草拟妈, 艹你, 艹, 肏
    日你妈, 日你娘, 日你大爷, 日你祖宗, 日了狗, 干你娘, 干你妈, 干死你
    他妈的, 他妈逼, 他娘的, 你妈的, 你妈逼, 你妈死了, 去你妈, 滚你妈, 妈了个, 妈了巴子, 马勒戈壁, 尼玛, 你麻痹
    狗日的, 狗娘养的, 王八蛋, 王八羔子, 龟儿子, 龟孙子, 滚犊子
    傻逼, 傻b, 傻比, 傻屄, 煞笔, 煞逼, 沙比, 傻屌, 傻叉, 傻x, 二逼, 牛逼, 牛b, 装逼, 逼样, 屄, 屌
    鸡巴, 婊, 贱人, 贱货, 贱种, 死妈, 死全家, 全家死, 去死吧, 你去死, 快去死, 去死去死
  `),
  insult: words(`
    脑残, 智障, 弱智, 白痴, 低能儿, 废物, 人渣, 败类, 杂种, 野种, 畜生, 畜牲, 狗东西, 狗杂种
    蠢货, 蠢猪, 死胖子, 肥猪, 残废
    黑鬼, 尼哥, 支那, 娘炮, 基佬, 死基佬, 人妖
  `),
  sexual: words(`
    做爱, 性交, 口交, 肛交, 乳交, 自慰, 手淫, 撸管, 约炮, 一夜情, 裸聊, 裸照, 援交, 包养
    黄片, 黄色网站, 色情, 情色, a片, av女优, 毛片, 三级片, 成人片
    嫖, 卖淫, 妓女, 小姐服务, 强奸, 轮奸, 迷奸, 诱奸, 鸡奸, 乱伦
    阴茎, 阴道, 阴蒂, 阴唇, 阴毛, 龟头, 睾丸, 奶子, 巨乳, 爆乳, 乳头, 骚货, 骚逼, 淫荡, 淫秽, 淫乱, 意淫
    春药, 催情, 叫床, 内射, 射精, 潮吹
  `),
  harm: words(`
    冰毒, 海洛因, 摇头丸, 吸毒, 贩毒, 割腕
  `),
  spam: words(`
    代练, 博彩, 网赌, 六合彩, 时时彩, 代孕, 办证, 刷单, 套现, 日赚, 返利, 免费领取, 兼职日结
  `),
};

/**
 * Allow list: words that contain a listed word but are fine (more of them
 * can be added in /panel/moderation). A hit entirely inside an allowed
 * word does not count.
 */
export const ALLOW_WORDS: readonly string[] = words(`
  shiitake, shitake, shittim, shitzu, wankel, rapeseed, retardant, retardation, cockpit, cocktail, twatt
  其他妈, 妈妈的, 体操你, 做操你, 早操你, 出操你, 我操作, 我操心, 我操练, 我操场, 自我操
  傻比赛, 做爱心, 性交流, 性交往, 性交替, 性交叉, 性交通, 性交界, 口交易, 口交流, 口交通, 口交界, 口交给, 口交代, 口交接
  废物利用, 废物回收, 废物处理, 去死海, 嫖姚, 情色彩, 乌龟头, 海龟头, 内射门, 内射击, 内射程
`);
