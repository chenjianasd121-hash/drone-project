# 云翼乡递 Python Agent

本模块实现外挂机载 Linux 计算机到 DUP Mini 的第一阶段飞控接入基础。它默认只读，不会在启动后自动解锁、起飞或输出 PWM。

## 当前交付状态

软件已实现：

- 最小 `AgentCore`：本地命令注入、共享状态机、SQLite 事件/命令/投件幂等/outbox 和恢复对账。
- `MissionManager` + `DeliveryService` 的完整软件配送路径，仅允许模拟飞控，重启不重放动作。
- 保留 `LocalCommunicationClient`；新增 paho-mqtt 2.1.0 / MQTT 5 的 `MqttCommunicationClient`，支持持久化后入站确认、PUBACK 确认 outbox、重连快照和周期上报。
- 六项真正执行 Agent 逻辑的 smoke，详细边界、事务设计和文件清单见 [local-agent.md](docs/local-agent.md)。
- 从 `contracts/schemas/domain.json` 确定性生成共享 Python 枚举。
- 同步、MAVLink-free 的 `FlightController` 接口。
- 有状态的 `SimulatedFlightController`，支持延迟、失败、拒绝、超时和投件幂等。
- `MavlinkFlightController` 的 serial/UDP 连接、HEARTBEAT 发现，以及单 transport、单接收线程、单 generation 的重连生命周期。
- HEARTBEAT、SYS_STATUS、BATTERY_STATUS、GLOBAL_POSITION_INT、GPS_RAW_INT、ATTITUDE 的实际消息解析。
- 默认严格按已发现的目标 system/component 过滤 HEARTBEAT、遥测和 `COMMAND_ACK`；额外遥测组件只能显式列入白名单。
- `COMMAND_ACK` 按命令号和消息真实来源 system/component 关联，并保持 ACK 与动作完成分离。
- 投件 PWM 执行 release、显式保持时间、reset 两阶段流程；释放一经发送，即使 ACK 拒绝或超时也尽力复位。
- 能力矩阵加载、未知能力默认拒绝、`allow_actuation=false` 默认安全开关。
- UDP MAVLink 模拟器，可停止心跳/遥测并配置 ACK 结果。
- 自动化测试、lint、类型检查、字节码编译与安装包导入检查。

自动化测试和 UDP 模拟器已验证。DUP Mini 实机尚未验证，任何能力都没有被本模块自动提升为 `HARDWARE_VERIFIED`。

## 依赖只放在 F 盘

本项目的系统 Python 可位于 C 盘，但 Agent 虚拟环境、下载缓存、构建临时文件和字节码缓存均可固定在 `F:\CloudWing`：

```powershell
cd F:\CloudWing\agent
powershell -ExecutionPolicy Bypass -File scripts\setup_f_drive.ps1
```

默认落点：

- 虚拟环境：`F:\CloudWing\agent\.venv`
- pip 缓存：`F:\CloudWing\.cache\pip`
- Python 字节码：`F:\CloudWing\.cache\pycache`
- 安装临时文件：`F:\CloudWing\tmp\python-deps`

脚本不会执行全局安装或 `--user` 安装。

## 工程结构

```text
agent/
  config/agent.example.json
  docs/dup-mini-test-plan.md
  scripts/generate_contracts.py
  scripts/module_check.py
  scripts/setup_f_drive.ps1
  src/cloudwing_agent/
    generated/
    flight/
    simulator/
    telemetry/
  tests/
  module-check.json
  pyproject.toml
```

原始 MAVLink、`pymavlink` 和连接操作只存在于 `flight/`。`simulator/` 是公开入口，实际协议模拟实现仍位于飞控边界内。

## 快速验证

本机 EMQX 的中文复测步骤见 [消息通信本地测试指南](docs/消息通信本地测试指南.md)。
MQTT 常驻入口只等待外部命令，不自动创建 Mission；默认仍禁止动作。

```powershell
cd F:\CloudWing
powershell -ExecutionPolicy Bypass -File agent\scripts\run_mqtt_agent.ps1
```

真实 Broker 集成测试显式运行 `python agent/scripts/module_check.py mqtt-integration`；
普通 pytest 不依赖 Broker。测试使用独立身份和 F 盘测试数据库，并清理自身 retained 消息/会话。

运行 Agent 自检：

```powershell
cd F:\CloudWing\agent
python scripts\module_check.py contract-generation
python scripts\module_check.py lint
python scripts\module_check.py type-check
python scripts\module_check.py pytest
python scripts\module_check.py build-import
python scripts\module_check.py agent-smoke
```

运行全仓验收：

```powershell
cd F:\CloudWing
python scripts\verify.py --check all
python scripts\verify.py --run-modules
python scripts\smoke.py --contract-only
```

## 纯软件模拟飞控

新的本地 Agent 主干可运行完整模拟任务：

```powershell
cd F:\CloudWing\agent
python scripts\agent_smoke.py
```

