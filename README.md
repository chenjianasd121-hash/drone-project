# 云翼乡递｜CloudWing 无人机配送平台

云翼乡递面向校园等有固定配送站和收货节点的场景。平台把用户寄件、运营调度、设备状态和配送事件放在同一流程中。用户可以提交订单并跟踪进度，运营人员可以确认订单、分配设备和处理异常，管理员负责账号、站点和设备资料。仓库提供模拟 Agent，用于在本地验证从接单到投件及任务完成的软件流程。

## 功能概览

| 界面 | 主要功能 |
| --- | --- |
| 用户端 | 查找配送站和收货节点，填写收件和包裹信息，查询自己的订单、任务进度与配送事件，在允许的阶段取消订单。 |
| 运营端 | 在工作台查看待处理订单和设备概览，确认订单、分配可用设备、创建与启动配送任务。可以查看任务事件、轨迹和异常详情，并记录处置结果。 |
| 管理端 | 管理用户和运营账号、审核运营申请、维护站点和节点、管理无人机及 Agent，查询任务、操作审计和系统状态。 |

## 一笔订单如何流转

1. **创建订单**。用户选择站点和收货节点，填写包裹及收件资料。页面向后端提交订单，同一请求的重试沿用幂等键。
2. **确认与调度**。运营人员确认订单后选择可用设备，创建任务，再单独发出启动请求。后端记录订单、任务和命令状态，并通过 MQTT 与 Agent 交换消息。
3. **上报与核对**。模拟 Agent 回报命令结果和配送事件。界面分别显示命令受理、任务执行和投件结果。服务端依据状态流转规则更新任务，处理重复消息，并在重连时核对待确认状态。
4. **查询与处置**。用户在订单详情查看进度，运营人员在任务详情查看增量事件和轨迹。异常工作台支持查看记录、保存处置草稿和提交处置结果。

[订单与模拟配送联调](web/docs/订单配送联调.md) 记录了主要页面和联调路径。[共享状态机](contracts/state-machines.json) 定义订单、任务与命令的流转规则。

## 模块和技术栈

| 目录 | 职责 |
| --- | --- |
| [`web/`](web/) | Vue 3、TypeScript、Vite、Element Plus 和 Pinia。放置用户、运营与管理页面、API 客户端及前端测试。详见 [前端文档](web/README.md)。 |
| [`server/`](server/) | Java 17、Spring Boot、MySQL、Flyway 和 MQTT 客户端。提供 `/api/v1` 业务 API，处理身份、订单、调度、异常、设备与轨迹。数据库迁移位于 [`db/migration/`](server/src/main/resources/db/migration/)。 |
| [`agent/`](agent/) | Python 3.10+、paho-mqtt 和 SQLite。提供模拟配送执行、事件存储、消息发送队列和断线重连。详见 [Agent 文档](agent/README.md) 和 [本地模拟说明](agent/docs/local-agent.md)。 |
| [`contracts/`](contracts/) | 共享 OpenAPI、JSON Schema、状态机、MQTT 和 WebSocket 消息规范。[OpenAPI 入口](contracts/openapi/cloudwing-api.json) 可用于查阅业务接口。 |
| [`infrastructure/`](infrastructure/)、[`deploy/`](deploy/) | 本地 EMQX Broker 配置，以及 Nginx 和 systemd 部署示例。 |
| [`scripts/`](scripts/)、[`quality/`](quality/) | 跨模块契约校验、API 导出和 [验收场景](quality/smoke-scenarios.json)。 |

## 本地开发

准备 JDK 17、Maven、MySQL、Python 3.10 或以上、Node.js 20.19 或以上及 npm 10 或以上。Maven 构建后端时会调用 Python 生成 Java 契约。启动仓库提供的 EMQX Compose 服务需要 Docker。以下示例按 PowerShell 编写。Windows 上克隆时可用 `git -c core.autocrlf=false clone https://github.com/chenjianasd121-hash/drone-project.git`，保留契约文件与 SQL 脚本的 LF 换行，以便复现文件校验结果。

### 1. 准备数据库和后端

