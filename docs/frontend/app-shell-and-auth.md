# App Shell And Auth

## Scope

This module covers the MVP Web login flow and authenticated app shell.

Included:

- `/login`
- auth session storage
- protected route wrapper
- left sidebar navigation
- top header and account menu

Not included:

- registration
- password reset
- mobile app shell
- marketing landing page

## Login

The login page uses a generated local background image:

- `public/mock-assets/login-learning-lab.png`

Visible brand copy is intentionally limited to:

- `Kaleido Concepts`
- `万象为镜，照见奇思`
- `AI 定制互动绘本英语项目`

The login form includes:

- username
- password
- remember me
- show / hide password
- login button
- error message

### Login Visual Refactor

The login page is a product entry point, not a marketing landing page. Its visual hierarchy must remain limited to:

1. Kaleido Concepts brand
2. product proposition
3. login task

The selected background is a bright, soft 3D animated learning scene. It remains a single full-bleed visual beneath both the illustration and authentication regions. The characters and learning objects occupy the center-lower area, while the trailing side is progressively blurred and lightened to support the authentication group.

The main proposition is rendered on one line using the confirmed original punctuation:

```text
万象为镜，照见奇思
```

The supporting line remains:

- `AI 定制互动绘本英语项目`

The proposition remains on one line across supported landscape widths.

### Login Composition

The supported login surface is landscape Web only. It uses one continuous background with a functional content split:

- The leading region contains only the illustration. No brand, proposition, subtitle, form, or overlay copy may cover the children or learning objects.
- The trailing region contains the brand, proposition, subtitle, and form as one vertically centered group. The same background remains visible beneath a progressive blur and light overlay.
- At 960–1199 px, including iPad landscape, the split is 54% illustration / 46% authentication workspace.
- At 1200 px and above, the split is 62% illustration / 38% authentication workspace.
- The authentication workspace has a minimum usable width of 440 px. Its internal content width is 400–420 px and does not grow on ultra-wide displays.

Authentication workspace proportions:

- Brand lockup: horizontally centered and the largest typographic level; 56 px mark; 30–32 px bold wordmark; 14–16 px internal gap.
- Proposition: centered below the brand; exact text `万象为镜，照见奇思`; one line only; 26–30 px bold. It is the second-largest typographic level and must remain smaller than the brand wordmark.
- Supporting line: centered, 17–18 px medium weight, placed 10–12 px below the proposition. It is the third-largest typographic level.
- Brand-to-proposition gap: 22–26 px.
- Supporting-line-to-form gap: 28–32 px.
- Login surface: 400–420 px wide with 28–32 px internal padding. Inputs and submit button preserve their existing 48 px height.
- The complete authentication group is optically centered vertically. On short landscape viewports, reduce vertical gaps and surface padding before reducing type or control size.

Form-field presentation:

- Preserve the visible labels `账号` and `密码`; do not add placeholder or helper copy.
- Add `lucide:user-round` to the username input and `lucide:lock-keyhole` to the password input.
- Use 18 px outline icons in the same muted blue-gray tone. Icons sit inside the leading edge of each input with 14–16 px inset and do not replace labels.
- Input text starts after the icon with consistent optical spacing. The password visibility control remains on the trailing edge.
- Labels use 14 px semibold text and a darker neutral than the current body-gray treatment.

Illustration proportions:

- Fill the entire illustration region with `object-fit: cover` or equivalent background sizing.
- Shift the focal crop toward the source image's left side so the left boy's full face and silhouette remain visible. Use the dog and right-side empty space as the crop budget instead of cutting the left boy.
- At iPad landscape, losing peripheral planets, tools, or empty sky is acceptable; cropping a face, the book, or the dog is not.
- The illustration must remain bright and unmasked. Do not add a global dark overlay merely to support copy, because no copy is placed over it.

Illustration-to-workspace transition:

- The background image spans the full viewport; there is no independent solid-color panel boundary or visible dividing line.
- The workspace transition uses the same 96 px fade width, `#EEF6FB` endpoint, and linear opacity curve as the ultra-wide outer margins. Beginning at 56% of the viewport, the image and blur resolve into the stable workspace surface over exactly one transition band.
- The transition is broad and continuous: the source image remains recognizable beneath the right side while providing a stable, readable field behind the brand and form.
- Keep the children's faces and glowing book sharp on the leading side. The form itself remains an opaque white surface; text is never blurred.

Final focal positions:

- At 960–1199 px, use `cover` sizing with horizontal background position 42% so the leading boy remains fully visible and the principal pair is centered in the clear region.
- At 1200 px and above, cap the background canvas at a 16:9-equivalent width (`177.78dvh`) instead of continually enlarging and cropping it.
- When the viewport exceeds that canvas, center the image and fill both outer sides with a light-blue field that fades into the image over the final 96 px. Authentication content and its grid remain viewport-anchored and do not move.
- Begin the progressive blur no earlier than 56% of the viewport width, after the character group at supported landscape sizes.

The refactor removes:

- duplicated brand and proposition copy in the intermediate layout
- the decorative grid in the login area
- the cyan vertical rule
- the nested outer and inner login cards
- decorative glow used only to compensate for a small brand mark

The form uses one clear surface. Existing fields, labels, remember-me behavior, password visibility control, loading state, error state, and submit behavior remain unchanged.

No new visible explanatory copy may be added to the login page without prior product confirmation. The form relies on its existing labels and primary action instead of adding a redundant form heading or instructional subtitle.

### Login Responsive Behavior

Current scope intentionally excludes portrait composition:

- Supported viewport orientation: landscape only.
- Minimum target viewport: 1024 × 600.
- At 960–1199 px, use the 54/46 split.
- At 1200 px and above, use the 62/38 split.
- On short landscape viewports, reduce group spacing and login-surface padding; the submit button must remain visible without page scrolling.
- Text and controls remain inside safe-area insets.
- No separate mobile or App design is introduced.

Target verification sizes:

- 1024 × 768 (iPad landscape)
- 1024 × 600 (short landscape stress test)
- 1280 × 800
- 1366 × 768
- 1440 × 900
- 1920 × 1080

At every target size:

- the brand, proposition, form, and primary action are visible and correctly prioritized
- the proposition remains one line at every supported landscape size
- the illustration contains no overlaid copy or form elements
- the three children, dog, and glowing book remain legible after cropping
- the left boy's face and silhouette are not clipped while unused space to the dog's right is minimized
- the split edge reads as a soft transition rather than a hard background-color cut
- the brand is the largest type, the one-line proposition is second, and the supporting line is third
- no repeated brand or proposition copy is visible
- the page has no unintended horizontal scroll
- keyboard focus remains visible and the form preserves WCAG 2.1 AA contrast

