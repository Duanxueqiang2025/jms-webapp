# JumpServer Web 资产网关（Web 版）

把原先的 Electron 代填客户端改为 **浏览器直接使用** 的形态：

- 用户在浏览器登录本服务（账号密码换取 JumpServer 令牌）
- 服务端用无头 Chromium（Playwright）通过 koko Web Proxy 打开目标资产
- 通过 CDP screencast 把画面以 JPEG 帧经 WebSocket 推到浏览器
- 鼠标、滚轮、键盘、中文文本输入全部转发到服务端浏览器
- 账号密码只存在于服务端内存，解密后直接在目标页面完成代填
- 打开与关闭都会同步 koko 会话，JumpServer 侧保留权限校验与会话/操作记录

> 浏览器本身无法按窗口设置代理、无法自动应答代理 CONNECT 407、也无法跨域操作目标站 DOM，因此必须采用“服务端浏览器 + 画面串流”的方案。

## 服务端前提

1. koko Web Proxy 可用并监听 `5001/tcp`（容器需映射 `5001:5001`，且 `WEB_PROXY_BIND_HOST=0.0.0.0`）。
2. 目标资产是 Web 资产，协议为 `http` 或 `https`，并且已给登录用户绑定密码类型账号。
3. 资产“自动代填”设为 **基本**，并填写：
   - 用户名选择器（可留空）
   - 密码选择器（必填）
   - 提交按钮选择器（必填）

   否则 koko 不会下发凭据，只能手动在画面里输入。
4. 选择器格式与 JumpServer 一致：`id=`、`name=`、`class_name=`、`css=`、`xpath=`。

## 部署到 188（1Panel）

### 1. 构建镜像

在 188 的终端里进入本目录：

```bash
cd /path/to/web-app
docker build -t jms-web-app:0.1.0 .
```

> 首次构建会拉取 `mcr.microsoft.com/playwright:v1.48.0-jammy`（约 1.5 GB），并已内置 Chromium，无需额外安装浏览器。

### 2. 启动容器

推荐用 compose（已包含共享内存、健康检查与日志轮转）：

```bash
cd /path/to/web-app
docker compose up -d --build
docker compose logs -f
```

不想用 compose 时也可以直接 `docker run`：

```bash
docker run -d --name jms-web-app \
  --restart unless-stopped \
  -p 8091:8091 \
  --shm-size=1g \
  -e JMS_BASE_URL=http://192.168.158.188:8090 \
  -e JMS_PROXY_URL=http://192.168.158.188:5001 \
  -e MAX_SESSIONS=4 \
  jms-web-app:0.1.0
```

浏览器访问 `http://192.168.158.188:8091`。

### 3. 用 1Panel 管理

1Panel → 容器 → 容器列表可以看到 `jms-web-app`，端口、日志、重启策略均可在面板查看。
如果不想用命令行，也可以用 1Panel 的“镜像 → 构建镜像”选择本目录构建，再“创建容器”并映射 `8091:8091`、填入上面的环境变量。

### 4. 反向代理（可选，推荐）

若前面挂 Nginx，需要同时转发 WebSocket：

```nginx
location / {
    proxy_pass http://127.0.0.1:8091;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_read_timeout 3600s;
}
```

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8091` | HTTP/WS 监听端口 |
| `JMS_BASE_URL` | `http://192.168.158.188:8090` | 登录页默认 JumpServer 地址 |
| `JMS_PROXY_URL` | `http://<JMS 主机>:5001` | koko Web Proxy 地址 |
| `MAX_SESSIONS` | `4` | 全局并发浏览器会话上限 |
| `HEADLESS` | `1` | 设为 `0` 可在服务器上显示浏览器窗口（调试用） |
| `BROWSER_CHANNEL` | 空 | 本地开发可设 `chrome` 复用系统 Chrome |
| `HEARTBEAT_MS` | `60000` | koko 会话心跳间隔 |
| `DISCONNECT_GRACE_MS` | `30000` | 浏览器页面断开后保留会话的宽限期 |
| `INSECURE_TLS` | 空 | 设为 `1` 时允许访问自签证书的 HTTPS JumpServer |
| `HOST` | `0.0.0.0` | 监听地址 |

## 本地开发

```powershell
cd web-app
$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD='1'   # 复用系统 Chrome 时可跳过浏览器下载
npm install
$env:BROWSER_CHANNEL='chrome'
npm start
```

访问 `http://127.0.0.1:8091`。

## 使用流程

1. 填写 JumpServer 地址、用户名、密码后登录。
2. 左侧选择 Web 资产，确认协议与账号，点击“打开资产”。
3. 服务端创建 koko 会话并开始串流，画面出现后会自动代填并提交。
4. 底部工具栏支持后退、前进、重新加载、全屏、断开；输入框可发送中文或粘贴内容。
5. 关闭页面或点击“断开”会结束服务端浏览器，并同步结束 JumpServer 会话。

## 代填覆盖

“高级：本机代填覆盖”按资产 origin 覆盖选择器或输入方式，例如：

```json
{
  "https://192.168.158.162": {
    "inputMode": "typing",
    "delayMs": 800,
    "timeoutMs": 20000
  }
}
```

- `inputMode`：`auto`（原生赋值）或 `typing`（逐字模拟按键，适合只监听按键事件的前端框架）。
- 覆盖只改变页面上的定位方式，凭据仍由服务端一次性下发；JumpServer 上仍需把“自动代填”设为基本并填写语法有效的选择器。
- 已知案例：海康安防平台在基本代填时报“用户名或密码不正确”，可先尝试 `inputMode: "typing"`。

## 安全与限制

- JumpServer 令牌只保存在服务端内存，浏览器端只有随机 `HttpOnly` 会话 Cookie。
- 凭据用 X25519 + HKDF-SHA256 + AES-256-GCM 解密，仅用于当前页面填充，取一次即失效。
- 本服务相当于一台“共享的浏览器跳板”，任何能访问 `8091` 且拥有 JumpServer 账号的人都可以使用；请仅在受信内网开放，并建议加 Nginx 基础认证或放在 VPN 后。
- 默认没有录制 Web 画面；但 JumpServer 侧仍会记录会话开始/结束与命令审计（取决于 koko 配置）。
- 每个会话约占 300–500 MB 内存，建议 188 至少预留 4 GB 可用内存；并发数由 `MAX_SESSIONS` 控制。
- 目标站点若弹新窗口（`target=_blank`），当前只串流主页面；极少数需要多窗口的站点暂不支持。
- 画面为 JPEG 帧串流，适合内网操作；带宽约 1–5 Mbps/会话，视页面变化频率而定。

## 目录

```
server.js           HTTP/WS 服务：登录态、资产、连接、心跳、关闭
lib/jms.js          账号密码登录与 JumpServer API 客户端
lib/webproxy.js     koko Web 会话、凭据解密、心跳/关闭
lib/browser.js      Playwright 浏览器/上下文管理与代填
lib/stream.js       CDP screencast 与输入事件转发
public/             浏览器端界面（登录、资产列表、画面、日志）
Dockerfile          基于 Playwright 官方镜像
```
