<p align="center">
  <img src="public/mark.svg" width="120" alt="Shirone Studio">
</p>

<div align="center">

# Shirone Studio

_✨ Shirone 博客的中文写作后台 ✨_

</div>

<p align="center">
  <a href="https://github.com/Shanshui2024/Shirone-Studio/actions/workflows/ci.yml">
    <img src="https://github.com/Shanshui2024/Shirone-Studio/actions/workflows/ci.yml/badge.svg" alt="CI">
  </a>
  <img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?logo=node.js&logoColor=white" alt="Node.js">
  <a href="https://react.dev/">
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React">
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  </a>
  <a href="https://vite.dev/">
    <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite">
  </a>
</p>

<p align="center">
  <a href="#quick-start">快速开始</a>
  ·
  <a href="#screenshots">界面</a>
  ·
  <a href="#features">功能</a>
  ·
  <a href="#advanced">进阶</a>
  ·
  <a href="docs/faq.md">常见问题</a>
</p>

<p align="center">
  <img src="docs/preview.png" width="720" alt="Shirone Studio 即时编辑器：左边写文章，右边选择分类、封面和所属系列">
</p>

## 简介

Shirone Studio 是与 [Shirone](https://github.com/LyraVoid/Shirone) 博客搭配的写作后台。您可以在浏览器里编辑 Markdown、传图、整理友链和站点设置。该项目只负责编辑，博客主站仍由 Shirone 主题构建，内容推送后按原有流程发布。

## 特色

- **内容归你** — 不引入数据库或第三方存储。文章、图片和站点配置仅写入内容库，且可通过 Git 回溯。
- **本地/远程均可操作** — 默认读写本机目录；多人协作时可切换为 GitHub 模式，在线保存会直接产生提交。
- **手机也能写** — 局域网内可直接在手机上读写草稿和文章；配对设备不能操作 Git，权限边界清晰。

<a id="how-it-works"></a>

## 工作方式

- **内容库** — 一个包含 `shirone.content.json`（其中有 `"theme": "shirone"`）的独立仓库或目录。
- **数据流** — 浏览器把编辑结果交给本地 Node 服务：本机读写文件，GitHub 模式通过 GitHub API 写入并提交。无需数据库或第三方存储服务。
- **运行环境** — Node.js 22.12+、npm、Git；公网另需 Docker、Docker Compose、域名和反向代理。

| 模式 | 读写 | 适合 |
| --- | --- | --- |
| `local` | 本机目录 | 在电脑上写自己的博客 |
| `github` | GitHub 仓库 | 公网访问、多设备或多人协作 |
| `hybrid` | 手动切换 | 既希望修改本地文件，也希望修改在线仓库 |

局域网手机访问不是独立模式，而是 `local` / `hybrid` 的附加能力，详见[部署文档](docs/deploy.md#局域网访问)。

<a id="screenshots"></a>

## 界面

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/overview.png" alt="创作概览"><br>
      <sub><b>创作概览</b> · 发文趋势、最近文章和草稿箱</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/data.png" alt="页面数据"><br>
      <sub><b>页面数据</b> · 管理友链、项目、设备等站点条目</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/modes.png" alt="模式选择"><br>
      <sub><b>模式选择</b> · 混合模式下切换本地内容库和 GitHub 仓库</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/connect.png" alt="连接仓库"><br>
      <sub><b>连接仓库</b> · 选择 GitHub 仓库和写作分支</sub>
    </td>
  </tr>
</table>

<a id="features"></a>

## 功能

| 想做什么 | 在哪里操作 |
| --- | --- |
| 继续编辑 | 「概览」最近文章或草稿，也可查询历史记录。 |
| 插入组件 | 「即时」→「组件」中可插入不同组件。 |
| 合并系列 | 「系列」里新建，回到文章属性选择「所属系列」。无分类时沿用默认分类。 |
| 发动态 | 打开「动态（说说）」。动态显示在 `/moments/`中，不使用文章分类。 |
| 换Icon | 「站点设置」→「基本信息」→「浏览器标签页图标」，可设置深/浅版本。 |
| 增删友链、项目或设备 | 打开「页面数据」，修改条目后保存列表。 |
| 显示特殊页面 | 「站点设置」→「页面与组件」启用页面。重新构建博客后生效。 |
| 上传封面或插图 | 「媒体库」上传到 `public/images/uploads/`。图片上传后即刻写入。 |
| 文章放进已有文件夹 | 新建时在「文件名」下方点选内容库中已有的文件夹，也可以直接输入 `文件夹/文件名`。系列不支持子目录。 |
| 调整横幅、配色或页面分类 | 「站点设置」里展开「主题色与背景」「首页横幅」等分组；页面标题、分类和播放器设置可点「页面与组件」旁的设置按钮，或在「页面数据」中打开「页面设置」。 |
| 删除不再使用的图片 | 「媒体库」每张图片右下角的删除按钮（含编辑器里的选图弹窗）。本地版会移入 Studio 的 `trash/` 回收目录，GitHub 版会提交一次删除，可从提交历史恢复。删除前会提示文件路径，被文章引用的图片删除后无法显示。 |

「即时」模式下可进行排版、预览与保存 并统一为一次提交，所有提交在上传之前仍可撤回。

「GitHub 」模式下，在线保存即视为提交，上传图片、改配置、删除各自提交；草稿同样上传，放弃编辑不会撤回已完成的更改。

<a id="quick-start"></a>

## 快速开始

### 1. 启动本机后台

需要 [Node.js](https://nodejs.org/) 22.12+（含 npm）和 [Git](https://git-scm.com/downloads)。在一个空目录里执行：

```sh
git clone https://github.com/Shanshui2024/Shirone-Studio.git
git clone --depth 1 https://github.com/LyraVoid/Shirone-Content.git shirone-content
cd Shirone-Studio
npm ci --include=dev
npm run build
npm start
```

第二行为 [官方示例内容库](https://github.com/LyraVoid/Shirone-Content) 。

若已有内容库，则跳过，并在 `Shirone-Studio/.env` 里指定路径：

```dotenv
STUDIO_MODE=local
SHIRONE_CONTENT_DIR="D:/Blogs/my-content"
```

路径应指向内容库的根目录。按下面的结构放置时不需要配置 `.env`，Studio 会自动找到同级的 `shirone-content`：

```text
工作目录/
├─ Shirone-Studio/            ← 在这里启动，.env 也放这里
│  └─ package.json
└─ shirone-content/           ← 文章和配置放这里
   ├─ shirone.content.json
   ├─ config/
   ├─ content/
   ├─ data/
   └─ public/
```

Windows 可直接双击 `启动管理后台.cmd`，首次运行会自动安装依赖、构建并打开浏览器。启动后打开 [http://127.0.0.1:4319](http://127.0.0.1:4319)，看到「创作概览」和文章列表即成功。

写作时保持终端启动，按下 `Ctrl+C` 停止；以后只需 `npm start`。无桌面使用 `npm run serve`。

> [!NOTE]
> `.env` 未声明时，Shirone Studio 默认为 `local` 模式。
>
> 从 [.env.example](.env.example) 复制时留意首项 `STUDIO_MODE=hybrid`。修改 `.env` 后需要重启；终端里事先设置的同名环境变量优先级更高。

### 2. 撰写并保存第一篇文章

1. 点「新建文章」，输入标题回车进正文；在「文章属性」选分类、标签和封面，可以先勾上「草稿」。
2. 点「保存」或按 `Ctrl/⌘+S`，回文章列表重新打开确认内容已落盘。准备发布时取消「草稿」再保存。

### 3. 提交并推送

在**内容库目录**确认 Git 环境，Studio 使用启动它的系统账户已有的凭据：

```sh
git remote -v
git config user.name
git config user.email
git ls-remote origin HEAD
```

写作前在「远程仓库」点「检查远程」，工作区干净时点「拉取」；写完后核对差异，勾选文章、配图和配置，填好说明点「提交到本地」，再核对「待推送」中的**所有提交**并点「推送到远程」。本地和远程都有新提交时，先用 Git 合并再回来刷新。

<a id="advanced"></a>

## 进阶

本地写完就够用的话，读到这里就可以停了。想走得更远，说明都在 `docs/` 里：

| 想做什么 | 看这里 |
| --- | --- |
| 用手机写家里电脑或服务器上的博客 | [局域网访问](docs/deploy.md#局域网访问) |
| 在公网登录 GitHub，直接改仓库 | [公网部署](docs/deploy.md#公网部署github-模式) |
| 同一台电脑既改本地文件又改 GitHub 仓库 | [混合模式](docs/deploy.md#混合模式) |
| 查看全部配置项、数据文件说明和限制 | [配置与数据](docs/config.md) |
| 遇到问题逐条排查 | [常见问题](docs/faq.md) |
| 更新 Studio、运行测试 | [更新与开发](docs/faq.md#更新与开发) |
