# 历史代码测试与检查

> Fablr 已停止独立维护。本页只记录历史代码和检查方式。当前版本、发布和支持信息请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

## 前端检查

```bash
npm run type-check
npm run lint
npm run test:run
npm run verify:all
npm run build
```

这些命令在根目录 `package.json` 中定义。`verify:all` 依次执行 Ant Design 引用、命名、循环依赖和设计 token 检查。各脚本的实现位于 `scripts/`。

若需覆盖率报告，可运行：

```bash
npm run test:ci
```

## Rust 检查

```bash
cargo check --manifest-path src-tauri/Cargo.toml --locked
```

GitHub Actions 中还包含针对特定集成测试的任务。它们不会由上面的 TypeScript 命令替代。可以查看 `.github/workflows/main.yml`，确认测试目标、系统依赖和触发条件。

## 历史代码约定

- 命名检查实现位于 `scripts/check-naming.mjs`。
- Ant Design 检查实现位于 `scripts/check-antd.mjs`。
- 循环依赖检查实现位于 `scripts/check-circular-deps.mjs`。
- 设计 token 检查实现位于 `scripts/check-color-tokens.cjs`。

这些脚本反映 Fablr 代码库当时采用的检查方式。新增或修改代码时，请结合相关目录的现有实现判断适用性。
