# 蓼蓼与砾生 · PICO 木偶头模

造型以 `turnaround/` 中两张三视图为准。两张「装配底模」按正面、侧面、背面等宽分成三张，预留了五官安装面。蓼蓼侧脸朝画面右方，砾生朝画面左方。Tripo 多视角输入分别用 `[正面, 空, 背面, 侧面]` 和 `[正面, 侧面, 背面, 空]`。目录根部的两张单视角图只留作旧版对照。

蓼蓼的活动红叶沿用 leaf2，枢轴对准新头模的发簪。左右眉分别控制，私语前先挑眉。砾生的眼白、上眼皮和瞳孔分开，左右脸各有自己的活动平面。低头看册时限制帽檐俯角，用瞳孔补足向下的视线。正常对白保持嘴形居中。

PICO 工程直接加载已装配的 GLB，无需访问 Tripo。头部和面部件位于 `moss-spatial/app/src/main/assets`，动作参数在 `WitnessFace.kt`，原生控制由 `Pier.kt` 驱动。网页舞台导出会保留原生头模。Web 游戏仍使用原来的模型。

## 复建步骤

从这个目录运行。将两份原始带贴图的 Tripo GLB 分别放在 `liao.glb`、`li.glb`，使用 Blender 5.2、Node 和 uv。高模和中间文件留在本地。

```sh
blender --background --factory-startup --python-exit-code 1 -P reduce.py -- "$PWD" liao
blender --background --factory-startup --python-exit-code 1 -P reduce.py -- "$PWD" li
node bake.mjs liao -92 1.46 0 .134 -.065
node bake.mjs li -91 1.80 0 .035 .025
uv run features.py
```

输出在 `fitted/`，确认后再更新原生资产。角度、尺寸、偏移和眉眼的活动平面只适用于这两份原模。重新生成的模型需要重测鼻尖、眉弓、红叶簪和胡须之间的距离。验收时检查入席、私语、护女和被打断，特别注意低头时的嘴部遮挡和眨眼时的眼白。