### Login Data And API Boundary

This refactor is presentation-only. It does not change:

- `POST /api/auth/login`
- request or response contracts
- session persistence
- error recovery behavior
- authenticated redirects

Failed login attempts continue to preserve the entered account, password, and remember-me selection so the user can correct and retry.

### Login Refactor Status

- Selected background: confirmed (`login-learning-lab.png`)
- Landscape split composition specification: confirmed
- Frontend implementation: implemented, including continuous-background crop, progressive blur transition, hierarchy, and field-icon refinement
- Backend changes: not required
- Verification: passed at 1024 × 768, 1024 × 600, 1366 × 768, and 1920 × 1080; brand/proposition/supporting text resolve to 32/28–30/18 px; no page or workspace scrolling; no console errors
- Verification commands: `pnpm test -- app/login/page.test.tsx features/auth/components/login-form.test.tsx`, `pnpm exec eslint app/login/page.tsx app/login/page.test.tsx features/auth/components/login-form.tsx features/auth/components/login-form.test.tsx --max-warnings=0`, `pnpm build`
- Commit: not created

Default account:

- username: `teacher`
- password: `123456`

## Auth Behavior

- `/` redirects to `/login`
- successful login redirects to `/courses`
- protected pages redirect to `/login` when unauthenticated
- 服务端签名的 HTTP-only Cookie 是唯一登录凭据；浏览器 `sessionStorage` / `localStorage` 不再作为登录事实来源
- “记住我”只控制签名 Cookie 的生命周期：勾选后保留 30 天，未勾选时在当前浏览器会话结束时失效
- `POST /api/auth/login` 返回成功后，前端必须立即调用 `GET /api/auth/session` 验证浏览器确实保存并回传了 Cookie；验证通过后才进入 `/courses`，从而避免 HTTP 环境错误配置 `Secure` 时出现“页面已登录、后台接口未登录”的分裂状态
- `GET /api/auth/session` 同时校验 Cookie 签名、有效期与数据库用户；签名错误、过期或用户不存在统一返回 401
- 本次从明文用户 ID Cookie 硬切换到签名 Cookie，旧会话不兼容。旧会话首次刷新或进入受保护页面时跳转 `/login?reason=session-upgrade`，登录页提示“登录安全已升级，请重新登录一次，课程数据不会受到影响。”
- 受保护页面初次渲染必须先通过服务端会话接口；任一受保护请求返回 401 时统一跳转登录页并提示“登录状态已失效，请重新登录后继续”，不得把会话失效显示为普通生成失败，也不得自动重放可能已经计费的 AI 请求
- logout 调用 `POST /api/auth/logout` 清除服务端签名 Cookie并跳转 `/login`

### HTTP 部署边界

- Cookie 签名与 HTTP / HTTPS 无关；`AUTH_SESSION_SECRET` 只用于防止客户端篡改身份，至少 32 个字符，并在后续发版中保持不变
- 当前公网入口使用 HTTP，生产环境必须显式配置 `AUTH_COOKIE_SECURE=false`。若配置为 `true`，浏览器会拒绝保存 Cookie；发布脚本必须在启动前阻止该错误组合
- 当前部署通过 `AUTH_PUBLIC_SCHEME=http` 声明公网协议。启用 HTTPS 时同步改为 `AUTH_PUBLIC_SCHEME=https` 与 `AUTH_COOKIE_SECURE=true`
- HTTP 无法防止链路窃听 Cookie；签名只能防篡改。该安全边界不改变现有功能，但正式启用 HTTPS 后必须恢复 `Secure`

2026-09-17：登录事实已从浏览器存储和明文用户 ID Cookie 收敛为服务端签名的 HTTP-only Cookie；登录成功后增加会话回读，所有受保护请求统一处理 401，旧 Cookie 只触发一次明确的安全升级登录提示。当前 HTTP 生产入口由 `AUTH_PUBLIC_SCHEME=http` 与 `AUTH_COOKIE_SECURE=false` 显式配对，发布脚本在构建前阻止协议与 Cookie 属性不一致；`AUTH_SESSION_SECRET` 只负责签名且必须跨发版保持稳定。生产构建浏览器实测旧 Cookie 会跳转并显示升级提示，重新登录后 Cookie 为 `HttpOnly=true / Secure=false / SameSite=Lax`，会话确认、课程列表与课程接口均返回 200。验证通过全量 97 个测试文件 / 839 项测试、`pnpm build`、Prisma 校验、乱码与敏感信息扫描和 `git diff --check`。实现提交：`3659e45`。

## 客户端异常恢复与诊断

生产环境必须允许无法连接调试设备的用户自行恢复，并让管理员通过错误编号定位原始异常。

### 捕获范围

- 根目录 `instrumentation-client.ts` 在应用交互前注册全局监听，具体逻辑由 `registerClientErrorInstrumentation` 维护。
- 捕获浏览器运行时异常、未处理 Promise 异常，以及 `script` / `link` 等资源加载失败。
- `app/error.tsx` 捕获路由树客户端异常；`app/global-error.tsx` 兜底根布局异常。
- 同一个异常可能同时由浏览器监听器和 React 错误边界记录；保留两条记录，避免过早去重丢失资源或组件上下文。

### 上报契约

客户端调用 `POST /api/client-errors`，请求包含：

- 客户端生成的 `reportId`，格式为 `CE-YYYYMMDDTHHMMSS-xxxxxx`
- 异常类型、消息、堆栈、Next.js digest、当前 pathname
- 加载失败的资源 URL（如有；查询参数在客户端移除）
- User-Agent、视口、联网状态和发生时间
- `isSecureContext`、`crypto.randomUUID` 可用性
- `sessionStorage` / `localStorage` 读写探测结果及异常名称

隐私与失败边界：

- 不采集表单内容、密码、Cookie、Storage 实际值或页面查询参数。
- 服务端最大接受 32 KiB，请求字段有长度与类型校验。
- 客户端优先使用 `sendBeacon`，失败后使用 `keepalive fetch`；上报失败不得覆盖原始异常。
- 服务端以 `[CLIENT_ERROR]` 前缀写入进程标准错误日志，返回 HTTP 202 和原 `reportId`。
- 若网络本身不可用，上报可能失败；错误编号仍显示给用户，但日志中可能不存在该编号。

管理员通过以下命令查看生产日志，并使用错误编号筛选：

```bash
pm2 logs pbl-studio-v2 --lines 300
```

### 用户恢复

错误页只展示可执行信息，不展示内部异常：