该命令运行六项隔离的 Agent 场景，自动将 SQLite 和临时文件放到 F 盘。不是 Web、Server 或
DUP Mini 实机闭环。需要保留单条模拟任务的 SQLite 历史时，使用
[本地 Agent 入口](docs/local-agent.md)；原始只读飞控入口仍按下述方式工作。

示例配置保持 `allow_actuation=false`。只有明确的软件测试才允许把副本改为 `true`，然后运行：

```powershell
F:\CloudWing\agent\.venv\Scripts\python.exe -m cloudwing_agent.main `
  --config F:\CloudWing\agent\config\agent.example.json `
  --controller simulated `
  --once
```

不会自动调用 `arm()` 或其他动作；命令行入口只连接并读取遥测。

## UDP MAVLink 模拟器

终端 1：

```powershell
cd F:\CloudWing\agent
.\.venv\Scripts\python.exe -m cloudwing_agent.simulator.mavlink_simulator `
  --endpoint udpout:127.0.0.1:14550
```

终端 2：

```powershell
cd F:\CloudWing\agent
.\.venv\Scripts\python.exe -m cloudwing_agent.main `
  --config config\agent.example.json `
  --controller mavlink `
  --once
```

该链路证明本项目的编解码、心跳、来源过滤、重连、PWM 顺序和 ACK 处理正确，不证明 DUP Mini 支持相同命令。

## 操作结果语义

- `SUCCESS`：软件动作或连接动作已完成。
- `IN_PROGRESS`：飞控 ACK 接受或报告进行中，但真实动作完成尚未证明。
- `REJECTED`：参数、状态或飞控结果明确拒绝。
- `NOT_SUPPORTED`：能力未知、不支持、未通过实机能力门槛或没有验证过的命令映射。
- `SAFETY_BLOCKED`：能力可能存在，但安全开关或 PWM 参数不允许发送。
- `TIMED_OUT`：HEARTBEAT 或 `COMMAND_ACK` 超时。

`COMMAND_ACK ACCEPTED` 永远不会被当作起飞、返航、降落或投件已经完成。

`release_payload` 的 `raw_result` 分别保存 `release` 与 `reset` 的结果、是否实际发送、两阶段时间和配置保持时间。只要 release 已发送，就在保持时间到达后尝试 reset。两步均收到 ACCEPTED 时，顶层状态仍为 `IN_PROGRESS`，`mechanical_result` 仍为 `UNKNOWN`；release ACK 超时、拒绝或 reset 失败也会保留各自结果，并且同一幂等键不会自动再次输出 release PWM。

## 配置与安全

- `allow_actuation` 默认 `false`。
- hardware 模式必须明确配置 serial、端口和波特率。
- hardware 动作除安全开关外，还要求对应能力为 `HARDWARE_VERIFIED`。
- `release_payload` 还要求 Mission/幂等键、PWM 通道、释放值、保持毫秒数、复位值及电机通道隔离；四个 PWM 配置任一为 `null` 都会返回 `SAFETY_BLOCKED`，不会输出 PWM。
- `telemetry_component_whitelist` 默认为空。HEARTBEAT 与 ACK 始终只接受目标组件；同一 system 的其他组件只有显式列入该白名单后才可更新遥测。
- 未配置字段保持 `null`，不会猜测 COM 口、波特率、TTL 电压、PWM 通道、脉宽或保持时间。
- 示例程序不会自动解锁、起飞或输出 PWM。

## DUP Mini 分阶段测试

完整步骤见 [docs/dup-mini-test-plan.md](docs/dup-mini-test-plan.md)。顺序固定为：

1. 纯软件 `SimulatedFlightController`。
2. UDP MAVLink 模拟器。
3. 拆桨、`allow_actuation=false` 的 DUP Mini 只读串口测试。
4. 能力和电气参数确认后的无桨控制/PWM 测试。
5. 合格人员、人工接管和安全区域下的受控低高度飞行。

## 仍待工程师或实机确认

- TTL 是 3.3V 还是 5V，TELEM 引脚与 TX/RX/GND 线序。
- 最终空闲 TELEM、运行时波特率、MAVLink 1/2 和 dialect。
- DUP Mini 实际支持的消息、命令和 ACK 字段。
- 起飞、航点、悬停、返航、降落的模式与动作完成判据。
- AprilTag 闭环所需位置/速度目标、坐标系、频率和失联行为。
- 舵机消息、PWM 通道、释放值、保持时间、复位值和断电/重启/失联默认值。
- 串口失联后的悬停、返航或降落策略，以及遥控器接管优先级。

参考资料：

- [DUP Mini 产品介绍](https://www.acoinfo.com/deep-uav-pilot-mini)
- [DUP Mini 官方硬件规格](https://docs.acoinfo.com/dup/introduce/spec/mini_hardware.html)
- [MAVLink 官方文档](https://mavlink.io/en/)
