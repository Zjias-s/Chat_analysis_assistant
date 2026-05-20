# 微信聊天分析助手

一个部署到腾讯云 CloudBase HTTP 云函数的 Next.js 14+ 网页应用。当前版本采用深色三态交互：输入态、分析态、结果态清晰切换，结果页将原文高亮与 inline 批注强绑定，右侧只保留真实意图、紧凑回复建议、弱化关键词和连续追问。

## 核心功能

- 输入态全屏居中，只展示聊天记录输入与图片上传。
- 分析态展示固定导航、步骤进度和暗化原文预览。
- 结果态左右分栏：左侧原文 inline 高亮和批注，右侧分析结果 sticky 滚动。
- 移动端上下堆叠，高亮批注使用底部 Sheet 展示。
- 自动识别“昵称 时间”前缀并弱化显示。
- 高亮匹配支持完全匹配、包含关系和简化模糊匹配；匹配失败时不会破坏原文。
- 回复建议支持复制、换一批；复制后有 Toast 提示。
- 底部固定连续对话输入框，支持快捷问题和 SSE 流式追问。
- 图片上传后自动启用 `glm-4v-plus`，纯文本使用 `glm-4-air`。

## 本地预览

```bash
cd "/Users/Zjias-s/Desktop/微信聊天分析助手"
npm install
cp .env.example .env.local
```

在 `.env.local` 中配置：

```bash
ZHIPU_API_KEY=你的智谱AI API Key
```

启动开发服务：

```bash
npm run dev
```

浏览器打开：

```bash
http://localhost:3000
```

## 生产构建

```bash
npm run build
npm run start
```

生产服务默认监听：

```bash
http://localhost:9000
```

## CloudBase HTTP 云函数部署

项目已包含 CloudBase 适配：

- `next.config.js`：`output: 'standalone'`、`images.unoptimized: true`、关闭 powered by header。
- `scf_bootstrap`：监听 `9000` 端口并启动 `.next/standalone/server.js`。
- `scripts/copy-standalone-assets.mjs`：构建后复制 `public` 和 `.next/static` 到 standalone 目录。
- API 路由包含 CORS 响应头。

部署前执行：

```bash
chmod +x scf_bootstrap
npm run build
```

在 CloudBase 控制台创建 HTTP 云函数，Node.js 版本选择 18.15+，并配置服务端环境变量：

```bash
ZHIPU_API_KEY=你的智谱AI API Key
```

上传时确保包含：

```bash
.next/standalone
.next/standalone/.next/static
.next/standalone/public
scf_bootstrap
```

## GitHub Actions 自动部署

项目包含 `.github/workflows/deploy.yml`。仓库 Secrets 需要配置：

- `TENCENT_SECRET_ID`
- `TENCENT_SECRET_KEY`
- `CLOUDBASE_ENV_ID`

同时在 CloudBase 云函数环境变量配置：

- `ZHIPU_API_KEY`

推送到 `main` 分支或手动触发 workflow 后即可自动构建部署。

## 隐私说明

聊天记录仅用于本次分析，应用不会主动写入数据库。请勿把 `ZHIPU_API_KEY` 写入前端代码或提交到仓库。
