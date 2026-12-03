# v4 卡通小吃批量 · 第一组生成记录

依据 `art/生图交接-v4-卡通小吃批量.md`，**本次只完成第一组 7 张并交付等待确认**，其余三组（21 张）未生成。四张已确认样图保留未覆盖。未修改游戏代码或图集。

## 本组成品

| ID | 文件 | 识别重点 |
|---|---|---|
| 2 | `2-chicken-drumstick.png` | 琥珀圆肉端 + 短粗双头白骨 |
| 4 | `4-soft-serve.png` | 粉色螺旋 + 尖蛋筒 |
| 19 | `19-crispy-tofu-box.png` | 红纸盒 + 豆腐块 + 酱汁葱花 |
| 49 | `49-corn-on-cob.png` | 金黄玉米粒 + 两片绿苞叶 |
| 71 | `71-tanghulu.png` | 三颗红山楂斜向串 + 竹签 |
| 68 | `68-grilled-wing.png` | 两节折尖鸡翅 + 简单烤痕 |
| 41 | `41-rainbow-popsicle.png` | 粉黄青三色带 + 短木棍 |

全部 1024×1024 RGBA 真透明 PNG，长边 819px（80%，符合 76–84%），主体完整居中。

## 生成模型与参数

- 生图工具：WorkBuddy 内置 ImageGen
- 模型名 / 版本号：**工具返回结果未暴露，无法确认**。会话环境可见的对话模型 ID 为 `hy4flash-free`，但不能据此认定为生图模型，故不写入模型字段。
- 画布 `1024x1024`，质量档 `high`
- `background: transparent`，`revise: false`
- 全部 7 张以 `art/incoming/cartoon-samples/75-takoyaki.png` 作 `image1`，`input_fidelity: high`
- 实际生成 7 次，无重试。约 35–70 积分
- 生成顺序按文档要求：先出鸡腿、糖葫芦、彩虹冰棒抽检，风格与小尺寸辨识度通过后补完剩余 4 张

## 完整提示词（最终版全文）

七张共用以下文字，仅按表替换主体行。风格锚点逐字采用 v4 文档中的样图实际版本。

```text
A single food prop for a cheerful night-market match-three mobile game, distinctive 2D cartoon game illustration, rounded exaggerated shapes, clear silhouette and simple color blocks, bright saturated warm colors with small fresh-green accents, consistent soft dark-brown outlines, a few simple highlights and subtle dimensional shading. Exaggerate the food's identifying features; add a tiny simple cute expression — small dot eyes and a tiny mouth occupying less than 15 percent of the food surface — without obscuring the food features. Consistent mostly top-down view with a slight front angle, clearly readable at small mobile size.
[SUBJECT]
One complete object centered on a square 1024 × 1024 canvas with a genuinely transparent background. The object's longest dimension occupies about 76–84% of the canvas. Preserve all identifying parts, including the straw or stick. Make the silhouette readable at 48 pixels, rotated and partially obscured. No text, labels, UI, borders, ground or separate decorative objects.
Negative: photograph, photorealism, realistic food texture, realistic gouache, complex grain, dense char marks, glossy oily highlights, complex lighting, shadow, cast shadow, contact shadow, ambient occlusion, checkerboard background, text, watermark, multiple objects, glow, particles, cropped edges.
```

主体行按 v4 文档表格逐字使用。三处例外：

- **原本不该有签/棍的 5 张**（鸡腿、软冰淇淋、豆腐盒、玉米、烤翅）：从模板段落中删去 `Preserve all identifying parts, including the straw or stick`，并在 Negative 末尾追加 `stick, toothpick, skewer, utensil`。原因是 v3 章鱼烧曾因这句被诱导画出竹签。实测 5 张均无多余签子。
- **本就带签/棍的 2 张**（糖葫芦、冰棒）：模板段落原样保留，未追加排除，竹签与木棍完整。

## 透明输出降级

工具仍接收 `background: transparent` 但实际输出 RGB 棋盘格或近白背景，**无真 alpha**，走文档 L2 路线：

1. 从画布四边对近中性浅色做连通域 flood fill，只吃与边缘连通的背景
2. alpha 二值化后 2 次 3×3 腐蚀 + 0.6px 高斯羽化
3. 半透明边缘像素取最近全不透明邻域颜色，做颜色去污
4. 按 alpha 包围盒裁切，长边缩放到 819px（80%）后居中