1. `重新加载页面`：给当前 URL 添加一次性 `__retry` 参数并重新请求页面。
2. `清除登录状态并重试`：调用 `POST /api/auth/logout` 清除 HTTP-only 签名 Cookie，然后返回登录页；退出请求失败也继续进入登录页，避免错误恢复页卡死。
3. `复制错误编号`：优先使用 Clipboard API，在 HTTP 等不可用环境下回退到选择复制。

清除操作不修改课程、人物、图片或数据库业务状态，只会要求用户重新登录。

### 实现状态

- 前端早期捕获、React 错误边界、恢复页和复制错误编号：已实现。
- `POST /api/client-errors` 与 PM2 结构化日志：已实现。
- 2026-08-20：错误编号 `CE-20260820T124656-wk0q31` 已确认 HTTP 下 Safari/微信 WebView 不提供 `crypto.randomUUID()`；浏览器请求 ID 已统一通过 UUID v4 兼容生成器创建，原生 API 不可用时回退到 `crypto.getRandomValues`，Web Crypto 完全不可用时再回退到随机字节。HTTPS 部署不在本次代码范围。兼容修复提交：`55b6739`。
- 2026-08-21：全局自动捕获覆盖运行时错误、未处理 Promise 异常和资源加载失败；同一资源错误 30 秒内去重，不新增用户反馈入口或关键交互自检。
- 验证：`pnpm test`（64 个文件 / 502 项测试）、`pnpm exec tsc --noEmit`、`pnpm lint` 与 `pnpm build` 均通过。
- 错误诊断提交：`7b421f8`。

## App Shell

The authenticated app shell uses a fixed left sidebar and a top header.

Sidebar routes:

- `/courses`
- `/people`
- `/themes`
- `/grammar`

Header:

- left: current page title and short subtitle
- right: single account menu with advanced settings and logout

There is no second account area in the sidebar.

## 账户高级设置

### 自定义 API 模型名（2026-12-30，已实现，待用户验收）

- 当前高级设置增加折叠项“自定义模型配置”，在文本、图片分类分别提供 API 模型名输入框，复用“保存设置”。空值使用系统预置，输入框占位文字展示预置上游模型名；非空值作为准确上游 ID 原样使用，不自动拼接计费后缀。
- 账号增加 `customModels` JSON，默认 `{}`。按 `quickrouter-main`、`quickrouter-direct`、`crazyrouter`、`easy88ai`、`deepseek` 分别保存 `{text?: string, image?: string}`；DeepSeek 只允许文本。两条 QuickRouter 线路分别保存，避免切换后误用模型名。
- `GET/PATCH /api/account/ai-gateway` 增加 `customModels`。PATCH 显式提交时替换整份当前账号配置，省略时保留；模型名 trim 后最长 200 字符，仅允许字母、数字、点、下划线、冒号、斜杠和连字符，空白视为清除。拒绝未知渠道、字段和非字符串；验证失败返回 400，原配置不变。
- 有自定义值时绕过对应预置模型与渠道兼容表，固定地址、密钥、接口协议、超时和思考强度不变；图片保持所选计费方式和质量。自定义 ID 已含实际计费线路语义，计费选择不会为其添加后缀；已知固定画质模型仍遵守现有画质约束。
- 展开自定义配置后可以选择其他固定渠道并填写该渠道的模型名；切换渠道显示独立值。关闭折叠项不清除配置。留空恢复预置兼容检查，组合不兼容时要求重新选择，不能静默换渠道。
- 新请求使用保存后的账号配置快照；文本写作与联网研究、课程图片生成与编辑、人物图片生成与编辑统一解析。已有成果与运行中任务保持原样，配置错误沿用现有失败与重试机制，不自动切回预置模型。
- 本轮不增加管理页、权限系统、模型列表同步、付费连通测试或批量迁移。历史业务字段仍保存预置模型类型，实际请求与开发日志使用自定义 ID；不把预置类型当成实际计费模型。
- 验收覆盖按渠道隔离、清除与省略字段、服务端校验、所有生成入口的真实模型名及现有失败恢复逻辑。生产字段变更通过 Prisma migration。
- 实施状态：已实现。`pnpm test` 通过 101 个文件 / 894 项测试；`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm prisma:generate`、`pnpm exec prisma validate`、`pnpm build`、UTF-8 乱码扫描及 `git diff --check` 通过。新增 JSONB migration 在独立临时 PostgreSQL 中验证通过，已有与新账号均默认空配置，配置可往返保存且账号隔离。临时数据库停止后的目录清理遇到 Windows EBUSY，后续清理命令被自动审批以“blocked by policy”拒绝，临时目录保留。本地业务数据库与生产未迁移，未调用付费 AI，未进行浏览器人工验收。实现提交：`5a0141c`；待用户验收。

### 文本最大输出 Tokens（2026-12-30）

- 高级设置 → 文本生成 → 生成偏好，填写 1,024 到 128,000 的整数。新旧账号默认 16,500。推理与正文共用额度，实际可用上限取决于模型。
- GET / PATCH /api/account/ai-gateway 返回 User.textMaxOutputTokens，PATCH 省略时保留原值，非法值返回 400，不写入。保存失败保留输入供修改。
- 所有文本生成和联网请求使用启动时的账号快照，截断时报告本次上限，用户调整后可重试。图片生成不使用此参数。

已实现，待用户验收。提交 `266ece0`。验证通过 `pnpm test`（101 个文件、899 项）、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build`、`git diff --cached --check` 和中文乱码扫描。临时 PostgreSQL 事务验证新旧账号默认值与单账号更新隔离，未迁移业务库，未调用付费生成。

### Easy88AI 文本模型迁移（2026-12-30，已实现，待用户验收）

- 需求：Easy88AI 下线 `gpt-5.6-sol` 后，恢复已有账号的文本生成与联网研究能力。
- 核验：使用本地文本密钥请求 `GET https://api.easy88ai.com/v1/models`，返回 HTTP 200；列表不含 `gpt-5.6-sol`，包含 `gpt-6-sol`。仅核对模型目录，尚未验证 Responses、联网搜索与推理参数兼容性；未调用付费生成。
- 建议：新增明确的 `gpt-6-sol` 模型选项，显示为 GPT-6 Sol，仅开放已核实的 Easy88AI 线路；Easy88AI 不再允许新选择 `gpt-5.6-sol`。其他提供方原有模型选择保持不变，不通过别名将 GPT-5.6 静默伪装为 GPT-6。
- 数据：通过 Prisma migration 将当前选择 `easy88ai + gpt-5.6-sol` 的账号迁移为 `easy88ai + gpt-6-sol`；新账号默认配置同步调整。历史课程成果、生成记录中的实际模型和运行中任务快照保持原样，不触发重新生成。
- API 与联调：`GET/PATCH /api/account/ai-gateway` 的请求、响应模型枚举新增 `gpt-6-sol`，服务端校验模型与提供方组合，不兼容时返回 HTTP 400 与中文 message；所有新文本操作和联网研究读取账号配置，实际请求使用 `gpt-6-sol`。
- 失败恢复：保留现有任务失败、重试和成果保留机制；不自动切换其他模型或提供方。生产迁移前备份数据库和图片，服务器仅执行 `pnpm prisma:deploy`。
- 验收：先补模型兼容矩阵、账户配置迁移及 Provider 请求体回归测试，再实现；验证旧账号迁移、新账号默认值、其他线路不受影响及历史成果保留。付费调用不作为本轮自动验证步骤。
- 实现状态：已实现；仅迁移账号当前设置，不改写历史生成记录。新联网资料记录实际使用的文本模型，避免 GPT-6 成果仍被标记为 GPT-5.6。验证与提交状态见本节末尾。

