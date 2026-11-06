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
      animals: t({ zh: "动物", en: "Animals" }),
      food: t({ zh: "美食", en: "Treats" }),
      fantasy: t({ zh: "奇幻", en: "Fantasy" }),
      myths: t({ zh: "神话传说", en: "Myths & Legends" }),
      ancient: t({ zh: "古风", en: "Ancient China" }),
      daily: t({ zh: "日常", en: "Everyday" }),
    },
    sets: {
      forest: {
        name: t({ zh: "森林套装", en: "Forest Friends" }),
        hint: t({ zh: "彩铅小动物", en: "Colored-pencil critters" }),
        characters: {
          K: t({ zh: "猫头鹰王", en: "Owl King" }),
          A: t({ zh: "蜜蜂卫士", en: "Bee Guard" }),
          B: t({ zh: "小象", en: "Little Elephant" }),
          N: t({ zh: "小马", en: "Pony" }),
          R: t({ zh: "小木车", en: "Wooden Cart" }),
          C: t({ zh: "小火炮", en: "Little Cannon" }),
          P: t({ zh: "蘑菇兵", en: "Mushroom Soldier" }),
          Q: t({ zh: "孔雀女王", en: "Peacock Queen" }),
        },
      },
      ocean: {
        name: t({ zh: "海洋派对", en: "Ocean Party" }),
        hint: t({ zh: "海里的朋友们", en: "Friends from the sea" }),
        characters: {
          K: t({ zh: "章鱼船长", en: "Captain Octopus" }),
          A: t({ zh: "水母", en: "Jellyfish" }),
          B: t({ zh: "海龟", en: "Sea Turtle" }),
          N: t({ zh: "海马", en: "Seahorse" }),
          R: t({ zh: "螃蟹", en: "Crab" }),
          C: t({ zh: "河豚", en: "Pufferfish" }),
          P: t({ zh: "小丑鱼", en: "Clownfish" }),
          Q: t({ zh: "美人鱼女王", en: "Mermaid Queen" }),
        },
      },
      sweets: {
        name: t({ zh: "甜品铺", en: "Sweet Shop" }),
        hint: t({ zh: "甜甜的点心们", en: "Sugary snacks" }),
        characters: {
          K: t({ zh: "草莓蛋糕国王", en: "Strawberry Cake King" }),
          A: t({ zh: "冰淇淋", en: "Ice Cream" }),
          B: t({ zh: "布丁", en: "Pudding" }),
          N: t({ zh: "姜饼小马", en: "Gingerbread Pony" }),
          R: t({ zh: "巧克力小车", en: "Chocolate Car" }),
          C: t({ zh: "爆米花机", en: "Popcorn Machine" }),
          P: t({ zh: "软糖小熊", en: "Gummy Bear" }),
          Q: t({ zh: "纸杯蛋糕女王", en: "Cupcake Queen" }),
        },
      },
      cats: {
        name: t({ zh: "喵喵军团", en: "Meow Squad" }),
        hint: t({ zh: "穿上戏服的猫咪", en: "Cats in costumes" }),
        characters: {
          K: t({ zh: "猫大王", en: "King Cat" }),
          A: t({ zh: "三花猫", en: "Calico Cat" }),
          B: t({ zh: "胖橘", en: "Chubby Ginger" }),
          N: t({ zh: "木马骑手", en: "Rocking-Horse Rider" }),
          R: t({ zh: "纸箱车", en: "Cardboard-Box Car" }),
          C: t({ zh: "毛线球炮手", en: "Yarn-Ball Gunner" }),
          P: t({ zh: "小奶猫", en: "Kitten" }),
          Q: t({ zh: "猫女王", en: "Queen Cat" }),
        },
      },
      heroes: {
        name: t({ zh: "古风小将", en: "Little Warriors" }),
        hint: t({ zh: "Q 版古代小军团", en: "A tiny army from old China" }),
        characters: {
          K: t({ zh: "大将军", en: "Grand General" }),
          A: t({ zh: "谋士", en: "Strategist" }),
          B: t({ zh: "文官", en: "Minister" }),
          N: t({ zh: "战马", en: "Warhorse" }),
          R: t({ zh: "战车", en: "War Chariot" }),
          C: t({ zh: "投石机", en: "Catapult" }),
          P: t({ zh: "小兵", en: "Little Soldier" }),
          Q: t({ zh: "巾帼女将", en: "Lady General" }),
        },
      },
      space: {
        name: t({ zh: "太空探险", en: "Space Adventure" }),
        hint: t({ zh: "银河里的小伙伴", en: "Pals from the galaxy" }),
        characters: {
          K: t({ zh: "外星大王", en: "Alien King" }),
          A: t({ zh: "宇航员", en: "Astronaut" }),
          B: t({ zh: "土星", en: "Saturn" }),
          N: t({ zh: "火箭", en: "Rocket" }),
          R: t({ zh: "飞碟", en: "Flying Saucer" }),
          C: t({ zh: "激光炮", en: "Laser Cannon" }),
          P: t({ zh: "小机器人", en: "Little Robot" }),
          Q: t({ zh: "月亮女王", en: "Moon Queen" }),
        },
      },
      dinos: {
        name: t({ zh: "恐龙乐园", en: "Dino Park" }),
        hint: t({ zh: "侏罗纪的萌龙", en: "Cute Jurassic dinos" }),
        characters: {
          K: t({ zh: "霸王龙", en: "T. rex" }),
          A: t({ zh: "翼龙", en: "Pterosaur" }),
          B: t({ zh: "三角龙", en: "Triceratops" }),
          N: t({ zh: "迅猛龙", en: "Velociraptor" }),
          R: t({ zh: "甲龙", en: "Ankylosaurus" }),
          C: t({ zh: "喷火小龙", en: "Fire-Puff Dragon" }),
          P: t({ zh: "恐龙蛋宝宝", en: "Baby Dino Egg" }),
          Q: t({ zh: "腕龙女王", en: "Brachio Queen" }),
        },
      },
      xiyou: {
        name: t({ zh: "西游取经", en: "Journey to the West" }),
        hint: t({
          zh: "师徒四人去取经",
          en: "Monkey, Pigsy and friends head west",
        }),
        characters: {
          K: t({ zh: "唐僧", en: "Tang Monk" }),
          A: t({ zh: "沙僧", en: "Sandy" }),
          B: t({ zh: "猪八戒", en: "Pigsy" }),
          N: t({ zh: "白龙马", en: "White Dragon Horse" }),
          R: t({ zh: "孙悟空", en: "Monkey King" }),
          C: t({ zh: "筋斗云", en: "Somersault Cloud" }),
          P: t({ zh: "花果山小猴", en: "Little Monkey" }),
          Q: t({ zh: "女儿国国王", en: "Queen of the Women's Kingdom" }),
        },
      },
      inkspirits: {
        name: t({ zh: "水墨神兽", en: "Ink Spirits" }),
        hint: t({
          zh: "古代传说里的神兽和小神仙",
          en: "Mythical beasts in ink wash",
        }),
        characters: {
          K: t({ zh: "山神", en: "Mountain Spirit" }),
          A: t({ zh: "门神小将", en: "Door Guardian" }),
          B: t({ zh: "白泽", en: "Baize the Wise Beast" }),
          N: t({ zh: "麒麟", en: "Qilin" }),
          R: t({ zh: "镇宅石狮", en: "Stone Lion" }),
          C: t({ zh: "宝葫芦", en: "Magic Gourd" }),
          P: t({ zh: "灯笼精", en: "Lantern Sprite" }),
          Q: t({ zh: "九尾狐仙", en: "Nine-Tailed Fox" }),
        },
      },
      knights: {
        name: t({ zh: "龙与骑士", en: "Knights & Dragons" }),
        hint: t({ zh: "城堡里的小王国", en: "A little kingdom with a castle" }),
        characters: {
          K: t({ zh: "国王", en: "King" }),
          A: t({ zh: "骑士卫兵", en: "Knight Guard" }),
          B: t({ zh: "小魔法师", en: "Little Wizard" }),
          N: t({ zh: "披甲战马", en: "Armored Steed" }),
          R: t({ zh: "城堡塔楼", en: "Castle Tower" }),
          C: t({ zh: "小龙", en: "Baby Dragon" }),
          P: t({ zh: "小侍从", en: "Little Squire" }),
          Q: t({ zh: "王后", en: "Queen" }),
        },
      },
      paperbots: {
        name: t({ zh: "纸盒机器人", en: "Paper Bots" }),
        hint: t({
          zh: "纸盒和瓶盖拼的机器人",
          en: "Robots made of boxes and bottle caps",
        }),
        characters: {
          K: t({ zh: "机器人大王", en: "Robot King" }),
          A: t({ zh: "护卫机器人", en: "Guard Bot" }),
          B: t({ zh: "博士机器人", en: "Professor Bot" }),
          N: t({ zh: "弹簧机器马", en: "Spring Horse" }),
          R: t({ zh: "履带小车", en: "Crawler Cart" }),
          C: t({ zh: "弹簧发射器", en: "Spring Launcher" }),
          P: t({ zh: "小螺丝机器人", en: "Little Screw Bot" }),
          Q: t({ zh: "机器人女王", en: "Robot Queen" }),
        },
      },
      stationery: {
        name: t({ zh: "文具英雄", en: "Stationery Heroes" }),
        hint: t({
          zh: "披风面罩的文具小队",
          en: "Caped heroes from the pencil case",
        }),
        characters: {
          K: t({ zh: "铅笔头领", en: "Chief Pencil" }),
          A: t({ zh: "橡皮盾卫", en: "Eraser Guard" }),
          B: t({ zh: "尺子博士", en: "Doctor Ruler" }),
          N: t({ zh: "回形针飞马", en: "Paperclip Pegasus" }),
          R: t({ zh: "订书机战车", en: "Stapler Tank" }),
          C: t({ zh: "弹弓手", en: "Slingshot Kid" }),
          P: t({ zh: "小图钉", en: "Little Thumbtack" }),
          Q: t({ zh: "彩虹蜡笔女侠", en: "Rainbow Crayon Queen" }),
        },
      },
    },
  },
} satisfies Dictionary;

export default pieceSetsContent;
