import { type Dictionary, t } from "intlayer";

/**
 * Names of the built-in character sets (套装): gallery categories, set
 * name / hint, and each set's character per piece type (帅/将 = 章鱼船长, Q = the
 * chess queen).
 * Keyed by id (CHARACTER_SETS in ./index.ts); read via `usePieceSetText()`
 * (./set-text.ts). A new set needs an entry here too.
 */
const pieceSetsContent = {
  key: "piece-sets",
  content: {
    categories: {
      animals: t({ zh: "动物", en: "Animals", ja: "どうぶつ" }),
      food: t({ zh: "美食", en: "Treats", ja: "スイーツ" }),
      fantasy: t({ zh: "奇幻", en: "Fantasy", ja: "ファンタジー" }),
      myths: t({ zh: "神话传说", en: "Myths & Legends", ja: "神話・伝説" }),
      ancient: t({ zh: "古风", en: "Ancient China", ja: "中華・古風" }),
      daily: t({ zh: "日常", en: "Everyday", ja: "まいにち" }),
    },
    sets: {
      forest: {
        name: t({ zh: "森林套装", en: "Forest Friends", ja: "森のなかま" }),
        hint: t({
          zh: "彩铅小动物",
          en: "Colored-pencil critters",
          ja: "色えんぴつの動物たち",
        }),
        characters: {
          K: t({ zh: "猫头鹰王", en: "Owl King", ja: "フクロウ王" }),
          A: t({ zh: "蜜蜂卫士", en: "Bee Guard", ja: "ミツバチ衛兵" }),
          B: t({ zh: "小象", en: "Little Elephant", ja: "こぞう" }),
          N: t({ zh: "小马", en: "Pony", ja: "ポニー" }),
          R: t({ zh: "小木车", en: "Wooden Cart", ja: "木の荷車" }),
          C: t({ zh: "小火炮", en: "Little Cannon", ja: "ちいさな大砲" }),
          P: t({ zh: "橡果兵", en: "Acorn Soldier", ja: "どんぐり兵" }),
          Q: t({ zh: "孔雀女王", en: "Peacock Queen", ja: "クジャク女王" }),
          G: t({ zh: "金将招财猫", en: "Lucky Gold Cat", ja: "金のまねき猫" }),
          S: t({
            zh: "银将折纸兔",
            en: "Origami Silver Bunny",
            ja: "銀のおりがみ兎",
          }),
          L: t({ zh: "香车小竹笋", en: "Bamboo Lancer", ja: "たけのこ香車" }),
        },
      },
      ocean: {
        name: t({
          zh: "海洋派对",
          en: "Ocean Party",
          ja: "うみのパーティー",
        }),
        hint: t({
          zh: "海里的朋友们",
          en: "Friends from the sea",
          ja: "海のなかまたち",
        }),
        characters: {
          K: t({ zh: "章鱼船长", en: "Captain Octopus", ja: "タコ船長" }),
          A: t({ zh: "水母", en: "Jellyfish", ja: "クラゲ" }),
          B: t({ zh: "海龟", en: "Sea Turtle", ja: "ウミガメ" }),
          N: t({ zh: "海马", en: "Seahorse", ja: "タツノオトシゴ" }),
          R: t({ zh: "螃蟹", en: "Crab", ja: "カニ" }),
          C: t({ zh: "河豚", en: "Pufferfish", ja: "フグ" }),
          P: t({ zh: "小丑鱼", en: "Clownfish", ja: "カクレクマノミ" }),
          Q: t({ zh: "美人鱼女王", en: "Mermaid Queen", ja: "人魚の女王" }),
        },
      },
      sweets: {
        name: t({ zh: "甜品铺", en: "Sweet Shop", ja: "おかしやさん" }),
        hint: t({
          zh: "甜甜的点心们",
          en: "Sugary snacks",
          ja: "あまいスイーツたち",
        }),
        characters: {
          K: t({
            zh: "草莓蛋糕国王",
            en: "Strawberry Cake King",
            ja: "いちごケーキ王",
          }),
          A: t({ zh: "冰淇淋", en: "Ice Cream", ja: "アイスクリーム" }),
          B: t({ zh: "布丁", en: "Pudding", ja: "プリン" }),
          N: t({
            zh: "姜饼小马",
            en: "Gingerbread Pony",
            ja: "ジンジャーポニー",
          }),
          R: t({ zh: "巧克力小车", en: "Chocolate Car", ja: "チョコカー" }),
          C: t({
            zh: "爆米花机",
            en: "Popcorn Machine",
            ja: "ポップコーン機",
          }),
          P: t({ zh: "软糖小熊", en: "Gummy Bear", ja: "グミベア" }),
          Q: t({
            zh: "纸杯蛋糕女王",
            en: "Cupcake Queen",
            ja: "カップケーキ女王",
          }),
        },
      },
      cats: {
        name: t({ zh: "喵喵军团", en: "Meow Squad", ja: "にゃんこ軍団" }),
        hint: t({
          zh: "穿上戏服的猫咪",
          en: "Cats in costumes",
          ja: "おしゃれした猫たち",
        }),
        characters: {
          K: t({ zh: "猫大王", en: "King Cat", ja: "ねこ大王" }),
          A: t({ zh: "三花猫", en: "Calico Cat", ja: "三毛ねこ" }),
          B: t({ zh: "胖橘", en: "Chubby Ginger", ja: "ちゃとら" }),
          N: t({
            zh: "木马骑手",
            en: "Rocking-Horse Rider",
            ja: "木馬ライダー",
          }),
          R: t({ zh: "纸箱车", en: "Cardboard-Box Car", ja: "ダンボールカー" }),
          C: t({
            zh: "毛线球炮手",
            en: "Yarn-Ball Gunner",
            ja: "毛糸だま砲手",
          }),
          P: t({ zh: "小奶猫", en: "Kitten", ja: "こねこ" }),
          Q: t({ zh: "猫女王", en: "Queen Cat", ja: "ねこ女王" }),
        },
      },
      heroes: {
        name: t({ zh: "古风小将", en: "Little Warriors", ja: "ちびっこ武将" }),
        hint: t({
          zh: "Q 版古代小军团",
          en: "A tiny army from old China",
          ja: "かわいい古代のちいさな軍団",
        }),
        characters: {
          K: t({ zh: "大将军", en: "Grand General", ja: "大将軍" }),
          A: t({ zh: "谋士", en: "Strategist", ja: "軍師" }),
          B: t({ zh: "文官", en: "Minister", ja: "文官" }),
          N: t({ zh: "战马", en: "Warhorse", ja: "軍馬" }),
          R: t({ zh: "战车", en: "War Chariot", ja: "戦車" }),
          C: t({ zh: "投石机", en: "Catapult", ja: "投石機" }),
          P: t({ zh: "小兵", en: "Little Soldier", ja: "ちび兵" }),
          Q: t({ zh: "巾帼女将", en: "Lady General", ja: "女将軍" }),
        },
      },
      space: {
        name: t({ zh: "太空探险", en: "Space Adventure", ja: "うちゅう探検" }),
        hint: t({
          zh: "银河里的小伙伴",
          en: "Pals from the galaxy",
          ja: "銀河のなかまたち",
        }),
        characters: {
          K: t({ zh: "外星大王", en: "Alien King", ja: "うちゅう大王" }),
          A: t({ zh: "宇航员", en: "Astronaut", ja: "宇宙飛行士" }),
          B: t({ zh: "土星", en: "Saturn", ja: "土星" }),
          N: t({ zh: "火箭", en: "Rocket", ja: "ロケット" }),
          R: t({ zh: "飞碟", en: "Flying Saucer", ja: "UFO" }),
          C: t({ zh: "激光炮", en: "Laser Cannon", ja: "レーザー砲" }),
          P: t({ zh: "小机器人", en: "Little Robot", ja: "ちびロボ" }),
          Q: t({ zh: "月亮女王", en: "Moon Queen", ja: "月の女王" }),
        },
      },
      dinos: {
        name: t({ zh: "恐龙乐园", en: "Dino Park", ja: "きょうりゅうパーク" }),
        hint: t({
          zh: "侏罗纪的萌龙",
          en: "Cute Jurassic dinos",
          ja: "かわいい恐竜たち",
        }),
        characters: {
          K: t({ zh: "霸王龙", en: "T. rex", ja: "ティラノサウルス" }),
          A: t({ zh: "翼龙", en: "Pterosaur", ja: "プテラノドン" }),
          B: t({ zh: "三角龙", en: "Triceratops", ja: "トリケラトプス" }),
          N: t({ zh: "迅猛龙", en: "Velociraptor", ja: "ヴェロキラプトル" }),
          R: t({ zh: "甲龙", en: "Ankylosaurus", ja: "アンキロサウルス" }),
          C: t({
            zh: "喷火小龙",
            en: "Fire-Puff Dragon",
            ja: "ほのおのちび竜",
          }),
          P: t({ zh: "恐龙蛋宝宝", en: "Baby Dino Egg", ja: "たまごベビー" }),
          Q: t({ zh: "腕龙女王", en: "Brachio Queen", ja: "ブラキオ女王" }),
        },
      },
      xiyou: {
        name: t({ zh: "西游取经", en: "Journey to the West", ja: "西遊記" }),
        hint: t({
          zh: "师徒四人去取经",
          en: "Monkey, Pigsy and friends head west",
          ja: "三蔵法師と孫悟空たちの旅",
        }),
        characters: {
          K: t({ zh: "唐僧", en: "Tang Monk", ja: "三蔵法師" }),
          A: t({ zh: "沙僧", en: "Sandy", ja: "沙悟浄" }),
          B: t({ zh: "猪八戒", en: "Pigsy", ja: "猪八戒" }),
          N: t({ zh: "白龙马", en: "White Dragon Horse", ja: "白龍馬" }),
          R: t({ zh: "孙悟空", en: "Monkey King", ja: "孫悟空" }),
          C: t({ zh: "筋斗云", en: "Somersault Cloud", ja: "筋斗雲" }),
          P: t({ zh: "花果山小猴", en: "Little Monkey", ja: "子ザル" }),
          Q: t({
            zh: "女儿国国王",
            en: "Queen of the Women's Kingdom",
            ja: "女児国の女王",
          }),
        },
      },
      inkspirits: {
        name: t({ zh: "水墨神兽", en: "Ink Spirits", ja: "水墨の霊獣" }),
        hint: t({
          zh: "古代传说里的神兽和小神仙",
          en: "Mythical beasts in ink wash",
          ja: "伝説の霊獣とちいさな神さま",
        }),
        characters: {
          K: t({ zh: "山神", en: "Mountain Spirit", ja: "山の神" }),
          A: t({ zh: "门神小将", en: "Door Guardian", ja: "門神の守り手" }),
          B: t({ zh: "白泽", en: "Baize the Wise Beast", ja: "白澤" }),
          N: t({ zh: "麒麟", en: "Qilin", ja: "麒麟" }),
          R: t({ zh: "镇宅石狮", en: "Stone Lion", ja: "狛犬・石獅子" }),
          C: t({ zh: "宝葫芦", en: "Magic Gourd", ja: "宝ひょうたん" }),
          P: t({ zh: "灯笼精", en: "Lantern Sprite", ja: "ちょうちん精" }),
          Q: t({ zh: "九尾狐仙", en: "Nine-Tailed Fox", ja: "九尾の狐" }),
        },
      },
      knights: {
        name: t({ zh: "龙与骑士", en: "Knights & Dragons", ja: "騎士と竜" }),
        hint: t({
          zh: "城堡里的小王国",
          en: "A little kingdom with a castle",
          ja: "お城のちいさな王国",
        }),
        characters: {
          K: t({ zh: "国王", en: "King", ja: "王さま" }),
          A: t({ zh: "骑士卫兵", en: "Knight Guard", ja: "騎士の衛兵" }),
          B: t({ zh: "小魔法师", en: "Little Wizard", ja: "ちび魔法使い" }),
          N: t({ zh: "披甲战马", en: "Armored Steed", ja: "鎧の軍馬" }),
          R: t({ zh: "城堡塔楼", en: "Castle Tower", ja: "お城の塔" }),
          C: t({ zh: "小龙", en: "Baby Dragon", ja: "ちびドラゴン" }),
          P: t({ zh: "小侍从", en: "Little Squire", ja: "見習い従者" }),
          Q: t({ zh: "王后", en: "Queen", ja: "王妃さま" }),
        },
      },
      paperbots: {
        name: t({ zh: "纸盒机器人", en: "Paper Bots", ja: "工作ロボ" }),
        hint: t({
          zh: "纸盒和瓶盖拼的机器人",
          en: "Robots made of boxes and bottle caps",
          ja: "空き箱とキャップで作ったロボ",
        }),
        characters: {
          K: t({ zh: "机器人大王", en: "Robot King", ja: "ロボ大王" }),
          A: t({ zh: "护卫机器人", en: "Guard Bot", ja: "ガードロボ" }),
          B: t({ zh: "博士机器人", en: "Professor Bot", ja: "博士ロボ" }),
          N: t({ zh: "弹簧机器马", en: "Spring Horse", ja: "バネ馬ロボ" }),
          R: t({ zh: "履带小车", en: "Crawler Cart", ja: "キャタピラ車" }),
          C: t({ zh: "弹簧发射器", en: "Spring Launcher", ja: "バネ砲台" }),
          P: t({ zh: "小螺丝机器人", en: "Little Screw Bot", ja: "ねじロボ" }),
          Q: t({ zh: "机器人女王", en: "Robot Queen", ja: "ロボ女王" }),
        },
      },
      stationery: {
        name: t({
          zh: "文具英雄",
          en: "Stationery Heroes",
          ja: "ぶんぼうぐヒーロー",
        }),
        hint: t({
          zh: "披风面罩的文具小队",
          en: "Caped heroes from the pencil case",
          ja: "筆箱から飛び出したヒーロー隊",
        }),
        characters: {
          K: t({ zh: "铅笔头领", en: "Chief Pencil", ja: "えんぴつ隊長" }),
          A: t({ zh: "橡皮盾卫", en: "Eraser Guard", ja: "けしゴム盾衛" }),
          B: t({ zh: "尺子博士", en: "Doctor Ruler", ja: "ものさし博士" }),
          N: t({
            zh: "回形针飞马",
            en: "Paperclip Pegasus",
            ja: "クリップペガサス",
          }),
          R: t({ zh: "订书机战车", en: "Stapler Tank", ja: "ホッチキス戦車" }),
          C: t({ zh: "弹弓手", en: "Slingshot Kid", ja: "パチンコ射手" }),
          P: t({ zh: "小图钉", en: "Little Thumbtack", ja: "ちび画びょう" }),
          Q: t({
            zh: "彩虹蜡笔女侠",
            en: "Rainbow Crayon Queen",
            ja: "虹クレヨン女王",
          }),
        },
      },
    },
  },
} satisfies Dictionary;

export default pieceSetsContent;