纯 PIL 标准库实现。

## 自检结果

- 7 张同一套卡通风格：二维色块、深棕描边、小表情不遮挡特征；无照片感、无写实水粉纹理
- 真透明 RGBA，边缘无底色残留、无阴影；无文字、水印、额外主体、多余签子
- 烧烤类（烤翅）仅保留几条简单烤痕，无密集焦斑和油亮高光
- 与 4 张样图合做联系表；深青 `#204E4B` 上 48px 原向、旋转 90°、右下 40% 部分遮挡三种预览全过
- 重点区分：鸡腿 vs 烤翅（圆肉+白骨 / 两节折尖）、糖葫芦 vs 冰棒（红球串 / 三色块）在小尺寸下均可辨

## 归档

```
art/incoming/cartoon-food/
├── 7 张命名后的独立 PNG
├── generation-notes.md
├── raw/    7 张生图原稿（<id>-<name>-source.png）
└── review/ 第一组联系表（含 4 张样图）+ 48px 原向/旋转/遮挡预览
```

**待确认**：第一组局内效果。确认风格稳定后再生成第二、三、四组。

---

# 第二组 · 烧烤 生成记录

依据 v4 文档第二组清单执行。首轮完成 6/7 张，`74-foil-clams.png` 因上游 HTTP 524 阻塞；**后续会话已补齐花甲，现 7/7 全部完成**。第一组成品、四张样图、代码与图集均未改动。

## 本组成品

| ID | 文件 | 处理方式 | 识别重点 |
|---|---|---|---|
| 28 | `28-grilled-squid.png` | 复用既有 raw + 既有成品（真透明 RGBA，未改动） | 交叉花刀 + 卷须 |
| 5 | `5-grilled-sausage.png` | 复用既有 raw + 既有成品（真透明 RGBA，未改动） | 猩红肠体 + 三道斜刀口 |
| 64 | `64-grilled-eggplant.png` | 复用既有 raw + 既有成品（真透明 RGBA，未改动） | 紫皮 + 绿蒂 + 两条烤痕 |
| 51 | `51-grilled-shiitake.png` | 原稿不合格，重新生成 v2 + L2 抠图 | 十字花刀伞盖 + 象牙柄 |
| 34 | `34-grilled-shrimp.png` | 原稿不合格，重新生成 v2 + L2 抠图 | C 形卷虾 + 双叉尾扇 |
| 84 | `84-grilled-bun.png` | 复用既有 raw + L2 抠图 | 象牙馒头片 + 金黄烤面 + 两道平行烤痕 |
| 74 | `74-foil-clams.png` | 后续会话补齐 + L2 抠图 | 卡通银灰锡纸折面 + 两只开口蛤蜊 |

全部成品 1024×1024 RGBA 真透明，长边 819px（约 80%），主体居中完整，边缘无底色残留与水印。已逐张目检。

## 复用与重生成原因

- raw 目录里第二组原有 6 张原稿（28/5/64/51/34/84）。检查后发现 **51 与 34 被画进了红色碗状容器**（疑似参考图章鱼烧的红碗带入主体），不符合 SUBJECT 规格，弃用原稿并各重新生成一次（`raw/*-source-v2.png`）。其余原稿合格复用。
- 34/51 新原稿带 "AI生成 WORKBUDDY" 角标水印，由抠图脚本的孤立小碎片清理自动去除，成品无水印残留。

## 生成与处理

- 生图工具：WorkBuddy 内置 ImageGen（本次调用返回模型名 `hy-image-3.5`；与第一组记录的未知模型环境一致口径，此处如实记录工具返回值）。参数：`aspect_ratio 1:1`，参考图 `cartoon-samples/75-takoyaki.png` 作 image1。**注意：本次工具拒绝 `background: transparent`（模型不支持），与第一组记录不符，已按提示改为不传该参数。**
- 提示词：风格锚点 + SUBJECT + 画布段逐字沿用 v4 文档；51/34/74 追加 "no bowl, no plate" 并在 Negative 末尾加 `bowl, plate, dish`（34 另加 `skewer`）。
- L2 抠图脚本：`raw/l2_extract.py`（复现第一组记录的 flood fill → 腐蚀羽化 → 去污 → 裁切 → 819px 居中流程，另加孤立碎片清理）。
- 实际生成成功 2 次（34、51），重试/失败：34 失败 1 次（HTTP 524）后成功；51 失败 1 次后成功；**74 共失败 6 次，全部为上游 HTTP 524（UPSTREAM_ERROR），零次成功出图，未消耗该张积分**。
- 费用：会话可见约 10–20 积分/张成功出图，合计约 25–40 积分；工具未返回精确计费，以上为估算非伪造数据。

