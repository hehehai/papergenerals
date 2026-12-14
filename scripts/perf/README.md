# 首页真机复测（`#pg-perf`，手动、单次）

只在包含测量模式的构建上使用。**合并并确认正式发布后**才能用 `https://papergenerals.com` 采正式环境样本；本地预览不代表线上网络。此页是操作步骤，不是真机成绩或群体监测。

## 设备与连接

| 分开采样                           | 要核对的内容                                       |
| ---------------------------------- | -------------------------------------------------- |
| Android 手机 Chrome、iPhone Safari | 竖屏首屏，滚到棋盘，单指切换棋种                   |
| Android 平板 Chrome、iPad Safari   | 竖屏和横屏各跑一组，核对棋盘边缘、驹台、按钮命中   |
| 已知入门 GPU 的实体设备            | 额外覆盖低端机，观察加载、切换卡顿、黑屏及实际画质 |

仅使用获授权的测试设备和临时隔离浏览器环境，不登录、不清个人数据。用设备规格和本机图形诊断另行核对硬件加速，无法确认则留未知。**CLI 标签是自报，不是硬件证明**；低画质不证明 GPU 低端。桌面模拟、限速、SwiftShader 都不能代替真机。不要附 UA、序列号、GPU 原始字符串、账号或整页截图。

- Android 本地预览：在已构建的隔离工作区运行 `pnpm --filter web exec vite preview --host 127.0.0.1 --port 4173 --strictPort`。只接一台获授权的 USB 调试设备，另开终端执行 `adb -d reverse --no-rebind tcp:4173 tcp:4173`，手机从 `http://127.0.0.1:4173` 打开。冲突即停；仅成功新建后才用 `adb -d reverse --remove tcp:4173` 清理，停止自己的预览并撤销临时调试授权。
- iPhone/iPad 优先等正式发布后直接用 Safari。Mac 的 USB Web Inspector 不是端口转发。**不要将预览绑定到局域网、开放公网隧道或绕过证书错误。**

## 每次采样

1. 固定网络、方向、默认缩放与画质；关调试器，设备不过热。从新标签直接打开 `/#pg-perf`、`/zh#pg-perf` 或 `/ja#pg-perf`（无查询参数，不用内嵌页或站内跳转）。每语种独立会话；冷开用全新临时环境，热开待首访缓存稳定后在同环境新标签再次直接打开同一地址。不能保证冷/热时不标。建议每种条件各 ≥5 次，比较版本时交替跑。
2. 保持前台，不跳页。先看首屏标题、菜单和文字，等布局稳定；若棋盘在折页下，**滑到棋盘完整可见**。核对无加载提示、空白、缺子、缺贴图、裁切或缩小；日语开局检查 40 枚将棋及驹台。与同设备、方向、画质的基线比图，验图另跑，不在计时中录屏。
3. 等默认棋盘完整、页面加载结束并空闲后，用手指点下方另一棋种，再点回原棋种，每次等切换结束。确认一次触摸切一次、选中态和棋面同步、还能正常滚动。等至少一秒，到页底点 **PG Perf** 冻结本次报告；点复制 JSON（或手动全选复制），在仓库外每次单独存一个 `.json` 文件。隐藏页面、跳转或关闭会清空。未出棋盘也记录缺项；完全无报告的失败次数、视觉及触控异常须另记，不能只报成功样本。

## 本机汇总（Node 24，无依赖、无联网、无上传）

```sh
# 一个条件一批；接收单份 JSON、JSON 数组或每行一份的 NDJSON。无文件参数时读 stdin。
node scripts/perf/summarize.mjs --device android-phone --gpu low-end --target preview --cache cold /path/to/cold/*.json
node scripts/perf/summarize.mjs < runs.ndjson
node --test scripts/perf/summarize.test.mjs  # 仅合成数据
```

标签均可省略（`unknown`）：`device` 为 `android-phone/android-tablet/iphone/ipad/desktop/emulated`，`gpu` 为 `hardware/low-end/software`，`target` 为 `preview/production`，`cache` 为 `cold/warm`。混合设备文件可将每条原报告包到 `report` 字段，在同级加上述标签，此时不传命令行标签。同类不同机器、浏览器版本、网络和方向应分批跑。

CLI 仅输出白名单字段，格式错误整批失败；按人工标签、构建、语言、棋种和首次完整提交的渲染方式与实际画质分组。每次导航只保存一次。`runs` 为报告数，不是用户数。每指标列有效 `n`、`missing`、中位数和 p75（升序第 ⌈0.75n⌉ 个），不支持或未观测的 `null` 不补零。构建未知或样本不足不下回归结论。

- `ttfbMs/fcpMs/lcpMs` 从导航开始计，`cls` 无单位。`boardVisibleMs/boardReadyMs` 是棋盘可见与完整提交时间；`visibleToReadyMs` 为逐次相减再汇总，排除滑到棋盘前的等待。提交不保证屏幕实际呈现，仍须验图。
- `interactionMaxMs` 是本次可观测交互中最大的 Event Timing 事件耗时（请求阈值 16 ms；早期事件可能漏记），**不是 INP**。`rafMaxMs` 是可信 `pointerup/keydown` 到下一次动画帧回调的最大间隔，不代表绘制完成，不能混入前者。
