# 素材接入规范

角色性格、外形锚点、台词和动作分镜见[角色与动作手册](character-guide.md)。

新动作以角色定稿、动作分镜及关键姿势为源。直接调用生图模型画姿势，再压成运行用的透明 PNG。 [PNG 动作图集流程](png-spritesheet.md)

## 运行素材

| 资源 | 位置与加载方式 |
| --- | --- |
| Feed 待机和浅海背景 | 主包的 [深深待机](../douyin-interact-content/assets/animations/xiaojing/idle.png) 与 [浅海背景](../douyin-interact-content/assets/backgrounds/shallow-sea.jpg)（887 × 1774）。深深待机为 8 帧透明 PNG，逻辑格 563 × 640，裁边后实际格 458 × 565，沿用 8 fps 配置，Feed 和详情共用 |
| 详情背景与头像 | [窗边背景](../douyin-interact-content/detail/assets/backgrounds/sunlit-window.jpg)（887 × 1774）和[头像缩略图](../douyin-interact-content/detail/assets/thumbnails/)随详情加载 |
| 大鲸鱼原画版 | [原画分包](../douyin-interact-content/pet-xiaojing-original/assets/animations/)包含 21 条交互图集和 640 档待机。原画待机和「窗边小憩」共用 24 帧透明 PNG，逻辑格 363 × 640，裁边后实际格 353 × 630，采用 6 fps 配置。「元气挥手」从原始分镜重切为 8 帧，逻辑格 480 × 640，裁边后实际格 412 × 627 |
| 深深与花嫁蕾姆 | [深深动作](../douyin-interact-content/pet-xiaojing/assets/animations/)与 [蕾姆图集](../douyin-interact-content/pet-rem/assets/animations/)按角色加载。深深有 25 套 320 × 364 的常用动作，花嫁蕾姆有 26 套 288 × 384 的常用动作 |
| 深深配音 | [84 条 MP3](../douyin-interact-content/pet-xiaojing/assets/voice/)随深深分包加载，使用音色 `S_eytl9nxj2`。 [详情台词映射](../douyin-interact-content/detail/dy-web-chunks/shenshen-voice.js)登记字幕对应的文件与时长 |
| 鲸鱼原画配音 | [84 条 MP3](../douyin-interact-content/pet-xiaojing-original/assets/voice/)随原画分包加载，使用音色 `S_VEdh9nxj2`。 [详情台词映射](../douyin-interact-content/detail/dy-web-chunks/whale-original-voice.js)登记字幕对应的文件与时长 |
| 哒哒 | [独立分包](../douyin-interact-content/pet-xiaojing-dada/assets/animations/)包含透明待机立绘和偏头听水、护住小鲸、害羞轻笑、掩袖打哈欠四套动作。动作每套 6 帧，每格 377 × 512。 [B 站原帖](https://www.bilibili.com/opus/1234477753856688168) |
| 动作配置 | [动作清单](../douyin-interact-content/detail/dy-web-chunks/pose-atlases.js)集中登记动作 ID、名称、分类、格数和播放时序。演出图集在点选后解码，播放完成后释放 |

运行资源按用途放入 `assets/animations/`、`assets/backgrounds/` 和 `assets/thumbnails/`。角色分包沿用现有标识。每个动作文件用小写英文和连字符命名，名称与动作 ID 不同时由动作清单的 `file` 字段关联。

旧桌面动作的参考与源视频位于独立桌面仓库。小站的制作、打包与运行只读取本仓库的角色参考和 PNG 图集。 [桌面插件仓库](https://github.com/zhuba-Ahhh/dsh-pet)

## 龙娘

### Q 版

[运行图集](../douyin-interact-content/pet-white-dragon/assets/animations/)共 15 条。豆包 Seedream 5.5 新增了走路、提起悬空、摸头护角、疑惑歪头、犯困哈欠、舒展双翼、翻看星图和喝茶。每格 352 × 416，脚底基线为第 397 像素行。选中龙娘后加载独立分包，专用演出图集点选后解码。 [角色设定](character-guide.md#chatgpt-龙娘)

### 原画

从 [02 号成年白龙娘正面原图](character-art/white-dragon-original-reference.png)保留白裙、鳞尾和双翼比例。原画待机、走路、提起悬空、接住星点、护角、舒展双翼、翻看星图和害羞各有一张透明 PNG 图集。常规每格 396 × 540，展翼为 466 × 540，给翼尖留出空间。选择「原画」时加载独立分包。 [运行图集](../douyin-interact-content/pet-white-dragon-original/assets/animations/)

## Claude 娘

### Q 版

从 11 号设定衍生 [Q 版定稿](character-art/claude-chibi-reference.png)，保留铜橙头发、菊花饰、披肩和纹章书。读书待机、抱书走路、提起护书、夹书签、合书轻笑、认真批注、害羞遮脸和归还浮页各有一张透明 PNG 图集，每格 320 × 384。 [运行图集](../douyin-interact-content/pet-claude/assets/animations/) · [角色设定](character-guide.md#claude)

### 原画

沿用 [11 号持书立绘](character-art/claude-original-reference.jpg)的长裙、披肩、菊花饰和铜橙长发。待机、抱书缓步、提起护书、夹书签、合书轻笑、认真批注、整理领结和归还浮页各有一张透明 PNG 图集。常规每格 342 × 540，归还浮页为 460 × 540，给纸页留出空间。原画分包在选择该形象时加载。 [运行图集](../douyin-interact-content/pet-claude-original/assets/animations/)

## 新资源的交付要求

| 资源 | 接入时需要的信息 | 检查项 |
| --- | --- | --- |
| 形象参考与缩略图 | 角色、形象、参考来源，Q 版与真人写实版共用的身份特征 | 小尺寸下仍可认出同一角色，脚底和点击区域按同一显示基线对齐 |
| 动作图集 | 透明 PNG、帧尺寸、帧数、列数、各帧起点时间、总时长和循环方式 | 核对动作及道具、透明边缘、脚底基线、首尾衔接 |
| 台词与 TTS | 角色、事件、台词 ID、字幕文本、音色和语音文件 | 文本与语音一一对应，检查静音、打断与字幕回落 |
| BGM | 音频文件、循环方式、使用场景和来源 | 循环点衔接自然，配音可听清，退出和切后台后能停止或暂停 |

接入小站包前，在角色配置中登记图集和动作，验证动作点选、循环与切换。模型原图和分镜放制作目录，运行包只带图集与配置。

## 来源与授权

- **ai-chan-sheets** 是新角色外形、三视图、表情、服装与道具的首要参考。本地放在 `pet` 的父目录，与 `pet` 同级。图鉴有 19 个条目、20 套主设定板，另有 Grok 变体。按编号查看 `设定图/` 内的预览、分区图及原像素切片，用 `参考原图/` 核对原可见细节。侧背面、表情或遮挡处可能含作者推定。 [图鉴](https://github.com/lmy414/ai-chan-sheets#角色图鉴)
- **授权随条目核对**。图集补全部分采用 CC BY-NC-SA 4.0，原作许可单独记录。12 系列冬装、13 号 GPT Q 版、14 号 DeepSeek 工作服等原作者或授权待确认。首版 GPT Q 版从 02 号白龙娘设定衍生。AI-Fanworks 保留为作画流程和提示词的辅助资料。 [图集授权记录](https://github.com/lmy414/ai-chan-sheets/blob/main/版权与授权.md) · [AI-Fanworks 提示词说明](https://github.com/ApprenTice-Von/AI-Fanworks/tree/main/ApprenTice#授权说明)
- **现有小鲸**源自动画项目 PC2005-cloud/dsh-pet。原型「溟月」出自 B 站 @上善无形，女仆鲸鱼娘由 @ZipZipPipe 设计，按 CC BY-NC-SA 4.0 使用。 [原始项目](https://github.com/PC2005-cloud/dsh-pet#许可) · [@上善无形](https://space.bilibili.com/4456176) · [@ZipZipPipe](https://space.bilibili.com/4168597)
- **Noto Sans SC** 字体许可随包提供。 [OFL-NotoSansSC.txt](../douyin-interact-content/fonts/OFL-NotoSansSC.txt)
