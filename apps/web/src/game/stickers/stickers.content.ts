import { type Dictionary, t } from "intlayer";

/**
 * Names of the sticker library (./index.ts): picker tabs, every sticker by
 * id, 一键装扮 themes by id and the tint swatches. Read via
 * `useStickerText()` (./sticker-text.ts). New stickers / themes need an
 * entry here too.
 */
const stickersContent = {
  key: "stickers",
  content: {
    categories: {
      headwear: t({ zh: "头饰", en: "Hats", ja: "帽子" }),
      face: t({ zh: "脸部", en: "Face", ja: "顔" }),
      accessory: t({ zh: "配饰", en: "Accessories", ja: "アクセサリー" }),
      nature: t({ zh: "自然", en: "Nature", ja: "自然" }),
      festival: t({ zh: "节日", en: "Holidays", ja: "イベント" }),
      effects: t({ zh: "特效", en: "Effects", ja: "エフェクト" }),
    },
    stickers: {
      // headwear
      tophat: t({ zh: "礼帽", en: "Top hat", ja: "シルクハット" }),
      crown: t({ zh: "皇冠", en: "Crown", ja: "王冠" }),
      partyhat: t({ zh: "派对帽", en: "Party hat", ja: "パーティー帽" }),
      santahat: t({ zh: "圣诞帽", en: "Santa hat", ja: "サンタ帽" }),
      piratehat: t({ zh: "海盗帽", en: "Pirate hat", ja: "海賊帽" }),
      chefhat: t({ zh: "厨师帽", en: "Chef’s hat", ja: "コック帽" }),
      bunnyears: t({ zh: "兔耳", en: "Bunny ears", ja: "うさ耳" }),
      catears: t({ zh: "猫耳", en: "Cat ears", ja: "ねこ耳" }),
      halo: t({ zh: "光环", en: "Halo", ja: "天使の輪" }),
      strawhat: t({ zh: "草帽", en: "Straw hat", ja: "麦わら帽子" }),
      gradcap: t({ zh: "学士帽", en: "Grad cap", ja: "角帽" }),
      // face
      glasses: t({ zh: "眼镜", en: "Glasses", ja: "メガネ" }),
      moustache: t({ zh: "胡子", en: "Moustache", ja: "口ひげ" }),
      sunglasses: t({ zh: "墨镜", en: "Sunglasses", ja: "サングラス" }),
      monocle: t({ zh: "单片眼镜", en: "Monocle", ja: "片眼鏡" }),
      blush: t({ zh: "腮红", en: "Rosy cheeks", ja: "ほっぺ" }),
      eyepatch: t({ zh: "眼罩", en: "Eye patch", ja: "眼帯" }),
      grin: t({ zh: "大笑嘴", en: "Big grin", ja: "にっこり口" }),
      tongue: t({ zh: "吐舌头", en: "Tongue out", ja: "あっかんべー" }),
      lips: t({ zh: "红唇", en: "Red lips", ja: "赤い唇" }),
      // accessories
      bow: t({ zh: "蝴蝶结", en: "Bow", ja: "リボン" }),
      scarf: t({ zh: "围巾", en: "Scarf", ja: "マフラー" }),
      bowtie: t({ zh: "领结", en: "Bow tie", ja: "蝶ネクタイ" }),
      necklace: t({ zh: "项链", en: "Necklace", ja: "ネックレス" }),
      cape: t({ zh: "披风", en: "Cape", ja: "マント" }),
      sword: t({ zh: "宝剑", en: "Sword", ja: "剣" }),
      shield: t({ zh: "盾牌", en: "Shield", ja: "盾" }),
      wand: t({ zh: "魔法棒", en: "Magic wand", ja: "魔法の杖" }),
      balloon: t({ zh: "气球", en: "Balloon", ja: "風船" }),
      medal: t({ zh: "奖牌", en: "Medal", ja: "メダル" }),
      book: t({ zh: "书本", en: "Book", ja: "本" }),
      // nature
      flower: t({ zh: "小花", en: "Flower", ja: "お花" }),
      sprout: t({ zh: "小草", en: "Sprout", ja: "ふたば" }),
      star: t({ zh: "星星", en: "Star", ja: "お星さま" }),
      heart: t({ zh: "爱心", en: "Heart", ja: "ハート" }),
      // holidays
      lantern: t({ zh: "灯笼", en: "Lantern", ja: "ちょうちん" }),
      hongbao: t({ zh: "红包", en: "Red envelope", ja: "お年玉袋" }),
      fu: t({ zh: "福字", en: "Fu (good luck)", ja: "「福」の文字" }),
      firecracker: t({ zh: "鞭炮", en: "Firecrackers", ja: "爆竹" }),
      mooncake: t({ zh: "月饼", en: "Mooncake", ja: "月餅" }),
      pumpkin: t({
        zh: "南瓜灯",
        en: "Jack-o’-lantern",
        ja: "かぼちゃランタン",
      }),
      snowman: t({ zh: "雪人", en: "Snowman", ja: "雪だるま" }),
      giftbox: t({ zh: "礼物", en: "Present", ja: "プレゼント" }),
      cake: t({ zh: "蛋糕", en: "Cake", ja: "ケーキ" }),
      witchhat: t({ zh: "巫师帽", en: "Witch hat", ja: "魔女の帽子" }),
      ghost: t({ zh: "小幽灵", en: "Little ghost", ja: "おばけちゃん" }),
      bat: t({ zh: "小蝙蝠", en: "Little bat", ja: "こうもり" }),
      candy: t({ zh: "糖果", en: "Candy", ja: "キャンディ" }),
      antlers: t({ zh: "驯鹿角", en: "Reindeer antlers", ja: "トナカイの角" }),
      candycane: t({ zh: "拐杖糖", en: "Candy cane", ja: "キャンディケイン" }),
      bell: t({ zh: "铃铛", en: "Jingle bell", ja: "ベル" }),
      snowflake: t({ zh: "雪花", en: "Snowflake", ja: "雪の結晶" }),
      tigerhat: t({ zh: "虎头帽", en: "Tiger-head hat", ja: "トラ帽子" }),
      tangerine: t({ zh: "大吉橘", en: "Lucky tangerine", ja: "開運みかん" }),
      yuanbao: t({ zh: "元宝", en: "Gold ingot", ja: "金元宝" }),
      // effects
      sparkle: t({ zh: "闪光", en: "Sparkle", ja: "キラキラ" }),
      zzz: t({ zh: "睡觉zzz", en: "Sleepy zzz", ja: "すやすやzzz" }),
      question: t({ zh: "问号", en: "Question mark", ja: "はてな" }),
      exclaim: t({ zh: "感叹号", en: "Exclamation mark", ja: "びっくり" }),
      note: t({ zh: "音符", en: "Music note", ja: "音符" }),
      sweat: t({ zh: "汗滴", en: "Sweat drop", ja: "あせ" }),
      haha: t({ zh: "哈！", en: "Ha!", ja: "ははっ！" }),
      flame: t({ zh: "小火苗", en: "Little flame", ja: "ちいさな炎" }),
      rainbow: t({ zh: "彩虹", en: "Rainbow", ja: "虹" }),
    },
    /** 一键装扮 themes (DECOR_THEMES ids). */
    themes: {
      gentleman: t({ zh: "绅士", en: "Gentleman", ja: "ジェントルマン" }),
      garden: t({ zh: "花园", en: "Garden", ja: "ガーデン" }),
      "spring-festival": t({ zh: "春节", en: "Lunar New Year", ja: "春節" }),
      christmas: t({ zh: "圣诞", en: "Christmas", ja: "クリスマス" }),
      birthday: t({ zh: "生日派对", en: "Birthday party", ja: "お誕生日会" }),
      pirate: t({ zh: "海盗", en: "Pirates", ja: "海賊" }),
      halloween: t({ zh: "万圣节", en: "Halloween", ja: "ハロウィン" }),
      "mid-autumn": t({ zh: "中秋", en: "Mid-Autumn", ja: "中秋" }),
      cool: t({ zh: "酷酷", en: "Cool", ja: "クール" }),
      scholar: t({ zh: "学霸", en: "Brainiac", ja: "ものしり" }),
      cute: t({ zh: "萌萌", en: "Cutie", ja: "キュート" }),
    },
    /** Tint swatches (STICKER_COLORS). */
    colors: {
      original: t({ zh: "原色", en: "Original", ja: "そのまま" }),
      auto: t({ zh: "阵营色", en: "Team color", ja: "チーム色" }),
      red: t({ zh: "红", en: "Red", ja: "赤" }),
      pink: t({ zh: "粉", en: "Pink", ja: "ピンク" }),
      gold: t({ zh: "金", en: "Gold", ja: "ゴールド" }),
      green: t({ zh: "绿", en: "Green", ja: "緑" }),
      sky: t({ zh: "天蓝", en: "Sky blue", ja: "空色" }),
      purple: t({ zh: "紫", en: "Purple", ja: "紫" }),
      ink: t({ zh: "墨", en: "Ink", ja: "インク" }),
    },
  },
} satisfies Dictionary;

export default stickersContent;
