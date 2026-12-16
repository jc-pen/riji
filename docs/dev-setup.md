# 开发环境与本机命令

本机没有全局 `node` / `npm`。开发、测试和构建用官方 Node 24；DSH 自带的 Node 在这个环境里加载 Rollup 原生模块会失败，不要用它跑 Vite / Vitest / tsc。

## 准备

- 官方 Node >= 22.12，可以放在项目内 `.node-dist/`（已 gitignore），或使用自己安装的官方 Node。
- pnpm 11。没有全局 pnpm 时，用 DSH 运行时里的 `pnpm.mjs`，或自己装一个。
- 依赖 store 和缓存放在项目内，避免沙盒写外部位失败。
- 浏览器验证需要 Playwright 的 Chromium 和 WebKit。

每次新开终端：

```bash
cd <项目目录>
export NODE_BIN=<官方 Node 的 bin 目录>
export NODE="$NODE_BIN/node"
export PNPM=<pnpm 可执行文件或 pnpm.mjs 路径>
export PATH="$NODE_BIN:$PATH"
export XDG_CACHE_HOME="$PWD/.cache"
export XDG_DATA_HOME="$PWD/.cache/data"
export PNPM_HOME="$PWD/.cache/pnpm-home"
export CI=true
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright"
```

## 命令

```bash
# 安装（依赖 store 留在项目内）
"$NODE" "$PNPM" install --store-dir "$PWD/.pnpm-store"

# 开发（默认 http://localhost:5173）
"$NODE" "$PNPM" dev

# 单元测试 / 类型检查 / 构建
"$NODE" "$PNPM" test
"$NODE" "$PNPM" typecheck
"$NODE" "$PNPM" build

# 预览生产构建
"$NODE" "$PNPM" preview --port 4173 --strictPort
```

## 浏览器验收

Playwright 浏览器放在 `.cache/ms-playwright`（已 gitignore）。缺失时先装：

```bash
"$NODE" node_modules/playwright/cli.js install chromium webkit
```

- 端到端：先启动 dev（5173），再运行 `"$NODE" scripts/e2e.mjs`
- PWA / 离线：先 `build` 并启动 preview（4173），再运行 `"$NODE" scripts/e2e-pwa.mjs`
- WebKit 冒烟：同上，再运行 `"$NODE" scripts/e2e-webkit.mjs`

## 部署

- 线上：https://jc-pen.github.io/riji/
- 仓库：https://github.com/jc-pen/riji（公开）
- `main` 上每次 push 会自动运行 GitHub Actions，测试、构建并部署到 GitHub Pages。
- 站点在子路径 `/riji/`，由 `VITE_BASE` 控制；Actions 用仓库名自动传入。
- git 的 `origin` 已配置。

## 已知问题

- 不要用 DSH 内置 Node 跑 `vite` / `vitest` / `tsc`：会报 Rollup 原生模块 Team ID 签名错误。用官方 Node。
- 系统没有全局 `node` / `npm`；把官方 Node 的 `bin` 加入 PATH 后，`node_modules/.bin` 里的脚本才能找到 `node`。
- 沙盒里 pnpm 写 `~/Library/Caches` 会被拒绝，所以 store 和缓存都放在项目内。
