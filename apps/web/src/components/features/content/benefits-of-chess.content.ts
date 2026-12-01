import { type Dictionary, t } from "intlayer";

/**
 * /benefits-of-chess 下棋对孩子的好处 (第四批 C, project threads/51.md), both
 * games. Only what the studies say, each checked against its published
 * abstract (record: threads/51-files/sources.md; the list is
 * src/content/benefits.ts): research-supported, parents' experience and
 * no evidence kept apart; no "raises IQ". Draft, to be reviewed.
 */
const benefitsOfChessPage = {
  key: "benefits-of-chess-page",
  content: {
    meta: {
      title: t({
        zh: "下棋对孩子的好处：研究怎么说",
        en: "Benefits of chess for kids: the evidence",
      }),
      description: t({
        zh: "下棋（国际象棋和中国象棋）对孩子有什么好处？能提高智商和数学成绩吗？按研究支持、家长经验、没有可靠证据三类讲，附论文出处和给家长的建议。",
        en: "Does chess make kids smarter or better at math? What the best studies found (with sources), what parents notice, what has no evidence, and tips.",
      }),
      ogAlt: t({
        zh: "下棋对孩子的好处：研究、经验和误区",
        en: "Benefits of chess for kids: research, experience and myths",
      }),
    },
    title: t({
      zh: "下棋对孩子有什么好处？研究是这么说的",
      en: "Benefits of Chess for Kids: What the Research Really Says",
    }),
    lead: t({
      zh: "**先说结论：**孩子练得越多，棋下得越好，很多家庭也觉得下棋是陪孩子的好办法——这些都没问题。但目前最可靠的研究**没有证明**下棋能让孩子变聪明、提高智商，或者普遍提高学习成绩：早年一些小规模研究结果不错，后来设计更严谨、规模更大的研究发现效果很小，甚至没有。下面把说法分成三类——**研究支持的、家长的经验、没有可靠证据的**——每条研究都附了出处。国际象棋（台湾叫西洋棋）和中国象棋都讲。",
      en: "**The short answer:** children who practice chess get better at chess, and many families find it a cheap, friendly way to spend time together — no study needed for that. But the best research does **not** show that chess makes children smarter, raises their IQ or lifts their school grades in general. Early, small studies looked promising; larger and better-designed ones found small effects or none. Below we sort the claims into three groups — **what research supports, what parents notice, and what has no evidence** — with a source for every study. It covers both chess and xiangqi (Chinese chess).",
    }),
    smarter: {
      heading: t({
        zh: "下棋能让孩子变聪明吗？",
        en: "Does chess make kids smarter?",
      }),
      paragraphs: [
        t({
          zh: "**就目前的证据来说，不能这么说。**下棋好的孩子在推理、记忆等测验上确实平均分高一点：2016 年一项汇总了大量研究的元分析（[Burgoyne 等](https://doi.org/10.1016/j.intell.2016.08.002)）发现，棋力和这些能力有中等偏弱的正相关，孩子比成人明显，和数字能力的关系最强。",
          en: "**Not as far as the evidence goes.** Stronger players do score a little higher on tests of reasoning and memory: a 2016 meta-analysis that pooled the available studies ([Burgoyne and colleagues](https://doi.org/10.1016/j.intell.2016.08.002)) found a modest positive link between chess skill and these abilities — clearer in children than in adults, and strongest with number skills.",
        }),
        t({
          zh: "可是「相关」不等于「因为」。本来就擅长推理的孩子，可能更喜欢下棋、坚持得更久。要知道是不是下棋**带来了**变化，得做实验：让一组孩子上棋课，和情况相近、不上棋课的孩子比。",
          en: "But a link is not a cause. Children who are already good at reasoning may enjoy chess more and stick with it longer. To know whether chess *causes* a change, you need an experiment: children who get chess lessons compared with similar children who don't.",
        }),
        t({
          zh: "这样的实验，心理学家 Sala 和 Gobet 在 2016 年做过一次汇总（[元分析](https://doi.org/10.1016/j.edurev.2016.02.002)）：24 项研究、约 5200 名孩子。平均来看，上棋课的孩子在数学、阅读和一般认知能力测验上好一些（总体效应量 g≈0.34，作者称为中等；数学比阅读明显一点），但**没有一项研究的设计是理想的**——理想的设计要随机分组，还要同时有一个「什么都不做」的对照组和一个「做别的新活动」的对照组，才能排除「新鲜感」「老师更上心」这类原因。",
          en: "Psychologists Giovanni Sala and Fernand Gobet pooled those experiments in 2016 ([a meta-analysis](https://doi.org/10.1016/j.edurev.2016.02.002) of 24 studies with about 5,200 young people). On average the chess groups did somewhat better on math, reading and general cognitive tests (an overall effect of g ≈ 0.34, which the authors call moderate, a bit larger for math than for reading) — but **not one of the studies had the ideal design**: random allocation, plus both a do-nothing control group and an “active” control group doing some other new activity. Without that, you can't rule out simpler reasons, such as the excitement of something new or extra attention from teachers.",
        }),
        t({
          zh: "后来的研究把这一点说得更清楚了。2017 年 Sala 和 Gobet 把国际象棋、音乐和记忆训练放在一起比（[论文](https://doi.org/10.1177/0963721417712760)），发现**研究设计越好，效果越小**。2019 年一项「元分析的元分析」（[Sala 等](https://doi.org/10.1525/collabra.203)）汇总了包括国际象棋在内的各种「练脑」训练：控制了安慰剂效应和发表偏倚（不显著的结果更少被发表）以后，对其他能力的总体效果是**零**；练习的好处基本只留在练的那件事和很相近的事上。同一批研究者的另两篇综述也这么看：「下棋效应」还没有被令人信服地证明（[2017](https://doi.org/10.3389/fpsyg.2017.00238)）；整个「练脑」研究领域，对其他能力的总体效果是零（[2023](https://doi.org/10.1177/17456916221091830)）。",
          en: "Later work made the point sharper. In 2017 Sala and Gobet compared chess, music and memory training side by side ([paper](https://doi.org/10.1177/0963721417712760)) and found that **the better the study design, the smaller the effect**. A 2019 “meta-analysis of meta-analyses” of brain-training programs, chess included ([Sala and colleagues](https://doi.org/10.1525/collabra.203)), found that once placebo effects and publication bias (studies with dull results are less often published) were accounted for, the overall effect on other abilities was **zero**: what children practice gets better, along with very similar tasks, and not much else. Two more reviews by the same researchers agree: the “chess effect” had not been convincingly shown ([2017](https://doi.org/10.3389/fpsyg.2017.00238)), and across brain-training research the overall far-reaching effect is null ([2023](https://doi.org/10.1177/17456916221091830)).",
        }),
        t({
          zh: "所以「下棋提高智商」这句话，没有可靠的研究支持。",
          en: "So “chess raises IQ” is not supported by reliable research.",
        }),
      ],
    },
    math: {
      heading: t({
        zh: "下棋能提高数学成绩吗？",
        en: "Does chess help with math?",
      }),
      paragraphs: [
        t({
          zh: "**证据不一致，规模最大、设计最好的那项研究没有发现效果。**",
          en: "**The evidence is mixed, and the largest, best-designed trial found no effect.**",
        }),
        t({
          zh: "**规模最大的随机试验：没效果。**研究者在英格兰做了一项随机对照试验（[Jerrim 等，2018](https://doi.org/10.3368/jhr.53.4.0516-7952r)）：4000 多名小学生随机分组，一部分上棋课，一部分不上。结果**没有发现棋课对数学、阅读和科学考试成绩有影响**。",
          en: "**The largest randomized trial: no effect.** Researchers in England ran a randomized controlled trial with more than 4,000 primary-school children, some of whom were randomly assigned to chess lessons ([Jerrim and colleagues, 2018](https://doi.org/10.3368/jhr.53.4.0516-7952r)). They found **no evidence of an effect on math, reading or science test scores**.",
        }),
        t({
          zh: "**几项小研究：有一点正面结果，但各有限制。**丹麦奥胡斯把一到三年级每周四节数学课中的一节，换成用国际象棋做材料的数学课，大约持续了四分之三个学年；482 名学生里有 323 名上了这种课，他们的数学成绩比另外 159 名同学高 0.10 到 0.18 个标准差，是很小的差距（[Rosholm 等，2017](https://doi.org/10.1371/journal.pone.0177257)）。但这不是随机分组，作者自己也把它看成试点研究。意大利一项 931 名小学生的研究（[Trinchero 和 Sala，2016](https://doi.org/10.12973/eurasia.2016.1255a)）发现，只有**由棋类教练专门教「解题思路」**的那一组数学解题能力提高了；由学校老师教、不讲解题思路的那一组，和不上棋课的孩子没有差别。",
          en: "**A few smaller studies: some positive results, each with limits.** In Aarhus, Denmark, one of four weekly math lessons in grades 1–3 was replaced by a math lesson built on chess for about three-quarters of a school year; the 323 pupils who had these lessons (out of 482) scored 0.10 to 0.18 standard deviations higher in math than the other 159 — a small difference ([Rosholm and colleagues, 2017](https://doi.org/10.1371/journal.pone.0177257)) — but the classes were not randomly assigned, and the authors themselves treat it as a pilot. An Italian study of 931 primary pupils ([Trinchero & Sala, 2016](https://doi.org/10.12973/eurasia.2016.1255a)) found that only the group whose chess instructors **explicitly taught problem-solving strategies** improved in math problem-solving; the group taught chess by school teachers without those strategies did no better than children with no chess at all.",
        }),
        t({
          zh: "我们的理解是：围绕数学专门设计的棋课，可能是孩子接触数学思维的一个有趣入口；但「报个象棋班，成绩就会好」是靠不住的。如果哪个课程承诺提高成绩或智商，可以问问它有什么证据。",
          en: "Our reading: chess lessons designed around math may be a fun way into some mathematical thinking, but “join the chess club and grades will rise” is not something to count on. If a program promises better grades or a higher IQ, it's fair to ask what evidence it has.",
        }),
      ],
    },
    evidence: {
      heading: t({
        zh: "三类说法：研究支持、家长经验、没有可靠证据",
        en: "What research supports, what parents notice, what has no evidence",
      }),
      intro: t({
        zh: "网上「下棋的 20 个好处」很多，混在一起很难分辨。我们把常见的说法分成三类：",
        en: "Lists of “20 benefits of chess” are everywhere, and they mix strong and weak claims. Here are the common ones, sorted:",
      }),
      groups: [
        {
          id: "supported",
          title: t({
            zh: "研究支持的（但效果有限）",
            en: "Supported by research (with limits)",
          }),
          items: [
            t({
              zh: "**练得越多，棋下得越好**，在和下棋很像的任务上也会进步——这是「近迁移」，各种训练研究都一致（[Sala 等，2019](https://doi.org/10.1525/collabra.203)）。",
              en: "**Practice makes children better at chess**, and at tasks very like it — “near transfer”, which training studies find again and again ([Sala and colleagues, 2019](https://doi.org/10.1525/collabra.203)).",
            }),
            t({
              zh: "**棋下得好的孩子，推理和记忆测验平均分高一点**——但这是相关，不能说明是下棋造成的（[Burgoyne 等，2016](https://doi.org/10.1016/j.intell.2016.08.002)）。",
              en: "**Children who play well score a bit higher on reasoning and memory tests** — a link, not proof that chess caused it ([Burgoyne and colleagues, 2016](https://doi.org/10.1016/j.intell.2016.08.002)).",
            }),
            t({
              zh: "**对学习成绩：研究结论不一致**——早年的小研究平均有小效果，设计越严谨效果越小，最大的随机试验没有发现效果（[Sala 和 Gobet，2016](https://doi.org/10.1016/j.edurev.2016.02.002)；[Jerrim 等，2018](https://doi.org/10.3368/jhr.53.4.0516-7952r)）。",
              en: "**School grades: the findings disagree** — early small studies found small gains on average, better-designed ones found less, and the biggest randomized trial found none ([Sala & Gobet, 2016](https://doi.org/10.1016/j.edurev.2016.02.002); [Jerrim and colleagues, 2018](https://doi.org/10.3368/jhr.53.4.0516-7952r)).",
            }),
          ],
        },
        {
          id: "experience",
          title: t({
            zh: "家长和老师的经验（没有经过严格研究）",
            en: "What parents and teachers notice (not rigorously tested)",
          }),
          items: [
            t({
              zh: "一盘棋要等对方走、要坐得住，很多孩子慢慢能坐得更久一点。",
              en: "A game means waiting your turn and sitting still for a while, and many children slowly get better at it.",
            }),
            t({
              zh: "输了会难过，但下一盘又是新的开始；学会体面地输、赢了不得意。",
              en: "Losing hurts, but the next game is a fresh start — a gentle way to practice losing gracefully and winning kindly.",
            }),
            t({
              zh: "下完一起复盘，「你刚才是怎么想的？」让孩子把想法说出来。",
              en: "Talking a game over — “what were you planning there?” — gets children explaining their thinking.",
            }),
            t({
              zh: "爷爷奶奶、外公外婆也会下，是几代人一起玩的少数游戏之一；摆一副纸棋盘，还是一段不看屏幕的时间。",
              en: "Grandparents often play too, so it's one of the few games three generations share; on a paper board it is screen-free time as well.",
            }),
            t({
              zh: "这些都是很多家庭的真实感受，但严格的研究很少。西班牙一项研究（[Aciego 等，2012](https://doi.org/10.5209/rev_SJOP.2012.v15.n2.38866)）比较了 170 个参加象棋课外活动的孩子和 60 个踢足球、打篮球的孩子，报告下棋组在智力测验、应对和解决问题上进步更多。但活动是孩子自己选的，不是随机分组，本来就爱下棋的孩子可能和别人不一样；作者也说，效果（尤其是社交情感方面）因孩子的个人特点而有差别。",
              en: "Many families see these things, but careful studies are scarce. A Spanish study ([Aciego and colleagues, 2012](https://doi.org/10.5209/rev_SJOP.2012.v15.n2.38866)) compared 170 children in after-school chess with 60 who played soccer or basketball, and reported bigger gains for the chess group on an IQ test and in coping and problem-solving. But the children chose their own activity rather than being assigned at random, so the chess players may have differed from the start; the authors also note that the effects, especially the social and emotional ones, varied with the children's personal profile.",
            }),
          ],
        },
        {
          id: "no-evidence",
          title: t({ zh: "没有可靠证据的", en: "No good evidence" }),
          items: [
            t({
              zh: "**「下棋提高智商」**：严谨的研究没有发现（见上面「下棋能让孩子变聪明吗」）。",
              en: "**“Chess raises IQ”**: careful studies haven't found it (see “Does chess make kids smarter?” above).",
            }),
            t({
              zh: "**「下棋能让各科成绩都变好」**：最大的随机试验连数学、阅读、科学都没有发现效果。",
              en: "**“Chess improves all school subjects”**: the biggest randomized trial found no effect even on math, reading or science.",
            }),
            t({
              zh: "**「下棋能预防老年痴呆」**：对老人的观察研究发现，常玩棋盘游戏的人后来得痴呆的风险低一些（[Verghese 等，2003](https://doi.org/10.1056/NEJMoa022252)），但这是相关，作者也说需要对照试验来确认。2019 年一项范围综述（[Lillo-Crespo 等](https://doi.org/10.3390/ijerph16122116)）看了 21 篇文章，认为下棋可能有助于健康的人预防痴呆，但证据多是间接的；对已经确诊的人，几乎没有研究证明有用。所以目前只能说「可能有关」，还没有证明。",
              en: "**“Chess prevents dementia”**: in older adults, people who often played board games were less likely to develop dementia later ([Verghese and colleagues, 2003](https://doi.org/10.1056/NEJMoa022252)), but that is a link, and the authors call for controlled trials. A 2019 scoping review of 21 papers ([Lillo-Crespo and colleagues](https://doi.org/10.3390/ijerph16122116)) suggests chess may help prevent dementia in healthy people, but the evidence is mostly indirect, and for people already diagnosed little has been shown. So: possibly linked, not proven.",
            }),
            t({
              zh: "**「学象棋比学国际象棋更开发智力」或者反过来**：我们没找到比较这两种棋的研究。",
              en: "**“Xiangqi is better for the brain than chess”**, or the other way round: we found no study comparing them.",
            }),
          ],
        },
      ],
    },
    xiangqi: {
      heading: t({
        zh: "学象棋有什么好处？",
        en: "What about xiangqi (Chinese chess)?",
      }),
      paragraphs: [
        t({
          zh: "**上面这些研究几乎都是国际象棋。**我们没有找到专门研究「孩子学中国象棋」的系统综述或元分析。两种棋是近亲，规则和思路很像，合理的估计是结论也差不多：一个很好的爱好，但别指望它提高智商或成绩。",
          en: "**Almost all of the research above is about chess.** We found no systematic review or meta-analysis on children learning xiangqi. The two games are close cousins, so it's reasonable to expect much the same: a fine hobby, not a proven way to raise IQ or grades.",
        }),
        t({
          zh: "学象棋还有一些和研究无关、但很实在的好处：在很多华人家庭里，长辈本来就会下，孩子学会了就多了一个和爷爷奶奶玩的游戏；棋子上的字（帅、车、马、炮……）也让孩子顺便认几个汉字。这些是经验，不是研究结论。",
          en: "Xiangqi has a few down-to-earth pluses of its own that need no study: in many Chinese families the grandparents already play, so a child who learns gains a game to share with them; and the characters on the pieces (帅, 车, 马, 炮…) are a playful first meeting with written Chinese. That is experience, not a research finding.",
        }),
        t({
          zh: "两种棋哪个先学？看孩子身边谁会下、孩子更喜欢哪一种。我们的网站两种都能免费学，规则区别见[象棋和国际象棋有什么不同](/xiangqi-vs-chess)。",
          en: "Which to learn first? Whichever someone nearby plays, or whichever your child likes better. Both are free to learn on our site; the differences are on [xiangqi vs chess](/xiangqi-vs-chess).",
        }),
      ],
    },
    downsides: {
      heading: t({
        zh: "下棋有坏处吗？",
        en: "Are there any downsides?",
      }),
      paragraphs: [
        t({
          zh: "下棋本身没什么坏处，要注意的都是「怎么下」（这几条是我们的经验）：",
          en: "Chess itself does little harm; what matters is how it's played. From our experience:",
        }),
        t({
          zh: "**输了太难受**：有的孩子输一盘就哭。可以多下几盘「练习局」，或者先做题，不急着比输赢。**比赛压力**：等级分和奖杯会让一些孩子不再觉得好玩，是否参赛按孩子的意愿。**坐太久、看屏幕太久**：每次十几二十分钟就够，也可以用纸棋盘。**在网上和陌生人下**：要大人看着，具体怎么设置看[家长指南](/for-parents)。",
          en: "**Losing can sting**: some children cry after every loss — play friendly practice games, or solve puzzles for a while, before worrying about results. **Competition pressure**: ratings and trophies can drain the fun for some children, so let them choose whether to play tournaments. **Too much sitting or screen time**: ten or twenty minutes at a time is plenty, and a paper board works too. **Playing strangers online**: keep a grown-up nearby — our [guide for parents](/for-parents) explains the settings.",
        }),
      ],
    },
    tips: {
      heading: t({
        zh: "给家长的几条建议",
        en: "Tips for parents",
      }),
      intro: t({
        zh: "想让下棋成为孩子的一个好爱好，下面几条比任何「好处清单」都管用（都是经验，不是研究结论）：",
        en: "If you'd like chess to become a good hobby for your child, these matter more than any list of benefits (experience, not research):",
      }),
      items: [
        t({
          zh: "**为了好玩而下**，不要为了提分而下。孩子喜欢，自然会坚持。",
          en: "**Play for fun, not for grades.** A child who enjoys it keeps going.",
        }),
        t({
          zh: "**夸想法，不夸输赢**：问「这步你是怎么想的？」比说「你真聪明」更好。",
          en: "**Praise the thinking, not the result**: “How did you find that?” beats “You're so smart.”",
        }),
        t({
          zh: "**短一点、常一点**：每次十几二十分钟，一周几次，比周末一下午强。",
          en: "**Short and often**: ten or twenty minutes a few times a week beats one long afternoon.",
        }),
        t({
          zh: "**陪着下**：你不会下也没关系，可以和孩子一起学。少儿入门的顺序见[少儿国际象棋入门](/chess-for-kids)和[少儿象棋入门](/xiangqi-for-kids)。",
          en: "**Play together**, even if you're learning too. Where to start is in [chess for kids](/chess-for-kids) and [xiangqi for kids](/xiangqi-for-kids).",
        }),
        t({
          zh: "**每天一道题**：[每日一题](/puzzles)两种棋各一道，几分钟就能做完。",
          en: "**One puzzle a day**: our [daily puzzles](/puzzles) take a few minutes, one for each game.",
        }),
        t({
          zh: "**选课看孩子的兴趣**，不看「提高智商」的广告。",
          en: "**Choose a club because your child likes it**, not because an ad promises a higher IQ.",
        }),
      ],
    },
    puzzles: {
      heading: t({
        zh: "试一试：和孩子一起做两道小题",
        en: "Try it together: two first puzzles",
      }),
      intro: t({
        zh: "最好的了解办法就是一起下。下面两道都是「一步将死」：一道国际象棋，一道中国象棋。让孩子先找，你再看答案。",
        en: "The best way to find out what chess is like is to try it together. Both puzzles below are checkmate in one move — one chess, one xiangqi. Let your child look first; peek at the answer afterwards.",
      }),
      chess: {
        prompt: t({
          zh: "白先，一步将死",
          en: "White to move: checkmate in one",
        }),
        alt: t({
          zh: "国际象棋一步杀：白后和白王对黑王，白先",
          en: "Chess mate in one: a white queen and king against the black king, White to move",
        }),
        hint: t({
          zh: "后要贴着黑王将军，而且让自己的王保护着它。",
          en: "Put the queen right next to the black king, where your own king protects her.",
        }),
        more: t({
          zh: "这叫「王后贴脸杀」，更多一步杀见[国际象棋基本杀法](/checkmates/chess)。",
          en: "This one is called the Queen Kiss; more mates in one are on [basic chess checkmates](/checkmates/chess).",
        }),
      },
      xiangqi: {
        prompt: t({
          zh: "红先，一步将死",
          en: "Red to move: checkmate in one",
        }),
        alt: t({
          zh: "中国象棋一步杀：红马和红炮对黑将，红先",
          en: "Xiangqi mate in one: a red Horse and Cannon against the black General, Red to move",
        }),
        hint: t({
          zh: "马跳到黑将正前方的那条竖线上，后面的炮就隔着马（炮架）将军。",
          en: "Jump the Horse onto the General's line; the Cannon behind it then checks, using the Horse as its screen.",
        }),
        more: t({
          zh: "这叫「马后炮」，更多见[象棋基本杀法](/checkmates/xiangqi)。",
          en: "This mate is called Horse and Cannon; more on [basic xiangqi checkmates](/checkmates/xiangqi).",
        }),
      },
      hintLabel: t({ zh: "提示", en: "Hint" }),
      answerLabel: t({ zh: "答案", en: "Answer" }),
    },
    /** 快问快答: only facts this page states. */
    quick: [
      {
        q: t({ zh: "下棋能提高智商吗？", en: "Does chess raise IQ?" }),
        a: t({
          zh: "没有可靠证据。下棋好的孩子测验分平均高一点，但那是相关；设计严谨的研究没有发现上棋课能提高智力或其他能力。",
          en: "There's no reliable evidence that it does. Children who play well score a bit higher on tests, but that is a link; careful experiments have not found that chess lessons raise intelligence or other general abilities.",
        }),
      },
      {
        q: t({
          zh: "下棋能提高数学成绩吗？",
          en: "Does chess improve math scores?",
        }),
        a: t({
          zh: "证据不一致。几项小研究有一点正面结果，但规模最大的随机试验（英格兰 4000 多名小学生）没有发现对数学成绩的影响。",
          en: "The evidence is mixed. A few small studies found modest gains, but the largest randomized trial — more than 4,000 primary pupils in England — found no effect on math scores.",
        }),
      },
      {
        q: t({ zh: "下棋对孩子好吗？", en: "Is chess good for kids?" }),
        a: t({
          zh: "作为爱好很好：便宜、几代人都能一起玩，练得越多棋下得越好。只是别指望它提高智商或成绩，这些没有证明。",
          en: "As a hobby, yes: it's cheap, all ages can play together, and practice makes children better at it. Just don't expect it to raise IQ or grades — that hasn't been shown.",
        }),
      },
      {
        q: t({
          zh: "下棋有坏处吗？",
          en: "Are there downsides to chess for kids?",
        }),
        a: t({
          zh: "下棋本身没什么坏处，要注意的是方式：输了太难受、比赛压力、坐太久或看屏幕太久，以及在网上和陌生人下要有大人看着。",
          en: "Not from the game itself; watch how it's played — tears after losing, competition pressure, too much sitting or screen time, and playing strangers online without a grown-up nearby.",
        }),
      },
      {
        q: t({
          zh: "学象棋和学国际象棋，哪个对孩子更好？",
          en: "Is xiangqi or chess better for kids?",
        }),
        a: t({
          zh: "我们没找到比较这两种棋的研究。研究几乎都是国际象棋；两种棋很像，按孩子的兴趣和家里谁会下来选就好。",
          en: "We found no study comparing them. Nearly all the research is on chess; the games are close cousins, so pick by your child's interest and who in the family plays.",
        }),
      },
      {
        q: t({
          zh: "下棋能预防老年痴呆吗？",
          en: "Does chess prevent dementia?",
        }),
        a: t({
          zh: "还不能这么说。常玩棋盘游戏的老人后来得痴呆的风险低一些，但这是相关；研究者认为还需要对照试验。",
          en: "That hasn't been shown. Older adults who often played board games were less likely to develop dementia, but that is a link, and researchers say controlled trials are still needed.",
        }),
      },
    ],
    sources: {
      heading: t({ zh: "出处", en: "Sources" }),
      intro: t({
        zh: "下面每一篇我们都核对过论文的原文摘要（页面上的数字都出自摘要或开放全文）。研究原文都是英文。",
        en: "We checked every study below against its published abstract; the numbers on this page come from the abstracts or the open-access full texts.",
      }),
    },
    next: {
      heading: t({ zh: "接下来", en: "What to do next" }),
      paragraphs: [
        t({
          zh: "想带孩子开始？国际象棋看[少儿国际象棋入门](/chess-for-kids)，中国象棋看[少儿象棋入门](/xiangqi-for-kids)；两种棋都有免费的配音入门课（[国际象棋](/learn/chess)、[中国象棋](/learn/xiangqi)），还可以[和电脑下一盘](/ai)。",
          en: "Ready to start? Read [chess for kids](/chess-for-kids) or [xiangqi for kids](/xiangqi-for-kids); both games have a free voiced lesson ([chess](/learn/chess), [xiangqi](/learn/xiangqi)), and you can [play the computer](/ai) any time.",
        }),
        t({
          zh: "网站安全、怎么开房间和孩子下，看[家长指南](/for-parents)；想在桌上下，可以打印[纸棋盘和棋子](/printables)；也想看看 12 岁特级大师和世界冠军的童年故事，看[国际象棋神童](/players/chess-prodigies)。",
          en: "For safety settings and how to set up a game with your child, see our [guide for parents](/for-parents); to play on the table, print a [paper board and pieces](/printables); and for stories of young grandmasters (plus why kids don't need to be prodigies), read [chess prodigies](/players/chess-prodigies).",
        }),
      ],
    },
  },
} satisfies Dictionary;

export default benefitsOfChessPage;
