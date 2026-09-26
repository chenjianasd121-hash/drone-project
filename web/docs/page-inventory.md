# 管理员页面清单

2026-09-08 布局统一补充：所有管理员页面移除面包屑；左侧导航与顶栏改为独立于原型主题的公共组件。页面主体的尺寸以 `/admin/users` 为基准，业务图片和配色保持原样。原型间不同的侧栏宽度和页面字号不再保留。

确认范围：2026-09-08。视觉以现有 HTML 浏览器效果为准，优先原图标与颜色；仅电脑端，铺满浏览器。无对应原型的界面暂不实施。

原型已转换为可编辑 Vue 模板；没有 iframe、整页 v-html 或整页截图覆盖。地图和趋势素材按原型复用。

## 页面与路由

| 页面               | 路由                          | 原型来源                                                                 | 接口边界                                        |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------- |
| 系统管理总览       | /admin/overview               | ui/成品/成品/管理员/系统管理总览*导航展开版/系统管理总览*导航展开版.html | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 普通用户管理       | /admin/users                  | ui/成品/成品/管理员/普通用户管理/普通用户管理/index.html                 | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 调度运营管理       | /admin/operators              | ui/成品/成品/管理员/调度运营/调度运营管理/index.html                     | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 注册申请           | /admin/applications           | ui/成品/成品/管理员/调度运营/调度运营注册申请/index.html                 | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 角色权限管理       | /admin/roles                  | ui/成品/成品/管理员/角色权限管理主页面/index.html                        | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 无人机设备         | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理主页面/index.html       | 查询契约已定义；管理写入仍为 Mock-only          |
| Agent 管理         | /admin/agents                 | ui/成品/成品/管理员/Agent管理/Agent管理主页面/index.html                 | 查询契约已定义；管理写入仍为 Mock-only          |
| 连接与服务健康检查 | /admin/agent-health           | ui/成品/成品/管理员/Agent管理/Agent连接与服务健康检查页/index.html       | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 配送站管理         | /admin/stations               | ui/成品/成品/管理员/配送站管理/配送站管理主页面/index.html               | 站点/节点查询与创建契约已定义；本批不接后端     |
| 收货节点管理       | /admin/nodes                  | ui/成品/成品/管理员/收货节点管理/收货节点管理主页面/index.html           | 站点/节点查询与创建契约已定义；本批不接后端     |
| 节点现场检查与启用 | /admin/node-inspection        | ui/成品/成品/管理员/收货节点管理/节点现场检查与启用页/index.html         | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| Mission 管理       | /admin/missions               | ui/成品/成品/管理员/Mission管理主页面/Mission管理主页面.html             | 查询契约已定义；管理写入仍为 Mock-only          |
| 系统日志           | /admin/logs                   | ui/成品/成品/管理员/系统日志主页面/index.html                            | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 基础信息           | /admin/settings-basic         | ui/成品/成品/管理员/系统设置/系统设置主页面\_基础信息/index.html         | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 配送业务规则       | /admin/settings-delivery      | ui/成品/成品/管理员/系统设置/系统设置*配送业务规则*无弹窗/index.html     | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 通知设置           | /admin/settings-notifications | ui/成品/成品/管理员/系统设置/系统设置\_通知设置页/index.html             | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 账号安全           | /admin/settings-security      | ui/成品/成品/管理员/系统设置/系统设置\_账号安全页/index.html             | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 日志与数据         | /admin/settings-data          | ui/成品/成品/管理员/系统设置/系统设置\_日志与数据/index.html             | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 系统状态           | /admin/settings-status        | ui/成品/成品/管理员/系统设置/系统设置*系统状态*统一布局版/index.html     | 页面管理接口不完整；Mock-only，不编造 HTTP 路径 |
| 管理专用通道       | /admin/login                  | ui/成品/成品/管理员/管理员登录页面/index.html                            | 登录契约已定义；本批 Mock                       |

所有页面主体已进行三个电脑视口的加载、图片与横向溢出检查。页面范围仅为 ADMIN；管理员登录不需要已有身份。

## 浮层与父页