### 图片模型与渠道兼容（2026-12-30，已实现，待用户验收）

- 用户确认：新账号默认 GPT Image 2.5，保留 GPT Image 2.6 可选；只展示模型支持的渠道和计费方式，失效旧配置提示重新选择，失败不自动换模型。
- 免费目录核验：Easy88AI 图片密钥与文本密钥均返回 `gpt-image-2`、`gpt-image-2.5`、`gpt-image-2.6`，不含 `gpt-image-2.5-sunburst`。QuickRouter 主站与直连返回 401；本地未配置 Crazyrouter 图片密钥，无法据此确认这两个渠道的新模型支持情况。
- 新选项使用确切 ID `gpt-image-2.5` 和 `gpt-image-2.6`，目前仅开放 Easy88AI，沿用其按次计费配置。新账号默认组合为 `gpt-image-2.5 + easy88ai + per_image`；其他渠道待核实后扩展兼容表，不猜测后缀映射。
- 旧配置保留读取与展示能力；历史 `gpt-image-2` 和其他渠道的 Sunburst 配置不自动升级、不重写历史图片。Easy88AI 的失效 Sunburst 组合必须提示重新选择；高级设置必须能打开并修复，不能在渲染质量字段时抛错。
- 前端按模型过滤渠道，再按模型与渠道过滤计费方式。模型切换导致原渠道不兼容时保留无效选择并明确提示，用户手动选新渠道后才能保存；不能在后台静默换供应商。
- `PATCH /api/account/ai-gateway` 和生成前配置读取共用兼容规则；不兼容保存返回 HTTP 400 与 message，生成前拦截无效组合。人物图片、课程插图和编辑均复用真实上游映射。
- 本轮不自动重生成已有图片，不进行付费模型探测；目录存在不等于生成与编辑端到端已验证。验证覆盖兼容矩阵、旧配置修复、请求模型名、账号默认值与无效组合拒绝。

实施验证：`pnpm test` 通过 100 个文件 / 879 项测试；`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build`、UTF-8 乱码扫描与 `git diff --check` 通过。迁移 SQL 已在独立临时 PostgreSQL 的回滚事务中执行验证：仅迁移 Easy88AI GPT-5.6 账号、其他选择与旧图片配置保持不变、新账号默认值正确、重复执行安全。本地业务数据库未启动，因此未对其执行迁移；未发布生产、未进行付费生成或浏览器人工验收。实现提交：`5a0141c`；待用户验收。

账户菜单提供“高级设置”，统一管理当前账号的 AI 模型、预置提供方和运行偏好，不允许老师输入任意 Base URL 或 API Key。弹窗使用“分类导航 + 单列详情”：桌面与 iPad 显示左侧分类导航，窄屏显示顶部分类选择；当前分类为“文本生成”和“图片生成”。新增分类只增加导航项，分类内新增设置沿纵向增加配置行，不再使用固定两列承载全部设置。

文本模型预置为 `gpt-5.5`、`gpt-5.6-sol`、`gpt-6-sol` 和 `deepseek-v4-pro`。用户先选模型，再从该模型兼容的提供方中选择：GPT-6 Sol 目前仅开放 Easy88AI，GPT-5.6 Sol 不再支持 Easy88AI；其余 GPT 原有线路不变。DeepSeek V4 Pro 只显示 DeepSeek。DeepSeek 使用 `https://api.deepseek.com`，原生兼容 OpenAI Responses API 并支持服务端执行 `web_search`，因此与 GPT 共用 `/responses` 请求和响应处理，只保留地址、密钥和上游模型名的预置差异，不再保留单独的 Chat Completions Adapter。

图片新选项为 `gpt-image-2.5` 与 `gpt-image-2.6`，当前账号选用旧模型时保留带“旧配置”标签的选项，不把中转站的 `-c`、`-t` 计费线路别名展示成独立模型。图片配置顺序为“图片模型 → 图片提供方 → 计费方式 → 图片质量”；模型或提供方变化后，只列出兼容渠道与计费方式。2026-09-10 使用无效图片、无生成费用的请求验证 Easy88AI `POST /v1/images/edits`：单图 `image`、多图 `image[]`、项目现有的 portrait/landscape 尺寸与 low/medium 质量参数均被端点接收并进入上游图片校验；该历史核验不代表新图片模型已完成真实生成验收。

计费能力与上游模型映射由服务端白名单确定，前端不得拼接模型后缀：

| 展示模型 | 提供方 | 计费方式 | 实际上游 model |
| --- | --- | --- | --- |
| `gpt-image-2` | QuickRouter | 按量计费 | `gpt-image-2` |
| `gpt-image-2` | QuickRouter | 按次计费 | `gpt-image-2-c` |
| `gpt-image-2.5-sunburst` | QuickRouter | 按量计费 | `gpt-image-2.5-sunburst` |
| `gpt-image-2.5-sunburst` | QuickRouter | 按次计费 | `gpt-image-2.5-sunburst-c` |
| `gpt-image-2` | Crazyrouter | 按量计费 | `gpt-image-2-t` |
| `gpt-image-2` | Crazyrouter | 按次计费 | `gpt-image-2` |
| `gpt-image-2.5-sunburst` | Crazyrouter | 按次计费 | `gpt-image-2.5-sunburst` |
| `gpt-image-2` | Easy88AI | 按次计费 | `gpt-image-2` |
| `gpt-image-2.5` | Easy88AI | 按次计费 | `gpt-image-2.5` |
| `gpt-image-2.6` | Easy88AI | 按次计费 | `gpt-image-2.6` |