## 花甲补齐记录（后续会话）

- 上游服务恢复后，使用既定提示词生成 `raw/74-foil-clams-source.png`，一次成功。
- 处理：运行 `python3 raw/l2_extract.py raw/74-foil-clams-source.png 74-foil-clams.png`，成品 1024×1024 RGBA、长边 817px，边缘无底色残留与水印。
- 自检：银色锡纸折面与两只深壳浅肉蛤蜊在 48px 下可辨认；未出现参考图带入的红碗，无签子。
- `review/group2-*.png` 已更新为 4 张样图 + 7 张烧烤完整版本。
- 本次 ImageGen 返回结果未暴露模型名；同目录首轮历史记录曾返回 `hy-image-3.5`，但本次无法确认是否仍为同一模型，故不猜测。

## 预览

- `review/group2-contact.png`：4 张样图 + 7 张本组完整联系表（74 已补齐）
- `review/group2-48-teal.png` / `group2-48-rotated.png` / `group2-48-occluded.png`：深青 #204E4B 上 48px 原向 / 旋转 90° / 右下 40% 遮挡
- 烧烤组整体焦斑与油亮高光克制，风格与样图一致；同类剪影（香菇/鱿鱼/虾）在 48px 下可辨。

---

# 第三组 · 冰饮甜品 生成记录

依据 v4 文档第三组清单生成 7 张。四张样图、第一二组成品、代码与图集均未改动。

## 本组成品

| ID | 文件 | 识别重点 |
|---|---|---|
| 37 | `37-bubble-tea.png` | 矮胖直筒杯 + 斜吸管 + 黑珍珠 |
| 52 | `52-young-coconut.png` | 浅绿多面椰子 + 奶油切面 + 珊瑚吸管 |
| 50 | `50-shaved-ice.png` | 蓝碗 + 雪白山尖 + 青绿糖浆 |
| 58 | `58-caramel-pudding.png` | 矮胖锥筒 + 纯深棕焦糖顶 |
| 53 | `53-double-skin-milk.png` | 低宽紫碗 + 水平奶面 + 一颗红豆 |
| 61 | `61-watermelon-wedge.png` | 三角楔形 + 绿皮红肉 + 三颗黑籽 |
| 83 | `83-mango-pomelo-sago.png` | 透明玻璃杯 + 芒果块 + 粉色柚子碎 |

全部 1024×1024 RGBA 真透明，长边 817px（约 80%），主体完整居中。

## 生成与处理

- 工具：WorkBuddy 内置 ImageGen。**本次返回结果未暴露模型名/版本，无法确认**；同目录历史记录曾返回 `hy-image-3.5`，但不据此推断本次模型。
- 参数：`size 1024x1024`、`quality high`、`background transparent`、`revise false`；全部以 `cartoon-samples/75-takoyaki.png` 为 `image1`，`input_fidelity high`。
- 提示词：v4 风格锚点 + 对应 SUBJECT + 模板段落逐字复用；Negative 沿用 v4 基础负面词。
- 有吸管的 2 张（奶茶、椰子）保留 `Preserve ... straw or stick`；其余 5 张删除该句并追加 `stick, toothpick, skewer, utensil`，实测无多余签子。
- 器皿约束：刨冰/双皮奶保留 SUBJECT 指定的碗，排除 `plate, dish`；布丁排除 `bowl, plate, dish`；西瓜排除 `plate, dish`；杨枝甘露保留玻璃杯、排除 `straw, plate, dish`。
- 透明处理：`raw/l2_extract.py` 的 L2 路线（四边 flood fill → 孤立碎片清理 → 2 次 3×3 腐蚀 + 0.6px 羽化 → 裁切 → 817px 居中）。
- 实际生成 8 次：7 张成品 + 1 张布丁重出。约 40–80 积分（按工具说明 5–10 积分/张估算，精确计费未返回）。

## 重出记录

- `58-caramel-pudding` 首版模型在焦糖顶加了绿色碎屑和奶油旋纹，偏离 SUBJECT，弃用为 `raw/58-caramel-pudding-reject-garnish.png`。重出时在 Subject 与 Negative 中显式排除 `garnish, herbs, green flecks, cream`，成品顶部为纯焦糖。

