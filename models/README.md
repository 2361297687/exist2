# 角色样件

两个 GLB 都以米为单位，Y 向上，正面朝 +Z。各有一个蒙皮网格、18 根骨骼、一张内嵌的 2048 × 2048 颜色贴图和顶点颜色。材质使用标准 glTF PBR，游戏专用的实时灯光、织物凹凸和污渍着色只做了近似处理。

| 文件 | 三角面 | 动作 |
| --- | ---: | --- |
| [玩家](player/survivor.glb) | 8,832 | Idle、Walk、Run、PistolAim、BatSwing、Hit、Resist |
| [撕咬型丧尸](zombies/biter.glb) | 6,804 | Idle、Walk、Claw、Grab、Bite |

## 动作和播放

动作由 `scripts/characterMotion.js` 生成，以每秒至少 60 帧采样。运动轨迹由关键姿态、重心曲线与双段逆向运动学计算。保留 18 根骨骼的名称与父子关系。两个模型都包含一个额外的空节点 `weaponSocket`，供预览时挂接武器。

| 角色 | 动作 | 一轮时长 | 说明 |
|---|---|---:|---|
| 玩家 | Idle | 4.20 秒 | 呼吸、换重心、左右观察 |
| 玩家 | Walk | 1.04 秒 | 左右两步共 1.34 米，脚跟着地，前脚掌蹬离，肩髋反向摆动 |
| 玩家 | Run | 0.69 秒 | 左右两步共 2.58 米，屈膝缓冲、后收脚跟、腾空 |
| 玩家 | PistolAim | 3.55 秒 | 前后错步，双手瞄准，枪口随呼吸轻微起伏 |
| 玩家 | BatSwing | 1.24 秒 | 从右上方蓄力，转髋带肩，双手加速横挥，随挥后回到起势 |
| 玩家 | Hit | 0.74 秒 | 躯干受冲击，头部滞后，膝盖下沉再恢复 |
| 玩家 | Resist | 1.18 秒 | 双手撑住丧尸上胸，咬合时后缩，再向前推开 |
| 丧尸 | Idle | 5.13 秒 | 低头偏肩、胸口下沉、下颌松动 |
| 丧尸 | Walk | 1.54 秒 | 左右两步共 0.89 米，左右脚抬高不同，重心向支撑腿偏移 |
| 丧尸 | Claw | 1.10 秒 | 先拉开肩膀，再向前横扫，另一臂反向平衡 |
| 丧尸 | Grab | 0.61 秒 | 双臂张开向前合拢，末帧无缝进入 Bite |
| 丧尸 | Bite | 1.18 秒 | 固定两侧抓点，仰头张口、前压咬合、回拉 |

步行和跑步都为原地循环。接入世界移动时，可用上表步幅除以周期得到参考速度，再按实际速度调整播放倍率。身高变化已烘焙在 pelvis 上。武器网格由预览页挂载，独立文件仅含握持动作和挂点轨迹。

Grab 单次播放后保持末帧，接续循环 Bite。双人预览的“互动 · 抓住并持续撕咬”同时混入玩家的 Resist，进入抓持后两段动作同周期运行。预览按固定角色间距 0.768 米对齐。实际游戏中面对不同身高和位置的目标，还需要实时校正接触点。

## 查看与构建

执行 `npm run dev` 后访问开发服务器的 `/models/`。双人对照下选择单个动作会让两个模型同时播放该动作，便于验证骨骼兼容性。选择“各自行走”可按各自的真实时间对比两套步态，进度条跟随玩家。支持半速、四分之一速和暂停拖动。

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
