# 配置与数据

[返回 README](../README.md)

## 配置

`.env` 放在 `Shirone-Studio` 目录（Docker 部署时放 `compose.yaml` 旁），改完需要重启；终端里已有的同名环境变量优先级更高。文件名必须是 `.env`，别存成 `.env.txt`。

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `STUDIO_MODE` | `local` | `local` 本地目录、`github` 纯在线、`hybrid` 两者切换 |
| `PORT` | `4319`（`github` 为 `3000`） | HTTP 监听端口 |
| `SHIRONE_CONTENT_DIR` | `../shirone-content` | 本地内容库根目录，用于 `local` / `hybrid` |
| `PUBLIC_URL` | — | 浏览器实际访问地址，GitHub 回调为它加 `/auth/callback` |
| `STUDIO_LAN` | 关闭 | 设为 `1` 开启局域网手机配对，用于 `local` / `hybrid` |
| `STUDIO_LAN_DIRECT` | 关闭 | 本机私有 IPv4，开启同子网免配对直连 |
| `STUDIO_LAN_ADMIN` | 关闭 | 设为 `1`，允许直连设备使用服务器的 Git 身份 |
| `GITHUB_SCOPE` | — | GitHub App 填 `app`；OAuth App 填 `public_repo` 或 `repo` |
| `GITHUB_APP_SLUG` | — | GitHub App 公开地址的最后一段；用 OAuth App 时留空 |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | — | GitHub 应用的 Client ID 和 Client secret |
| `GITHUB_ALLOWED_IDS` | 留空不限 | 逗号分隔的 GitHub 数字用户 ID |
| `LISTEN_HOST` | `127.0.0.1` | 纯 `github` 模式的监听地址 |

`STUDIO_LAN_DIRECT` 需配合 `STUDIO_LAN=1`，`STUDIO_LAN_ADMIN=1` 又依赖 `STUDIO_LAN_DIRECT`。Compose 部署会忽略 `.env` 中的 `PORT`、`STUDIO_MODE` 和 `SHIRONE_CONTENT_DIR`，详见[部署文档](deploy.md)。

## 数据文件与恢复

- `content/posts/` 是文章，`content/moments/` 是动态，`content/series/` 是系列介绍，`content/spec/` 是已有的独立页面。系列文件直接放在 `content/series/` 下，文件名用于关联文章。
- `config/` 是站点配置，例如 `site.yaml` 保存站点信息和图标，`nav-bar.yaml` 保存博客导航。多数页面开关对应 YAML 里的 `enable` 字段。
- 「页面数据」编辑 `data/` 里的 `friends.ts`、`projects.ts`、`devices.ts`、`games.ts`、`skills.ts`、`timeline.ts`、`compass.ts`、`anime.ts` 和 `music.ts`。支持模板中的静态数组，不执行仓库代码；若源文件用了函数调用或展开表达式，需要手动编辑。
- 本地选择「移至回收目录」后，原文件位于 **Studio 目录**的 `trash/<时间>/content/`，按原路径放回内容库即可。此操作要求 Studio 和内容库在同一磁盘上。在线删除会提交到 GitHub，只能从 Git 历史恢复。

## 限制

GitHub 登录会话保存在服务进程内，最长 8 小时，重启即失效，建议先用单实例部署。每个会话最多保留最近 4 个工作区。在线模式面向独立的内容库：最多读取 300 篇 Markdown、合计 8 MiB；单篇文章或单份配置不超过 1 MiB；仓库目录树最多 12,000 项。