账户新增 `imageBillingMode = "metered" | "per_image"`，`imageModel` 只保存标准模型名。旧 `gpt-image-2-c` 迁移为标准 `gpt-image-2 + per_image`；旧标准 `gpt-image-2` 在 QuickRouter 保持按量，在 Crazyrouter 和 Easy88AI 保持各自原有按次行为。图片请求按服务端映射提交真实上游 model；现有图片版本继续记录提供方与实际质量。

UI 中的每个提供方选项对应一条可执行的预置配置；QuickRouter 主站和 QuickRouter 直连作为两个并列选项呈现，不再增加“地址”层级。账户文本配置保存为 `writingProvider`、`aiGateway`、`quickRouterEndpoint`、`textReasoningEffort`、`textStreamingEnabled`、`textStreamFirstEventTimeoutSeconds`、`textStreamIdleTimeoutSeconds`、`textStreamMaxDurationSeconds`、`textNonStreamTimeoutSeconds`，图片配置保存为 `imageModel`、`imageGateway`、`imageQuickRouterEndpoint`、`imageBillingMode`、`imageQuality`、`imageGenerationTimeoutSeconds`；不保存 Base URL。服务端能力目录把稳定 ID 映射为白名单地址、密钥、协议 Adapter、计费线路和模型能力。环境变量只配置各提供方密钥；文本模型、提供方、思考强度、流式返回、四个文本超时、图片计费方式、图片质量和图片生成超时全部由账户设置决定。

每次打开高级设置时，`GET /api/account/ai-gateway` 按 HTTP-only 身份 Cookie 从数据库读取全部账户 AI 设置。文本分类依次设置模型、提供方、思考强度、流式返回和文本超时保护；流式开启时展示首个上游响应、上游活动空闲和最长运行三个值，关闭时只展示非流式请求总时限，并提供一次恢复四项默认值的入口。图片分类依次设置模型、提供方、计费方式、图片质量和图片生成最长等待时间。图片生成最长等待时间默认 10 分钟，允许设置 1–30 分钟，只影响保存后新发起的图片生成或修改请求。模型或提供方变化后立即收窄兼容的计费选项。`PATCH` 只接受目录中存在且兼容的组合，保存使用一次原子更新；任一显式字段无效、流式最长运行时间不大于首个上游响应或上游活动空闲时间，或数据库写入失败时全部保持原值。加载完成前不得展示组件默认值，加载失败时保留未知状态并提供重新加载入口。

2026-09-21：图片生成最长等待时间收敛到账户高级设置的“图片生成”分类，默认 600 秒，可配置 60–1800 秒；删除 `IMAGE_GENERATION_TIMEOUT_MS` 环境变量。课程图片和人物图片统一使用账户快照，并通过自定义 Undici dispatcher 将响应头、响应体传输时限设置为业务时限加 30 秒，避免默认 300 秒响应头限制提前中断。新增 User 字段及 migration，验证通过相关 API、设置 UI、图片 Provider 集成测试和 TypeScript 校验。

2026-09-23：修复自定义图片传输层把全局 `FormData` 交给外部 `undici.fetch` 后被序列化成 `text/plain` 的回归。图片请求继续使用同源的 `globalThis.fetch` 与全局 `FormData`，仅注入自定义 Undici dispatcher；新增课程多参考图和人物单参考图的真实 multipart 集成测试，直接校验 boundary、model、prompt 与图片字段。

文本超时默认值为：首个上游响应 360 秒、连续无上游活动 360 秒、流式最长运行 1200 秒（20 分钟）、非流式总时限 600 秒（10 分钟）。可配置范围分别为 10–600 秒、10–600 秒、5–60 分钟和 1–30 分钟。首个上游响应从请求发出开始计时；合法 SSE 数据事件、生命周期事件、推理事件和 heartbeat 都证明上游仍在工作，因此结束首个响应等待并重置活动空闲计时。任何活动都不重置 20 分钟硬上限，且只有 `response.completed` 才能成功。上述超时均按 `result_unknown` 保存，不自动重试可能已经计费的请求。

### 高级设置弹窗视觉与布局修复（2026-09-11，已实现，待用户验收）

本轮保留“分类导航 + 单列详情”和全部保存行为，只修复弹窗自身的布局、层级与控件状态。不得修改共享 `Dialog` 的默认尺寸或其他弹窗样式，避免把局部修复扩散到课程流程中的确认弹窗。

- 高级设置使用不超过 720 px、且不超过当前视口可用高度的有界弹窗；标题固定，配置内容在剩余高度内独立纵向滚动，保证字段增加后底部“保存设置”仍可到达。底部操作区紧跟当前分类内容，通过顶部分割线收口。
- 桌面与 iPad 的左侧导航宽度固定为 168 px，导航区与右侧配置区使用一条明确的纵向分割线；右侧按既有间距尺度保留配置标题、说明、字段和底部操作。窄屏继续使用顶部双分类，并改用底部分割线，不引入横向页面滚动。
- 左侧当前分类使用“2 px 主色指示条 + 极浅主色背景 + 主色图标”，未选项保持透明；不再用整块实色或同权重描边表达选中。分类名称使用 14 px semibold，说明使用 12 px regular，右侧配置标题高于字段标签，字段说明低于字段标签。
- 思考强度和图片质量继续使用等宽分段选择。外层使用中性浅底，选中项使用白色表面、轻边框和轻阴影，未选项为中性文字；只有底部“保存设置”保留实色主按钮。
- “取消”保持次级按钮；保存中只禁用控件并在主按钮内显示状态，不用遮罩覆盖整个内容区。

“流式返回”开关使用独立的 44 × 44 px 最小点击区域，视觉轨道固定为 40 × 24 px，圆点固定为 18 px，轨道左右各保留 3 px 内边距：关闭位置 `x=3`，打开位置 `x=19`，两态都不得越出轨道。关闭态为浅灰轨道、白色圆点和轻边框；打开态为极浅紫色轨道、主紫色圆点，不使用整条纯紫轨道。位置变化与颜色变化同时表达状态，并继续由 `aria-checked` 提供语义。

验收至少覆盖文本/图片分类切换、长短内容高度变化、流式开关开关两态、保存中、加载失败，以及 1024 × 768、1280 × 800、1366 × 768 和窄屏布局。切换分类不得造成弹窗宽度变化；开关圆点不得裁切、越界或因缩放产生错位。

实现记录：高级设置采用有界高度和 192 px 分栏，补充分割与选中层级；流式开关按 40 × 24 px 轨道、18 px 圆点及明确的开关位移实现，并新增两态回归测试。共享 `Dialog` 默认样式未修改。2026-09-11 新增超时字段后发现仅设置 `max-height` 无法约束内部 flex 滚动区，现由该弹窗显式使用有界高度，使内容区产生真实滚动并保持保存按钮可达。实现提交：`bb65789`。

