# PNG 动作图集流程

小站动作以**角色立绘和动作分镜**为输入。直接生成动作的关键姿势，再切格、对齐脚底、压成透明 PNG。大鲸鱼原画版的新动作用豆包 Seedream 5.5 生成原生透明图。帧数和各帧停留时间随动作配置。

## 准备参考和分镜

- 大鲸鱼原画版用[原画定稿](character-art/deepseek-original.png)，喔鲸鲸 Q 版用[喔鲸鲸定稿](character-art/xiaojing-chibi-reference.png)。花嫁蕾姆用[蕾姆定稿](character-art/rem-bridal-reference.png)。龙娘原画用 [02 号正面原图](character-art/white-dragon-original-reference.png)，Claude 娘分别用 [Q 版定稿](character-art/claude-chibi-reference.png)和 [11 号持书立绘](character-art/claude-original-reference.jpg)。其他形象从[角色与动作手册](character-guide.md)选取对应参考。
- 给每条动作写起势、主动作、收势。指定持有什么道具、在哪一帧出现和收起。循环动作的尾帧要自然接回首帧。
- 短表情可用 6 帧，手势可用 8 帧，步态、转身等需要更多过渡时用 12 帧或更多。按动作指定列数与行数。用下方模板生成，保留角色设定、每帧位置和动作描述。

```text
参考图是唯一的角色外形依据。为同一角色画「<动作名>」的 <帧数> 个关键姿势。
<列数> 列 × <行数> 行，等大的正方形格，按从左到右、从上到下播放。
动作顺序：<起势> → <主要动作及道具变化> → <收势或循环衔接>。
每格只有同一只角色，保持头身比、服装、朝向和构图比例，固定镜头。
除动作需要外，脚底落在同一水平线上。发梢和道具四周要留空，避免跨格。
实际透明 alpha。画面只画角色和动作所需的道具；无网格、文字、底色、水印。
```

## 切格与导出

导出原图为带 alpha 的 PNG。先逐格检查形象一致、道具完整、顺序无误。角色或道具跨格、缺帧、打乱顺序时重生图。

在隔离的 Python 环境安装 `Pillow==12.1.0` 与 `imagequant==1.1.6` 后，从仓库根目录执行：

```sh
python scripts/pack-pose-sheet.py /tmp/model-pose.png /tmp/juggle.png \
  --pet xiaojing --holds 300 140 150 160 150 180 380 500
```

脚本输出 `juggle.png` 和 `juggle.json`。大鲸鱼原画版的新图集每格 288 × 384，为侧身、发梢和尾巴留出空间。脚本默认给喔鲸鲸 Q 版导出 160 × 182、花嫁蕾姆导出 144 × 192、龙娘 Q 版导出 352 × 416、龙娘原画导出 396 × 540、Claude 娘 Q 版导出 320 × 384、原画导出 342 × 540。已接入的高清常用动作从原始分镜重切，喔鲸鲸 Q 版为 320 × 364，花嫁蕾姆为 288 × 384。整段共用裁切范围和缩放值。用 `--grid 3 2` 或 `--grid 4 3` 设置格子排布，省略时为 4 列 × 2 行。`--holds` 按帧顺序提供毫秒值，与格数一一对应。循环动作加 `--loop`。

哒哒用 `--pet xiaojing-dada --grid 3 2` 导出，每格 377 × 512，与待机立绘共用脚底锚点。四套动作的起势和收势都回到待机姿势。

## 接入与验收

1. 将 PNG 放进对应角色分包的 `assets/animations/`，使用小写英文和连字符描述动作，例如 `juggle-three-balls.png`。待机的取帧参数放在 Feed 和详情共用的 `PETS` 配置中，其他动作写入[详情动作清单](../douyin-interact-content/detail/dy-web-chunks/pose-atlases.js)。分包中只放运行需要的 PNG。新增演出用去掉扩展名的文件名作为动作 ID，例如 `juggle-three-balls`，台词也使用该 ID。替换已有图集时沿用动作 ID，文件名与 ID 有差异时填写 `file`（含扩展名）。
2. 在模拟器里检查浅海、窗边和透明背景。核对白色头饰、围裙和袜子、首尾姿势、脚底位置、道具和动作结束后回到待机。
3. 按[打包和验收](implementation.md#5-打包和验收)导出 ZIP。打包时会无损压缩图集。运行包只放图集与配置，生图原图和分镜留在制作目录。ZIP 上限为 50 MB，逐角色查看分包体积。