| 浮层                  | 父页                          | 原型来源                                                                       | 归属                               |
| --------------------- | ----------------------------- | ------------------------------------------------------------------------------ | ---------------------------------- |
| user-create           | /admin/users                  | ui/成品/成品/管理员/普通用户管理/普通用户管理\_新建用户弹窗/index.html         | 父页响应式状态，不单独创建路由     |
| user-created          | /admin/users                  | ui/成品/成品/管理员/普通用户管理/普通用户管理\_账号创建成功弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| user-disable          | /admin/users                  | ui/成品/成品/管理员/普通用户管理/停用确认弹窗/index.html                       | 父页响应式状态，不单独创建路由     |
| user-disabled         | /admin/users                  | ui/成品/成品/管理员/普通用户管理/普通用户管理\_停用成功弹窗/index.html         | 父页响应式状态，不单独创建路由     |
| user-enable           | /admin/users                  | ui/成品/成品/管理员/普通用户管理/普通用户管理\_重新启用确认弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| user-enabled          | /admin/users                  | ui/成品/成品/管理员/普通用户管理/普通用户管理\_重新启用成功弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| drone-create          | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理\_新增无人机弹窗/index.html   | 父页响应式状态，不单独创建路由     |
| drone-created         | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理\_登记成功弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| drone-disable         | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理\_停用确认弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| drone-disabled        | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理\_停用成功弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| drone-enable          | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理\_重新启用确认弹窗/index.html | 父页响应式状态，不单独创建路由     |
| drone-enabled         | /admin/drones                 | ui/成品/成品/管理员/无人机设备管理/无人机设备管理\_重新启用成功弹窗/index.html | 父页响应式状态，不单独创建路由     |
| agent-create          | /admin/agents                 | ui/成品/成品/管理员/Agent管理/注册Agent弹窗/index.html                         | 父页响应式状态，不单独创建路由     |
| agent-created         | /admin/agents                 | ui/成品/成品/管理员/Agent管理/注册成功弹窗/index.html                          | 父页响应式状态，不单独创建路由     |
| agent-restored        | /admin/agent-health           | ui/成品/成品/管理员/Agent管理/恢复业务可用弹窗/index.html                      | 父页响应式状态，不单独创建路由     |
| node-create           | /admin/nodes                  | ui/成品/成品/管理员/收货节点管理/收货节点管理\_新增收货节点弹窗/index.html     | 父页响应式状态，不单独创建路由     |
| node-created          | /admin/nodes                  | ui/成品/成品/管理员/收货节点管理/收货节点管理\_创建成功弹窗/index.html         | 父页响应式状态，不单独创建路由     |
| node-enabled          | /admin/node-inspection        | ui/成品/成品/管理员/收货节点管理/节点现场检查\_启用成功弹窗/index.html         | 父页响应式状态，不单独创建路由     |
| application-review    | /admin/applications           | ui/成品/成品/管理员/调度运营/注册申请审核抽屉/index.html                       | 父页响应式状态，不单独创建路由     |
| delivery-confirm      | /admin/settings-delivery      | ui/成品/成品/管理员/系统设置/配送业务规则\_保存确认弹窗/index.html             | 父页响应式状态，不单独创建路由     |
| delivery-saved        | /admin/settings-delivery      | ui/成品/成品/管理员/配送业务规则\_保存成功弹窗/index.html                      | 父页响应式状态，不单独创建路由     |
| notifications-confirm | /admin/settings-notifications | ui/成品/成品/管理员/系统设置/通知设置\_保存确认弹窗/index.html                 | 父页响应式状态，不单独创建路由     |
| notifications-saved   | /admin/settings-notifications | ui/成品/成品/管理员/系统设置/通知设置\_保存成功弹窗/index.html                 | 父页响应式状态，不单独创建路由     |
| security-confirm      | /admin/settings-security      | ui/成品/成品/管理员/系统设置/账号安全\_保存确认弹窗/index.html                 | 父页响应式状态，不单独创建路由     |
| security-saved        | /admin/settings-security      | ui/成品/成品/管理员/系统设置/账号安全\_保存成功弹窗/index.html                 | 父页响应式状态，不单独创建路由     |
| data-confirm          | /admin/settings-data          | ui/成品/成品/管理员/系统设置/系统设置*日志与数据*保存确认弹窗/index.html       | 父页响应式状态，不单独创建路由     |
| data-saved            | /admin/settings-data          | ui/成品/成品/管理员/系统设置/系统设置*日志与数据*保存成功弹窗/index.html       | 父页响应式状态，不单独创建路由     |
| station-created       | /admin/stations               | ui/成品/成品/管理员/配送站管理/配送站管理\_创建成功弹窗/index.html             | 保留组件，创建表单缺失，不提供入口 |

## 明确未实现

- 用户/运营/设备/Agent/节点/站点的缺失详情页和编辑页；没有原型的维护记录、角色新增、权限编辑、完整通知中心。
- 新增配送站表单、资源配置、缺失的备份/存储报告/模板编辑/配置快照详情。
- 公开注册、用户下单、运营调度工作区及缺失的官网导航目标。
- 真实地图、视频、遥测、短信、摄像头、AprilTag 识别及设备动作。

## 迁移差异

- 常规交互使用 Element Plus，保留原素材和原色；控件的微小间距、焦点样式可能与原 HTML 有差异。
- 固定电脑字号，布局随浏览器铺开；长表格在自身区域横向滚动，长浮层内部滚动。
- 原型只给出的第一页数据被补充为确定性演示记录以支持分页；后续示例行明确使用 DEMO 编号。
- 新增记录、启停用、审核、设置保存会更新内存数据与审计；不把静态成功内容当作后端执行结果。
- 登录与图形验证码使用本地演示逻辑；不接后端，不持久化身份。注册开关初始关闭。
- 部分协议文字按当前架构改为 MQTT；模拟检查不代表连接真实设备或执行真实检测。
- 素材清单、原型检查记录、重复字体副本及素材构建文件未搬入运行资源。

## 验证记录

实际验证项与执行结果写入同目录的 verification.md；测试截图和失败诊断保留在 test-results/。
