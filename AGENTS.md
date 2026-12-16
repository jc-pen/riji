# AGENTS.md

本文件给在此仓库工作的编码代理看。动手前先读完，改完记得回来更新受影响的部分。

## 项目

- 说明：日迹，手机优先的本地 PWA，包含情绪记录、每日复盘、待办、时间块；设计参考 `稀缺.docx` 里的余闲、缓冲、如果…就…和担忧外化。
- 技术栈：Vite + React 19 + TypeScript + Tailwind CSS v4 + Dexie（IndexedDB）+ vite-plugin-pwa；无后端。
- 入口：`index.html` → `src/main.tsx`；主界面在 `src/App.tsx`。
- 线上：https://jc-pen.github.io/riji/（GitHub Pages；仓库 https://github.com/jc-pen/riji 公开）
- 决策记录：`docs/decisions-life-app.md`
- 第一版范围：本地数据、JSON 导出/导入、PWA 离线；已部署到 GitHub Pages；不包含账号、云同步、AI 整理。

## 常用命令

- 安装依赖：`pnpm install`
- 本地运行：`pnpm dev`
- 单元测试：`pnpm test`
- 类型检查：`pnpm typecheck`
- 构建：`pnpm build`
- 预览生产构建：`pnpm preview --port 4173 --strictPort`
- 端到端：先启动 dev（5173），再 `node scripts/e2e.mjs`
- PWA / 离线：先启动 preview（4173），再 `node scripts/e2e-pwa.mjs`
- WebKit 冒烟：同上，再 `node scripts/e2e-webkit.mjs`
- 部署：push `main` 后 GitHub Actions 自动运行（`.github/workflows/deploy.yml`）

本机没有全局 node / npm；DSH 自带 Node 不能用于 Vite/Rollup。环境变量、Node 和 pnpm 的实际路径、Playwright 浏览器目录都见 `docs/dev-setup.md`。跑不通的命令不要写进这里；新增或改动命令时同步更新本节。

## 目录结构

```text
src/
  main.tsx / App.tsx / index.css / db.ts / types.ts
  pages/       今日、回看、设置
  components/  快速输入、待办、时间块、计划、担忧、复盘、日历等
  hooks/       Dexie 查询、今日日期、设置
  lib/         日期、时间、快捷解析、备份、统计等（含 *.test.ts）
scripts/       Playwright 端到端、PWA 离线、WebKit 冒烟
docs/          决策记录、环境说明、截图
public/        图标、favicon
.github/       GitHub Pages 部署 workflow
```

## 约定

- 数据只存浏览器 IndexedDB；日期统一用本地时间的 `YYYY-MM-DD`；备份格式是 `life-app` v1 JSON。
- 第一版不做账号、云同步、AI 整理；不要擅自引入后端或密钥。同步和 AI 留到后续决策。
- 改数据结构要升 Dexie 版本并写迁移；改备份格式要升版本并更新校验。
- 纯逻辑改动先补 `src/lib/*.test.ts`；能用后跑 `pnpm test`、`pnpm typecheck`、`pnpm build`，并在浏览器走一遍关键流程。
- 只改与任务相关的文件，不顺手重构无关代码。
- 仓库是公开的：不把密钥、令牌、个人数据写进仓库或日志；不提交 `.node-dist`、`.pnpm-store`、`.cache`、`稀缺.docx`。
- 回复用中文，去掉套话，直接给结论和依据。
- 改完能用后用 Git 存档。

## 下一步

- [x] 部署到 GitHub Pages（https://jc-pen.github.io/riji/）
- [ ] A+：手机和电脑自动同步
- [ ] 可选 AI 整理 / 复盘
- [ ] 可选：系统通知提醒 / 番茄钟（第一版截止日期只在应用内标记）
- [ ] 决定是否导入旧备忘录