### 高级设置信息层级二次优化（2026-09-11，已实现，待用户验收）

本轮只调整高级设置弹窗内部的信息层级和控件表达，不修改 168 px 左栏、弹窗宽度、分类结构、字段顺序、保存行为或共享 `Dialog`。目标阅读顺序为“弹窗标题 → 当前分类标题 → 字段标题 → 当前选项 → 辅助说明”。

- 桌面左侧导航降为辅助层：图标固定 16 px，分类名为 13 px medium，说明为 12 px regular；选中态继续使用浅紫背景和主色图标，但不使用与右侧标题相同的字重。窄屏顶部分类保留 14 px，以保证触控标签可读。
- 右侧分类标题使用 18 px semibold，分类说明使用 13 px；字段标题使用 13 px semibold，选项文字使用 14 px medium，辅助说明使用 12 px regular。字段组间距为 24 px，字段标题到控件为 8 px。
- “思考强度”和“图片质量”的分段容器使用可辨认的浅灰紫背景与轻边框；未选项透明，选中项使用白色表面、浅紫描边和主色文字，不使用实色紫色填充。控件总高度与下拉框保持 44 px。
- “流式返回”保留 `switch` 语义，但改为与其他字段一致的“标题与说明 + 44 px 控制行”。控制行使用轻边框，左侧显式展示“已开启”或“已关闭”，右侧保留 40 × 24 px Switch；两态继续同时使用位置、颜色、文字和 `aria-checked` 表达，不只依赖颜色。
- 不新增独立卡片、不改变业务文案含义，不修改 API、数据库和保存失败恢复策略。

验收覆盖文本与图片分类、思考强度和图片质量各选中态、流式开关两态、保存中禁用，以及桌面分栏和窄屏顶部分类。弹窗打开后，左侧分类不得与右侧分类标题抢层级，分段控件边界必须可辨，流式状态无需仅观察圆点位置即可理解。

实现记录：左侧分类图标和文字已降级，右侧分类标题、字段标题、选项和辅助说明已按五级层次收敛；思考强度与图片质量使用有明确边界的浅灰紫分段容器；流式返回改为标准字段节奏，并增加“已开启 / 已关闭”文字状态。新增文本与图片分类回归断言。验证通过目标测试、全量 92 个测试文件 / 783 项测试、目标 ESLint、`pnpm exec tsc --noEmit`、`pnpm build`、Impeccable 机械扫描、乱码扫描和 `git diff --check`；未进行浏览器验收。实现提交：`bb65789`。

### 高级设置主 Tab 与配置分组修正（2026-09-11，已实现，待用户验收）

上一轮把左侧分类误判为辅助导航，导致左右比重偏向右侧连续字段。本轮修正为“左侧主 Tab 决定配置领域，右侧在当前领域内按配置组阅读”：

- 桌面左栏由 168 px 调整为 192 px，使用统一浅灰紫底色；Tab 最小高度为 56 px，图标为 18 px，分类名为 14 px semibold，说明为 12 px regular。当前 Tab 使用与左栏底色有明确差异的浅色表面、边界和主色图标；左右分割线保留。
- 右侧一级标题继续使用 18 px semibold，一级说明使用 13 px regular。
- 文本生成拆为“模型配置”和“生成偏好”两个二级组；图片生成拆为“模型配置”和“输出质量”两个二级组。二级标题使用 14 px semibold，字段标题使用 13 px medium，选项文字使用 14 px medium，辅助说明使用 12 px regular。
- 二级组之间使用 24 px 间距和细分割线；组内字段间距为 16 px。分组依靠标题、间距和分割线表达，不增加嵌套卡片。
- 下拉框、分段控件和流式控制行继续统一为 44 px 高；“思考强度”和“流式返回”归入同一个“生成偏好”组。
- 窄屏继续使用顶部双 Tab，不强制 192 px 侧栏；DOM 与键盘顺序仍为分类导航在前、当前分类内容在后。

验收阅读顺序为“左侧选择文本或图片 → 右侧确认当前领域 → 通过二级标题定位配置组 → 修改字段”。本轮不修改设置字段、API、数据库、保存逻辑或共享 `Dialog`。

实现记录：桌面左栏已扩展为 192 px 浅灰紫主导航，Tab 使用 56 px 最小高度、18 px 图标、14 px semibold 分类名和明确的当前表面；文本生成已拆为“模型配置 / 生成偏好”，图片生成已拆为“模型配置 / 输出质量”，各组通过二级标题、24 px 节奏和分割线区分。新增左右比例与标题语义回归测试。验证通过目标测试、全量 92 个测试文件 / 783 项测试、目标 ESLint、`pnpm exec tsc --noEmit`、`pnpm build`、Impeccable 机械扫描、乱码扫描和 `git diff --check`；未进行浏览器验收。实现提交：`bb65789`。

对齐修复：桌面左栏不得在 Tab 与右侧分割线之间保留水平内边距。Tab 必须显式占满导航列宽，不能按文字内容收缩；其表面延伸至分割线，右侧圆角和自身右边框取消，由导航容器的分割线作为共同边界。窄屏顶部 Tab 保持原有间距与圆角。

本地启动与生产发布执行的幂等 seed 只负责创建预置账号和同步固定身份信息，不覆盖已有账号 AI 设置。每个新 AI 操作在服务端开始时读取账户配置并形成请求快照；账户选择的低、中、高思考强度覆盖业务步骤原有的固定强度。流式开关只改变应用服务器读取上游 Responses SSE 的方式，浏览器仍在完整校验后接收原有 JSON。修改只影响下一次新请求，运行中任务继续使用启动时配置，已有成果不清空、不改写。

2026-09-11：文本超时改为账户级唯一配置源。删除 `TEXT_GENERATION_TIMEOUT_MS` 与 `COURSE_CONTENT_GENERATION_TIMEOUT_MS` 的读取，Step 2–5 所有文本调用统一使用请求开始时的账户快照。流式响应由固定总时限改为首事件、事件空闲和 20 分钟硬上限三段保护；非流式保留 10 分钟总时限。高级设置按流式开关展示对应字段，并在前后端同时校验范围与跨字段关系。验证通过全量 92 个测试文件 / 788 项测试、ESLint、TypeScript、Prisma 校验、本地 migration deploy、生产构建、乱码扫描和 `git diff --check`。滚动修复后浏览器实测 1280 × 800：内容区可独立滚动，滚到底后保存按钮可见、可用并能正常完成保存；窄屏由同一视口高度约束和结构回归测试覆盖，本轮浏览器复测因本地登录态失效未完成。实现提交：`bb65789`。

