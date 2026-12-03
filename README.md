# 窗边来客

抖音小站桌宠项目。Feed 初始展示深深，玩家选过来客后会跟随上次选中的形象。从 Feed 进入详情时沿用当前形象，直接打开详情时默认展示深深。详情默认进入沉浸模式。展开控件后，可在「选来客」网格选择深深、花嫁蕾姆、龙娘或 Claude 娘。鲸鱼组可切换深深、哒哒和原画，龙娘与 Claude 娘支持原画和 Q 版。各形象的动作资源按需加载，详情支持走路、提起、触摸和挂机随机动作。龙娘原画版会接星点、护角和展翼，Claude 娘会读书、夹书签、写批注和收回浮页。

[作品封面（9:16）](docs/branding/cover.png)用于投稿时上传。

## 本地预览

在抖音小站模拟器或抖音开发者工具中导入 [douyin-interact-content/](douyin-interact-content/)。该目录已包含可导入的转换产物和运行资源。`testappId` 用于本地导入，真机调试需有权限的实际 AppID。

## 文档

- [实施方案](docs/implementation.md) · 角色阵容、源工程、播放能力和小站验收。
- [素材接入规范](docs/assets.md) · 文件规格、来源授权和模型候选。
- [PNG 动作图集流程](docs/png-spritesheet.md) · 从角色参考图直接生成关键姿势、打包和验收。
- [角色与动作手册](docs/character-guide.md) · 各 AI 宠物的性格、台词、造型和生成动作。
- [UI 与交互](docs/ui-interaction.md) · Feed 和详情的设计稿，以及背景、隐藏控件和动作列表。

新增 AI 宠物的立绘和三视图以 [ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets) 为主。桌面插件和原始 WebM 由 [dsh-pet](https://github.com/zhuba-Ahhh/dsh-pet) 管理。小鲸动画源项目为 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)。
