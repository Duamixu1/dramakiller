# 群山的乳名 · Vibe Lab 0.8.2

Android Spatial，包名 studio.duami.moss。原生预览版使用预写分支和字幕，可离线体验。网页 MOSS-Live 实验不包含在此版本。

使用 JDK 21、Android SDK 35，在仓库根执行 `./gradlew assembleRelease`。唯一 APK 输出到 `moss-spatial/app/build/outputs/apk/release/`。平台负责签名。

临时合成对白没有入库，云构建版使用字幕和已入库的环境声、拟音。首次启动选择入座续演，允许追踪后先张手再捏合。不方便使用手势时，可使用桌牌辅助动作。

本分支基于 3562acabea48f1b8190ddb5987c4022ea045b6f2，只补仓库根构建入口。模拟器测试不能替代实体头显、真人全剧与半小时稳定性验收。