2026-09-15：账户高级设置继续作为文本模型、提供方、思考强度、流式模式和超时的唯一配置源；业务模块不再传入独立思考强度或输出上限。共享文本输出上限固定为 `8000`。流式首事件语义收紧为首段实际内容，心跳和生命周期事件不再掩盖模型长期没有输出的问题；界面标签同步改为“首段内容等待”和“内容空闲”。验证通过全量 95 个测试文件 / 824 项测试、ESLint、TypeScript、Prisma 校验、生产构建、乱码扫描和 `git diff --check`。

2026-09-15：修复 Easy88AI 长推理请求被误判为首段内容超时。流式活动恢复为提供方无关的上游存活语义：合法 SSE 生命周期、推理、正文和 heartbeat 均续期活动空闲时限，最长运行硬上限保持不变；界面标签同步为“首个上游响应”和“上游活动空闲”。`max_output_tokens=8000` 保持不变，达到上限时错误明确说明推理与正文共用该预算。实现状态：已实现。验证命令：`pnpm test`、`pnpm exec eslint . --max-warnings=0`、`pnpm build`、`git diff --check`；95 个测试文件 / 824 项测试、ESLint 和生产构建通过。提交号：`3659e45`。

所有线路均为显式手动切换，不在网络错误、429 或超时后自动向另一线路或模型重放请求。QuickRouter 的 `-c` 与 Crazyrouter 的 `-t` 仅作为服务端计费线路别名：界面始终选择标准模型和计费方式，再由白名单映射上游 model。QuickRouter `gpt-image-2` 按次线路固定使用 `high` 质量。上游返回模型不存在或接口不兼容时按配置错误失败，不静默替换模型。

预置目录至少包含：QuickRouter 主站 `https://api.quickrouter.ai`、QuickRouter 直连 `https://api.quickrouter.us`、Crazyrouter `https://api.crazyrouter.com`、Easy88AI `https://api.easy88ai.com` 和 DeepSeek 官方地址。QuickRouter、Crazyrouter 与 Easy88AI 均使用独立的文本和图片密钥；DeepSeek 仅使用文本密钥。密钥只存在服务器环境，不进入 API 响应、数据库或 Git。QuickRouter 主站当前允许保留为可选线路，但外部可用性不作为本轮验收阻断项。

发版前先使用不产生生成费用的模型列表接口核对当前 Key 与模型 ID；不得为了验证而调用付费文本或图片生成。单元测试和 Provider 契约测试必须逐项覆盖模型别名、兼容矩阵、真实请求路径、请求体模型名、图片生成/编辑格式及禁止自动兜底。若外部 Key 或供应商状态导致免费检查失败，必须如实记录，不能宣称真实串联成功。

生产环境统一从项目根目录 `.env` 读取数据库、持久化图片目录和 AI 服务配置。`scripts/deploy-prod.sh` 在构建前加载该文件，并在重启已有 PM2 进程时使用 `--update-env`，确保新 Node 进程不沿用 PM2 保存的旧变量。生产 `.env` 不提交 Git，也不使用 `.env.local` 叠加覆盖。

实现状态：已实现账户菜单设置、登录同步、数据库字段、服务端路由选择和 GPT 文本/研究/图片 provider 分流；生产部署前执行 `pnpm prisma:deploy`。

2026-09-12：图片高级设置只展示 `gpt-image-2` 与 `gpt-image-2.5-sunburst` 两个标准模型，新增按量/按次计费方式，并由服务端能力矩阵映射 QuickRouter、Crazyrouter 和 Easy88AI 的真实上游 model。数据库迁移把旧 `gpt-image-2-c` 规范化为 `gpt-image-2 + per_image`，不改变旧账号原有计费语义。验证通过全量 92 个测试文件 / 800 项测试、`pnpm exec tsc --noEmit`、`pnpm lint`、`pnpm exec prisma validate`、本地 `pnpm prisma:deploy`、`pnpm build`、中文乱码特征扫描和 `git diff --check`；未调用付费 AI。实现提交：`05a4dd1`。

2026-09-11：高级设置改为可扩展的分类导航与单列配置，iPad 维持主从布局，窄屏改为顶部分类选择。新增账户级文本思考强度、流式返回和图片质量；流式默认开启，默认文本提供方为 Easy88AI，默认图片模型为 `gpt-image-2-c`、图片线路为 QuickRouter。移除四个文本流式环境变量和课程级 `Course.visualQuality`；人物档案与 Step 5 统一读取账户图片质量，2-C 固定极高。已有图片保留实际质量记录，旧账号的标准图片模型初始化为高质量。验证通过全量 92 个测试文件 / 779 项测试、Prisma 校验与本地 migration deploy；浏览器设备验收待本地验收完成后补记。

2026-09-10：移除 QuickRouter、Crazyrouter、Easy88AI 和 DeepSeek 的模型环境变量，消除环境变量与高级设置两个模型来源。文本生成与联网研究现在统一使用账号选择的文本模型，图片生成、编辑和画质规则统一使用账号选择的图片模型；部署只要求各提供方密钥。共享主机与独立主机发布脚本都会在发布前检查所有可选提供方的对应能力密钥。验证通过全量 92 个测试文件 / 774 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build`、乱码扫描和 `git diff --check`；未调用外部 AI 接口。

2026-09-10：高级设置 UI 按“模型 → 提供方”重构。桌面端并列展示文本与图片，移动端纵向排列；QuickRouter 主站与直连改为两个平级提供方选项，删除第三层地址选择、真实 URL、“中转站”和独立联网文案。选择模型后只展示兼容提供方，`gpt-image-2-c` 仍只能选择 QuickRouter 主站或直连。保留现有数据库字段和服务端路由实现，不新增 migration。验证通过全量 92 个测试文件 / 773 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm build`、桌面浏览器实测、乱码扫描和 `git diff --check`。

