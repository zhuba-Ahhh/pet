# 窗边来客

抖音小站桌宠项目。Feed 默认展示大鲸鱼，详情默认进入沉浸模式。展开控件后，可在「换宠」网格选择小鲸或花嫁蕾姆，然后切换形象、预览背景和看演出。大鲸鱼可播放短片，Q 版小鲸和花嫁蕾姆分别收录 114 条和 75 条桌面版动作。

[作品封面（9:16）](docs/branding/cover.png)用于投稿时上传。

## 本地预览

在抖音小站模拟器或抖音开发者工具中导入 [douyin-interact-content/](douyin-interact-content/)。该目录已包含可导入的转换产物和运行资源。`testappId` 用于本地导入，真机调试需有权限的实际 AppID。

## 文档

- [实施方案](docs/implementation.md) · 角色阵容、源工程、播放能力和小站验收。
- [素材接入规范](docs/assets.md) · 文件规格、来源授权和模型候选。
- [WebP 动作图集流程](docs/webp-spritesheet.md) · 角色比例、包体预算和从设定图生成动作的方法。
- [角色与动作手册](docs/character-guide.md) · 各 AI 宠物的性格、台词、造型和生成动作。
- [UI 与交互](docs/ui-interaction.md) · Feed 和详情的设计稿，以及背景、隐藏控件和视频播放规则。

新增 AI 宠物的立绘和三视图以 [ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets) 为主。桌面插件和原始 WebM 由 [dsh-pet](https://github.com/zhuba-Ahhh/dsh-pet) 管理。小鲸动画源项目为 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)。
