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
      headwear: t({ zh: "头饰", en: "Hats" }),
      face: t({ zh: "脸部", en: "Face" }),
      accessory: t({ zh: "配饰", en: "Accessories" }),
      nature: t({ zh: "自然", en: "Nature" }),
      festival: t({ zh: "节日", en: "Holidays" }),
      effects: t({ zh: "特效", en: "Effects" }),
    },
    stickers: {
      // headwear
      tophat: t({ zh: "礼帽", en: "Top hat" }),
      crown: t({ zh: "皇冠", en: "Crown" }),
      partyhat: t({ zh: "派对帽", en: "Party hat" }),
      santahat: t({ zh: "圣诞帽", en: "Santa hat" }),
      piratehat: t({ zh: "海盗帽", en: "Pirate hat" }),
      chefhat: t({ zh: "厨师帽", en: "Chef’s hat" }),
      bunnyears: t({ zh: "兔耳", en: "Bunny ears" }),
      catears: t({ zh: "猫耳", en: "Cat ears" }),
      halo: t({ zh: "光环", en: "Halo" }),
      strawhat: t({ zh: "草帽", en: "Straw hat" }),
      gradcap: t({ zh: "学士帽", en: "Grad cap" }),
      // face
      glasses: t({ zh: "眼镜", en: "Glasses" }),
      moustache: t({ zh: "胡子", en: "Moustache" }),
      sunglasses: t({ zh: "墨镜", en: "Sunglasses" }),
      monocle: t({ zh: "单片眼镜", en: "Monocle" }),
      blush: t({ zh: "腮红", en: "Rosy cheeks" }),
      eyepatch: t({ zh: "眼罩", en: "Eye patch" }),
      grin: t({ zh: "大笑嘴", en: "Big grin" }),
      tongue: t({ zh: "吐舌头", en: "Tongue out" }),
      lips: t({ zh: "红唇", en: "Red lips" }),
      // accessories
      bow: t({ zh: "蝴蝶结", en: "Bow" }),
      scarf: t({ zh: "围巾", en: "Scarf" }),
      bowtie: t({ zh: "领结", en: "Bow tie" }),
      necklace: t({ zh: "项链", en: "Necklace" }),
      cape: t({ zh: "披风", en: "Cape" }),
      sword: t({ zh: "宝剑", en: "Sword" }),
      shield: t({ zh: "盾牌", en: "Shield" }),
      wand: t({ zh: "魔法棒", en: "Magic wand" }),
      balloon: t({ zh: "气球", en: "Balloon" }),
      medal: t({ zh: "奖牌", en: "Medal" }),
      book: t({ zh: "书本", en: "Book" }),
      // nature
      flower: t({ zh: "小花", en: "Flower" }),
      sprout: t({ zh: "小草", en: "Sprout" }),
      star: t({ zh: "星星", en: "Star" }),
      heart: t({ zh: "爱心", en: "Heart" }),
      // holidays
      lantern: t({ zh: "灯笼", en: "Lantern" }),
      hongbao: t({ zh: "红包", en: "Red envelope" }),
      fu: t({ zh: "福字", en: "Fu (good luck)" }),
      firecracker: t({ zh: "鞭炮", en: "Firecrackers" }),
      mooncake: t({ zh: "月饼", en: "Mooncake" }),
      pumpkin: t({ zh: "南瓜灯", en: "Jack-o’-lantern" }),
      snowman: t({ zh: "雪人", en: "Snowman" }),
      giftbox: t({ zh: "礼物", en: "Present" }),
      cake: t({ zh: "蛋糕", en: "Cake" }),
      witchhat: t({ zh: "巫师帽", en: "Witch hat" }),
      ghost: t({ zh: "小幽灵", en: "Little ghost" }),
      bat: t({ zh: "小蝙蝠", en: "Little bat" }),
      candy: t({ zh: "糖果", en: "Candy" }),
      antlers: t({ zh: "驯鹿角", en: "Reindeer antlers" }),
      candycane: t({ zh: "拐杖糖", en: "Candy cane" }),
      bell: t({ zh: "铃铛", en: "Jingle bell" }),
      snowflake: t({ zh: "雪花", en: "Snowflake" }),
      tigerhat: t({ zh: "虎头帽", en: "Tiger-head hat" }),
      tangerine: t({ zh: "大吉橘", en: "Lucky tangerine" }),
      yuanbao: t({ zh: "元宝", en: "Gold ingot" }),
      // effects
      sparkle: t({ zh: "闪光", en: "Sparkle" }),
      zzz: t({ zh: "睡觉zzz", en: "Sleepy zzz" }),
      question: t({ zh: "问号", en: "Question mark" }),
      exclaim: t({ zh: "感叹号", en: "Exclamation mark" }),
      note: t({ zh: "音符", en: "Music note" }),
      sweat: t({ zh: "汗滴", en: "Sweat drop" }),
      haha: t({ zh: "哈！", en: "Ha!" }),
      flame: t({ zh: "小火苗", en: "Little flame" }),
      rainbow: t({ zh: "彩虹", en: "Rainbow" }),
    },
    /** 一键装扮 themes (DECOR_THEMES ids). */
    themes: {
      gentleman: t({ zh: "绅士", en: "Gentleman" }),
      garden: t({ zh: "花园", en: "Garden" }),
      "spring-festival": t({ zh: "春节", en: "Lunar New Year" }),
      christmas: t({ zh: "圣诞", en: "Christmas" }),
      birthday: t({ zh: "生日派对", en: "Birthday party" }),
      pirate: t({ zh: "海盗", en: "Pirates" }),
      halloween: t({ zh: "万圣节", en: "Halloween" }),
      "mid-autumn": t({ zh: "中秋", en: "Mid-Autumn" }),
      cool: t({ zh: "酷酷", en: "Cool" }),
      scholar: t({ zh: "学霸", en: "Brainiac" }),
      cute: t({ zh: "萌萌", en: "Cutie" }),
    },
    /** Tint swatches (STICKER_COLORS). */
    colors: {
      original: t({ zh: "原色", en: "Original" }),
      auto: t({ zh: "阵营色", en: "Team color" }),
      red: t({ zh: "红", en: "Red" }),
      pink: t({ zh: "粉", en: "Pink" }),
      gold: t({ zh: "金", en: "Gold" }),
      green: t({ zh: "绿", en: "Green" }),
      sky: t({ zh: "天蓝", en: "Sky blue" }),
      purple: t({ zh: "紫", en: "Purple" }),
      ink: t({ zh: "墨", en: "Ink" }),
    },
  },
} satisfies Dictionary;

export default stickersContent;
