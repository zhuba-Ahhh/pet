# pet · 桌面小鲸

本仓库维护「桌面小鲸」转换后的抖音小站互动内容包。从抖音小站模拟器或抖音开发者工具导入 `douyin-interact-content/`，以该目录作为项目根目录。

| 路径 | 用途 |
| --- | --- |
| `douyin-interact-content/game.js` 和 `game.json` | 小游戏入口及竖屏、分包配置 |
| `douyin-interact-content/dy-web-*.js` 和 `dy-web-chunks/` | 转换后的启动层和 Feed 代码 |
| `douyin-interact-content/detail/` | 详情页分包 |
| `douyin-interact-content/assets/anim/` | 小鲸、花嫁蕾姆的 PNG 动画图集和帧元数据 |
| `douyin-interact-content/fonts/` | 运行字体和许可文本 |

`project.config.json` 中的 `testappId` 用于本地导入。真机调试需使用有权限的实际 AppID。

## 动画来源

原始 WebM、素材制作流程和桌面插件由 [dsh-pet](https://github.com/zhuba-Ahhh/dsh-pet) 管理。小站运行所需的图集、帧元数据和字体均随包提供，导入时可独立使用。

- 小鲸的动作视频位于 `dsh-pet/assets/webm/`。
- 花嫁蕾姆的动作视频位于 `output/rem-bridal-final/pet/rem-bridal-animation/`。
- 每条动作的 JSON 用 `source` 记录对应的视频文件名。

原始小鲸动画项目为 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)。小鲸形象源自 B 站 [@上善无形](https://space.bilibili.com/4456176) 的「溟月」，女仆鲸鱼娘设计来自 [@ZipZipPipe](https://space.bilibili.com/4168597)，按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 使用。包内 Noto Sans SC 字体的许可见 [OFL-NotoSansSC.txt](douyin-interact-content/fonts/OFL-NotoSansSC.txt)。
