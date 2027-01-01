# Night Service 角色库

八个 GLB 都以米为单位，Y 向上，正面朝 +Z。每个角色有一个蒙皮网格、18 根骨骼和一个标准 glTF PBR 材质。颜色、法线和粗糙度贴图都内嵌在 GLB 中，通用查看器也能读取。

| 文件 | 三角面 | 动作 |
| --- | ---: | --- |
| [玩家](player/survivor.glb) | 8,832 | Idle、Walk、Run、PistolAim、BatSwing、Hit、Resist 及下列 22 段补充动作 |
| [撕咬型丧尸](zombies/biter.glb) | 6,804 | Idle、Walk、Claw、Grab、Bite |
| [同伴](player/partner.glb) | 8,832 | Idle、Walk、Run、PistolAim、BatSwing、Hit、Resist 及下列 22 段补充动作 |
| [冲锋](zombies/runner.glb) | 7,476 | Idle、Walk、Run、Tackle |
| [跛行](zombies/limper.glb) | 7,484 | Idle、Walk、Claw |
| [跃扑](zombies/stalker.glb) | 6,332 | Idle、Walk、Pounce |
| [重击](zombies/brute.glb) | 7,956 | Idle、Walk、Hammer |
| [变向](zombies/weaver.glb) | 7,660 | Idle、Walk、Rake |

两名玩家各有 29 段动作。额外的 22 段为 StepLeft、StepRight、BackStep、RunLeft、RunRight、RunBack、StepForwardLeft、StepForwardRight、StepBackLeft、StepBackRight、RunForwardLeft、RunForwardRight、RunBackLeft、RunBackRight、RifleAim、PistolReload、RifleReload、ShellLoad、RoundLoad、AxeSwing、SawIdle、SawCut。六种丧尸合计 21 段。库内共 79 段，含两个玩家各自的同名动作。

## 游戏中换肤

按 Esc 或点暂停，展开「角色换肤」，选择玩家、场上某只丧尸或全部在场丧尸，选外观后点「应用」。也可以点「导入 GLB」使用本地文件。导入只在本页面生效。重新开局会恢复新角色的默认外观。换肤沿用原行为的动作库，给冲锋型换上玩家外观仍会冲锋。

建议直接以本库文件为模板。要求自包含 GLB 2.0、一个带索引的蒙皮网格、标准 PBR 材质、法线、UV 和每顶点四个权重槽。保持 `src/characters/model/humanoid.js` 的 18 个关节名称、顺序、父子关系和绑定逆矩阵。原点在绑定姿势的骨盆。请保留近似的肩宽、身高和四肢比例，避免表面偏离命中胶囊。导入纯外观可去掉动画。保留轨道时仅支持骨骼及武器挂点的旋转、骨盆及挂点的平移。替换仓库内置文件还应保留 weaponSocket 和表中对应动作。自定义外观使用原始面数并单独绘制。

## 材质与加载开销

在预览页选择「材质特写」查看脸部、衣料和皮革，拖动旋转观察光照变化，点击「重置视角」恢复全身视图。

| 贴图 | 分辨率 | 用途 |
|---|---:|---|
| 基础颜色 | 2048 × 2048 | 脸部色差、夹克拉链与口袋、针织纹、牛仔布磨损、旧污渍 |
| 切线空间法线 | 1024 × 1024 | 皮革、布料、皮肤的局部凹凸 |
| 粗糙度 | 512 × 512 | 用标准金属度与粗糙度贴图的绿色通道区分眼周、皮肤、皮革和织物的反光，金属度设为零 |

游戏先加载主角与撕咬型，合计约 4.27 MiB。其余按需加载。八个 GLB 合计 16,104,844 字节，约 15.36 MiB。多个同外观实例共享材质、网格和纹理。每套贴图按 RGBA8 与完整 mip 链估算约 28 MiB，不含网格和解码缓存。独立预览和离线包内嵌所有文件。

## 动作和播放

Walk 和 Run 的步态直接写入 GLB，沿用原有关键帧时间，新增片段以每秒至少 60 帧采样。运动轨迹由关键姿态、重心曲线与双段逆向运动学计算。保留 18 根骨骼的名称与父子关系。所有模型都包含一个额外的空节点 `weaponSocket`，供预览时挂接武器。

