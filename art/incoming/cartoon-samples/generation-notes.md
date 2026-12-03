# v3 卡通风格样图 · 生成记录

依据 `art/生图交接-v3-卡通样图.md` 生成 4 张样图，供画风与辨识度确认。**确认前未批量生成其他素材，未修改游戏代码或图集。**旧版 v1/v2 水粉章鱼烧未作参考。

## 成品

| ID | 文件 | 说明 |
|---|---|---|
| 75 | `75-takoyaki.png` | 圆形章鱼烧、红纸托、奶油酱线、绿碎屑 |
| 1 | `1-lemon-tea.png` | 高瘦杯、大柠檬片、粗绿吸管、无珍珠 |
| 18 | `18-grilled-skewer.png` | 斜向竹签、方形烤肉块、绿葱段 |
| 80 | `80-egg-tart.png` | 圆形波浪挞边、金黄内馅、两个焦斑 |

全部 1024×1024 RGBA 真透明 PNG，长边 819px（80%，符合 76–84%），主体完整居中。

## 生成模型与参数

- 生图工具：WorkBuddy 内置 ImageGen
- 模型名 / 版本号：**工具返回结果未暴露，无法确认**。会话环境可见的对话模型 ID 为 `hy4flash-free`，但不能据此认定为生图模型，故不写入模型字段。
- 画布 `1024x1024`，质量档 `high`
- `background: transparent`，`revise: false`
- 75 首张无参考图；其余 3 张以通过自检的 `75-takoyaki.png` 作 `image1`，`input_fidelity: high`
- 实际生成 6 次：章鱼烧 3 版（2 版废弃）+ 其余 3 张。约 30–60 积分

## 完整提示词（最终版全文）

四张共用以下文字，仅按表替换主体行：

```text
A single food prop for a cheerful night-market match-three mobile game, distinctive 2D cartoon game illustration, rounded exaggerated shapes, clear silhouette and simple color blocks, bright saturated warm colors with small fresh-green accents, consistent soft dark-brown outlines, a few simple highlights and subtle dimensional shading. Exaggerate the food's identifying features; add a tiny simple cute expression — small dot eyes and a tiny mouth occupying less than 15 percent of the food surface — without obscuring the food features. Consistent mostly top-down view with a slight front angle, clearly readable at small mobile size.
[SUBJECT]
One complete object centered on a square 1024 × 1024 canvas with a genuinely transparent background. The object's longest dimension occupies about 76–84% of the canvas. Preserve all identifying parts, including the straw or stick. Make the silhouette readable at 48 pixels, rotated and partially obscured. No text, labels, UI, borders, ground or separate decorative objects.
Negative: photograph, photorealism, realistic food texture, realistic gouache, oil paint texture, complex grain, dirt, complex lighting, shadow, cast shadow, contact shadow, ambient occlusion, checkerboard background, text, watermark, multiple objects, glow, visual effects.
```

主体行：

```text
75: One plump round takoyaki ball in a low red paper cradle, with a bold cream zigzag and a few green flakes. NO stick, NO toothpick, NO skewer — the takoyaki sits only in its paper cradle.
1:  One tall narrow cup of golden lemon tea with one large yellow lemon slice facing the viewer, a pale lid and a thick green straw; no pearls.
18: One diagonal bamboo skewer with four chunky squared grilled meat pieces and one green scallion segment; visible sturdy stick.
80: One round egg tart with a smooth golden custard center, two simple toasted spots and a thick scalloped pastry rim.
```

章鱼烧主体行额外加了排除签子的约束，Negative 段末尾也追加了 `stick, toothpick, skewer, utensil, large face, big cartoon face`。

## 风格锚点变更说明

v3 风格锚点按文档逐字复用，与 v1/v2 的写实水粉方向完全不同。这是全项目的**新锚点**，后续卡通素材须逐字沿用本节文字；若修改，需同步所有后续交接文档。

## 透明输出降级

工具仍接收 `background: transparent` 但实际输出 RGB 棋盘格或近白背景，**无真 alpha**，走文档 L2 路线：

1. 从画布四边对近中性浅色做连通域 flood fill，只吃与边缘连通的背景
2. alpha 二值化后 2 次 3×3 腐蚀 + 0.6px 高斯羽化
3. 半透明边缘像素取最近全不透明邻域颜色，做颜色去污
4. 按 alpha 包围盒裁切，长边缩放到 819px（80%）后居中

纯 PIL 标准库实现。

## 自检结果

- 4 张同一套卡通风格：二维色块、深棕描边、小表情不遮挡特征，无照片感或写实水粉纹理
- 真透明 RGBA，边缘无底色残留、无阴影；无文字、水印、额外主体
- 48px 原向、旋转 90°、右下角 40% 部分遮挡三种预览下均可辨认；章鱼烧与蛋挞不混淆
- 四张描边、视角、色彩统一。烤串肉块的焦痕纹理比其余三张略写实，但烧烤类本身合理，作为样图交用户确认

## 归档

`raw/` 下保留 4 张通过版的生图原稿，另含 2 张章鱼烧废弃稿：`75-takoyaki-reject-stick.png`（模型自作主张加了竹签）、`75-takoyaki-reject-bigface.png`（表情画得过大，遮挡主体特征）。

`review/` 下含联系表、48px 原向 / 旋转 / 遮挡三种预览。
