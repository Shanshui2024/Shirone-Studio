# 部署

[返回 README](../README.md)

本地写作不需要这篇文档。这里是从本机走向局域网和公网的三种方式。

## 局域网访问

在 `local` 或 `hybrid` 模式的 `.env` 中加一行并重启：

```dotenv
STUDIO_LAN=1
```

**配对访问（默认）**：电脑上打开 [手机访问](http://127.0.0.1:4319/lan) 查看局域网地址和 8 位配对码；手机连同一网络，打开该地址并输入配对码（手机上不能用 `127.0.0.1`，那指向手机自己）。配对码 5 分钟内有效、只能用一次、最多输错 8 次；会话最长 8 小时，服务重启或手机 IP 变化后需重新配对。

**免配对直连**：家用服务器无桌面，或希望同一子网设备直接访问时，再加下面这行，填**运行 Studio 的机器**实际的私有 IPv4 网卡地址（不能填 `0.0.0.0` 或手机地址）：

```dotenv
STUDIO_LAN_DIRECT=192.168.1.10
```

重启后访问 `http://192.168.1.10:4319`，同子网所有设备可直接读写内容。再加 `STUDIO_LAN_ADMIN=1` 可让它们使用服务器上的 Git 身份拉取、提交和推送，但不会共享电脑上的 GitHub 登录会话。直连把读写权限开放给整个子网，仅限可信内网，不要做公网端口映射；删掉这两项重启可退回配对模式，再删 `STUDIO_LAN` 则彻底关闭局域网访问。

## 公网部署（GitHub 模式）

用户通过 GitHub 登录，内容库不必克隆到服务器，也不需要数据库。仓库自带的 [compose.yaml](../compose.yaml) 只运行 `github` 模式，端口映射到宿主机 `127.0.0.1:3000`。准备 Git、Docker、Docker Compose、一个指向服务器的域名，以及一个已有的 Shirone 内容仓库。下面以 `studio.example.com` 为例；本机试 Docker 可改用 `http://127.0.0.1:3000` 并跳过反向代理一步。

### 1. 注册 GitHub App

部署者注册一次即可：[新建 GitHub App](https://github.com/settings/apps/new)，按同一行填写地址和回调，`PUBLIC_URL` 必须与用户实际打开的地址完全一致：

| 用途 | Homepage URL / `PUBLIC_URL` | Callback URL |
| --- | --- | --- |
| 公网部署 | `https://studio.example.com` | `https://studio.example.com/auth/callback` |
| 本机试 Docker / 纯 GitHub 模式 | `http://127.0.0.1:3000` | `http://127.0.0.1:3000/auth/callback` |
| 本机混合模式 | `http://127.0.0.1:4319` | `http://127.0.0.1:4319/auth/callback` |

- **Webhook**：取消勾选 `Active`；`Setup URL` 留空，不勾选安装时请求用户授权。
- **Repository permissions**：`Contents` 设为 `Read and write`，`Metadata` 保持只读；只提供查看权限时 `Contents` 设为只读。
- **安装范围**：自用选当前账号；要允许别人安装到自己的账号或组织，选 `Any account`。

记下 **Client ID**（不是 App ID）并保存 **Client secret**。应用公开页面（如 `https://github.com/apps/my-shirone-studio`）最后一段即 `GITHUB_APP_SLUG`。

### 2. 配置并启动

```sh
git clone https://github.com/Shanshui2024/Shirone-Studio.git
cd Shirone-Studio
```

在 `compose.yaml` 旁创建 `.env`，替换域名和三项应用信息（不要把密钥提交到 Git）：

```dotenv
STUDIO_MODE=github
PUBLIC_URL=https://studio.example.com
GITHUB_SCOPE=app
GITHUB_APP_SLUG=my-shirone-studio
GITHUB_CLIENT_ID=替换为应用的ClientID
GITHUB_CLIENT_SECRET=替换为应用的ClientSecret
GITHUB_ALLOWED_IDS=
```

**只给自己用**时，把 GitHub 数字用户 ID 填进 `GITHUB_ALLOWED_IDS`：取 `https://api.github.com/users/你的用户名` 顶层的 `id`，多个用英文逗号隔开。留空则所有能授权的用户都可登录，各自只能访问自己有权限的仓库。

```sh
docker compose up -d --build
docker compose ps
curl http://127.0.0.1:3000/healthz
```

返回 `{"ok":true}` 即后端就绪；否则稍等几秒，或查看 `docker compose logs --tail=80 studio`。Compose 不读取 `.env` 中的 `PORT`、`STUDIO_MODE` 或本机内容路径。

### 3. 反向代理

把 `https://studio.example.com` 转发到 `http://127.0.0.1:3000`，保留浏览器发来的 `Host`（含非标准端口）。同一台宿主机上运行 Caddy 时：

```caddyfile
studio.example.com {
    reverse_proxy 127.0.0.1:3000
}
```

使用独立域名的根路径，不能挂在 `/studio/` 子目录；不要缓存 `/api/` 和 `/auth/`，也不要把授权回调的查询参数记入访问日志。`https://studio.example.com/healthz` 应返回 `{"ok":true}`，首页应出现「使用 GitHub 登录」。

### 4. 登录并选择仓库

1. 点「使用 GitHub 登录」。首次使用 GitHub App 时，安装应用并授权你的**内容仓库**，回 Studio 刷新仓库列表。
2. 选仓库和分支，点「打开工作台」。目标分支根目录需有 `shirone.content.json`；试写建议先选测试分支。
3. 新建草稿并点「保存并提交」，到 GitHub 对应分支核对最新提交。能看到草稿即说明登录、读取和写入都正常。

**已有 OAuth App**：按上表填首页和回调地址，用其 Client ID / Client secret；删掉 `GITHUB_APP_SLUG`，把 `GITHUB_SCOPE` 改为 `public_repo`（公开仓库）或 `repo`（含私有仓库）。需要按仓库授权时优先用 GitHub App。

**不用 Docker 直接运行**：按第 1、2 步注册应用、配置 `.env`，然后执行 `npm ci --include=dev && npm run build && npm run cloud`。`npm run cloud` 固定启动 `github` 模式，默认监听 `127.0.0.1:3000`（可用 `LISTEN_HOST`、`PORT` 调整）；长期运行请交给进程管理器，公网仍需 HTTPS 和反向代理。

Studio 有后端，不能只把 `dist/` 上传到静态托管平台。

## 混合模式

先按[快速开始](../README.md#快速开始)准备好本地内容库，在 `.env` 中写入：

```dotenv
STUDIO_MODE=hybrid
SHIRONE_CONTENT_DIR=../shirone-content
PORT=4319
PUBLIC_URL=http://127.0.0.1:4319
```

执行 `npm start` 后可选择「本地内容库」。要启用「GitHub 仓库」，按[注册 GitHub App](#公网部署github-模式)填写表格中**本机混合模式**的回调地址，把 `GITHUB_` 开头的配置补进同一个 `.env` 再重启。`PUBLIC_URL` 的端口必须与 `PORT` 相同，主机名用 `127.0.0.1`。

侧栏「切换模式」可重新选择来源，只对当前标签页生效；两侧不会自动同步，若指向同一仓库，在线提交后记得回本地「检查远程」并拉取。
