# 常见问题与维护

[返回 README](../README.md)

## 常见问题

| 现象 | 先检查这里 |
| --- | --- |
| 找不到内容仓库 | 检查 `.env` 是否被存成 `.env.txt`。确认 `SHIRONE_CONTENT_DIR` 指向包含 `shirone.content.json` 的根目录；只有远程仓库时用 `github` 模式。 |
| Windows 提示禁止运行 `npm.ps1` | 把命令里的 `npm` 换成 `npm.cmd`，或双击 `启动管理后台.cmd`。 |
| 提示端口被占用 | 先关闭旧服务，或在 `.env` 写 `PORT=4321` 后重启 Node。使用混合登录时，还要同步修改 `PUBLIC_URL` 和 GitHub 回调地址。 |
| 手机打不开 | 检查两台设备是否在同一子网、电脑防火墙是否放行该端口、Wi-Fi 是否开启访客隔离。切换网络后重启 Studio。 |
| 域名能打开但登录回调失败 | 比对地址栏、`PUBLIC_URL` 和 GitHub 的 Callback URL：协议、主机、端口必须一致，回调末尾为 `/auth/callback`。反向代理需保留原始 `Host`。 |
| 登录后找不到仓库 | 检查 GitHub App 安装到了哪个账号或组织、是否选中目标仓库。授权后刷新列表，再确认分支里有内容库标记文件。 |
| 可以查看但不能写入 | 确认账号和应用都有写权限。受保护分支可能禁止直接提交，可换到自己的写作分支。 |
| 保存时提示文件已变更 | 先复制尚未保存的正文，再重新打开最新文件、合并修改。未保存内容没有自动备份。 |
| 后台已保存，博客却没变 | 依次检查草稿状态、发布日、是否已推送、博客使用的内容分支，以及博客构建或部署是否成功。 |

## 更新与开发

先保存正在编辑的内容。以下命令都在 **`Shirone-Studio` 目录**执行，与更新博客内容库是两件事。

**本机或 Node.js 部署**：按 `Ctrl+C` 停掉旧服务，再运行：

```sh
git pull --ff-only
npm ci --include=dev
npm run build
npm start
```

无桌面环境把最后一行换成原来的 `npm run serve` 或 `npm run cloud`。

**Docker Compose 部署**：

```sh
git pull --ff-only
docker compose up -d --build
docker compose ps
```

## 开发与测试

先执行 `npm ci --include=dev` 和 `npm run build`。浏览器测试需要本机 Edge，也可以把 `BROWSER_CHANNEL` 设为 `chrome`。测试使用临时内容库和模拟的 GitHub 接口，不会改动你的数据。

| 命令 | 检查内容 |
| --- | --- |
| `npm test` | 文件读写、Git、授权、局域网权限和启动模式 |
| `npm run test:browser` | 创建、保存、重开、媒体和站点设置 |
| `npm run test:live` | 即时编辑、换行、撤销和手机属性选择器 |
| `npm run test:preview` | Shirone 组件、公式和 Mermaid 图表 |
| `npm run test:data` | 页面数据、排序、撤销和移动布局 |
| `npm run test:cloud` | GitHub 登录、选库、提交和只读权限 |
| `npm run test:hybrid` | 本地和 GitHub 来源切换、写入隔离 |