| 角色 | 动作 | 一轮时长 | 说明 |
|---|---|---:|---|
| 玩家 | Idle | 4.20 秒 | 呼吸、换重心、左右观察 |
| 玩家 | Walk | 1.04 秒 | 快走左右两步共 1.56 米，脚跟着地，前脚掌蹬离，肩髋反向摆动 |
| 玩家 | Run | 0.69 秒 | 左右两步共 2.90 米，屈膝缓冲、后收脚跟、腾空 |
| 玩家 | StepLeft、StepRight、BackStep | 1、1、1.09 秒 | 侧步与后退两步分别为 1.23、1.24 米，重心向支撑腿移动 |
| 玩家 | RunLeft、RunRight、RunBack | 各 0.69 秒 | 横跑与倒跑两步分别为 2.58、2.46 米，缩短支撑期并加大屈膝和提脚幅度 |
| 玩家 | StepForwardLeft/Right、StepBackLeft/Right | 各 1 秒 | 斜前、斜后两步分别为 1.52、1.25 米 |
| 玩家 | RunForwardLeft/Right、RunBackLeft/Right | 各 0.69 秒 | 斜前、斜后两步分别为 2.76、2.50 米 |
| 玩家 | PistolAim | 3.55 秒 | 前后错步，双手瞄准，枪口随呼吸轻微起伏 |
| 玩家 | BatSwing | 1.24 秒 | 从右上方蓄力，转髋带肩，双手加速横挥，随挥后回到起势 |
| 玩家 | Hit | 0.74 秒 | 躯干受冲击，头部滞后，膝盖下沉再恢复 |
| 玩家 | Resist | 1.18 秒 | 双手撑住丧尸上胸，咬合时后缩，再向前推开 |
| 丧尸 | Idle | 5.13 秒 | 低头偏肩、胸口下沉、下颌松动 |
| 撕咬型 | Walk | 1.54 秒 | 左右两步共 1.33 米，重心向支撑腿偏移 |
| 丧尸 | Claw | 1.10 秒 | 先拉开肩膀，再向前横扫，另一臂反向平衡 |
| 丧尸 | Grab | 0.61 秒 | 双臂张开向前合拢，末帧无缝进入 Bite |
| 丧尸 | Bite | 1.18 秒 | 固定两侧抓点，仰头张口、前压咬合、回拉 |

上表为 GLB 原始时间和参考步幅。游戏内玩家的 16 个移动片段按同一相位混合。每次模拟根据实际位移除以双步长度推进相位，正常前进约 1.15 周期/秒，冲刺约 1.41 周期/秒。八向及六类丧尸的双步长度定义在 `src/characters/configs/strides.js`。身高变化已烘焙在 pelvis 上。武器网格由预览页挂载，独立文件仅含握持动作和挂点轨迹。

Grab 单次播放后保持末帧，接续循环 Bite。双人预览的“互动 · 抓住并持续撕咬”同时混入玩家的 Resist，进入抓持后两段动作同周期运行。预览按固定角色间距 0.768 米对齐。实际游戏中面对不同身高和位置的目标，还需要实时校正接触点。

## 查看与构建

执行 `npm run dev` 后访问开发服务器的 `/models/`。双人对照下选择单个动作会让左右两侧模型同时播放该动作，便于验证骨骼兼容性。选择“各自行走”可按各自的真实时间对比两套步态，进度条跟随玩家。支持半速、四分之一速和暂停拖动。

左右下拉框可任意搭配。点击身体会暂停并标出离相机最近的命中区域和基础倍率，拖动视角不会触发判定。该射线只检查角色胶囊。实弹穿透、遮挡、距离衰减和倒地请用[射击靶场](https://2361297687.github.io/exist2/?range=Rifle)验证。

执行 `node scripts/preview-characters.js` 生成独立的 `dist/models/index.html`，可离线查看。发布时在 `npm run build` 之后执行，以免被主游戏构建清空。

## 更新动作和检查兼容性

GLB 本身是角色资源。修改美术时保留骨骼、原始动作和武器挂点。仅换外观时直接在暂停菜单导入。更新正式动作时应执行以下检查。

1. 在版本控制中保存角色文件。执行 `node scripts/bakeActions.js` 可更新八个内置 GLB 的走跑轨道，并为每个玩家重新烘焙 22 段补充动画和碰撞轨迹，含合成动作使用的胸部支点。脚本以文件内 actionSource 记录的源区间为基准，保留源网格、贴图和原有非移动核心动作。请勿对布局已改变的外部 GLB 直接运行。
2. 执行 `npm run check:animations` 只读检查八个 GLB、胸部支点、武器挂点与动作时长，再运行 `npm test`。一致性测试对每段动画采样 61 个相位，与 Three.js AnimationMixer 对照。最初的玩家 7 段与撕咬型 5 段另经正式控制器检查。比较使用角色局部空间并对齐相位，排除世界朝向及外部受力。
3. 执行 `npm run build:site` 生成游戏和模型测试场。用 `npm run standalone` 另行生成离线游戏。