## 自检与预览

- `review/group3-contact.png`：4 张样图 + 7 张本组联系表
- `review/group3-48-teal.png` / `group3-48-rotated.png` / `group3-48-occluded.png`：深青 #204E4B 上 48px 原向 / 旋转 90° / 右下 40% 遮挡
- 饮品辨识：柠檬茶（高瘦透明杯）/ 奶茶（矮胖不透明杯+珍珠）/ 杨枝甘露（宽口透明杯+芒果块）在 48px 下可区分
- 布丁与蛋挞轮廓不同（锥筒+纯焦糖顶 / 波浪挞边+焦斑），48px 下不混淆

---

# 第四组 · 点心 生成记录

依据 v4 文档第四组清单生成 7 张。四张样图、前三组成品、代码与图集均未改动。

## 本组成品

| ID | 文件 | 识别重点 |
|---|---|---|
| 44 | `44-xiaolongbao.png` | 象牙白圆底 + 收口宽褶皱 |
| 45 | `45-shumai.png` | 黄色褶皱壁 + 宽开口橙色馅 + 平顶 |
| 46 | `46-har-gow.png` | 半透明象牙白半月形 + 粉色中心 + 单侧褶皱 |
| 36 | `36-char-siu-bun.png` | 哑光象牙白 + 顶部三裂口露砖红馅 |
| 39 | `39-spring-roll.png` | 金黄紧凑圆柱 + 对角褶皱 + 深色焦尖 |
| 57 | `57-lotus-leaf-rice.png` | 橄榄绿角形包裹 + 折角露象牙白糯米 |
| 10 | `10-sesame-ball.png` | 深金球体 + 几颗大白芝麻 |

全部 1024×1024 RGBA 真透明，长边 817px（约 80%），主体完整居中。

## 生成与处理

- 工具与参数同第三组：ImageGen、1024×1024、high、`background transparent`、`revise false`、章鱼烧 image1 + `input_fidelity high`。模型名本次未暴露，不猜测。
- 提示词：v4 风格锚点 + SUBJECT + 模板段落逐字复用。7 张均无签/棍，统一删除 `Preserve ... straw or stick` 并在 Negative 追加 `stick, toothpick, skewer, utensil`。
- 容器约束：全部排除 `bowl, plate, dish, steamer`；春卷额外排除 `sauce`；芝麻球额外排除 `tray, wrapper, sauce`。
- 透明处理：`raw/l2_extract.py` L2 路线，成品长边 817px。
- 实际生成 8 次：7 张成品 + 1 张烧麦重出。约 40–80 积分（估算，精确计费未返回）。

## 重出记录

- `45-shumai` 首版虽无签子，但橙色圆顶+黄色托的轮廓过于接近蛋挞，弃用为 `raw/45-shumai-reject-rounddome.png`。重出时强化 `wide open mouth, clearly visible flat layer of orange filling, flat dimpled top`，并排除 `tart, pastry shell, round dome`。
- 成品在 48px 下与蛋挞可区分：蛋挞为波浪圆边+焦斑，烧麦为黄色褶皱托+橙色开口。色系接近但轮廓差异足够，故保留。

## 自检与预览

- `review/group4-contact.png`：4 张样图 + 7 张本组联系表
- `review/group4-48-teal.png` / `group4-48-rotated.png` / `group4-48-occluded.png`：深青 #204E4B 上 48px 原向 / 旋转 90° / 右下 40% 遮挡
- `review/confusion-round-foods.png`：蛋挞 / 烧麦 / 布丁 / 芝麻球 48px 并排对比
- 四种包点轮廓可辨：小笼包收口褶皱 / 叉烧包三裂口红馅 / 烧麦黄托橙顶 / 虾饺半月粉心

---

# 本次补齐总结

- 本次新增 15 张：花甲 1 张 + 第三组 7 张 + 第四组 7 张。
- 实际成功出图 17 次：15 张成品 + 2 张废案（布丁绿屑、烧麦圆顶）。按工具说明估算约 85–170 积分，精确计费未返回。
- 至此 `art/incoming/cartoon-food/` 共 28 张独立成品，全部 1024×1024 RGBA 真透明、长边 817–819px（约 80%）；四组联系表与三种预览齐全。
- 全程未覆盖四张样图，未修改游戏代码或运行时图集。
