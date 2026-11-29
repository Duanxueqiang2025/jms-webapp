# JumpServer Web Client

一个独立的 Electron 客户端，用于打开 JumpServer 的 Web 资产，并复用 koko Web Proxy 实现账号密码自动代填。适用于 JumpServer 社区版（仅支持“基本代填”）场景。

## 功能

- OAuth2 + PKCE 登录 JumpServer，不保存密码
- 列出当前用户有权限的 Web 资产（HTTP/HTTPS）
- 通过 koko `5001/tcp` Web Proxy 打开资产页面
- 服务端下发的一次性加密凭据（X25519 + HKDF-SHA256 + AES-256-GCM）
- 在页面内自动填充用户名、密码并提交
- 支持“原生赋值”和“模拟键盘输入”两种填充方式
- 保留 JumpServer 侧权限校验与会话/操作记录（不录制 Web 画面）
- 支持按 origin 的本机选择器/时序覆盖

## 服务端前提

1. koko Web Proxy 可用：容器映射 `5001:5001`，且 `WEB_PROXY_BIND_HOST=0.0.0.0`。
2. 资产为 Web 资产，协议为 `http` 或 `https`，并已给用户绑定密码类型账号。
3. 资产“自动代填”设为“基本”，并填写三个选择器：
   - 用户名选择器（可留空）
   - 密码选择器（必填）
   - 提交按钮选择器（必填）
   否则 koko 不会下发凭据，客户端无法自动填充。

选择器格式与 JumpServer 一致：`id=xxx`、`name=xxx`、`class_name=xxx`、`css=xxx`、`xpath=xxx`。

## 使用

1. 启动客户端，填写：
   - JumpServer 地址，例如 `http://192.168.158.188:8090`
   - Web 代理地址，留空时默认 `http://<JumpServer 主机>:5001`
2. 点击“登录”，在弹出的窗口完成 JumpServer 登录。
3. 选择左侧 Web 资产，选择协议与账号，点击“打开 Web 资产”。
4. 页面加载后客户端会自动填入账号密码并提交。

## 本机覆盖配置

运行日志下方的“高级：本机代填覆盖”可编辑 `web-autofill.json`（位于 Electron userData 目录），按 origin 覆盖：

```json
{
  "https://192.168.158.162": {
    "inputMode": "typing",
    "delayMs": 800,
    "timeoutMs": 20000,
    "usernameSelector": "css=input[placeholder=\"请输入用户名\"]",
    "passwordSelector": "css=input[placeholder=\"请输入密码\"]",
    "submitSelector": "css=button.login-btn"
  }
}
```

- `inputMode`：`auto`（原生 setter + input/change 事件）或 `typing`（逐字模拟键盘输入，适合只监听按键事件的前端框架）。
- 覆盖选择器只能替换页面上定位方式，凭据仍由服务端下发，因此 JumpServer 上的三个选择器必须语法有效。

已知案例：海康安防平台 `https://192.168.158.162` 在 basic 代填时报“用户名或密码不正确”，可先尝试 `inputMode: "typing"`。

## 构建

本地：

```powershell
cd web-client
npm install
npm run check
npm start
npm run dist   # 产出 dist/*.exe（NSIS 安装包）
```

云端：把 `web-client` 目录作为仓库根目录（或保留该目录结构），推送 tag 或手动触发 `.github/workflows/build.yml`，在 Actions 产物中下载安装包。工作流无需在 187/188 服务器安装任何工具链。

## 安全说明

- 访问令牌只保存在进程内存，退出即失效。
- 凭据解密后仅用于当前页面填充，会话关闭即丢弃；服务端凭据只能取一次。
- 为兼容内网自签证书，资产窗口会接受该会话的证书错误；该会话是独立的临时 partition，不影响其他窗口。
- 客户端会在打开页面期间每 60 秒发送心跳，关闭窗口时调用 `DELETE` 结束会话，JumpServer 侧会话记录同步结束。

## 目录

```
main.js             主进程：登录、资产、会话、代理、自动填充编排
preload.js          主窗口 IPC 桥
preload-asset.js    资产窗口 preload：等待登录框并执行填充
lib/jms.js          JumpServer OAuth/API 客户端
lib/webproxy.js     koko Web 会话、凭据解密、心跳/关闭
lib/fill-script.js  选择器解析与 DOM 填充
renderer/           主界面
```
