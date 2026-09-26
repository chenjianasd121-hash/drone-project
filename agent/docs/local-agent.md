# 本地 Agent 软件闭环

本阶段仅验证 Agent。没有 Server、Web、MQTT Broker、摄像头或 DUP Mini 实机参与。

本文描述 LocalCommunicationClient 软件场景。新增的真实 MQTT + 模拟飞控接入见
[消息通信本地测试指南](消息通信本地测试指南.md)，两种通信方式均保留。

## 运行与文件位置

现有 MAVLink 只读诊断入口 `python -m cloudwing_agent.main` 保持不变。新的本地入口只接受
`simulation` 配置和 `SimulatedFlightController`，hardware 在打开数据库、通信和飞控之前拒绝。
`allow_actuation` 仍默认 false。示例的 `simulation_takeoff_altitude_m=8.0` 仅是软件模拟高度，
不是实机参数；PWM 通道、脉宽、保持时间、串口和波特率均保持未配置。

```powershell
cd F:\CloudWing
$env:TEMP='F:\CloudWing\tmp\agent-checks'
$env:TMP=$env:TEMP
$env:TMPDIR=$env:TEMP
$env:PYTHONPYCACHEPREFIX='F:\CloudWing\.cache\pycache'
$env:PIP_CACHE_DIR='F:\CloudWing\.cache\pip'
$env:RUFF_CACHE_DIR='F:\CloudWing\.cache\ruff'
$env:MYPY_CACHE_DIR='F:\CloudWing\tmp\agent-checks\mypy-cache'
agent\.venv\Scripts\python.exe -m cloudwing_agent.core `
  --config agent\config\agent.example.json --allow-simulated-actuation
