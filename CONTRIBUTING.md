# Fablr 历史代码贡献说明

Fablr（剧工）已停止独立维护。本仓库保留历史源代码，供查阅和按 [MIT License](LICENSE) 使用。后续项目、当前版本和产品文档请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

你仍可以通过 fork 修改 Fablr，或向本仓库提交 Issue 和 Pull Request。由于项目不再独立维护，提交内容不保证获得审查、合并或发布。与当前产品有关的问题，请到 [soli-lume 仓库](https://github.com/Agions/soli-lume/issues)查看其维护情况和反馈方式。

## 本地准备

仓库位于 `tarai-dl/fablr`，前端依赖使用 npm 和已提交的 lockfile。CI 工作流使用 Node.js 20 和 Node.js 22。

```bash
git clone https://github.com/tarai-dl/fablr.git
cd fablr
npm ci
```

仅运行前端开发服务器：

```bash
npm run dev
```

运行 Tauri 桌面开发版：

```bash
npm run tauri dev
```

桌面构建还需要 Rust 工具链和当前操作系统对应的 Tauri 系统依赖。请参考 [Tauri 2 前置条件](https://v2.tauri.app/start/prerequisites/)。

## 代码检查

提交前可以按改动范围运行现有检查：

```bash
npm run type-check
npm run lint
npm run test:run
npm run verify:all
npm run build
```

如果修改 Rust 代码，也可以运行：

```bash
cargo check --manifest-path src-tauri/Cargo.toml --locked
```

这些命令对应当前 `package.json` 和仓库工作流。项目已停止独立维护，不能据此推断所有工作流仍会定期运行或提交会被接受。

## 提交改动

请让改动范围清晰，说明修改动机和手动验证情况，并避免在提交中包含 API 密钥、个人媒体或其他敏感数据。仓库现有检查脚本和周边代码可作为历史实现约定的参考。遇到文档与代码不一致时，以实际源码为准。

Fablr 使用 MIT License。提交前请确认你有权按该许可证贡献相关代码或资料。
