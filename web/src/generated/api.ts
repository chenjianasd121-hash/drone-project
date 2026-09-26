export interface paths {
    "/exceptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 分页查询真实配送异常 */
        get: operations["listExceptions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exceptions/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 异常状态统计
         * @description 高优先级统计未关闭异常，今日关闭按 Asia/Shanghai 自然日统计，不受列表筛选影响。
         */
        get: operations["getExceptionStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exceptions/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 最近正式处置记录 */
        get: operations["listExceptionActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exceptions/{exception_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 异常详情、原始依据及本人草稿
         * @description 关联当前任务信息与本任务新鲜遥测；其他任务的无人机遥测不会挪用。返回最近 20 条正式记录及总数。
         */
        get: operations["getException"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exceptions/{exception_id}/draft": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 暂存本人异常处置草稿
         * @description 仅保存当前登录运营的草稿，不变更异常状态；expected_version 为本人草稿版本，首次为 0。
         */
        post: operations["saveExceptionDraft"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exceptions/{exception_id}/records": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 保存正式人工处置记录
         * @description 须核对确认及异常版本；观察/联系安全员变为处理中，恢复/误报变为已关闭。处置人由登录身份决定，不接受前端指定。不控制无人机。
         */
        post: operations["recordExceptionDisposition"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exceptions/{exception_id}/abort": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 核实异常后申请人工中止关联任务
         * @description 同时校验异常和任务版本、二次确认及原因，沿用 Mission 中止服务并原子保存处置记录。202 仅代表受理，等待 Agent 回执；不直接更改任务为已中止。
         */
        post: operations["abortExceptionMission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/registration-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 读取公开注册配置及启用站点节点
         * @description 仅返回注册可用性、协议版本、站点和节点名称及 ID；不返回邀请码或管理设置。
         */
        get: operations["getRegistrationOptions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 普通用户或邀请码授权运营注册
         * @description 本地短信码 1234；运营还须有效邀请码及启用站点。禁止注册 ADMIN。需同意当前版本协议，密码 BCrypt 保存，成功返回短期 JWT。手机号/账号唯一约束避免重复创建；此匿名认证接口不缓存幂等 JWT 响应，超时后应尝试登录核验，不自动重试。
         */
        post: operations["registerAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/captcha": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 获取或刷新登录图片验证码
         * @description 返回随机 PNG 图片及不透明 ID；120 秒有效，每次校验消耗一次。刷新时可提交 previous_id 作废旧图。全局限流，响应禁止缓存，不返回答案。
         */
        get: operations["getLoginCaptcha"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 账号密码登录
         * @description 真实数据库账号密码登录，服务端决定角色；注册可用性由服务端配置控制。OPERATOR/ADMIN 必须校验图片验证码，USER 可用图片验证码或显式启用的本地开发短信码 1234。错误图片、过期或已使用图片返回 400 CAPTCHA_INVALID；错误开发短信码返回 400 SMS_CODE_INVALID。登录限流，禁用账号拒绝。
         */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password-reset/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 验证普通用户密码重置身份
         * @description 校验启用普通用户绑定手机号、一次性图片验证码及本地开发短信码 1234。成功签发 5 分钟有效的一次性重置凭证；不签发登录 JWT。
         */
        post: operations["verifyPasswordReset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password-reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 使用一次性凭证重置普通用户密码
         * @description 一次性重置凭证校验通过后更新 BCrypt 密码并立即消费凭证。新密码须为 8-20 位、同时包含字母和数字且不能与旧密码相同。
         */
        post: operations["resetPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 分页查询订单
         * @description USER 仅查询本人订单；OPERATOR 调度范围；ADMIN 审计范围。
         */
        get: operations["listOrders"];
        put?: never;
        /**
         * 创建配送订单
         * @description 所属 user_id 来自登录身份。仅生成 CREATED 订单，不启动飞行。
         */
        post: operations["createOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询订单状态快照
         * @description 校验订单归属。当前响应为摘要，不包含收件详情和事件时间线。
         */
        get: operations["getOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 确认订单
         * @description 按共享状态机及 expected_version 确认；禁止跳过 CREATED/CONFIRMED。
         */
        post: operations["confirmOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/{order_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 取消未开始配送的订单
         * @description USER 仅本人；只允许起飞前且尚未提交 MISSION_START 的合法取消；已有执行/待发启动命令返回409，请走任务中止。
         */
        post: operations["cancelOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/missions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 分页查询任务
         * @description USER仅本人订单；OPERATOR调度范围；ADMIN审计范围。
         */
        get: operations["listMissions"];
        put?: never;
        /**
         * 分配并创建任务
         * @description 订单已确认；Drone/Agent 绑定有效且可用。事务内 CREATED→ASSIGNED，冻结目标快照。
         */
        post: operations["createMission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/missions/{mission_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询任务快照
         * @description USER 必须拥有绑定订单；快照不能由客户端任意更新。
         */
        get: operations["getMission"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/missions/{mission_id}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 受理任务启动命令
         * @description 事务写入命令和 outbox，返回202和CommandSummary；不代表已发送、已起飞或完成。
         */
        post: operations["startMission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/missions/{mission_id}/abort": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 受理任务中止命令
         * @description 校验版本和合法阶段；禁止新业务动作，等待Agent事实，不把受理直接写成ABORTED。
         */
        post: operations["abortMission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/missions/{mission_id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 增量查询任务事件
         * @description 按sequence升序，after_sequence为独占游标。USER仅本人订单；只返回允许展示的业务事件。
         */
        get: operations["listMissionEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/missions/{mission_id}/track": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询有界轨迹窗口
         * @description USER仅本人订单。默认最近15分钟，最大24小时；达到limit时缩小时间窗口继续查询，不宣称返回全部历史。
         */
        get: operations["getMissionTrack"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/drones": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 分页查询无人机
         * @description 资产与实际在线/活动任务状态分开，不能因列表查询自动释放设备。
         */
        get: operations["listDrones"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/agents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 分页查询Agent
         * @description last_heartbeat_at必须结合有效期判断；retained不代表实时。
         */
        get: operations["listAgents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/stations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 管理端分页查询配送站
         * @description 包含启用和停用主数据。
         */
        get: operations["listStations"];
        put?: never;
        /**
         * 创建配送站
         * @description station_id由后端生成；坐标保存WGS84。
         */
        post: operations["createStation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/nodes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 管理端分页查询收货节点
         * @description 包含启用和停用主数据。
         */
        get: operations["listNodes"];
        put?: never;
        /**
         * 创建收货节点
         * @description node_id由后端生成；启用节点的Tag必须唯一。
         */
        post: operations["createNode"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/media-streams/{drone_id}/playback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 获取授权播放信息
         * @description 媒体为后续模块；未实现时不能返回伪造播放地址。仅授权业务，不转发视频。
         */
        get: operations["getMediaPlayback"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询当前用户
         * @description 从服务端登录上下文读取，不信任前端传来的角色。
         */
        get: operations["getCurrentUser"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/commands/{command_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询异步命令结果
         * @description 返回当前处理状态而非首次202快照；按任务运营/审计范围授权。
         */
        get: operations["getCommand"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询可下单配送站
         * @description 只返回ENABLED站点，供下单选择。
         */
        get: operations["listAvailableStations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nodes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 查询可下单收货节点
         * @description 只返回ENABLED节点，供下单选择。
         */
        get: operations["listAvailableNodes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 读取管理员总览统计
         * @description 返回当前数据库中的账号、主数据、Mission 和审计数量；不包含实时地图或视频。
         */
        get: operations["getAdminOverview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 分页查询管理账号 */
        get: operations["listAdminAccounts"];
        put?: never;
        /**
         * 管理员创建普通用户或运营账号
         * @description 新账号使用不可预测的初始密码哈希；普通用户通过既有开发找回流程设置密码，不发送真实短信。
         */
        post: operations["createAdminAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/accounts/{user_id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 启用或停用账号 */
        post: operations["setAdminAccountStatus"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operator-applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 分页查询运营注册申请
         * @description 邀请码 1234 的既有直接注册流程保持不变；本接口为已有或后续导入的申请记录提供管理能力。
         */
        get: operations["listOperatorApplications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operator-applications/{application_id}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 审核运营注册申请 */
        post: operations["reviewOperatorApplication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 读取固定角色权限
         * @description 第一阶段固定 USER、OPERATOR、ADMIN，只读且不可动态授权。
         */
        get: operations["listAdminRoles"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/drones": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 分页查询全部无人机 */
        get: operations["listAdminDrones"];
        put?: never;
        /** 登记无人机 */
        post: operations["createAdminDrone"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/drones/{drone_id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 启用或停用无人机 */
        post: operations["setAdminDroneStatus"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/agents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 分页查询全部 Agent */
        get: operations["listAdminAgents"];
        put?: never;
        /**
         * 注册 Agent
         * @description 仅登记主数据，不执行实机连接或健康检查。
         */
        post: operations["createAdminAgent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/agents/{agent_id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 启用或停用 Agent */
        post: operations["setAdminAgentStatus"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/stations/{station_id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 启用或停用配送站 */
        post: operations["setAdminStationStatus"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/nodes/{node_id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 启用或停用收货节点 */
        post: operations["setAdminNodeStatus"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/missions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 分页查询 Mission 普通列表
         * @description 只返回数据库快照，不提供实时地图、配送进度推送、视频或监控动作。
         */
        get: operations["listAdminMissions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/audit-logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 分页查询审计日志 */
        get: operations["listAdminAuditLogs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/settings/{section}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 读取系统设置分区 */
        get: operations["getAdminSetting"];
        /**
         * 完整替换系统设置分区
         * @description 保存配置并记录审计；通知、清理和备份配置只持久化，不执行外部动作。
         */
        put: operations["updateAdminSetting"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/system-status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 读取非实机系统状态
         * @description 只检查 Web 应用和数据库；MQTT、Agent、飞控与媒体健康检查标记为延期。
         */
        get: operations["getAdminSystemStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @enum {string} */
        ExceptionStatus: "PENDING" | "PROCESSING" | "CLOSED";
        /** @enum {string} */
        ExceptionSeverity: "HIGH" | "MEDIUM" | "LOW";
        /** @enum {string} */
        ExceptionType: "LOW_BATTERY" | "HEARTBEAT_TIMEOUT" | "VISION_FAILURE" | "MISSION_FAILURE" | "DEVICE_HEALTH" | "RECONCILIATION";
        ExceptionSummary: {
            exception_id: string;
            exception_no: string;
            type: components["schemas"]["ExceptionType"];
            severity: components["schemas"]["ExceptionSeverity"];
            status: components["schemas"]["ExceptionStatus"];
            title: string;
            description: string;
            mission_id: string;
            order_id: string;
            drone_id: string;
            agent_id: string;
            is_simulated: boolean;
            /** Format: date-time */
            detected_at: string;
            /** Format: date-time */
            last_seen_at: string;
            /** Format: date-time */
            condition_resolved_at: string | null;
            /** Format: date-time */
            closed_at: string | null;
            version: number;
        };
        ExceptionPage: {
            items: components["schemas"]["ExceptionSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        ErrorResponse: {
            error_code: string;
            message: string;
            request_id: string;
            /** Format: date-time */
            occurred_at: string;
            details?: Record<string, never> | null;
        };
        ExceptionStats: {
            pending: number;
            high_priority: number;
            processing: number;
            closed_today: number;
            /** Format: date-time */
            as_of: string;
            timezone: string;
        };
        ExceptionDisposition: {
            record_id: string;
            exception_id: string;
            exception_title: string;
            operator_id: string;
            operator_name: string;
            method: string;
            note: string;
            result_status: components["schemas"]["ExceptionStatus"];
            command_id: string | null;
            /** Format: date-time */
            created_at: string;
        };
        ExceptionContext: {
            mission_status: string;
            order_no: string;
            station_name: string;
            node_name: string;
            drone_name: string;
            agent_online: boolean;
            /** Format: date-time */
            last_heartbeat_at: string | null;
            telemetry_current: boolean;
            /** Format: date-time */
            captured_at: string | null;
            battery_remaining_pct: number | null;
            ground_speed_m_s: number | null;
            relative_altitude_m: number | null;
            latitude_deg: number | null;
            longitude_deg: number | null;
        };
        ExceptionDraft: {
            method: string | null;
            note: string;
            version: number;
            /** Format: date-time */
            updated_at: string | null;
        };
        ExceptionDetail: {
            exception: components["schemas"]["ExceptionSummary"];
            risk_description: string;
            source_snapshot: {
                [key: string]: unknown;
            };
            context: components["schemas"]["ExceptionContext"];
            draft: components["schemas"]["ExceptionDraft"];
            records: components["schemas"]["ExceptionDisposition"][];
            record_count: number;
        };
        ExceptionDraftRequest: {
            method?: string | null;
            note: string;
            expected_version: number;
        };
        /** @enum {string} */
        ExceptionMethod: "MONITOR" | "CONTACT_SAFETY" | "RESOLVED" | "FALSE_POSITIVE";
        ExceptionDispositionRequest: {
            method: components["schemas"]["ExceptionMethod"];
            note: string;
            confirmed: boolean;
            expected_version: number;
        };
        ExceptionAbortRequest: {
            reason: string;
            confirmed: boolean;
            expected_version: number;
            expected_mission_version: number;
        };
        /** @enum {string} */
        command_type: "MISSION_START" | "MISSION_ABORT" | "STATE_QUERY";
        /** @enum {string} */
        CommandStatus: "CREATED" | "SENT" | "RECEIVED" | "ACKNOWLEDGED" | "EXECUTING" | "SUCCEEDED" | "REJECTED" | "FAILED" | "TIMED_OUT";
        /** @description HTTP 命令受理/查询快照；不是 MQTT CommandAck，202 不代表飞行动作完成。 */
        CommandSummary: {
            command_id: string;
            mission_id: string;
            command_type: components["schemas"]["command_type"];
            status: components["schemas"]["CommandStatus"];
            /** Format: date-time */
            issued_at: string;
            /** Format: date-time */
            expires_at: string;
            error_code?: string | null;
            message?: string;
            /** Format: date-time */
            updated_at: string;
        };
        ExceptionAbortResult: {
            command: components["schemas"]["CommandSummary"];
            record: components["schemas"]["ExceptionDisposition"];
        };
        RegistrationStationOption: {
            station_id: string;
            station_name: string;
        };
        RegistrationNodeOption: {
            node_id: string;
            node_name: string;
        };
        RegistrationLocations: {
            stations: components["schemas"]["RegistrationStationOption"][];
            nodes: components["schemas"]["RegistrationNodeOption"][];
        };
        RegistrationOptions: {
            registration_enabled: boolean;
            operator_registration_enabled: boolean;
            /** @enum {string} */
            terms_version: "2026-09-09-v1";
            /** @enum {string} */
            privacy_version: "2026-09-09-v1";
            locations: components["schemas"]["RegistrationLocations"];
        };
        RegistrationRequest: {
            /** @description 中国大陆手机号，同时作为新账号登录名。 */
            phone: string;
            sms_code: string;
            /** @description 8-18 位，须包含英文字母和数字，最多 72 个 UTF-8 字节。 */
            password: string;
            display_name: string;
            /** @enum {string} */
            role: "USER" | "OPERATOR";
            preferred_node_id?: string;
            station_id?: string;
            invitation_code?: string;
            /** @description 必须主动勾选为 true，不接受默认代勾。 */
            agreed: boolean;
            /** @enum {string} */
            terms_version: "2026-09-09-v1";
            /** @enum {string} */
            privacy_version: "2026-09-09-v1";
        };
        /** @enum {string} */
        RoleCode: "USER" | "OPERATOR" | "ADMIN";
        LoginResponse: {
            access_token: string;
            /** Format: date-time */
            expires_at: string;
            user_id: string;
            display_name: string;
            roles: components["schemas"]["RoleCode"][];
        };
        CaptchaResponse: {
            captcha_id: string;
            /** @description PNG data URL，只包含图片，不返回验证码答案。 */
            image_data_url: string;
            /** Format: date-time */
            expires_at: string;
        };
        LoginRequest: {
            /** @description 登录账号或已绑定的中国大陆 11 位手机号。字段名保留 username，服务端去除首尾空白；有歧义的账号/手机号匹配拒绝登录。 */
            username: string;
            password: string;
            /** @description 仅 USER 本地开发登录使用固定 1234；服务端需显式启用开发配置，不发送短信。 */
            sms_code?: string;
            captcha_id?: string;
            /** @description 图片验证码，不区分大小写。OPERATOR/ADMIN 必填，单次使用，120 秒过期。 */
            captcha_code?: string;
        };
        PasswordResetVerifyRequest: {
            phone: string;
            sms_code: string;
            captcha_id: string;
            captcha_code: string;
        };
        PasswordResetVerification: {
            /** @description 一次性短期密码重置凭证，不是登录 JWT。 */
            reset_token: string;
            phone_masked: string;
            /** Format: date-time */
            expires_at: string;
        };
        PasswordResetRequest: {
            reset_token: string;
            /** @description 8-20 位，须包含英文字母和数字，不能与旧密码相同，最多 72 个 UTF-8 字节。 */
            new_password: string;
        };
        PasswordResetResponse: {
            /** Format: date-time */
            reset_at: string;
        };
        /** @enum {string} */
        OrderStatus: "CREATED" | "CONFIRMED" | "DISPATCHING" | "DELIVERING" | "DELIVERED" | "COMPLETED" | "CANCELLED" | "FAILED";
        OrderSummary: {
            order_id: string;
            order_no: string;
            user_id: string;
            station_id: string;
            node_id: string;
            status: components["schemas"]["OrderStatus"];
            active_mission_id?: string | null;
            /** @description Order version; use expected_version for writes. */
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        OrderPage: {
            items: components["schemas"]["OrderSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        OrderCreateRequest: {
            station_id: string;
            node_id: string;
            recipient_name: string;
            recipient_phone: string;
            package_name: string;
            package_type: string;
            package_quantity: number;
            package_weight_kg: number;
            remark?: string | null;
        };
        /** @description Owner/operator-authorized detail. Recipient data is not returned by order list. */
        OrderDetail: {
            order_id: string;
            order_no: string;
            user_id: string;
            station_id: string;
            node_id: string;
            status: components["schemas"]["OrderStatus"];
            active_mission_id?: string | null;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
            recipient_name: string;
            recipient_phone: string;
            package_name: string;
            package_type: string;
            package_quantity: number;
            package_weight_kg: number;
            remark?: string | null;
        };
        OrderActionRequest: {
            reason: string;
            expected_version: number;
        };
        /** @enum {string} */
        MissionStatus: "CREATED" | "ASSIGNED" | "PREPARING" | "TAKEOFF" | "EN_ROUTE" | "TARGET_APPROACH" | "VISION_SEARCH" | "VISION_ALIGN" | "HOVER" | "DROP" | "DELIVERED" | "RETURN_HOME" | "COMPLETED" | "FAILED" | "ABORTED";
        MissionSummary: {
            mission_id: string;
            order_id: string;
            drone_id: string;
            agent_id: string;
            status: components["schemas"]["MissionStatus"];
            target_latitude_deg: number;
            target_longitude_deg: number;
            target_april_tag_id: number;
            config_version: string;
            last_event_sequence: number;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        MissionPage: {
            items: components["schemas"]["MissionSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        MissionCreateRequest: {
            order_id: string;
            drone_id: string;
            agent_id: string;
            expected_order_version: number;
        };
        /** @description HTTP-only execution controls; does not change the frozen MQTT MissionSummary. */
        MissionDetail: {
            mission_id: string;
            order_id: string;
            drone_id: string;
            agent_id: string;
            status: components["schemas"]["MissionStatus"];
            target_latitude_deg: number;
            target_longitude_deg: number;
            target_april_tag_id: number;
            config_version: string;
            last_event_sequence: number;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
            start_command_id?: string | null;
            is_reconciliation_required: boolean;
            has_event_gap: boolean;
        };
        MissionActionRequest: {
            reason: string;
            expected_version: number;
        };
        MissionEvent: {
            event_id: string;
            mission_id: string;
            sequence: number;
            event_type: string;
            from_state?: string | null;
            to_state?: string | null;
            reason?: string | null;
            /** Format: date-time */
            occurred_at: string;
            source: string;
            is_simulated: boolean;
        };
        TrackPoint: {
            track_point_id: string;
            mission_id: string;
            drone_id: string;
            latitude_deg: number;
            longitude_deg: number;
            relative_altitude_m?: number | null;
            heading_deg?: number | null;
            /** Format: date-time */
            captured_at: string;
            is_simulated: boolean;
        };
        /** @enum {string} */
        DroneStatus: "OFFLINE" | "AVAILABLE" | "ASSIGNED" | "EXECUTING" | "MAINTENANCE" | "DISABLED";
        DroneSummary: {
            drone_id: string;
            drone_name: string;
            model?: string | null;
            flight_controller_type?: string;
            status: components["schemas"]["DroneStatus"];
            agent_id?: string | null;
            active_mission_id?: string | null;
            is_online?: boolean;
            is_busy?: boolean;
            is_reconciliation_required?: boolean;
            can_assign?: boolean;
        };
        DronePage: {
            items: components["schemas"]["DroneSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        /** @enum {string} */
        AgentStatus: "OFFLINE" | "ONLINE" | "BUSY" | "DISABLED";
        AgentSummary: {
            agent_id: string;
            drone_id: string | null;
            agent_version: string;
            status: components["schemas"]["AgentStatus"];
            /** Format: date-time */
            last_heartbeat_at?: string | null;
            config_version?: string;
            active_mission_id?: string | null;
            is_online?: boolean;
            is_busy?: boolean;
            is_reconciliation_required?: boolean;
            can_assign?: boolean;
        };
        AgentPage: {
            items: components["schemas"]["AgentSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminStationSummary: {
            station_id: string;
            station_name: string;
            latitude_deg: number;
            longitude_deg: number;
            /** @enum {string} */
            status: "ENABLED" | "DISABLED";
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        AdminStationPage: {
            items: components["schemas"]["AdminStationSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        station_name: string;
        latitude_deg: number;
        longitude_deg: number;
        /** @enum {string} */
        status: "ENABLED" | "DISABLED";
        StationCreateRequest: {
            station_name: components["schemas"]["station_name"];
            latitude_deg: components["schemas"]["latitude_deg"];
            longitude_deg: components["schemas"]["longitude_deg"];
            status: components["schemas"]["status"];
        };
        AdminNodeSummary: {
            node_id: string;
            station_id: string | null;
            node_name: string;
            location_description?: string | null;
            node_type?: string | null;
            latitude_deg: number;
            longitude_deg: number;
            april_tag_id: number;
            area_length_mm?: number | null;
            area_width_mm?: number | null;
            max_payload_kg?: number | null;
            safety_radius_m?: number | null;
            /** @enum {string} */
            status: "ENABLED" | "DISABLED";
            remark?: string | null;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        AdminNodePage: {
            items: components["schemas"]["AdminNodeSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        node_name: string;
        april_tag_id: number;
        NodeCreateRequest: {
            station_id: string;
            node_name: components["schemas"]["node_name"];
            latitude_deg: components["schemas"]["latitude_deg"];
            longitude_deg: components["schemas"]["longitude_deg"];
            april_tag_id: components["schemas"]["april_tag_id"];
            status: components["schemas"]["status"];
            location_description?: string | null;
            node_type?: string | null;
            area_length_mm?: number | null;
            area_width_mm?: number | null;
            max_payload_kg?: number | null;
            safety_radius_m?: number | null;
            remark?: string | null;
        };
        /** @enum {string} */
        MediaStreamStatus: "OFFLINE" | "STARTING" | "LIVE" | "INTERRUPTED";
        MediaPlaybackResponse: {
            stream_id: string;
            drone_id: string;
            status: components["schemas"]["MediaStreamStatus"];
            playback_url?: string | null;
            /** Format: date-time */
            token_expires_at?: string | null;
            /** Format: date-time */
            last_seen_at?: string | null;
        };
        roles: components["schemas"]["RoleCode"][];
        CurrentUser: {
            user_id: string;
            display_name: string;
            roles: components["schemas"]["roles"];
        };
        DeliveryStation: {
            station_id: string;
            station_name: string;
            latitude_deg: number;
            longitude_deg: number;
            /** @enum {string} */
            status: "ENABLED" | "DISABLED";
        };
        StationPage: {
            items: components["schemas"]["DeliveryStation"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        DeliveryNode: {
            node_id: string;
            node_name: string;
            station_id?: string | null;
            latitude_deg: number;
            longitude_deg: number;
            april_tag_id: number;
            /** @enum {string} */
            status: "ENABLED" | "DISABLED";
        };
        NodePage: {
            items: components["schemas"]["DeliveryNode"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminOverview: {
            user_count: number;
            enabled_user_count: number;
            operator_count: number;
            pending_application_count: number;
            station_count: number;
            node_count: number;
            drone_count: number;
            agent_count: number;
            mission_count: number;
            audit_count: number;
        };
        AdminAccountSummary: {
            user_id: string;
            username: string;
            phone?: string | null;
            display_name: string;
            role: components["schemas"]["RoleCode"];
            is_enabled: boolean;
            preferred_node_id?: string | null;
            station_id?: string | null;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        AdminAccountPage: {
            items: components["schemas"]["AdminAccountSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminAccountCreateRequest: {
            display_name: string;
            phone: string;
            /** @enum {string} */
            role: "USER" | "OPERATOR";
            preferred_node_id?: string | null;
            station_id?: string | null;
            is_enabled: boolean;
            reason: string;
        };
        AdminStatusUpdateRequest: {
            enabled: boolean;
            reason: string;
            expected_version: number;
        };
        AdminOperatorApplicationSummary: {
            application_id: string;
            user_id?: string | null;
            applicant_name: string;
            phone: string;
            station_id: string;
            statement?: string | null;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "REJECTED";
            invitation_code_verified: boolean;
            reviewed_by?: string | null;
            review_reason?: string | null;
            /** Format: date-time */
            reviewed_at?: string | null;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        AdminOperatorApplicationPage: {
            items: components["schemas"]["AdminOperatorApplicationSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminApplicationReviewRequest: {
            accepted: boolean;
            reason: string;
            expected_version: number;
        };
        AdminRoleSummary: {
            role: components["schemas"]["RoleCode"];
            display_name: string;
            description: string;
            permissions: string[];
        };
        AdminRoleList: {
            items: components["schemas"]["AdminRoleSummary"][];
        };
        AdminDroneSummary: {
            drone_id: string;
            drone_name: string;
            serial_number?: string | null;
            model?: string | null;
            flight_controller_type: string;
            /** @enum {string} */
            device_source: "HARDWARE" | "SIMULATION";
            station_id?: string | null;
            agent_id?: string | null;
            active_mission_id?: string | null;
            is_enabled: boolean;
            is_online?: boolean;
            status: components["schemas"]["DroneStatus"];
            max_payload_kg?: number | null;
            endurance_minutes?: number | null;
            max_range_km?: number | null;
            remark?: string | null;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        AdminDronePage: {
            items: components["schemas"]["AdminDroneSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminDroneCreateRequest: {
            drone_name: string;
            serial_number: string;
            model: string;
            flight_controller_type: string;
            /** @enum {string} */
            device_source: "HARDWARE" | "SIMULATION";
            station_id?: string | null;
            agent_id?: string | null;
            max_payload_kg?: number | null;
            endurance_minutes?: number | null;
            max_range_km?: number | null;
            business_purpose?: string | null;
            remark?: string | null;
            is_enabled: boolean;
        };
        AdminAgentSummary: {
            agent_id: string;
            agent_name: string;
            agent_identifier?: string | null;
            /** @enum {string} */
            agent_type: "REAL" | "SIMULATION";
            drone_id?: string | null;
            agent_version: string;
            config_version: string;
            protocol?: string | null;
            status: components["schemas"]["AgentStatus"];
            active_mission_id?: string | null;
            /** Format: date-time */
            last_heartbeat_at?: string | null;
            is_enabled: boolean;
            is_online: boolean;
            is_healthy: boolean;
            is_reconciliation_required?: boolean;
            remark?: string | null;
            version: number;
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        AdminAgentPage: {
            items: components["schemas"]["AdminAgentSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminAgentCreateRequest: {
            agent_name: string;
            agent_identifier: string;
            /** @enum {string} */
            agent_type: "REAL" | "SIMULATION";
            drone_id?: string | null;
            agent_version: string;
            config_version: string;
            protocol: string;
            remark?: string | null;
            is_enabled: boolean;
        };
        AdminAuditLogSummary: {
            audit_id: string;
            actor_id: string;
            action: string;
            target_id: string;
            module: string;
            level: string;
            result: string;
            source_ip?: string | null;
            details?: string | null;
            /** Format: date-time */
            occurred_at: string;
        };
        AdminAuditLogPage: {
            items: components["schemas"]["AdminAuditLogSummary"][];
            page_no: number;
            page_size: number;
            total: number;
            total_pages: number;
        };
        AdminSetting: {
            /** @enum {string} */
            section: "basic" | "delivery" | "notifications" | "security" | "data";
            values: Record<string, never>;
            version: number;
            /** Format: date-time */
            updated_at: string;
        };
        AdminSettingUpdateRequest: {
            values: Record<string, never>;
            reason: string;
            expected_version: number;
        };
        AdminSystemStatusItem: {
            component: string;
            description: string;
            /** @enum {string} */
            status: "UP" | "DOWN" | "DEFERRED";
            /** Format: date-time */
            checked_at: string;
        };
        AdminSystemStatus: {
            items: components["schemas"]["AdminSystemStatusItem"][];
        };
    };
    responses: {
        /** @description Error response */
        Error: {
            headers: {
                "X-Request-Id": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorResponse"];
            };
        };
    };
    parameters: {
        /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
        IdempotencyKey: string;
        OrderId: string;
        MissionId: string;
        DroneId: string;
        FromTime: string;
        ToTime: string;
        PageNo: number;
        PageSize: number;
        SortDirection: "asc" | "desc";
        CommandId: string;
        EventLimit: number;
        TrackLimit: number;
    };
    requestBodies: never;
    headers: {
        /** @description 服务端请求追踪ID */
        RequestId: string;
        /** @description 新建资源或异步命令查询地址 */
        Location: string;
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    listExceptions: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                status?: components["schemas"]["ExceptionStatus"];
                severity?: components["schemas"]["ExceptionSeverity"];
                type?: components["schemas"]["ExceptionType"];
                keyword?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Exceptions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getExceptionStats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Statistics */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionStats"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listExceptionActivity: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Activity */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionDisposition"][];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getException: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                exception_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Exception detail */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionDetail"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    saveExceptionDraft: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                exception_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExceptionDraftRequest"];
            };
        };
        responses: {
            /** @description Saved draft */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionDraft"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    recordExceptionDisposition: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                exception_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExceptionDispositionRequest"];
            };
        };
        responses: {
            /** @description Disposition recorded */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionDisposition"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    abortExceptionMission: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                exception_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExceptionAbortRequest"];
            };
        };
        responses: {
            /** @description Abort accepted, awaiting Agent */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExceptionAbortResult"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getRegistrationOptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Registration options */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RegistrationOptions"];
                };
            };
            500: components["responses"]["Error"];
            503: components["responses"]["Error"];
        };
    };
    registerAccount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegistrationRequest"];
            };
        };
        responses: {
            /** @description Account created */
            201: {
                headers: {
                    /** @description 当前用户资源 */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginResponse"];
                };
            };
            400: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            429: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getLoginCaptcha: {
        parameters: {
            query?: {
                previous_id?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Captcha image */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CaptchaResponse"];
                };
            };
            400: components["responses"]["Error"];
            429: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description Logged in */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginResponse"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            429: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    verifyPasswordReset: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordResetVerifyRequest"];
            };
        };
        responses: {
            /** @description Identity verified */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasswordResetVerification"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            429: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    resetPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordResetRequest"];
            };
        };
        responses: {
            /** @description Password reset */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasswordResetResponse"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            409: components["responses"]["Error"];
            429: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listOrders: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "updated_at" | "status";
                sort_direction?: components["parameters"]["SortDirection"];
                status?: components["schemas"]["OrderStatus"];
                /** @description Search order number, station ID or node ID. */
                keyword?: string;
                created_from?: string;
                /** @description Exclusive upper bound. */
                created_to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrderCreateRequest"];
            };
        };
        responses: {
            /** @description Order created */
            201: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                order_id: components["parameters"]["OrderId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Order detail */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderDetail"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    confirmOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                order_id: components["parameters"]["OrderId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrderActionRequest"];
            };
        };
        responses: {
            /** @description Order confirmed */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    cancelOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                order_id: components["parameters"]["OrderId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrderActionRequest"];
            };
        };
        responses: {
            /** @description Order cancelled */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrderSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listMissions: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "updated_at" | "status";
                sort_direction?: components["parameters"]["SortDirection"];
                status?: components["schemas"]["MissionStatus"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createMission: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionCreateRequest"];
            };
        };
        responses: {
            /** @description Mission created */
            201: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getMission: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: components["parameters"]["MissionId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Mission detail */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionDetail"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    startMission: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                mission_id: components["parameters"]["MissionId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionActionRequest"];
            };
        };
        responses: {
            /** @description 命令已持久化受理，尚未证明执行成功 */
            202: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CommandSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    abortMission: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                mission_id: components["parameters"]["MissionId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionActionRequest"];
            };
        };
        responses: {
            /** @description 命令已持久化受理，尚未证明执行成功 */
            202: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CommandSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listMissionEvents: {
        parameters: {
            query?: {
                after_sequence?: number;
                limit?: components["parameters"]["EventLimit"];
            };
            header?: never;
            path: {
                mission_id: components["parameters"]["MissionId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Mission events */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionEvent"][];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getMissionTrack: {
        parameters: {
            query?: {
                from?: components["parameters"]["FromTime"];
                to?: components["parameters"]["ToTime"];
                limit?: components["parameters"]["TrackLimit"];
            };
            header?: never;
            path: {
                mission_id: components["parameters"]["MissionId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Mission track */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackPoint"][];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listDrones: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "drone_id" | "drone_name" | "status";
                sort_direction?: components["parameters"]["SortDirection"];
                status?: components["schemas"]["DroneStatus"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DronePage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAgents: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "agent_id" | "last_heartbeat_at" | "status";
                sort_direction?: components["parameters"]["SortDirection"];
                status?: components["schemas"]["AgentStatus"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgentPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listStations: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "station_id" | "station_name";
                sort_direction?: components["parameters"]["SortDirection"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminStationPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createStation: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StationCreateRequest"];
            };
        };
        responses: {
            /** @description Station created */
            201: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminStationSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listNodes: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "node_id" | "node_name";
                sort_direction?: components["parameters"]["SortDirection"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminNodePage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createNode: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NodeCreateRequest"];
            };
        };
        responses: {
            /** @description Node created */
            201: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminNodeSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getMediaPlayback: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                drone_id: components["parameters"]["DroneId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Authorized playback */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediaPlaybackResponse"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getCurrentUser: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CurrentUser"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getCommand: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                command_id: components["parameters"]["CommandId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CommandSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAvailableStations: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "station_id" | "station_name";
                sort_direction?: components["parameters"]["SortDirection"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAvailableNodes: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "node_id" | "node_name";
                sort_direction?: components["parameters"]["SortDirection"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    "X-Request-Id": components["headers"]["RequestId"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NodePage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getAdminOverview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminOverview"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAdminAccounts: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "display_name" | "user_id";
                sort_direction?: components["parameters"]["SortDirection"];
                role?: components["schemas"]["RoleCode"];
                enabled?: boolean;
                keyword?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAccountPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createAdminAccount: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminAccountCreateRequest"];
            };
        };
        responses: {
            /** @description 已创建 */
            201: {
                headers: {
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAccountSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    setAdminAccountStatus: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminStatusUpdateRequest"];
            };
        };
        responses: {
            /** @description 已更新 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAccountSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listOperatorApplications: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "applicant_name" | "status";
                sort_direction?: components["parameters"]["SortDirection"];
                status?: "PENDING" | "APPROVED" | "REJECTED";
                keyword?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminOperatorApplicationPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    reviewOperatorApplication: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                application_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminApplicationReviewRequest"];
            };
        };
        responses: {
            /** @description 已审核 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminOperatorApplicationSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAdminRoles: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminRoleList"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAdminDrones: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "drone_name" | "drone_id";
                sort_direction?: components["parameters"]["SortDirection"];
                enabled?: boolean;
                keyword?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminDronePage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createAdminDrone: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminDroneCreateRequest"];
            };
        };
        responses: {
            /** @description 已创建 */
            201: {
                headers: {
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminDroneSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    setAdminDroneStatus: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                drone_id: components["parameters"]["DroneId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminStatusUpdateRequest"];
            };
        };
        responses: {
            /** @description 已更新 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminDroneSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAdminAgents: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "agent_name" | "agent_id";
                sort_direction?: components["parameters"]["SortDirection"];
                enabled?: boolean;
                keyword?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAgentPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    createAdminAgent: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminAgentCreateRequest"];
            };
        };
        responses: {
            /** @description 已创建 */
            201: {
                headers: {
                    Location: components["headers"]["Location"];
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAgentSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    setAdminAgentStatus: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                agent_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminStatusUpdateRequest"];
            };
        };
        responses: {
            /** @description 已更新 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAgentSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    setAdminStationStatus: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                station_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminStatusUpdateRequest"];
            };
        };
        responses: {
            /** @description 已更新 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminStationSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    setAdminNodeStatus: {
        parameters: {
            query?: never;
            header: {
                /** @description 按主体+HTTP方法+规范化路径隔离。同键同请求返回原HTTP状态及原响应，同键不同请求409；未知结果禁止换键盲目重试。 */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                node_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminStatusUpdateRequest"];
            };
        };
        responses: {
            /** @description 已更新 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminNodeSummary"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAdminMissions: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "created_at" | "updated_at" | "status";
                sort_direction?: components["parameters"]["SortDirection"];
                status?: components["schemas"]["MissionStatus"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    listAdminAuditLogs: {
        parameters: {
            query?: {
                page_no?: components["parameters"]["PageNo"];
                page_size?: components["parameters"]["PageSize"];
                sort_by?: "occurred_at" | "action" | "actor_id";
                sort_direction?: components["parameters"]["SortDirection"];
                keyword?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAuditLogPage"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getAdminSetting: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                section: "basic" | "delivery" | "notifications" | "security" | "data";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSetting"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    updateAdminSetting: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                section: "basic" | "delivery" | "notifications" | "security" | "data";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminSettingUpdateRequest"];
            };
        };
        responses: {
            /** @description 已保存 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSetting"];
                };
            };
            400: components["responses"]["Error"];
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
            409: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
    getAdminSystemStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSystemStatus"];
                };
            };
            401: components["responses"]["Error"];
            403: components["responses"]["Error"];
            500: components["responses"]["Error"];
        };
    };
}
