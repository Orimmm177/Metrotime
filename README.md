# Metrotime

Metrotime 首页是 **arXiv 每日论文速递**。按公告日期查看新论文，按方向筛选，或搜索本期标题、中文概括和 arXiv 编号。点击标题或 arXiv 链接打开原文。旧的结构化报告和浏览器收藏保留在「精读档案」和「我的收藏」。

## 更新速递

1. 核对 arXiv 的 [机器人](https://arxiv.org/list/cs.RO/new)、[AI](https://arxiv.org/list/cs.AI/new)、[机器学习](https://arxiv.org/list/cs.LG/new)、[自然语言处理](https://arxiv.org/list/cs.CL/new) 和 [计算机视觉](https://arxiv.org/list/cs.CV/new) 新公告，缺期时参考各分类的 recent 页面。以新投稿为主，排除修订和重复编号，阅读摘要后，每个公告日至少收录 30 篇不同的新论文，三个方向各争取 10 篇以上。数量不足时继续检索同日相关分类，核实后仍不足则注明实际数量与原因，不用旧文或重复条目补数。
2. 每个公告日新增一个 `src/daily/YYYY-MM-DD.json` 文件。文件名使用 arXiv 列表标明的公告日期，可能晚于 v1 提交日期。无新增时保留上期，抓取失败时报告失败，不生成空期或使用旧内容填充。
3. 参照 [首期数据](src/daily/2026-12-21.json)，使用 JSON 数组。每条包含以下字段。

| 字段 | 内容 |
| --- | --- |
| category | 机器人与具身智能、人工智能算法、大模型与多模态三选一 |
| id | 不含版本号的 arXiv 编号，如 `2612.29867`，自动生成原文链接 |
| title | 论文原题 |
| summary | 一句中文，写清具体方法或有条件的发现，以中文句号结尾 |

4. 运行 `npm test` 和 `npm run build`。构建会检查日期、分类、题目、概括和跨期重复编号。网页默认打开公告日期最新的一期，按需加载往期数据。

每日检索和概括由对话中设置的定时任务完成。任务能访问本仓库时同步本地数据。网页只读取构建时已收录的期次，线上 Pages 仅在部署后更新。

## 本地启动

使用 Node.js 22 和 npm：

```bash
npm ci
npm run dev
```

生产构建和验证：

```bash
npm test
npm run build
npm run preview
```

`build` 先校验论文清单与文件，再执行 TypeScript 检查并生成 `dist/`。Vite 使用相对资源路径，兼容根域名和 `/Metrotime/` 仓库子路径。首页不依赖服务器路由重写。

## GitHub Pages 部署

1. 将代码推送到 GitHub 仓库的 `main` 分支。
2. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
3. `.github/workflows/deploy.yml` 会在推送后自动验证、构建并发布，也可在 Actions 中手动运行。
4. 工作流成功后，当前仓库预期网址为 `https://orimmm177.github.io/Metrotime/`。本地生成代码并不代表已上线。

更换默认分支时，同步修改工作流的 `branches`。部署方式参考 [Vite 官方 GitHub Pages 指南](https://vite.dev/guide/static-deploy.html#github-pages)。

## 添加一篇精读报告

1. 将独立 HTML 保存到 `public/papers/my-paper.html`，可复用 `report.css` 或使用自己的完整页面。将该模型的论文／官方架构图保存到 `public/papers/previews/my-paper-architecture.png`，核对图号和来源；报告中已嵌入的原图可以直接提取。
2. 在 `public/papers.json` 数组中追加记录：

```json
{
  "id": "my-paper",
  "title": "论文英文标题",
  "subtitle": "一句话中文解读",
  "summary": "研究问题、方法和价值的简要概括。",
  "authors": "Author et al.",
  "category": "LLM",
  "tags": ["Transformer", "Reasoning"],
  "published": "2026-09-01",
  "added": "2026-09-07",
  "source": "arXiv",
  "sourceUrl": "https://arxiv.org/abs/替换为真实编号",
  "htmlPath": "papers/my-paper.html",
  "featured": false,
  "demo": false,
  "previewImage": {
    "src": "papers/previews/my-paper-architecture.png",
    "alt": "该模型的整体架构及模块连接关系",
    "sourceLabel": "论文图 2",
    "sourceUrl": "https://arxiv.org/abs/替换为真实编号"
  }
}
```

3. 执行 `npm test` 和 `npm run build`，确认报告能打开、来源真实且引用准确。
4. 提交并推送，部署后新报告会自动出现在精读档案，无需修改 React 组件。方向计数自动更新，论文使用的新方向也会自动出现在筛选和导航中。

字段约定：

- `id`：稳定且唯一，用于本地收藏；不要随标题修改。
- `htmlPath`：相对 `public/`，必须以 `papers/` 开头、以 `.html` 结尾；文件名和子目录使用英文、数字、连字符或下划线。
- `published`：真实论文首次发表日期，档案卡片、列表、推荐区与报告页头均展示此日期，默认按最新发表排序。arXiv 论文使用 v1 首次提交日期。
- `added`：内部保存的报告收录日期，不在阅读页面中作为论文日期展示。两种日期均使用 `YYYY-MM-DD`。
- `featured`：可选，最多一篇为 `true`；没有推荐时首页推荐区域隐藏。
- `demo`：可选，示例内容设为 `true`，正式分析设为 `false`。
- `previewImage`：必填，包含模型自身架构图的 `src`、描述性 `alt`、图号／来源标签 `sourceLabel`、真实 HTTPS 来源 `sourceUrl`。支持本地 PNG、JPEG、WebP、SVG；图片放入 `public/papers/` 下，清单路径不带 `public/`。封面保持原始比例、完整呈现，加载失败显示缺图状态，不再回退到 Attention 图。旧 `visual` 字段已停用。
- `sourceUrl`：论文真实的 HTTPS 原文地址。
- 不生成或展示阅读时长，清单不需要 `readingMinutes`；旧条目可删除该字段。

普通报告的返回链接使用 `../index.html`；嵌套目录里的报告应调整相对层级。报告资源使用相对地址，避免写死 `/papers/...`，以兼容 GitHub Pages 仓库子路径。

## 维护精读方向

编辑 `src/research-directions.json` 即可添加、排序或删除预设方向。精读档案会合并预设方向与已收录论文的 `category`，自动去重；没有论文的预设方向仍然显示。删除一个仍被论文使用的方向时，需要同步调整对应论文的 `category`。

`skills/` 已加入 `.gitignore`，本地报告主题 Skill 不随项目提交；已安装的个人 Skill 不受影响。

## 目录

```text
src/
  App.tsx                 导航和精读档案
  Daily.tsx               速递首页、期次选择和筛选
  daily/                  各期速递数据
  daily-categories.json   速递分类
  PaperPreview.tsx        模型架构预览及来源
  papers.ts               数据类型、运行时检查与路径
  research-directions.json 预设研究方向
  styles.css              响应式样式
public/
  papers.json             论文清单
  papers/*.html           独立分析报告
  papers/previews/        各模型的架构预览图
  papers/report.css       报告阅读样式
scripts/
  validate-daily.mjs       速递数据与跨期查重
  validate-papers.mjs      发布前数据与文件检查
  validate-papers.test.mjs 校验器测试
.github/workflows/
  deploy.yml              GitHub Pages 自动部署
```

收藏通过 `localStorage` 保存在当前浏览器，不跨设备同步。Google Fonts 加载失败时使用系统字体；正文与架构预览不依赖远程图片。更换仓库时修改 `src/App.tsx` 的 `githubUrl`。
