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
      cat: t({ zh: "小猫", en: "Kitty" }),
      owl: t({ zh: "猫头鹰", en: "Owl" }),
      bear: t({ zh: "小熊", en: "Bear" }),
      bunny: t({ zh: "兔子", en: "Bunny" }),
      frog: t({ zh: "青蛙", en: "Frog" }),
      panda: t({ zh: "熊猫", en: "Panda" }),
      fox: t({ zh: "狐狸", en: "Fox" }),
      dog: t({ zh: "小狗", en: "Puppy" }),
      chick: t({ zh: "小鸡", en: "Chick" }),
      bunkid: t({ zh: "丸子头", en: "Bun kid" }),
      hatkid: t({ zh: "帽子小孩", en: "Hat kid" }),
      robot: t({ zh: "机器人", en: "Robot" }),
    },
    exprs: {
      smile: t({ zh: "微笑", en: "Smile" }),
      laugh: t({ zh: "大笑", en: "Laugh" }),
      wink: t({ zh: "眨眼", en: "Wink" }),
      wow: t({ zh: "惊讶", en: "Wow" }),
      sleepy: t({ zh: "困了", en: "Sleepy" }),
      cool: t({ zh: "酷", en: "Cool" }),
    },
    bgs: {
      grid: t({ zh: "方格纸", en: "Grid paper" }),
      dots: t({ zh: "圆点", en: "Dots" }),
      stripes: t({ zh: "条纹", en: "Stripes" }),
      rays: t({ zh: "放射光", en: "Sunburst" }),
      stars: t({ zh: "星星", en: "Stars" }),
      waves: t({ zh: "波浪", en: "Waves" }),
    },
    colors: {
      ginger: t({ zh: "橘", en: "Ginger" }),
      cream: t({ zh: "奶咖", en: "Latte" }),
      silver: t({ zh: "灰", en: "Gray" }),
      pink: t({ zh: "粉", en: "Pink" }),
      sky: t({ zh: "天蓝", en: "Sky blue" }),
      mint: t({ zh: "薄荷", en: "Mint" }),
    },
  },
} satisfies Dictionary;

export default avatarElementsContent;