2026-09-10：高级设置拆分为当前账号的文本与图片配置；文本支持 `gpt-5.5`、`gpt-5.6-sol`、DeepSeek 官方直连及 QuickRouter/Crazyrouter/Easy88AI 预置线路，图片支持主动选择 `gpt-image-2` 或 QuickRouter 专属 `gpt-image-2-c`，不再在 429 后隐式换模型。Easy88AI 免费 `/v1/models` 检查鉴权成功并确认三个目标模型 ID；后续无效图片探测确认 `/v1/images/edits` 兼容项目所需参数，因此开放 Easy88AI `gpt-image-2` 图片线路。两次检查均未获得可用生成结果，不调用付费文本或图片生成。验证通过全量 92 个测试文件 / 772 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build`、本地 PostgreSQL `pnpm prisma:deploy`、乱码扫描、敏感信息扫描和 `git diff --check`。首轮实现提交：`feab432`；Easy88AI 图片线路提交：`2935242`。

2026-09-10：重新核对 DeepSeek 当前官方能力，确认 `https://api.deepseek.com/responses` 原生兼容 OpenAI Responses API，并支持服务端 `web_search`。账户选择 DeepSeek 后，文本准备、故事生成和联网研究统一走 DeepSeek 官方路线；界面不再展示不会生效的 GPT 中转站选项。免费 `/models` 实测当前 Key 包含 `deepseek-v4-pro`，无输入的 `/responses` 参数校验也成功到达官方端点；未执行付费生成。产品模型名、默认上游模型和环境变量示例统一改为 `deepseek-v4-pro`，迁移把历史 `deepseek-chat` 快照更新为新名称。验证通过全量 92 个测试文件 / 773 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build`、本地 PostgreSQL `pnpm prisma:deploy`、乱码扫描和 `git diff --check`。实现提交：`147be91`。

2026-09-10：DeepSeek 官方地址改为代码内预置，不再读取 `DEEPSEEK_BASE_URL`。部署环境只提供 `DEEPSEEK_TEXT_API_KEY`；即使服务器残留旧地址变量，请求也固定发往 `https://api.deepseek.com`。账户高级设置仍是模型与提供方的唯一选择来源。验证通过全量 92 个测试文件 / 774 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build` 和 `git diff --check`。

2026-09-10：所有提供方密钥统一按能力命名。Crazyrouter 与 Easy88AI 分别使用独立的文本、图片密钥，DeepSeek 使用 `DEEPSEEK_TEXT_API_KEY`；运行时和发布脚本均不读取三个旧的通用 Key，也不在文本与图片之间回退。验证通过全量 92 个测试文件 / 774 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build` 和 `git diff --check`；未调用外部 AI 接口。

2026-09-11（历史方案，现已废弃）：曾为四个文本提供方增加独立的服务端流式环境变量。该方案已被上方“账户级流式返回”设置取代，运行时不再读取这些环境变量；服务端仍负责聚合完整 SSE、执行结构校验，缺少完成事件时不保存部分正文且不自动重试可能已经计费的请求。

2026-09-10：重新核对 [DeepSeek Responses API](https://api-docs.deepseek.com/guides/responses_api/) 后修正旧判断。DeepSeek 官方 `/responses` 已兼容 Codex 所用的 OpenAI Responses 结构，并在服务端执行 `web_search`；项目删除单独的 `/chat/completions` 分支，文本生成和联网研究共用现有 Responses 处理。当前 Key 的免费 `/models` 返回并确认 `deepseek-v4-pro` 可用，本地环境也配置为该模型；无输入的 `/responses` 参数校验返回预期 400，没有触发生成或费用。高级设置选择 DeepSeek 后不再展示无效的 GPT 中转站控件，历史 `deepseek-chat` 数据通过 migration 更新为 `deepseek-v4-pro`，联网资料记录保存真实 research provider。实现提交待完成后记录。

2026-09-09：修复本地完整环境每次启动执行 seed 时覆盖已有账号中转站偏好的问题；已有账号 seed 更新不再包含三项可变 AI 设置。高级设置弹窗新增数据库读取 Loading 和可恢复失败态，读取完成前不再展示组件默认选项。验证通过全量 89 个测试文件 / 730 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate`、`pnpm build`、乱码扫描和 `git diff --check`。实现提交：`48369d7`。

2026-09-08：身份 Cookie 的 `Secure` 属性增加显式环境开关 `AUTH_COOKIE_SECURE`，登录与退出共用同一判断。未配置时保持原行为（生产启用、开发关闭）；仅在临时 HTTP 公网入口显式设为 `false`，启用 HTTPS 后恢复为 `true`。验证通过全量 88 个文件 / 717 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm build`、乱码扫描和 `git diff --check`。实现提交：`3a66caf`。

2026-08-30：GPT / DeepSeek 写作模型已从课程流程收拢到账户“高级设置”。选择保存到 `User.writingProvider`，仅影响下一次新发起的文本任务；运行中任务继续使用领取时快照，既有课程内容不回写。验证通过账户 API、服务端路由与工作区回归测试、全量 87 个文件 / 689 项测试、`pnpm lint`、`pnpm exec tsc --noEmit`、`pnpm exec prisma validate` 和 `pnpm build`；提交号待用户验收后记录。

2026-08-19：账户中转站收敛为 QuickRouter 与 Crazyrouter，移除 HaoAI/Easy88AI 的 UI、API、运行时分支和环境变量；旧浏览器 Cookie/Session 自动回退 QuickRouter，数据库旧账户值迁移到 Crazyrouter，失败图片任务的历史来源标记继续只读保留。Crazyrouter 文本、生图和基于生成结果的编辑已做真实串联验证；实现验证通过全量 58 个文件 / 476 项测试、`pnpm exec tsc --noEmit`、`pnpm lint`、`pnpm exec prisma validate`、`pnpm build` 与 migration deploy。

2026-08-20：修复账户已切换 Crazyrouter、旧 Cookie 仍令 AI 请求发往 QuickRouter 的问题。AI 路由改为每次按登录用户读取 `User.aiGateway`，配置保存后下一次请求立即生效，无需重新登录；中转站 Cookie 降级为未认证兼容值。验证通过全量 66 个文件 / 510 项测试、`pnpm exec tsc --noEmit`、`pnpm lint`、`pnpm build`、乱码扫描和 `git diff --check`。

2026-08-21：移除中转站 Cookie 及未认证默认回退，修复浏览器“记住我”仍有效但服务端会话 Cookie 在浏览器重启后消失、导致修改中转站必须重新登录的问题。登录请求同步提交 `remember`，身份 Cookie 与浏览器本地状态统一为会话级或 30 天；退出登录同时清除服务端 Cookie。高级设置每次打开都从数据库加载当前值，所有依赖中转站的 AI 接口在身份失效时统一返回可恢复的 401。旧版本已经丢失身份 Cookie 的浏览器无法在不重新验证密码的情况下安全恢复，升级后首次会要求重新登录一次，此后按统一生命周期保持。验证通过全量 72 个文件 / 547 项测试、定向 ESLint、`pnpm exec tsc --noEmit`、`pnpm build`、乱码扫描和 `git diff --check`。

2026-08-26：QuickRouter 增加主站与直连两个账号级 Base URL 选项；新增 `User.quickRouterEndpoint` 枚举字段与 migration。文本、联网研究、人物形象、课程生图和图片编辑统一使用该设置；不自动重放失败请求。

## Verification

Run:

```bash
pnpm lint
pnpm test
pnpm build
```
