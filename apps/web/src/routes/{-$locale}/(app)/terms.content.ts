import { type Dictionary, t } from "intlayer";

/**
 * /terms 服务条款. Matches what the site does today (free, accounts, chat
 * filters, AI touch-up limits, bans): change it with the feature and bump
 * the page's `lastmod` in lib/seo-pages.ts (the date shown on the page).
 * Draft wording: to be reviewed by the site owner.
 */
const termsPageContent = {
  key: "terms-page",
  content: {
    meta: {
      title: t({ zh: "服务条款", en: "Terms of service" }),
      description: t({
        zh: "使用纸上谈兵的规则：免费、按现状提供；账号怎么用；聊天和画棋子要友善；你画的棋子归你；AI 润色的次数限制；违反规则会怎样处理。",
        en: "The rules for using Paper Generals: free and provided as is, your account, being kind in chat, your drawings stay yours, AI touch-up limits and bans.",
      }),
    },
    title: t({ zh: "服务条款", en: "Terms of service" }),
    lead: t({
      zh: "欢迎来到纸上谈兵（Paper Generals）。这些条款说明使用 papergenerals.com 的规则；使用网站就表示你同意它们。小朋友请和爸爸妈妈一起读一读。",
      en: "Welcome to Paper Generals (纸上谈兵). These terms are the rules for using papergenerals.com; by using the site you agree to them. Kids, please read them with a parent.",
    }),
    sections: [
      {
        heading: t({ zh: "网站提供什么", en: "The service" }),
        paragraphs: [
          t({
            zh: "纸上谈兵免费提供：和朋友或电脑下中国象棋、国际象棋，新手教程，以及棋子工坊。网站按现状提供，功能可能会调整、暂停或停止，偶尔也可能打不开，我们不保证一直可用。",
            en: "Paper Generals offers, for free: chess and xiangqi against friends or the computer, beginner lessons and the Piece Workshop. The site is provided as it is; features may change, pause or stop, and it may sometimes be unavailable. We don’t promise it will always be there.",
          }),
        ],
      },
      {
        heading: t({ zh: "你的账号", en: "Your account" }),
        paragraphs: [
          t({
            zh: "不注册也能玩。注册时请用你自己能收信的邮箱，保管好密码，不要把账号给别人用；账号里发生的事由你负责。你随时可以在「我的账户 · 设置」里删除账号。",
            en: "You can play without an account. If you sign up, use an email address you can read, keep your password safe and don’t share your account; you are responsible for what happens in it. You can delete your account at any time in My account → Settings.",
          }),
        ],
      },
      {
        heading: t({ zh: "友善下棋", en: "Be kind" }),
        paragraphs: [
          t({
            zh: "名字、简介、聊天、画的棋子和 AI 润色的提示里，不要有骂人、歧视、色情或其他伤害别人的内容，也不要发广告、网址或联系方式。网站会自动过滤一部分，但请你自己也注意。",
            en: "No insults, hate, adult or otherwise harmful content in names, bios, chat, drawings or AI touch-up hints, and no ads, links or contact details. The site filters some of it automatically, but please take care yourself.",
          }),
          t({
            zh: "公平下棋：不要用两个账号自己和自己下来刷战绩（这样的对局不计入胜率），不要故意攻击网站、绕过次数限制或大量抓取页面。",
            en: "Play fair: don’t play your own second account to pad your record (such games don’t count toward win rates), and don’t attack the site, get around its limits or scrape it heavily.",
          }),
        ],
      },
      {
        heading: t({ zh: "你画的棋子", en: "What you draw" }),
        paragraphs: [
          t({
            zh: "你画的棋子归你。为了让网站正常运作，你允许我们保存它们、在你的对局里给对手看，以及在你点 AI 润色时把线稿发给 AI 图片服务处理。请只上传你有权使用的内容；违反这些条款的内容，我们可以删除。",
            en: "The pieces you draw are yours. To run the site, you let us store them, show them to the players in your games, and send your line drawing to the AI image service when you ask for a touch-up. Only upload what you have the right to use; we may remove content that breaks these terms.",
          }),
        ],
      },
      {
        heading: t({ zh: "AI 润色", en: "AI touch-up" }),
        paragraphs: [
          t({
            zh: "AI 润色需要登录，每人每天有次数限制，全站每天也有总上限，用完了要等第二天。画出来的图由 AI 生成，可能和你想的不一样；不要用它画不合适的内容。",
            en: "AI touch-up needs an account and has a daily limit per person, plus a daily limit for the whole site; when it runs out, wait for the next day. The pictures are made by AI and may not come out as you expect; don’t use it for inappropriate content.",
          }),
        ],
      },
      {
        heading: t({ zh: "违反规则会怎样", en: "If the rules are broken" }),
        paragraphs: [
          t({
            zh: "我们可以隐藏或删除不合适的内容，也可以暂停或封禁违反这些条款的账号。",
            en: "We may hide or remove content that breaks these terms, and suspend or ban accounts that break them.",
          }),
        ],
      },
      {
        heading: t({ zh: "责任", en: "No guarantees" }),
        paragraphs: [
          t({
            zh: "在法律允许的范围内，我们不对网站中断、数据丢失（比如对局记录、画的棋子、浏览器里的存档）或使用网站造成的其他损失负责。重要的东西请自己留一份。",
            en: "As far as the law allows, we are not responsible for interruptions, lost data (such as game records, drawings or saves in your browser) or other losses from using the site. Keep your own copy of anything important.",
          }),
        ],
      },
      {
        heading: t({ zh: "隐私", en: "Privacy" }),
        paragraphs: [
          t({
            zh: "网站会记下你的哪些信息、怎么删除，见隐私政策。",
            en: "What the site keeps about you and how to delete it: see the privacy policy.",
          }),
        ],
        privacy: true,
      },
      {
        heading: t({ zh: "条款会更新", en: "Changes" }),
        paragraphs: [
          t({
            zh: "我们可能会修改这些条款，并更新顶部的日期；修改以后继续使用网站，就表示你同意新的条款。",
            en: "We may change these terms and update the date at the top; using the site after a change means you accept the new terms.",
          }),
        ],
      },
      {
        heading: t({ zh: "联系我们", en: "Contact" }),
        paragraphs: [
          t({
            zh: "写信到 york@papergenerals.com，或者登录后在网站的「意见反馈」里写给我们；也可以在 GitHub（hehehai）、X（@York_981）上公开联系作者。",
            en: "Email us at york@papergenerals.com, or send a note from Feedback on the site (after logging in). You can also reach the maker publicly on GitHub (hehehai) or X (@York_981).",
          }),
        ],
        contact: true,
      },
    ],
  },
} satisfies Dictionary;

export default termsPageContent;
