# 夜班末车角色库

八个 GLB 都以米为单位，Y 向上，正面朝 +Z。每个角色有一个蒙皮网格、18 根骨骼和一个标准 glTF PBR 材质。颜色、法线和粗糙度贴图都内嵌在 GLB 中，通用查看器也能读取。

| 文件 | 三角面 | 动作 |
| --- | ---: | --- |
| [玩家](../src/modules/player/models/survivor.glb) | 8,832 | Idle、Walk、PistolAim、BatSwing、Hit、Resist 及下列 23 段补充动作 |
| [撕咬型丧尸](../src/modules/zombie/types/biter/biter.glb) | 6,804 | Idle、Walk、Claw、Grab、Bite |
| [同伴](../src/modules/player/models/partner.glb) | 8,832 | Idle、Walk、PistolAim、BatSwing、Hit、Resist 及下列 23 段补充动作 |
| [冲锋](../src/modules/zombie/types/runner/runner.glb) | 7,476 | Idle、Walk、Run、Tackle |
| [跛行](../src/modules/zombie/types/limper/limper.glb) | 7,484 | Idle、Walk、Claw |
| [跃扑](../src/modules/zombie/types/stalker/stalker.glb) | 6,332 | Idle、Walk、Pounce |
| [重击](../src/modules/zombie/types/brute/brute.glb) | 7,956 | Idle、Walk、Hammer |
| [变向](../src/modules/zombie/types/weaver/weaver.glb) | 7,660 | Idle、Walk、Rake |

两名玩家各有 29 段动作。额外的 23 段为 WalkLeft、WalkRight、WalkBack、WalkForwardLeft、WalkForwardRight、WalkBackLeft、WalkBackRight、Run、RunLeft、RunRight、RunBack、RunForwardLeft、RunForwardRight、RunBackLeft、RunBackRight、RifleAim、PistolReload、RifleReload、ShellLoad、RoundLoad、AxeSwing、SawIdle、SawCut。六种丧尸合计 123 段。库内共 181 段，含两个玩家各自的同名动作。

每种丧尸在表内原有片段之外新增 17 段。六个文件合计 123 段，含不同模型上的同名动作。新增片段在原骨骼和原动作上按关键姿态、关节曲线和地面接触约束生成。行走变化沿用原步态的双脚着地相位，变化集中在肩臂、胸背、头颈及重心表现。

| 类别 | 动作 |
| --- | --- |
| 待机与移动 | IdleSway、IdleHang、IdleTwitch、WalkDrag、WalkReach、WalkSlack |
| 感知与失衡 | Alert、Search、Turn、Stumble、Miss |
| 非致命倒地与低姿态 | Fall、Rise、Crawl、GroundStrike |
| 撕咬型专用 | SideBite 侧头撕咬、DeepBite 俯身撕扯 |
| 冲锋型专用 | Shoulder 侧肩冲撞、Snatch 前扑抓击 |
| 跛行型专用 | LowHook 低位横抓、Backhand 反手爪击 |
| 跃扑型专用 | Dive 俯冲扑击、Ambush 蓄力跃扑 |
| 重击型专用 | Slam 单侧重砸、Crush 双手下砸 |
| 变向型专用 | CrossRake 交叉爪击、Sweep 转身横扫 |

## 游戏中换肤

按 Esc 或点暂停，展开「角色换肤」，选择玩家、场上某只丧尸或全部在场丧尸，选外观后点「应用」。也可以点「导入 GLB」使用本地文件。导入只在本页面生效。重新开局会恢复新角色的默认外观。换肤沿用原行为的动作库，给冲锋型换上玩家外观仍会冲锋。

建议直接以本库文件为模板。要求自包含 GLB 2.0、一个带索引的蒙皮网格、标准 PBR 材质、法线、UV 和每顶点四个权重槽。保持 `src/modules/character/humanoid.js` 的 18 个关节名称、顺序、父子关系和绑定逆矩阵。原点在绑定姿势的骨盆。请保留近似的肩宽、身高和四肢比例，避免表面偏离命中胶囊。导入纯外观可去掉动画。保留轨道时仅支持骨骼及武器挂点的旋转、骨盆及挂点的平移。替换仓库内置文件还应保留 weaponSocket 和表中对应动作。自定义外观使用原始面数并单独绘制。

## 材质与加载开销

在预览页选择「材质特写」查看脸部、衣料和皮革，拖动旋转观察光照变化，点击「重置视角」恢复全身视图。

| 贴图 | 分辨率 | 用途 |
|---|---:|---|
| 基础颜色 | 2048 × 2048 | 脸部色差、夹克拉链与口袋、针织纹、牛仔布磨损、旧污渍 |
| 切线空间法线 | 1024 × 1024 | 皮革、布料、皮肤的局部凹凸 |
| 粗糙度 | 512 × 512 | 用标准金属度与粗糙度贴图的绿色通道区分眼周、皮肤、皮革和织物的反光，金属度设为零 |

游戏先加载主角与撕咬型，合计约 4.50 MiB。其余按需加载。八个 GLB 合计 17,707,384 字节，约 16.89 MiB。多个同外观实例共享材质、网格和纹理。每套贴图按 RGBA8 与完整 mip 链估算约 28 MiB，不含网格和解码缓存。独立预览和离线包内嵌所有文件。

## 动作和播放

