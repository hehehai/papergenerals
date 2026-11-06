import { type Dictionary, t } from "intlayer";

/**
 * /privacy 隐私政策. Every statement here is what the code does today
 * (2026-11, see docs/SEO.md §10): change it together with the feature
 * (accounts, analytics, AI touch-up, storage…) and bump the page's
 * `lastmod` in lib/seo-pages.ts (the date shown on the page).
 * Draft wording: to be reviewed by the site owner.
 */
const privacyPageContent = {
  key: "privacy-page",
  content: {
    meta: {
      title: t({ zh: "隐私政策", en: "Privacy policy" }),
      description: t({
        zh: "纸上谈兵的隐私政策：收集哪些信息（账号邮箱、对局记录、画的棋子、访问统计）、存在哪里、怎么保护小朋友，以及怎么删除账号和联系我们。",
        en: "What Paper Generals keeps (account email, games, your drawings, analytics), where it is stored, how kids are protected and how to delete your account.",
      }),
    },
    title: t({ zh: "隐私政策", en: "Privacy policy" }),
    lead: t({
      zh: "纸上谈兵（英文名 Paper Generals）是由 hehehai 制作的免费中国象棋和国际象棋网站。这一页用简单的话说明：网站会记下你的哪些信息、为什么、存在哪里，以及怎么删除。这里写的都是网站现在真实的做法；做法变了，这一页也会跟着改。",
      en: "Paper Generals (纸上谈兵 in Chinese) is a free chess and xiangqi website made by hehehai. This page explains in plain words what the site keeps about you, why, where it is stored and how to delete it. It describes what the site really does today; when that changes, this page changes too.",
    }),
    sections: [
      {
        heading: t({ zh: "不注册也能玩", en: "Playing without an account" }),
        paragraphs: [
          t({
            zh: "不注册也能下棋、学棋、画棋子。这时你的东西都存在你自己的浏览器里（本地存储）：一个随机的游客编号和你起的游客名字、各种设置、和电脑没下完的棋、教程进度，以及你画的棋子。在浏览器里清除本网站的数据，这些就都没有了。",
            en: "You can play, learn and draw without signing up. Your things are then kept in your own browser (local storage): a random guest ID and the guest name you pick, your settings, unfinished games against the computer, lesson progress and the pieces you draw. Clearing this site’s data in your browser removes them.",
          }),
          t({
            zh: "作为游客和朋友对弈时，房间需要用游客编号和名字给你安排座位，对手会看到你的名字。",
            en: "When you play a friend as a guest, the room uses your guest ID and name to seat you, and the other player sees your name.",
          }),
        ],
      },
      {
        heading: t({ zh: "注册账号以后", en: "When you have an account" }),
        paragraphs: [
          t({
            zh: "邮箱地址：用来登录，以及发你自己请求的邮件（登录验证码和登录链接、重置密码、修改邮箱）。我们不发广告邮件。",
            en: "Email address: to log you in and to send the emails you ask for (sign-in codes and links, password resets, email changes). We don’t send newsletters or ads.",
          }),
          t({
            zh: "密码：如果你设置了密码，只保存加密后的散列值，不保存密码本身。",
            en: "Password: if you set one, only a secure hash of it is stored, never the password itself.",
          }),
          t({
            zh: "Google 或 GitHub 登录：如果你用它们登录，我们会从对方拿到你的名字、邮箱和头像图片。网站上不显示这张头像图片，大家看到的是你的手绘头像。",
            en: "Google or GitHub: if you log in with them, we receive your name, email address and profile picture from that service. The site doesn’t show that picture; other players see your hand-drawn avatar instead.",
          }),
          t({
            zh: "昵称、手绘头像和个人简介（选填）：其他玩家能看到。",
            en: "Nickname, hand-drawn avatar and an optional short bio: other players can see them.",
          }),
          t({
            zh: "登录记录：每台登录的设备有一个登录会话，记下它的 IP 地址和浏览器类型，你可以在「我的账户」里看到并退出这些设备。会话大约一周不用就会过期。",
            en: "Sign-in sessions: each logged-in device has a session that records its IP address and browser type, so you can see your devices in My account and log them out. A session expires after about a week without use.",
          }),
          t({
            zh: "设置同步：登录后，声音、对局显示、教程和人机对战的一些设置会存到账号里，换一台设备也能用。",
            en: "Synced settings: when you are logged in, some settings (sound, game screen, lessons, computer games) are saved to your account so they follow you to other devices.",
          }),
        ],
      },
      {
        heading: t({
          zh: "对局、棋子和聊天",
          en: "Games, pieces and chat",
        }),
        paragraphs: [
          t({
            zh: "对局记录：和别人下的每一盘，会记下双方的名字、走法、结果和时间，用来显示战绩和历史。为了让胜率公平，还会记下两个人是不是在同一个网络（只记「是 / 不是」，不记地址），以及每个浏览器的一个加密编号（由游客编号单向算出，用来发现同一个浏览器登录两个账号对下）。",
            en: "Game records: for each game against another player we keep both names, the moves, the result and the time, to show records and history. To keep win rates fair we also store whether the two players were on the same network (only yes or no, not the addresses) and a one-way code made from each browser’s guest ID (to spot one browser playing two accounts against each other).",
          }),
          t({
            zh: "你画的棋子：保存的套装和图片存在你的账号下；你下棋时，对手会在棋盘上看到你画的棋子（除非对手选了只看经典棋子）。",
            en: "Pieces you draw: saved sets and their pictures are stored with your account. In your games, your opponent sees your pieces on the board (unless they chose classic pieces only).",
          }),
          t({
            zh: "AI 润色：只有你点了 AI 润色，你的线稿才会发给 AI 图片服务 aihubmix，由图像模型（豆包 Seedream）重画；画好的图存进你的套装。每次润色会记一条记录（时间、棋子、风格、你写的提示、结果），用来计算每天的次数。",
            en: "AI touch-up: only when you ask for it, your line drawing is sent to the AI image service aihubmix, where an image model (Doubao Seedream) redraws it; the result is saved with your set. Each touch-up is logged (time, piece, style, your hint, result) to count your daily uses.",
          }),
          t({
            zh: "房间和聊天：聊天、快捷短语和正在下的棋，在房间开着的时候由房间保存；房间空了一段时间以后，这些都会删掉。聊天里的脏话会被打码，网址和联系方式发不出去。公开到房间列表的房间会显示房主的名字和头像，正在下的公开对局也会显示双方的名字、头像和棋盘。",
            en: "Rooms and chat: chat messages, quick phrases and the game in progress are kept by the room while it is open and deleted once it has been empty for a while. Rude words in chat are blotted out, and links or contact details can’t be sent. Rooms listed publicly show the host’s name and avatar, and public games in progress show both players’ names, avatars and the board.",
          }),
          t({
            zh: "意见反馈：你在「意见反馈」里写的内容（和附的图片）会保存下来，方便我们阅读和回复；你可以在「我的账户 · 设置」里一次删除全部反馈。",
            en: "Feedback: what you write in Feedback (and any pictures you attach) is kept so we can read it and reply. You can delete all of it in My account → Settings.",
          }),
        ],
      },
      {
        heading: t({ zh: "访问统计和安全", en: "Analytics and security" }),
        paragraphs: [
          t({
            zh: "Google Analytics：在 papergenerals.com 上，页面加载完以后会用 Google Analytics 4 统计访问量、看哪些页面有人用。它会设置 Cookie，Google 会收到你的 IP 地址和浏览器信息。管理后台不统计。",
            en: "Google Analytics: on papergenerals.com, once a page has loaded, we use Google Analytics 4 to count visits and see which pages are used. It sets cookies, and Google receives your IP address and browser details. The admin pages are not tracked.",
          }),
          t({
            zh: "Cloudflare Turnstile：注册、登录和发邮件的表单用 Cloudflare Turnstile 挡住机器人，它会检查你的浏览器（平时不用点，觉得可疑时才要点一下）。用 Google / GitHub 登录不经过它。",
            en: "Cloudflare Turnstile: the sign-up, login and email forms use Cloudflare Turnstile to stop bots; it checks your browser (usually without a click). Google and GitHub logins don’t go through it.",
          }),
          t({
            zh: "防滥用：为了挡住刷量和控制费用，服务器会按账号、游客和 IP 地址计数（有些计数只存 IP 的散列值，不存地址）。服务器日志会在 Cloudflare 保留一段时间，用来排查错误。",
            en: "Abuse limits: to stop spam and runaway costs, the server counts requests per account, guest and IP address (some counters keep only a hash of the IP, not the address). Server logs are kept at Cloudflare for a limited time to find errors.",
          }),
        ],
      },
      {
        heading: t({
          zh: "Cookie 和本地存储",
          en: "Cookies and local storage",
        }),
        paragraphs: [
          t({
            zh: "网站用到：登录 Cookie（登录后才有）、记住你选英文还是中文的语言 Cookie（一年）、Google Analytics 的 Cookie，以及上面说到的浏览器本地存储。没有广告 Cookie。",
            en: "The site uses a login cookie (only once you log in), a language cookie that remembers English or 中文 (one year), Google Analytics cookies, and the browser storage described above. There are no advertising cookies.",
          }),
        ],
      },
      {
        heading: t({
          zh: "存在哪里，谁会处理",
          en: "Where it is stored and who handles it",
        }),
        paragraphs: [
          t({
            zh: "网站运行在 Cloudflare 上：服务器（Workers）、数据库（D1）、图片（R2）、对局房间（Durable Objects）和发邮件（Cloudflare Email Service）都是 Cloudflare 的服务。Cloudflare 的机房遍布全球，所以你的数据可能在你所在的国家或地区以外处理。",
            en: "The site runs on Cloudflare: the server (Workers), the database (D1), pictures (R2), game rooms (Durable Objects) and our emails (Cloudflare Email Service). Cloudflare’s data centers are worldwide, so your data may be processed outside your country.",
          }),
          t({
            zh: "其他服务：Google（访问统计；你选 Google 登录时）、GitHub（你选 GitHub 登录时）、aihubmix（只在 AI 润色时）。我们不卖你的数据，网站上也没有广告。现在没有付费功能。",
            en: "Other services: Google (analytics, and login if you choose it), GitHub (login if you choose it) and aihubmix (only for AI touch-up). We don’t sell your data and the site shows no ads. There are no paid features at the moment.",
          }),
        ],
      },
      {
        heading: t({ zh: "小朋友", en: "Kids" }),
        paragraphs: [
          t({
            zh: "纸上谈兵是给小朋友和家长做的。小朋友不注册也能下棋、学棋、画棋子；和电脑下棋不用联网，也不用和别人聊天。如果你不满 13 岁（或者你所在地区规定的年龄），注册账号前请先问爸爸妈妈或监护人。房间里有聊天（会过滤脏话和联系方式），建议小朋友和认识的人一起下。",
            en: "Paper Generals is made for kids and families. Kids can play, learn and draw without an account, and playing the computer needs no internet and no chat. If you are under 13 (or under the age your country requires), please ask a parent or guardian before creating an account. Rooms have chat (rude words and contact details are filtered), so we suggest kids play with people they know.",
          }),
          t({
            zh: "家长如果发现孩子在这里留下了个人信息，写信到 york@papergenerals.com 告诉我们，我们会删除。",
            en: "If you are a parent and think your child has given us personal information, email york@papergenerals.com and we will delete it.",
          }),
        ],
      },
      {
        heading: t({ zh: "删除你的数据", en: "Deleting your data" }),
        paragraphs: [
          t({
            zh: "登录后打开「我的账户 · 设置」，点「删除账号」。这会永久删除你的账号、登录会话、绑定的 Google / GitHub 登录、保存的套装、同步的设置、AI 润色记录和你的反馈。",
            en: "Log in, open My account → Settings and choose Delete account. This permanently deletes your account, sign-in sessions, linked Google / GitHub logins, saved piece sets, synced settings, AI touch-up log and your feedback.",
          }),
          t({
            zh: "对局记录会留在对手的历史里（显示当时的名字），但不再和任何账号关联。你上传过的图片文件会和账号断开，可能在存储里再留一段时间，直到清理掉；想马上删除，可以写信到 york@papergenerals.com。",
            en: "Game records stay in your opponents’ history (with the name used in that game) but are no longer linked to any account. Picture files you uploaded are unlinked from your account and may stay in storage until they are cleaned up; email york@papergenerals.com if you want them removed sooner.",
          }),
          t({
            zh: "游客的数据在你自己的浏览器里：清除本网站的数据就删掉了。你随时可以在「我的账户」里改名字、头像和邮箱；想知道我们存了你的哪些信息，或者想删除某样东西，也可以写信到 york@papergenerals.com。",
            en: "Guest data lives in your browser: clear this site’s data to remove it. You can change your name, avatar and email in My account at any time; to ask what we keep about you or to have something deleted, email york@papergenerals.com.",
          }),
        ],
      },
      {
        heading: t({ zh: "联系我们", en: "Contact" }),
        paragraphs: [
          t({
            zh: "写信到 york@papergenerals.com：删除账号或数据、问我们存了你哪些信息、和孩子有关的问题，都可以发到这个邮箱。登录后也可以在网站的「意见反馈」里写给我们，或者在 GitHub（hehehai）、X（@York_981）上公开联系作者。",
            en: "Email us at york@papergenerals.com — to have your account or data deleted, to ask what we keep about you, or about anything to do with a child. You can also send a note from Feedback on the site (after logging in), or reach the maker publicly on GitHub (hehehai) or X (@York_981).",
          }),
        ],
        contact: true,
      },
      {
        heading: t({ zh: "这一页会更新", en: "Changes to this page" }),
        paragraphs: [
          t({
            zh: "网站开始收集新的信息、或者换了服务商时，我们会更新这一页和顶部的日期。",
            en: "If the site starts keeping something new or changes a service it uses, we update this page and the date at the top.",
          }),
        ],
      },
    ],
  },
} satisfies Dictionary;

export default privacyPageContent;
