# BioEyes dsh-hpclaw

BioEyes 科研工作台是 DeepSeek Harness 的第三方插件。0.1.9 内置 TRACE 0.5.18，以 Windows 和官方 DSH 0.2.2-rc.5 为验证基线。

## 安装

从 Releases 下载 `.tgz` 和同名 `.sha256`。在 PowerShell 中用 `Get-FileHash -Algorithm SHA256` 核对安装包后解压，再在 DSH 插件管理器添加 `file:` 加解压后 `package` 目录的绝对路径。启用后在左侧打开「科研工作台」。

## 随包资源

安装包内含 BioSkills、集群和科研辅助技能、流程脚本，以及两份使用合成数据的新版演示图。集群路径、队列、账号和软件环境按实际配置。

- [处理批次的质控通过率](resources/demo-assets/qc-curve-demo.svg)
- [结果核验分类](resources/demo-assets/editing-summary-demo.svg)

## 从源码构建

需要 Git、Node.js 24 和 npm。从本仓库根目录执行。

```powershell
git clone -c core.autocrlf=true https://github.com/peacezha/TRACE.git HPClaw
git -C HPClaw checkout --detach 00a5e9ee09fbdc6d685e2ccd9a32cfcbb4687ac5
npm --prefix HPClaw ci
node integrations/hpclaw/build.mjs
node integrations/hpclaw/verify-payload.mjs
npm pack ./assets/plugins/dsh-hpclaw --ignore-scripts
```

构建检查固定 TRACE 提交、依赖锁、载荷及许可文本的摘要。官方 DSH 由使用者单独安装。真实集群、模型和联网检索须在各自环境中验收。

## 许可

插件源码采用 MIT。TRACE 来源和运行依赖许可见安装包内的 `payload/NOTICE.txt`、`payload/manifest.json` 和 `payload/licenses/`。
