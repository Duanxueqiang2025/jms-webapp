# JumpServer Web 资产客户端

本仓库用于 JumpServer 5.x Web 资产的接入与自动代填，包含两个实现：

| 目录 | 说明 |
| --- | --- |
| `jumpserver/web-app` | 服务端 Web 版：Playwright 无头 Chromium + CDP 画面串流，浏览器直接访问，无需安装 |
| `jumpserver/web-client` | Windows Electron 客户端：本地窗口打开 Web 资产，自动代填账号密码 |

两者共用同一套 JumpServer API / Koko Web 会话协议：

- 账号密码登录（`/api/v1/authentication/auth/`）
- 资产与权限查询（`/api/v1/perms/users/self/assets/?category=web`）
- 连接令牌与 Koko 连接票据
- Web 会话凭据解密（X25519 + HKDF-SHA256 + AES-256-GCM）
- HTTP 代理认证、会话心跳与关闭

## 快速开始

### Web 版（Docker）

```bash
cd jumpserver/web-app
docker compose up -d --build
```

默认监听 `8091`，访问 `http://<服务器>:8091`。

常用环境变量：

- `JMS_BASE_URL`：JumpServer 地址，如 `http://192.168.158.188:8090`
- `JMS_PROXY_URL`：Koko Web 代理，如 `http://192.168.158.188:5001`
- `MAX_SESSIONS`：并发会话数，默认 4

详见 [web-app/README.md](jumpserver/web-app/README.md)。

### Windows 客户端

```bash
cd jumpserver/web-client
npm install
npm run dist                        # 安装版
npx electron-builder --win portable # 便携版
```

产物输出到 `jumpserver/web-client/dist`。详见 [web-client/README.md](jumpserver/web-client/README.md)。

## 发布

- GitHub：https://github.com/Duanxueqiang2025/jms-webapp/releases
- Gitee：https://gitee.com/mrduan5030/jms-webapp/releases

## 说明

- 需要 JumpServer 5.x，并开启 Koko Web 代理（默认 5001）。
- 自签证书环境可在 Web 版设置 `INSECURE_TLS=1`。
- 安装包未做代码签名，首次运行如遇 SmartScreen 提示，请选择“更多信息 → 仍要运行”。
