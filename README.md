# TRACE 科研工作台

TRACE 科研工作台是面向 DeepSeek Harness（DSH）的科研插件。在一个 DSH 会话里，可以整理科研资料、跟踪实验批次、连接 HPC 集群，并让独立的审查 Agent 核对证据。

上游 TRACE 由 [@peacezha](https://github.com/peacezha) 开发。本仓库由 BioEyes 维护，提供 DSH 界面、科研预设、任务审查及后端适配。[TRACE 上游项目](https://github.com/peacezha/TRACE) · [下载 DSH 插件 v0.1.11](https://github.com/wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw/releases/tag/v0.1.11) · [全部版本](https://github.com/wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw/releases)

## 安装与升级

当前公开预发布版为 `v0.1.11`，内置 TRACE `0.5.18`，在 Windows 和官方 DSH `0.3.0-rc.1` 上验证。

1. 下载 `trace-dsh-0.1.11.tgz` 和同名的 `.sha256` 文件。运行 `Get-FileHash -Algorithm SHA256 -LiteralPath .\trace-dsh-0.1.11.tgz`，对照摘要后解压。
2. 打开 DSH 的插件管理器，添加 `file:` 加解压所得的 `package` 目录绝对路径，然后启用插件。已安装旧版时，在原 DSH profile 中更新同一个 `dsh-hpclaw` 插件。
3. 从左侧打开「TRACE 科研工作台」。需要在会话中使用科研工具时，新建会话并选择「科研」预设。

启用插件后，DSH 会自动注册「科研」与「科研审查」。用户可选择「科研」开展任务，工作台会按需启动「科研审查」子 Agent。以前分享的下载链接仍指向各自的版本，升级后即可看到新的工作台名称。[v0.1.9 历史发布](https://github.com/wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw/releases/tag/v0.1.9)

## 界面内更新

科研工作台右上角有「检查更新」按钮。打开工作台时会自动查询 GitHub 公共仓库的最新 Release；发现新版本后按钮显示「更新到 v…」，点开可查看更新说明并选择「下载并安装」。

- 安装前会校验安装包的 SHA-256、包名、版本号和后端文件清单，再原子替换当前插件目录；旧版本备份在插件目录旁的 `.dsh-hpclaw-backup-*`，保留最近 2 份。
- 安装完成后按钮显示「重启后生效」，重启 DSH 即加载新版本。安装期间请不要退出 DSH。
- 发布新版本时，必须在 GitHub Release 同时上传 `trace-dsh-<版本>.tgz` 与 `trace-dsh-<版本>.tgz.sha256`。缺少任一文件时，按钮只会提示原因，不会改动当前安装。
- 自更新仅作用于当前个人 profile 的独立安装；已封存的团队版不启用。

## 工作台功能

| 入口 | 可以做什么 |
|---|---|
| 实验台 | 查看会话关联的实验批次、任务依赖图、对照指标和关键产物，浏览历史批次与作业日志。 |
| 集群与文件 | 通过 SSH 连接集群，浏览本地与远端目录，管理 SFTP 上传、下载和续传，选择 LSF、Slurm 或 PBS 调度器。 |
| 科研资料库 | 查找和预览 549 项内置技能和工作流模板，查看中文速览、启动话术及推荐配套技能。工作流模板提供运行前参数清单和分阶段步骤。也可登记本地语料并检索项目资料。PDF 文字提取需要可导入 PyMuPDF 的本地 Python 环境。 |
| 会话右侧「科研」 | 查看当前任务进度、证据和审查结果，将选定材料发送给当前会话，跟踪主 Agent 的修订与复审。 |

插件带有 BioSkills、集群参考资料、14 个流程相关文件和两份合成数据演示。集群账号、队列和项目路径按各自环境配置。[批次质控通过率](resources/demo-assets/qc-curve-demo.svg) · [结果核验分类](resources/demo-assets/editing-summary-demo.svg)

## 运行方式与本地数据

DSH 提供界面宿主、会话、默认模型、联网检索和原生审批。插件在需要连接集群、传输文件或查询作业时，在本机回环地址启动 TRACE 后端。提交作业等需要审批的操作通过当前 DSH 会话发起。

独立安装的数据根目录为 `%LOCALAPPDATA%\bioeyes-agent\dsh-hpclaw\<DSH_HOME 摘要>\`。科研数据库、索引、已采用的技能和集群配置保存在该目录下。保存的集群密码会加密，Windows DPAPI 保护其加密密钥。

## 从源码构建

需要 Windows、Git、Node.js 24 和 npm。在仓库根目录运行以下命令。

```powershell
git clone -c core.autocrlf=true https://github.com/peacezha/TRACE.git HPClaw
git -C HPClaw checkout --detach 00a5e9ee09fbdc6d685e2ccd9a32cfcbb4687ac5
npm --prefix HPClaw ci
node integrations/hpclaw/build.mjs
node integrations/hpclaw/verify-payload.mjs
npm pack ./assets/plugins/dsh-hpclaw --ignore-scripts
```

构建脚本核对上游提交、依赖锁、载荷文件与许可文本。公开包通过隔离 DSH CLI 的安装及升级验证。真实集群、官方模型和完整桌面交互需在实际使用环境验收。

## 许可

插件源码采用 MIT。TRACE 和其他随包组件的来源及许可记录见 `payload/NOTICE.txt`、`payload/manifest.json` 和 `payload/licenses/`。
