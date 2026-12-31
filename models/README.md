# 角色样件

两个 GLB 都以米为单位，Y 向上，正面朝 +Z。各有一个蒙皮网格、18 根骨骼、一张内嵌的 2048 × 2048 颜色贴图和顶点颜色。材质使用标准 glTF PBR，游戏专用的实时灯光、织物凹凸和污渍着色只做了近似处理。

| 文件 | 三角面 | 动作 |
| --- | ---: | --- |
| [玩家](player/survivor.glb) | 8,832 | Idle、Walk、Run、PistolAim、BatSwing、Hit |
| [撕咬型丧尸](zombies/biter.glb) | 6,804 | Idle、Walk、Claw、Grab、Bite |

行走和跑步均为原地循环。持枪与挥棍仅包含人体动作，武器由游戏独立管理。Grab 播放一次，再循环 Bite 可以保持抓取。Hit、Claw 和 BatSwing 按单次动作采样。角色高度变化烘焙在 pelvis 上。若使用现有游戏控制器直接驱动骨骼，须避免重复叠加高度。

## 查看与构建

执行 `npm run dev` 后访问开发服务器的 `/models/`。双人对照下选择单个动作会让两个模型同时播放该动作，便于验证骨骼兼容性。选择“各自行走”可对比两套步态，进度按周期对齐。

执行 `node scripts/preview-characters.js` 生成独立的 `dist/models/index.html`，可离线查看。发布时在 `npm run build` 之后执行，以免被主游戏构建清空。

在开发服务器页面的浏览器控制台执行以下代码可重新导出单个文件。将 id 改为 biter 即可导出丧尸。

```js
const { characterGLB } = await import('/scripts/characters.js')
const id = 'survivor'
const link = document.createElement('a')
link.href = URL.createObjectURL(new Blob([await characterGLB(id)], { type: 'model/gltf-binary' }))
link.download = id + '.glb'
link.click()
setTimeout(() => URL.revokeObjectURL(link.href), 5000)
```

替换对应 GLB 后执行 `npm test`。主游戏仍使用原有角色生成流程。AI、六区命中、击退和死亡物理继续由游戏代码计算。