玩家的八向行走和八向奔跑直接写入 GLB，各方向时长按双步长度和满幅输入时的实际速度计算。冲锋型丧尸仍使用自己的奔跑动作。补充片段中，玩家按每秒至少 60 帧采样，丧尸按每秒至少 30 帧采样。运动轨迹由关键姿态、重心曲线与双段逆向运动学计算。保留 18 根骨骼的名称与父子关系。所有模型都包含一个额外的空节点 `weaponSocket`，供预览时挂接武器。

| 角色 | 动作 | 一轮时长 | 说明 |
|---|---|---:|---|
| 玩家 | Idle | 4.20 秒 | 呼吸、换重心、左右观察 |
| 玩家 | Walk | 0.867 秒 | 左右两步共 1.56 米，双臂自然摆动，脚跟着地后滚至前掌 |
| 玩家 | WalkLeft、WalkRight、WalkBack | 0.745、0.745、0.833 秒 | 侧步与后退双步长度分别为 1.26、1.29 米 |
| 玩家 | WalkForwardLeft/Right、WalkBackLeft/Right | 0.871、0.848 秒 | 斜前、斜后双步长度分别为 1.50、1.31 米 |
| 玩家 | Run | 0.564 秒 | 左右两步共 3.10 米，前倾屈肘、蹬地腾空、脚跟回收 |
| 玩家 | RunLeft、RunRight、RunBack | 0.527、0.527、0.564 秒 | 侧跑与后退双步长度分别为 2.72、2.67 米 |
| 玩家 | RunForwardLeft/Right、RunBackLeft/Right | 0.570、0.564 秒 | 斜前、斜后双步长度分别为 3.00、2.66 米 |
| 玩家 | PistolAim | 3.55 秒 | 前后错步，双手瞄准，枪口随呼吸轻微起伏 |
| 玩家 | BatSwing | 1.24 秒 | 从右上方蓄力，转髋带肩，双手加速横挥，随挥后回到起势 |
| 玩家 | Hit | 0.74 秒 | 躯干受冲击，头部滞后，膝盖下沉再恢复 |
| 玩家 | Resist | 1.18 秒 | 双手撑住丧尸上胸，咬合时后缩，再向前推开 |
| 丧尸 | Idle | 5.13 秒 | 低头偏肩、胸口下沉、下颌松动 |
| 撕咬型 | Walk | 1.54 秒 | 左右两步共 1.33 米，重心向支撑腿偏移 |
| 丧尸 | Claw | 1.10 秒 | 先拉开肩膀，再向前横扫，另一臂反向平衡 |
| 丧尸 | Grab | 0.61 秒 | 双臂张开向前合拢，末帧无缝进入 Bite |
| 丧尸 | Bite | 1.18 秒 | 固定两侧抓点，仰头张口、前压咬合、回拉 |

上表为 GLB 原始时间和参考步幅。游戏中通过 Esc → 移动设置调整参数，只影响本局和后续游戏的播放，独立预览仍采用原始时长。游戏内玩家的 16 个移动片段按同一相位混合。每次模拟根据实际位移除以双步长度推进相位，默认向前行走约 1.35 周期/秒，奔跑约 1.50 周期/秒。玩家八向步长见 `src/modules/player/configs/strides.js`，各类丧尸的步幅和动作周期见 `src/modules/zombie/types/` 下各自的 `animation.js`。身高变化已烘焙在 pelvis 上。武器网格由预览页挂载，独立文件仅含握持动作和挂点轨迹。

Grab 单次播放后保持末帧，接续循环 Bite。双人预览的“互动 · 抓住并持续撕咬”同时混入玩家的 Resist，进入抓持后两段动作同周期运行。预览按固定角色间距 0.768 米对齐。实际游戏中面对不同身高和位置的目标，还需要实时校正接触点。

## 查看与构建

执行 `npm run dev` 后访问开发服务器的 `/models/`。双人对照下选择单个动作会让左右两侧模型同时播放该动作，便于验证骨骼兼容性。选择“各自移动”可按各自的真实时间对比两套步态，进度条跟随玩家。支持半速、四分之一速和暂停拖动。

左右下拉框可任意搭配。点击身体会暂停并标出离相机最近的命中区域和基础倍率，拖动视角不会触发判定。该射线只检查角色胶囊。实弹穿透、遮挡、距离衰减和倒地请用[射击靶场](https://2361297687.github.io/exist2/?range=Rifle)验证。

执行 `node scripts/preview-characters.js` 生成独立的 `dist/models/index.html`，可离线查看。发布时在 `npm run build` 之后执行，以免被主游戏构建清空。

## 更新动作和检查兼容性

GLB 本身是角色资源。修改美术时保留骨骼、原始动作和武器挂点。仅换外观时直接在暂停菜单导入。更新正式动作时应执行以下检查。

1. 在版本控制中保存角色文件。执行 `node scripts/bakeActions.js` 可更新八个内置 GLB 的移动轨道，为每类丧尸重新生成 17 段补充动画，并为每个玩家重新烘焙 23 段补充动画和碰撞轨迹，含合成动作使用的胸部支点。脚本以文件内 actionSource 记录的源区间为基准，保留源网格、贴图和原有非移动核心动作。请勿对布局已改变的外部 GLB 直接运行。
2. 执行 `npm run check:animations` 只读检查八个 GLB、胸部支点、武器挂点与动作时长，再运行 `npm test`。一致性测试对每段动画采样 61 个相位，与 Three.js AnimationMixer 对照。玩家核心 6 段及正向奔跑与撕咬型 5 段另经正式控制器检查。比较使用角色局部空间并对齐相位，排除世界朝向及外部受力。
3. 执行 `npm run build:site` 生成游戏和模型测试场。用 `npm run standalone` 另行生成离线游戏。
