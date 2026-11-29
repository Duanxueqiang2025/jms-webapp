# JumpServer Web 资产自动代填二次开发方案

## 1. 结论

**可以单独开发，而且不需要修改 JumpServer 服务端。**

依据：

- Web 资产的账号密码代填是在 **JumpServer V5 客户端的内置浏览器**里执行的，服务端只负责下发资产配置和连接 Token。
- 客户端是开源的：`github.com/jumpserver/client`，Tauri 2 + Nuxt 4（Rust + Vue/TS），GPL-3.0。
- 服务端 Web 资产模型已经内置了全部相关字段（`autofill`、`username_selector`、`password_selector`、`submit_selector`、`success_selector`、`interactive_selector`、`script`），社区版只是 UI 不开放脚本/成功/交互选择器。
- 现有 1Panel 部署（V5.2.1 社区版）保持不动，只替换客户端即可。

推荐路线：**Fork 官方客户端做最小补丁 + 本地 JSON 配置 + GitHub Actions 构建**，不引入独立代理、不改数据库、不绕过 JumpServer 的 Token 和 5001 Web 代理（保留权限校验和操作记录）。

### 1.1 开发与测试环境（已确认）

- **不占用 187、188 任何一台 JumpServer 服务器做开发**：本次改动全部在客户端，服务端不需要安装 Node/Rust，也不需要改配置或数据库。
- **开发/构建**：在 fork 出来的 `jumpserver/client` 仓库里，用仓库自带的 GitHub Actions 云端构建 Windows 安装包；本地无需 Rust/Node 工具链，适合“仅脚本能力”的维护方式。
- **验收服务端**：只对接 **188（`http://192.168.158.188:8090`，1Panel 部署的 V5.2.1）**。
- **187（`192.168.158.187:8080`，V4 升级上来的 V5.2.1）本期不参与验收**，仅作为后续可选的兼容性回归环境。
- **客户端安装位置**：测试时安装在日常办公电脑（或独立测试 PC）上，不在服务器上运行客户端。

## 2. 现状分析（探索结论）

### 2.1 服务端

- 文件：`apps/assets/models/asset/web.py`（jumpserver/jumpserver，dev 分支）
- 关键字段：`autofill`（disabled/basic/script）、三个选择器、`success_selector`、`interactive_selector`、`script(JSON)`。
- 说明：代填配置本身存在服务端，但“怎么填”由客户端执行，因此客户端可独立增强。

### 2.2 官方能力边界

- 官方文档明确：**脚本代填、成功选择器、交互选择器、Web 会话录像为社区版之外的能力**；社区版仅“禁用/基本”代填 + 客户端内置浏览器。
- 现场 UI 只出现【禁用/基本】，与文档一致。

### 2.3 客户端

- 仓库：`github.com/jumpserver/client`，默认分支 `dev`，语言 Rust（Tauri），包管理 pnpm，前端 Nuxt。
- 结构：`ui/pages/web.vue` → `ui/components/BasePage/basePage.vue`；连接流程走 Tauri 命令（`src-tauri/src/commands/connect_methods.rs`、`connect_token.rs`）与 `src-tauri/src/service/connect.rs`。
- 构建：仓库自带 `.github/workflows/build.yml`，可产出 Windows 安装包。
- 代填执行器的具体文件需要在实现时用 `rg` 定位（见 3.2 第 2 步），前端/Rust 两侧都可能。

### 2.4 当前工作区与部署环境

- `f:\deepseek\jumpserver` 为空目录，本方案基于上游开源仓库实施，不在本地做服务端代码修改。
- 现有两台服务端：188（1Panel V5.2.1，主环境）和 187（V4 升级至 V5.2.1）；本方案的所有开发、构建、测试均不依赖 187/188 的服务器资源。
- 代码仓库：Fork `github.com/jumpserver/client` 后，在 fork 仓库的 Actions 中构建。

### 2.5 现场问题（作为验收用例）

- H3C 设备（`192.168.156.200`）与海康安防平台（`192.168.158.162`）在“基本”代填下登录失败。
- 已确认：数据库中保存的密码与手动输入一致；其他资产（海康 NVR、Node-RED）基本代填正常。
- 高度怀疑：模拟键盘输入对**大写字母/特殊字符**处理不正确，或代填与页面框架（Element UI/Vue）的事件时序不匹配。

## 3. 方案设计

### 3.1 总体流程

1. Fork 官方客户端，固定到与 JumpServer V5.2.1 匹配的 tag/commit。
2. 定位并替换“基本代填”的填充执行逻辑。
3. 增加可选的本地按资产配置（JSON），用于处理页面差异，不改服务端。
4. 用 GitHub Actions 构建 Windows 安装包，内部分发。
5. 制定升级流程：同步上游 tag → 重放补丁 → 回归。

### 3.2 具体改动

**第 1 步：Fork 与版本固定**

- Fork `jumpserver/client`。
- 按官方 release/兼容说明选择与 V5.2.1 匹配的客户端版本（避免直接跟 `dev`）。
- 保留上游 `LICENSE`（GPL-3.0）与版权声明。

**第 2 步：定位代填执行器**

```bash
rg -n "username_selector|submit_selector|success_selector|autofill" ui src-tauri
```

预期落在以下两类位置之一：

