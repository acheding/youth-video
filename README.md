# 人不能同时拥有青春和对青春的感受

一支用 [Remotion](https://www.remotion.dev/) 制作的 68 秒短片（1920×1080，30fps）。

▶ 成片：[out/youth.mp4](out/youth.mp4)

## 分镜

| 时间 | 文案 |
|---|---|
| 0–7s | 那时候，夏天很长，长得像永远不会结束。 |
| 7–14s | 我们总嫌日子太慢，盼着快一点长大。 |
| 14–20s | 身在其中的人，从来不知道自己身在其中。 |
| 20–27s | 后来，17 → 27 岁，我们终于长大了。 |
| 27–36s | 某个平常的傍晚，一首旧歌、一阵风、一股晒过的被子味，忽然就被击中了。 |
| 36–43s | 原来，那就是青春。可那时候，我们正忙着长大。 |
| 43–54s | 人不能同时拥有青春，和对青春的感受。 |
| 54–64s | 所以，如果此刻的你，正觉得日子漫长——那么，你大概正在青春里。 |
| 64–68s | 多年以后，你会想念今天。 |

画面全部由代码生成：冷暖情绪曲线、光束与漂浮灰尘、胶片颗粒、宝丽来显影；配乐由 `scripts/make-audio.mjs` 纯合成（钢琴拨弦 + pad + 混响 + 黑胶底噪）。

## 使用

```bash
npm install
npm run studio    # 预览 / 调整
npm run audio     # 重新生成配乐 public/ambient.wav
npm run render    # 渲染到 out/youth.mp4
```

字体使用系统中的 Noto Serif SC（宋体）与楷体，渲染机器需安装对应字体。

如果项目路径过长（Windows 下超过 260 字符），Remotion 自带的 headless Chrome 可能无法启动，可以把浏览器复制到短路径，并设置环境变量 `REMOTION_BROWSER` 指向它（见 `remotion.config.ts`）。

## 结构

- `src/scenes.tsx` — 九个场景的文案与动画
- `src/Youth.tsx` — 时间轴
- `src/Atmosphere.tsx` — 背景、光、灰尘、颗粒、暗角、情绪曲线
- `src/ui.tsx` — 逐字浮现文字、场景淡入淡出