```

可选 `--command F:\CloudWing\path\command.json` 注入自有 MessageEnvelope/MissionCommand。
不传时创建一条明确标记为模拟的示例 Mission。数据库保留历史，因此重复使用示例 Mission ID
会被拒绝，不会为方便演示删除历史或重放投件。开始新的任务应提供新的 Mission ID。

`local_event_store_path` 支持绝对路径，相对路径固定以 `agent/` 为基准，与 shell 工作目录无关。
默认数据库在 `F:\CloudWing\tmp\agent-runtime\events.sqlite3`，WAL、SHM 和进程锁在同目录。
所有自动化测试使用 `tmp_path`，独立 smoke 在 `F:\CloudWing\tmp\agent-smoke\run-*` 中运行并清理。
标准库 sqlite3，无数据库依赖、全局安装或 `--user` 安装。

## 模块与契约

`AgentCore` 组装 `LocalEventStore -> DeliveryService -> MissionManager`，连接模拟飞控，
启动 `CommunicationClient`，在入口路由命令，在出口发送 outbox。只存在一个 Mission worker。
开始和停止串行化；停止先拒绝新命令，再等待当前动作收尾、取消后续动作，最后关闭通信、飞控和
数据库。进程级文件锁防止两个 Core 同时拥有同一 SQLite，异常进程退出后锁由操作系统释放。

`generate_contracts.py` 从 domain.json 与 mqtt.json 生成枚举和 dataclass：MissionSummary、
MissionEvent、VisionStatusPayload、MessageEnvelope、MissionCommand、CommandAck、
AgentHeartbeat、MissionEventPayload、HealthPayload。运行时按生成的 schema 验证必填项、类型、
枚举、数值范围和 UTC 时间，不重新定义线上字段。状态机数据由同一生成器读取
`contracts/state-machines.json`，包含源码摘要并受 `--check` 漂移检查约束。

没有添加 RECONCILING 之类的私有 MissionStatus。恢复标志是本地元数据
`reconciliation_required`，通过 AgentHeartbeat.modules 与 HealthPayload.modules 上报。
状态快照使用契约中的 MissionSummary，放入 modules.missions，不新增私有 MQTT topic。

VisionStatusPayload 的现有契约没有 is_simulated 字段，因此模拟视觉通过内部不可变的
`SimulatedVisionObservation(payload, is_simulated=true)` 标记来源，不往严格 payload 塞入新字段。
MissionEvent 和 MissionEventPayload 均明确包含 is_simulated=true；健康消息及 ACK 的
flight_controller_ack 也包含该标记。视觉不访问摄像头。

## SQLite 与事务

Schema 只在 `storage/schema.py` 的顺序迁移中定义，版本在 `PRAGMA user_version`。
MQTT 增量迁移 v2 新增 latest_outbox 合并高频状态，保留所有 Mission、事件、命令和投件数据；
LocalCommunicationClient 原有 outbox 行为保持兼容。
迁移在事务内执行，未来版本拒绝打开。WAL + synchronous=FULL、外键启用、SQLite 临时表使用内存。

| 表 | 内容与约束 |
|---|---|
| metadata | Agent/Drone 绑定，禁止用原数据库静默改绑 |
| missions | 契约快照、状态、version、最后事件序号、待对账标记；active_slot 唯一 |
| mission_events | 不可变事件；event_id 和 Mission/sequence 唯一 |
| commands | command_id 唯一、原命令信封、CommandStatus 和最后 ACK/执行结果 |
| received_messages | message_id 唯一，关联原 command_id、信封和接收时间 |
| delivery_attempts | Mission 唯一与 mission_id:DROP 唯一、尝试时间、UNKNOWN/SUCCESS 和完整操作结果 |
| outbox | 单调 outbox_id、稳定 message_id、信封及发送确认时间 |

状态更新、版本递增、事件与事件 outbox 同事务提交。命令状态更新和 ACK outbox 同事务。
非法转换保持状态/version 不变，追加 TRANSITION_REJECTED 事件和稳定错误码。
同 command_id 的重复命令返回已存结果；相同 ID 携带不同内容会报冲突，不覆盖原记录。
message_id 去重同样持久化，重复消费不会产生第二次业务执行。

## 投件与恢复

投件先检查 Mission、HOVER、Tag、检测标志、对准标志、UTC 有效期、模拟标记和未投件记录。
随后通过 BEGIN IMMEDIATE 和唯一约束提交 UNKNOWN 尝试，再调用 FlightController.release_payload。
保存 OperationResult 全部字段，含飞控层可提供的 release/reset 综合结果。

只有模拟飞控明确 SUCCESS 才推进 DROP -> DELIVERED。IN_PROGRESS、失败、拒绝、超时、安全拦截
或异常均停止任务，记录 UNKNOWN/待对账；不会把 MAVLink ACK 接受当成机械完成。
DELIVERED 的转换另有持久化投件 SUCCESS 证据门槛。

恢复时保留原 Mission 状态，为所有非终态任务或未对账任务设置 reconciliation_required，
将未结束命令记为 TIMED_OUT/RECONCILIATION_REQUIRED，并上报快照。成功的历史投件证据保留；
已有 UNKNOWN 尝试即使发生在“释放完成但结果还未提交”的窗口也阻止再次投件。
不恢复 worker，不自动起飞、续飞、投件或返航；当前版本没有自动清除对账标记的入口。
任务中止在当前调用返回后停止新业务动作，调用模拟 abort_current_action，按共享合法边进入
ABORTED 或 FAILED，并保留待对账标记。

## 通信语义

MissionManager 与 DeliveryService 不依赖 LocalCommunicationClient。
未来 MQTT 适配器只需实现 CommunicationClient.start(handler, on_connected)、stop、publish。
publish 的 True 应表示传输层确认接受，不表示业务动作成功。

断线期间所有待发消息继续留在 SQLite，重连按 outbox_id 升序补发。每个 Mission 的事件 sequence
也因此保持顺序。发布抛异常或返回 False 不删除消息。发送确认与本地标记之间存在不可避免的
崩溃窗口，因此传输语义是至少一次；消息重发沿用原 message_id，接收端必须去重。
LocalCommunicationClient 的收集器会按 message_id 去重，但不宣称未来 MQTT 恰好一次。

## 可执行 Agent Smoke

```powershell
cd F:\CloudWing\agent
python scripts\agent_smoke.py
```

脚本自动使用 `.venv` 和 F 盘临时目录，场景名登记在 `quality/smoke-scenarios.json` 的
agent_scenarios，并注册到 agent/module-check.json。失败返回非零，不以契约检查代替执行。

| 场景 | 实际验证 |
|---|---|
| delivery_happy_path_agent | 注入开始命令，起飞、导航、模拟视觉、一次投件、返航、降落、COMPLETED |
| duplicate_drop_blocked | 第二次投件被数据库历史拦截，释放次数保持一次 |
| agent_restart_reconcile | 投件后关闭 Core，原 SQLite 重开，旧命令不重放 |
| communication_disconnect_outbox | 运行中断开，任务继续写事件，重连有序补发且不重复动作 |
| invalid_transition_blocked | 非法跳转拒绝，原状态不改变 |
| expired_or_duplicate_command_blocked | 过期无动作，重复 command_id 返回历史结果 |

单元/集成测试还使用真实子进程在模拟 release 返回前 os._exit，验证重启后 UNKNOWN claim
仍存在且新飞控零调用。硬件、Web/Server 的全系统 smoke 均不在本阶段验证范围。

## 本次文件清单

修改：agent/config/agent.example.json、agent/src/cloudwing_agent/config.py、agent/README.md、
agent/scripts/generate_contracts.py、agent/scripts/module_check.py、agent/module-check.json、
agent/src/cloudwing_agent/generated/domain_models.py、quality/smoke-scenarios.json。

新增：agent/docs/local-agent.md、agent/scripts/agent_smoke.py；src/cloudwing_agent/ 下的
contract_model.py、core/{__init__,__main__,agent}.py、communication/{__init__,client}.py、
delivery/{__init__,service}.py、mission/{__init__,manager,state_machine}.py、
storage/{__init__,schema,event_store,lease}.py、simulator/{vision,agent_scenarios}.py；
tests/ 下的 test_agent_cli.py、test_agent_contracts.py、test_agent_core.py、test_agent_smoke.py、
test_delivery_service.py、test_local_communication.py、test_local_event_store.py、
helpers/crash_after_release.py。
