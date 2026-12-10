import { type Dictionary, t } from "intlayer";

/**
 * Names of the 手绘组合头像 elements (characters, expressions, backgrounds,
 * colours) by id — the ids in @papergenerals/game avatar.ts. Read via
 * `useAvatarText()` (./avatar-text.ts).
 */
const avatarElementsContent = {
  key: "avatar-elements",
  content: {
    bases: {
      cat: t({ zh: "小猫", en: "Kitty", ja: "ねこ" }),
      owl: t({ zh: "猫头鹰", en: "Owl", ja: "ふくろう" }),
      bear: t({ zh: "小熊", en: "Bear", ja: "くま" }),
      bunny: t({ zh: "兔子", en: "Bunny", ja: "うさぎ" }),
      frog: t({ zh: "青蛙", en: "Frog", ja: "かえる" }),
      panda: t({ zh: "熊猫", en: "Panda", ja: "パンダ" }),
      fox: t({ zh: "狐狸", en: "Fox", ja: "きつね" }),
      dog: t({ zh: "小狗", en: "Puppy", ja: "いぬ" }),
      chick: t({ zh: "小鸡", en: "Chick", ja: "ひよこ" }),
      bunkid: t({ zh: "丸子头", en: "Bun kid", ja: "おだんごの子" }),
      hatkid: t({ zh: "帽子小孩", en: "Hat kid", ja: "帽子の子" }),
      robot: t({ zh: "机器人", en: "Robot", ja: "ロボット" }),
    },
    exprs: {
      smile: t({ zh: "微笑", en: "Smile", ja: "にっこり" }),
      laugh: t({ zh: "大笑", en: "Laugh", ja: "えがお" }),
      wink: t({ zh: "眨眼", en: "Wink", ja: "ウインク" }),
      wow: t({ zh: "惊讶", en: "Wow", ja: "びっくり" }),
      sleepy: t({ zh: "困了", en: "Sleepy", ja: "ねむい" }),
      cool: t({ zh: "酷", en: "Cool", ja: "クール" }),
    },
    bgs: {
      grid: t({ zh: "方格纸", en: "Grid paper", ja: "方眼紙" }),
      dots: t({ zh: "圆点", en: "Dots", ja: "ドット" }),
      stripes: t({ zh: "条纹", en: "Stripes", ja: "ストライプ" }),
      rays: t({ zh: "放射光", en: "Sunburst", ja: "集中線" }),
      stars: t({ zh: "星星", en: "Stars", ja: "ほし" }),
      waves: t({ zh: "波浪", en: "Waves", ja: "なみ" }),
    },
    colors: {
      ginger: t({ zh: "橘", en: "Ginger", ja: "オレンジ" }),
      cream: t({ zh: "奶咖", en: "Latte", ja: "カフェラテ" }),
      silver: t({ zh: "灰", en: "Gray", ja: "グレー" }),
      pink: t({ zh: "粉", en: "Pink", ja: "ピンク" }),
      sky: t({ zh: "天蓝", en: "Sky blue", ja: "そらいろ" }),
      mint: t({ zh: "薄荷", en: "Mint", ja: "ミント" }),
    },
  },
} satisfies Dictionary;

export default avatarElementsContent;
