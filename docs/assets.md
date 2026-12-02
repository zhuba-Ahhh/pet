# 素材接入规范

角色性格、外形锚点、台词和动作分镜见[角色与动作手册](character-guide.md)。

角色比例、生成动作和编码交付见 [WebP 动作图集流程](webp-spritesheet.md)。

## 现有素材

小鲸 Q 版的 114 条和花嫁蕾姆的 75 条桌面版动作均已迁入[详情分包](../douyin-interact-content/detail/assets/anim/)。其中 44 条沿用原 PNG 和逐条 JSON 配置，首批 8 条演出保留逐条 JSON，本轮新增的 137 条演出统一登记在[动作清单](../douyin-interact-content/detail/dy-web-chunks/desktop-shows.js)，每条记录动作 ID、显示名、分类、帧数和原 WebM 文件名。Feed 主包只带角色的[大鲸鱼待机 PNG](../douyin-interact-content/assets/anim/xiaojing-original/idle.png)。

| 宠物 | 原始 WebM 所在位置 |
| --- | --- |
| 小鲸 | `dsh-pet/assets/webm/` |
| 花嫁蕾姆 | `output/rem-bridal-final/pet/rem-bridal-animation/` |

上述路径位于桌面插件仓库。小站产物内自带运行资源，可独立导入。 [dsh-pet](https://github.com/zhuba-Ahhh/dsh-pet)

迁移用 `libvpx-vp9` 保留 alpha，缩放前预乘透明度，再以 144 色带透明通道的索引 PNG 打包。演出图集统一为 5 fps、8 列，新增动作每格 256 × 144，首批 8 条每格 288 × 162。图集保留 640 × 360 源构图，按角色原来的裁切基线对齐。点选后才解码，播完释放。

重建时，在隔离的 Python 环境安装 `Pillow==12.1.0` 与 `imagequant==1.1.6`，系统需有带 `libvpx-vp9` 的 FFmpeg。在仓库根目录执行以下命令，指定一个尚未创建的输出目录。

```sh
OMP_NUM_THREADS=1 python scripts/import-desktop-actions.py --desktop ../dsh-pet --out /tmp/pet-desktop-export
```

将输出的 `anim/` 内容合入 `douyin-interact-content/detail/assets/anim/`，将 `desktop-shows.js` 放入详情分包的 `dy-web-chunks/`。校验分包压缩体积、透明边缘和动作收尾。

## 新资源的交付要求

| 资源 | 接入时需要的信息 | 检查项 |
| --- | --- | --- |
| 形象参考与缩略图 | 角色、形象、参考来源，Q 版与真人写实版共用的身份特征 | 小尺寸下仍可认出同一角色，脚底和点击区域按同一显示基线对齐 |
| 逐帧 PNG | 有序的透明 PNG、帧率、是否循环 | 各帧画布与锚点一致，检查缺帧及循环首尾衔接 |
| 雪碧图 | 透明 WebP 或 PNG、帧尺寸、帧数、列数、帧率、是否循环和脚底锚点 | 核对每帧尺寸及图集边界。新图集按行排列，旧横排图集使用原取帧配置 |
| 动作视频 | MP4、时长、首帧图、动作 ID、背景和原声信息 | 首轮用 H.264、`yuv420p` 做兼容性基线，实机验证解码和回到待机。需透明展示的动作先验证合成能力，可使用透明 PNG 动画 |
| 台词与 TTS | 角色、事件、台词 ID、字幕文本、音色和语音文件 | 文本与语音一一对应，检查静音、打断与字幕回落 |
| BGM | 音频文件、循环方式、使用场景和来源 | 循环点衔接自然，配音可听清，退出和切后台后能停止或暂停 |

接入小站包前，在角色配置中登记实际用到的文件和动作。用 `ffprobe` 核对视频编码、像素格式和分辨率，再用小站详情页实测。生成原图、源视频和中间文件各自留在制作目录，打包时仅带运行资源。

## 模型候选

- **Seedream 5.5** 用于带参考图的角色定稿，可对比 **Seedream 5.0 Flash**。本机方舟凭据已查到两者的生图接口启用，5.5 有现成的参考图生图产物。
- **Seedance 2.5** 用于从角色定稿图生成短动作，也可对比 **Seedance 2.0**。两者均查到成功任务。现有 2.5 样片为 HEVC MP4，进入小站前应按兼容性基线检查和导出。

第一轮用小鲸的一套形象和一条动作验证规格。参考素材的选图、提示词、生成批次和质量对比在制作轮次再确定。

## 来源与授权

- **ai-chan-sheets** 是新角色外形、三视图、表情、服装与道具的首要参考。本地放在 `pet` 的父目录，与 `pet` 同级。图鉴有 19 个条目、20 套主设定板，另有 Grok 变体。按编号查看 `设定图/` 内的预览、分区图及原像素切片，用 `参考原图/` 核对原可见细节。侧背面、表情或遮挡处可能含作者推定。 [图鉴](https://github.com/lmy414/ai-chan-sheets#角色图鉴)
- **授权随条目核对**。图集补全部分采用 CC BY-NC-SA 4.0，原作许可单独记录。12 系列冬装、13 号 GPT Q 版、14 号 DeepSeek 工作服等原作者或授权待确认。首版 GPT Q 版从 02 号白龙娘设定衍生。AI-Fanworks 保留为作画流程和提示词的辅助资料。 [图集授权记录](https://github.com/lmy414/ai-chan-sheets/blob/main/版权与授权.md) · [AI-Fanworks 提示词说明](https://github.com/ApprenTice-Von/AI-Fanworks/tree/main/ApprenTice#授权说明)
- **现有小鲸**源自动画项目 PC2005-cloud/dsh-pet。原型「溟月」出自 B 站 @上善无形，女仆鲸鱼娘由 @ZipZipPipe 设计，按 CC BY-NC-SA 4.0 使用。 [原始项目](https://github.com/PC2005-cloud/dsh-pet#许可) · [@上善无形](https://space.bilibili.com/4456176) · [@ZipZipPipe](https://space.bilibili.com/4168597)
- **Noto Sans SC** 字体许可随包提供。 [OFL-NotoSansSC.txt](../douyin-interact-content/fonts/OFL-NotoSansSC.txt)