- 前端 `ui/` 下的连接/内置浏览器组件或 composable；
- Rust 侧通过 webview `eval` 注入 JS 的实现。

记录实际文件与函数名，作为补丁的“唯一锚点”。

**第 3 步：新增稳健填充模块**

- 新增 `ui/utils/webAutofill.ts`（若执行器在 Rust 侧，则新增对应的 JS 注入字符串资源文件）。
- 核心能力：
  - `waitForElement(selector, timeout=20000)`：用 `MutationObserver` + 轮询，兼容 SPA 延迟渲染；只接受可见元素。
  - `fill(el, value)`：通过原生 value setter 赋值（`HTMLInputElement.prototype.value` 的 descriptor），再依次派发 `focus`、`input`、`change`、`blur`，确保 Vue/React/Element UI 的 v-model 同步且保留大小写与特殊字符。
  - `click(el)`：真实 `click()`，并可选 `await nextTick + delayMs` 后再点提交，解决“填完立刻提交”的时序问题。
  - 失败信息明确化：区分“未找到元素”“元素不可见”“提交后仍未离开登录页”。
- 替换现有“基本”分支的执行逻辑，其余模式（禁用）保持原样。

**第 4 步：本地按资产配置（可选增强，不改服务端）**

- 位置：客户端配置目录（如 `%APPDATA%/<client>/web-autofill.json`），首次运行生成模板。
- 结构（按资产 ID 或名称匹配）：

```json
{
  "assets": {
    "<asset-id-or-name>": {
      "delayMs": 500,
      "steps": [
        {"action": "type", "selector": "css=input[placeholder=\"请输入用户名\"]", "value": "{USERNAME}"},
        {"action": "type", "selector": "css=input[placeholder=\"请输入密码\"]", "value": "{PASSWORD}"},
        {"action": "wait", "ms": 500},
        {"action": "click", "selector": "css=button.login-btn"}
      ]
    }
  }
}
```

- 只支持 `type/click/wait` 三个动作，**不实现脚本引擎**（见合规约束）；未配置的资产继续走 JumpServer 下发的三个选择器。
- 密码占位符 `{PASSWORD}` 由客户端运行时从账号信息注入，不落盘。

**第 5 步：构建与分发**

- 使用仓库自带 `.github/workflows/build.yml`，在 fork 的 Actions 中手动触发 Windows 构建，产出安装包。
- 在测试机安装验证后，再内部分发；保留官方安装包用于回滚。
- 研发机不需要本地 Rust/Node 工具链，避免“仅脚本能力”团队维护重环境。

**第 6 步：升级与回归**

- 每次升级：切到新 tag → `git cherry-pick`/重放补丁 → CI 构建 → 跑第 5 节回归清单。
- 补丁限制在 1~2 个文件 + 1 个配置文件，降低冲突概率。

## 4. 假设与决策

- **服务端不变**：继续使用 188 上现有 1Panel + JumpServer V5.2.1 社区版，不改配置、不改数据库；187 本期不参与开发和验收。
- **开发环境**：GitHub Actions 云端构建，不在 187/188 服务器上安装开发工具链。
- **链路不变**：客户端仍通过 JumpServer 连接 Token + Koko Web 代理（5001）访问目标站点，权限校验与操作记录保留；不做 Web 会话录像（社区版本身也没有）。
- **不复制企业版能力**：只修复“基本代填”的输入兼容性与时序问题，不实现脚本引擎、成功选择器、交互选择器。若后续强依赖验证码自动处理，优先评估购买企业版，避免授权合规风险。
- **许可证**：客户端为 GPL-3.0，内部使用与修改可行；若对外分发修改后的客户端，需同时提供修改后的源码。
- **版本匹配**：客户端版本必须与服务端 V5.2.1 兼容，以官方 release 说明为准；不直接基于 `dev` 分支发布。
- **交付形态**：Fork 仓库 + 补丁说明 + 构建产物 + 安装/回滚文档。

## 5. 验证步骤

验收基线：客户端安装在日常办公电脑，只连接 **188（`http://192.168.158.188:8090`）** 完成以下验证；187 不参与。

1. CI 构建成功，生成 Windows 安装包，可正常安装/卸载。
2. H3C `192.168.156.200` 登录页：账号密码正确填入并自动登录成功。
3. 海康 NVR（`192.168.159.24`）与 Node-RED（`192.168.158.188:1880`）回归：代填仍正常。
4. 海康安防平台（`192.168.158.162`，密码含大写）：代填成功，不再出现“用户名或密码不正确”。
5. 含特殊字符密码的资产验证：字符不被改写。
6. 页面出现验证码时：不误提交，用户可手动完成登录。
7. JumpServer 侧：会话/操作日志有记录，非授权用户仍无法访问该资产。
8. 升级演练：从当前补丁版本同步到下一个上游版本，补丁可重放且回归通过。

## 6. 风险

- **维护成本**：上游客户端迭代可能改动代填代码位置；通过固定版本 + 小补丁 + CI 降低影响。
- **安装包签名/杀软**：自构建安装包可能被拦截，需要内部白名单或代码签名。
- **合规**：GPL-3.0 源码义务；避免实现企业版专属功能。
- **行为差异**：不同厂商页面（Vue/React/iframe/弹窗）差异大，本地 JSON 配置按资产兜底，但 iframe 内登录仍受客户端架构限制。
