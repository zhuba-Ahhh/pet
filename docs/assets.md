# 素材接入规范

角色性格、外形锚点、台词和动作分镜见[角色与动作手册](character-guide.md)。

## 现有素材

小站包的 [assets/anim/](../douyin-interact-content/assets/anim/) 存放小鲸和花嫁蕾姆的运行图集。每个动作包含一张横排 PNG 和一份 JSON。现有 JSON 记录 `frames`、`w`、`h`、`fps`、`loop` 与 `source`。图集宽度为 `frames × w`，高度为 `h`，`source` 记录原始视频文件名。

| 宠物 | 原始 WebM 所在位置 |
| --- | --- |
| 小鲸 | `dsh-pet/assets/webm/` |
| 花嫁蕾姆 | `output/rem-bridal-final/pet/rem-bridal-animation/` |

上述路径位于桌面插件仓库。小站产物内自带运行资源，可独立导入。 [dsh-pet](https://github.com/zhuba-Ahhh/dsh-pet)

## 新资源的交付要求

| 资源 | 接入时需要的信息 | 检查项 |
| --- | --- | --- |
| 形象参考与缩略图 | 角色、形象、参考来源，三种形象共用的身份特征 | 小尺寸下仍可认出同一角色，脚底和点击区域按同一显示基线对齐 |
| 逐帧 PNG | 有序的透明 PNG、帧率、是否循环 | 各帧画布与锚点一致，检查缺帧及循环首尾衔接 |
| 雪碧图 | PNG、帧尺寸、帧数、排布、帧率、是否循环 | 首版沿用现有横排布局，核对每帧尺寸及图集边界 |
| 动作视频 | MP4、时长、首帧图、动作 ID、背景和原声信息 | 首轮用 H.264、`yuv420p` 做兼容性基线，实机验证解码和回到待机。需透明展示的动作先验证合成能力，可使用透明 PNG 动画 |
| 台词与 TTS | 角色、事件、台词 ID、字幕文本、音色和语音文件 | 文本与语音一一对应，检查静音、打断与字幕回落 |
| BGM | 音频文件、循环方式、使用场景和来源 | 循环点衔接自然，配音可听清，退出和切后台后能停止或暂停 |

接入小站包前，在角色配置中登记实际用到的文件和动作。用 `ffprobe` 核对视频编码、像素格式和分辨率，再用小站详情页实测。生成原图、源视频和中间文件各自留在制作目录，打包时仅带运行资源。

## 模型候选

- **Seedream 5.5** 用于带参考图的角色定稿，可对比 **Seedream 5.0 Flash**。本机方舟凭据已查到两者的生图接口启用，5.5 有现成的参考图生图产物。
- **Seedance 2.5** 用于从角色定稿图生成短动作，也可对比 **Seedance 2.0**。两者均查到成功任务。现有 2.5 样片为 HEVC MP4，进入小站前应按兼容性基线检查和导出。

第一轮用小鲸的一套形象和一条动作验证规格。参考素材的选图、提示词、生成批次和质量对比在制作轮次再确定。

## 来源与授权

- **AI-Fanworks** 的主系列有 9 个 AI 角色的 Q 版、少女版设定图和提示词。少女版可作为写实版的设计参考。主系列改编图像采用 CC BY-NC-SA 4.0。入库时记录作者、原作链接和适用许可，遵循非商业与相同方式共享条款。提示词与其他作者目录各有授权说明，按作品核对。 [主系列授权](https://github.com/ApprenTice-Von/AI-Fanworks/tree/main/ApprenTice/AI-Girls-and-Chibis#授权说明) · [作者说明](https://github.com/ApprenTice-Von/AI-Fanworks/tree/main/ApprenTice#授权说明)
- **现有小鲸**源自动画项目 PC2005-cloud/dsh-pet。原型「溟月」出自 B 站 @上善无形，女仆鲸鱼娘由 @ZipZipPipe 设计，按 CC BY-NC-SA 4.0 使用。 [原始项目](https://github.com/PC2005-cloud/dsh-pet#许可) · [@上善无形](https://space.bilibili.com/4456176) · [@ZipZipPipe](https://space.bilibili.com/4168597)
- **Noto Sans SC** 字体许可随包提供。 [OFL-NotoSansSC.txt](../douyin-interact-content/fonts/OFL-NotoSansSC.txt)
