import { type Dictionary, t } from "intlayer";

const accountSettingsPageContent = {
  key: "account-settings-page",
  content: {
    meta: { title: t({ zh: "设置", en: "Settings", ja: "設定" }) },
    eyebrow: t({ zh: "账号", en: "Account", ja: "アカウント" }),
    title: t({ zh: "设置", en: "Settings", ja: "設定" }),
    description: t({
      zh: "调整声音，管理你的账号数据。",
      en: "Adjust sounds and manage your account data.",
      ja: "サウンドの設定やアカウントデータの管理を行います。",
    }),
    sound: t({ zh: "声音", en: "Sound", ja: "サウンド" }),
    soundHint: t({
      zh: "音效、棋子语音和背景音乐的开关与音量（只保存在这台设备上）。",
      en: "Sound effects, piece voices and background music, on/off and volume (saved on this device only).",
      ja: "効果音・駒のボイス・BGMのオン／オフと音量を調整できます（この端末のみに保存されます）。",
    }),
    data: t({ zh: "数据管理", en: "Your data", ja: "データ管理" }),
  },
} satisfies Dictionary;

export default accountSettingsPageContent;
