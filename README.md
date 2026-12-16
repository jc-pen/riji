# 日迹

手机优先的每日记录与生活优化 PWA。设计参考《稀缺》里的个人方法：留余闲、建缓冲、把好行为变成默认、把担忧外化。

- 线上：https://jc-pen.github.io/riji/
- 仓库：https://github.com/jc-pen/riji

![今日](docs/screenshots/today.png)

## iPhone 安装

1. 用 Safari 打开线上地址。
2. 点底部中间的分享按钮。
3. 往下滑，点「添加到主屏幕」。
4. 点「添加」，以后从主屏幕打开。

## 现在能做什么

- 快速记录：直接写，或用「自动 / 情绪 / 待办 / 时间 / 想法 / 担忧」分区。开头加 `!` 进待办、`?` 进担忧，`9:00-10:30` 识别成时间块。
- 情绪：5 档 + 备注。
- 待办：今日最重要的 3 件（上限 3），其余放「其他待办」；昨天的遗留可以移到今天；支持截止日期。
- 时间块：计划时间、每日可用容量、每段缓冲、余闲/超出提示，做完后可填实际用时。
- 如果…就…：提前写好触发点和动作，每天打勾。
- 担忧清单：先写下来，再决定转待办还是放下。
- 每日复盘：4 个问题，约 3 分钟，可从当天待办预填。
- 回看：月历、当天摘要、搜索、近 14 天统计。
- 本地 PWA：装到主屏后可离线打开；数据在浏览器 IndexedDB 里，支持导出/导入 JSON 备份。

![回看](docs/screenshots/history.png)

## 还没做

- 手机和电脑自动同步（A+，见决策记录）
- AI 整理和复盘
- 系统通知提醒和番茄钟。截止日期目前只在应用内标「今天到期 / 逾期」。
- 导入旧备忘录

## 运行

```bash
pnpm install
pnpm dev
```

构建与测试：

```bash
pnpm test
pnpm typecheck
pnpm build
```

当前环境的 Node / pnpm 说明见 [docs/dev-setup.md](docs/dev-setup.md)。

## 数据

- 全部存在当前浏览器的 IndexedDB 里，没有账号，也没有上传。
- 每台设备的浏览器各存一份；手机和电脑目前不会自动同步。
- 清缓存、换手机、浏览器清理会丢数据；请定期在「设置」里导出备份。
- 第一版没有云同步；A+ 方案和后续技术选择见 [docs/decisions-life-app.md](docs/decisions-life-app.md)。

## 部署

- 推送到 `main` 会自动运行 `.github/workflows/deploy.yml`：测试、构建，然后部署到 GitHub Pages。
- 站点在子路径 `/riji/`，构建时由 `VITE_BASE` 传入。
- 仓库是公开的；密钥和个人数据不要提交。

## 验证

- 26 个单元测试：`pnpm test`
- 类型检查与生产构建：`pnpm typecheck`、`pnpm build`
- 浏览器端到端：启动 dev 后 `node scripts/e2e.mjs`
- PWA / 离线：启动 preview 后 `node scripts/e2e-pwa.mjs`
- WebKit 冒烟：启动 preview 后 `node scripts/e2e-webkit.mjs`
