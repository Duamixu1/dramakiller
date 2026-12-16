# 红桥、摇篮与梨花披肩

三张单物参考图用 imagegen 制作，分别送入 Tripo 的 image_to_model，采用 v3.1-20260211、精细几何和精细颜色贴图。每份原始模型约 200 万三角面。原始高模只留在本机，导出和运行都不需要 Tripo 账号。

| 参考图 | 移动端源模型 | 三角面 | 装配方式 |
| --- | --- | ---: | --- |
| [船体](boat.png) | boat-mobile.glb | 11,499 | 船体与本地生成的黄环、撑绳和缆桩一起导出为 skiff.glb |
| [摇篮](cradle.png) | cradle-mobile.glb | 16,500 | 红桥场景使用砾生身前的实例，最后一潮复用桌上的 cradle.glb |
| [披肩](shawl.png) | shawl-mobile.glb | 12,500 | 按肩线弯曲领边，独立导出为 shawl.glb，随手臂和呼吸牵动 |

砾生的双层披风在 [costumes.js](../../moss-spatial/costumes.js) 中手工构形。前领向里收，后领沿肩背抬高。保留原有的胡须、眉眼、肘、腕与指关节。

## 重新装配

在 `moss-spatial` 内运行 `node export.mjs --fittings`，只替换 body1、body3、shawl、sprig、skiff、boatRest、cradle。与完整舞台导出共用相邻 Web 工程中的 Three.js、Playwright 和本机 Chrome。三个移动端源模型均已内嵌贴图。旧版 body1 已含披肩，升级时要同时替换 body1 和 shawl。

需要重新简化同一批高模时，在本目录放入 boat.glb、cradle.glb、shawl.glb。使用 Blender 5.2 依次运行下列命令，将末尾参数分别设为 boat、cradle 和 shawl。

```sh
blender --background --factory-startup --python-exit-code 1 -P reduce.py -- boat
```

更换模型来源后应在 [fittings.js](../../moss-spatial/fittings.js) 重新确认朝向、尺寸和安装位置。船体坐标原点沿用黄环原点，船缆挂点需同时核对 [ebb.js](../../moss-spatial/ebb.js) 和 [BridgeStage.kt](../../moss-spatial/app/src/main/java/studio/duami/moss/BridgeStage.kt)。提起小船和解开绳耳后，挂点应跟随船体倾斜和缩小。

## 调试验收

使用专用调试模拟器，指定 `ANDROID_SERIAL` 与仓库外的 `MOSS_LOG` 路径前缀。运行 `node acting-test.mjs` 检查接船和护女两条路线，运行 `node tide-test.mjs --fast --shots` 检查最后一潮的摇篮。两段都使用独立试演存档。头显还需检查玩家低头近看、侧身观察和双手遮挡时的实际表现。