创建一个本地 MySQL 开发库，配置可访问该库的用户。首次启动可将 `CLOUDWING_MIGRATE` 设为 `true`，让 Flyway 建表。示例中的用户名、密码和签名密钥请替换为自己的开发值。

```powershell
$env:CLOUDWING_DB_URL = "jdbc:mysql://127.0.0.1:3306/cloudwing"
$env:CLOUDWING_DB_USERNAME = "your_local_user"
$env:CLOUDWING_DB_PASSWORD = "your_local_password"
$env:CLOUDWING_JWT_SECRET = "replace-with-your-own-long-local-secret"
$env:CLOUDWING_MIGRATE = "true"
$env:CLOUDWING_MQTT_ENABLED = "false"
cd server
mvn -s settings.xml spring-boot:run
```

后端默认监听 `127.0.0.1:8080`。上述设置适合先启动界面与业务 API。模拟配送联调需要启用 MQTT，并使用模拟设备身份。

### 2. 启动前端

从仓库根目录打开另一终端。

```powershell
cd web
npm ci
npm run dev
```

打开 `http://127.0.0.1:5173`。Vite 默认将 `/api` 代理到 `http://127.0.0.1:8080`。后端地址变更时，参照 [前端环境变量示例](web/.env.example) 设置 `CLOUDWING_API_TARGET`。

### 3. 联调模拟配送

使用 [本地 EMQX 说明](infrastructure/emqx/README.md) 启动 Broker，再将后端的 `CLOUDWING_MQTT_ENABLED` 设为 `true`，通过 `CLOUDWING_MQTT_URI` 指定 Broker 地址。[本地开发脚本](server/scripts/local.py) 提供 `init`、`migrate`、`seed` 和 `agent-config`。使用脚本时，先用 `init` 为本机 MySQL 生成项目配置，再执行迁移和填充演示数据，最后生成模拟 Agent 配置。Agent 的启动方式、消息检查和重连验证见 [消息通信本地测试指南](agent/docs/消息通信本地测试指南.md)。

## 检查与测试

从仓库根目录可分别检查 API 契约、消息契约、状态机和验收场景。

```powershell
python scripts/verify.py --check api-contract
python scripts/verify.py --check message-contract
python scripts/verify.py --check state-machine
python scripts/smoke.py --contract-only
```

- 在 `web/` 运行 `npm run type-check` 和 `npm run test:unit` 检查类型和单元测试。运行 `node scripts/generate-api.mjs --check` 检查 OpenAPI 生成物。端到端测试命令见 [前端验证说明](web/docs/verification.md)。
- 在 `agent/` 创建虚拟环境并安装 `.[dev]` 后，可运行 `python scripts/agent_smoke.py`，验证软件模拟配送流程。其他检查见 [Agent 模块检查清单](agent/module-check.json)。MQTT 集成测试需要本地 Broker。
- 联调时可以创建一笔模拟订单，验证确认、分配、执行和投件的状态回显。再检查重复投件拦截、Agent 断线重连以及异常处置，覆盖订单状态之外的常见边界场景。

### 本地验证结果与当前限制

- Windows 本地验证中，前端类型检查、开发服务器首页请求和 100 项单元测试通过。MySQL 上顺利执行 Flyway 的 6 项迁移，后端验证码接口返回 HTTP 200。
- Agent 的 6 项软件模拟场景通过。运行排除 EMQX 的 pytest 时，183 项通过，9 项 MAVLink UDP 测试在 Windows 上出现超时或端口绑定失败。
- `npm run build` 需要当前仓库缺失的 `web/public/delivery-assets/home/hero-background.png`。`npm run test:contract` 的 OpenAPI 生成物检查通过，后续素材检查因缺少 `ui/` 下的原始设计文件而失败。
- `python scripts/verify.py --check all` 需要当前缺失的 `docs/TDD.md`、`docs/后端开发规范.md` 和 `docs/接口文档-v0.1.md`。独立的迁移策略校验还需要在 [迁移策略](contracts/database/compatibility.json) 中补齐后续 SQL 脚本的校验值，从 V4 开始。真实 EMQX 联调与实机验证需要各自的运行环境。
