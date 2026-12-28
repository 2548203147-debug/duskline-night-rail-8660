# 暮岭夜车 / Duskline

下载后解压。用近期 Chromium 直接打开根目录 index.html，断网可用，无须服务器、账号或安装依赖。所有金额仅供模拟。时钟从 9 月 18 日 20:30 开始，只在点按时间按钮时前进。刷新会清空历史，需要保存时先下载模拟记录。

Open index.html locally and choose EN. Check the default B2 and B3, then switch to Sep 19. The last leg is sold out. Choosing Pine Cape as the destination opens 14 berths. Reset the demo before the next check. Hold the default trip, confirm the demo ticket, change it to Sep 20 and switch A3 to A2. Review the ¥24 difference before confirmation. No payment or personal information is involved.

## 建议逐条复验

1. 初始全程 9 铺可用，一位成人一位儿童默认分到 B3 和 B2，总额 325。取消 B2 后改选 D1，两个包厢各一人，不符合同行条件。点自动选铺恢复。改为两大两小应选中 D 的四个铺，总额 650。
2. 点击第二晚 9/19。全程售罄，点区间占用图可在最后一列看到每铺都有预占。把下车站改为松岬，余 14 铺，总额 254。上车站再选夜渡，注意该班实际在 9 月 20 日 01:26 上车。
3. 确认重置。点保留铺位，截止 20:40。推进 5 分钟仍可确认，再推进 5 分钟自动释放。重新保留并确认模拟出票，得到 DL-001。
4. 选择改签，切到 9/20，取消 A3，选 A2。两个下铺需 349，差额 +24。先试返回选铺并退出改签，原票 325 仍在。再次改签，确认后单号不变，行程变为 9/20 出发。
5. 取消车票先点保留原票，确认无修改，再次取消并确认。下载记录，三次金额为 +325、+24、−349，净额为 0。
6. 另行重置，马上确认默认票，然后点五次 +5 分至 20:55。改至 9/20，保留到 21:00 就会受原票限制。推进 5 分钟后原票仍在，不能改退。此时第一班枫庭停售，后续站仍可能上车。
7. 另行重置，单成人选枫庭到星野的 D1 并出票。新订星野到澄湖，D1 仍可用。也出票后查温泉谷至夜渡，D1 被占。取消第一张只归还前两段。

## 出题与工程

题面 BRIEF.md 和 input 下的夜车输入、字典可单独使用。RUBRIC.md 为判定表，VERIFICATION.md 记录验收路径和结果，SOURCES.md 追溯素材和授权。参考实现分为 src/berths.js 库存与出票逻辑、src/counter.js 页面操作、src/carriage.html 结构、src/coach.css 布局和 src/scenery.cjs 程序绘图。

解压目录内使用 Node.js 24。无参数构建将上述内容与输入打包为根目录入口。--check 只比对，测试使用 Node 内置模块。

```sh
node build.cjs --check
node tests/check.cjs
node build.cjs
node build.cjs --check
node tests/check.cjs
```

本地模拟只管理当前页面的单一窗口。没有真实车票、支付、跨设备同步或多人并发锁。
