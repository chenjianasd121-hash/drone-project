# DUP Mini 分阶段接入与安全测试

本文只规定云翼乡递 Python Agent 的接入验证顺序，不替代飞控厂商手册、现场安全流程或合格操作人员判断。

## 已知事实与使用边界

当前资料可确认：

- DUP Mini 是飞控，Python 配送业务运行在外挂机载 Linux 计算机。
- 官方规格列出 3 路 UART/TELEM、10 路 PWM、2 路 GPS、2 路 DroneCAN，最高 42 通道 Actuator 输出。
- 官方硬件页将 TELEM1、TELEM2、TELEM3 标为遥测接口，连接器规格为 BM06B-GHS。
- 官方硬件页说明 Type-C DEBUG 连接电脑后会出现两个 COM；地面站使用的 USB 串行设备标称 57600 波特率。这个 USB 参数不能直接当作运行时 TELEM 的最终波特率。
- X500 装配资料中，电机使用 FMU PWM OUT 1-4，RTK 接 GPS，光流接任意一个 TELEM。该装配示例有助于发现端口冲突，但不能证明实机当前配置完全相同。
- 工程师已确认可经 MAVLink 控制某一路 PWM，但消息、通道、脉宽、安全复位值和机械完成证据仍未确认。

仍必须现场确认：TTL 电压、TELEM 引脚与 TX/RX/GND 线序、共地、空闲 TELEM、波特率、MAVLink 版本/dialect、支持消息、飞行模式、PWM 通道和所有失联行为。

## 阶段 1：纯软件

使用 `SimulatedFlightController`，显式设置 `allow_actuation=true` 才能推进模拟动作。

验收：

- 连接、解锁、起飞、目标点、相对移动、悬停、投件、返航、降落和中止状态变化正确。
- 模拟遥测 `is_simulated=true`。
- 可注入成功、失败、拒绝和超时。
- 同一 Mission/幂等键最多进行一次投件尝试。

## 阶段 2：UDP MAVLink 模拟器

使用 `MavlinkUdpSimulator` 与 `MavlinkFlightController` 验证编解码和程序逻辑。

验收：

- 周期 HEARTBEAT 能发现 `target_system` 和 `target_component`。
- 位置、电量、GPS、姿态字段按契约单位解析。
- HEARTBEAT 中断后连接过期。
- 遥测停止但 HEARTBEAT 继续时，遥测仍会过期。
- `COMMAND_ACK` 的 ACCEPTED、DENIED、UNSUPPORTED 和无 ACK 超时映射正确，并按命令号及消息真实来源 system/component 关联。
- ACCEPTED 只记为 `IN_PROGRESS`，不记为动作完成。
- 初次 HEARTBEAT 发现目标后，错误 system/component 的 HEARTBEAT、遥测和 ACK 均被忽略；同一 system 的额外遥测组件仅在显式白名单中允许。
- PWM 模拟只在通道、释放值、保持毫秒数和复位值全部显式配置后执行；同一投件依次且仅发送一次 release 与一次 reset，通道一致、参数正确、保持时间生效。
- release 一经发送，release ACK 拒绝或超时后仍会尝试 reset；结果分别记录，机械投件仍为未知，同一幂等键不会再次 release。
- 重复 connect、心跳过期、接收异常、首次连接失败和重复 disconnect 后，旧 transport/线程均退出；重连后只有一个 transport、一个接收线程和一个有效 generation。
- 旧 generation 的 HEARTBEAT、遥测和 ACK 不得影响新 generation。

本阶段结果只能记为软件/模拟器验证，不能更新为 `HARDWARE_VERIFIED`。

## 阶段 3：DUP Mini 只读测试

前置条件：

1. 拆除螺旋桨。
2. 使用 Type-C 连接 QGC。
3. 查明光流等设备已经占用的 TELEM，选择未占用端口。
4. 在 QGC 中为该端口启用 MAVLink 并设置波特率。
5. Python 串口配置使用相同波特率。
6. 接线前取得厂商线序并测量/确认 TTL 电压。
7. 确认 TX 对 RX、RX 对 TX、GND 共地，禁止只凭插头外形猜线序。
8. 使用 USB 转 TTL 或最终机载板连接。
9. `run_mode=hardware`，`connection_type=serial`，`allow_actuation=false`。

只允许验证：

- HEARTBEAT 发现和超时。
- `target_system` / `target_component`。
- 实际收到的只读遥测及单位。
- 串口断开和进程退出。

禁止在本阶段解锁、起飞、返航、降落、位置控制或输出 PWM。

## 阶段 4：无桨控制测试

只有对应命令已形成书面映射、能力矩阵调整为 `HARDWARE_VERIFIED`，并经过现场负责人确认后才可开启 `allow_actuation`。

逐项测试：

1. 通用 `COMMAND_ACK`，明确 ACK 与动作完成判据的区别。
2. 飞控拒绝、暂时拒绝、不支持和超时。
3. 经实物追线确认的非电机 PWM 舵机通道。
4. 释放值、保持时间、复位值、掉电值、飞控重启值和串口失联值。
5. 重复命令与同一 Mission 投件幂等。
6. 解锁保护、遥控器优先级和人工中止。
7. Agent 串口断开、机载计算机断电和地面站断开行为。

电机通道与舵机通道必须分别登记。X500 资料中的 PWM 1-4 电机占用是重要警示，但最终仍以实机配置和布线为准。

## 阶段 5：受控低高度飞行

必须具备：

- 合格操作人员和遥控器人工接管。
- 封闭安全区域，无人员进入起降和投放危险区。
- 已完成无桨测试并留有记录。
- 已确认低电、围栏、遥控器失联、数传失联和 Agent 串口失联策略。
- 已验证返航/降落的真实完成判据。
- 先测试单个动作，再测试任务链，最后才测试视觉闭环和投件。

任何能力未验证或现场状态与测试记录不一致时，恢复 `allow_actuation=false` 并停止自动闭环。

## 实机记录模板

| 项目 | 记录 |
|---|---|
| 飞控固件版本 | 待填写 |
| QGC 版本 | 待填写 |
| TELEM 端口 | 待填写 |
| TTL 电压 | 待填写 |
| 引脚/线序依据 | 待填写 |
| 波特率 | 待填写 |
| MAVLink 版本/dialect | 待填写 |
| 测试命令/消息 | 待填写 |
| ACK 结果 | 待填写 |
| 动作完成证据 | 待填写 |
| PWM 通道/用途 | 待填写 |
| 释放/保持/复位/失联值 | 待填写 |
| 操作人员/安全员 | 待填写 |
| 日期、场地、桨状态 | 待填写 |
