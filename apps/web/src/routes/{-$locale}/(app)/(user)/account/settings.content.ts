import { type Dictionary, t } from "intlayer";

const accountSettingsPageContent = {
  key: "account-settings-page",
  content: {
    meta: { title: t({ zh: "设置", en: "Settings" }) },
    eyebrow: t({ zh: "账号", en: "Account" }),
    title: t({ zh: "设置", en: "Settings" }),
    description: t({
      zh: "调整声音，管理你的账号数据。",
      en: "Adjust sounds and manage your account data.",
    }),
    sound: t({ zh: "声音", en: "Sound" }),
    soundHint: t({
      zh: "音效、棋子语音和背景音乐的开关与音量（只保存在这台设备上）。",
      en: "Sound effects, piece voices and background music, on/off and volume (saved on this device only).",
    }),
    data: t({ zh: "数据管理", en: "Your data" }),
  },
} satisfies Dictionary;

export default accountSettingsPageContent;
