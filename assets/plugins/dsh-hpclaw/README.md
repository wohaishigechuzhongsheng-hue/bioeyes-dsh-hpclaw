# TRACE 科研工作台

面向 DeepSeek Harness（DSH）的科研插件。此版为 `0.1.13`，内置 TRACE `1.9.7`，以 Windows 和官方 DSH `0.3.0-rc.1` 为验证基线。上游 TRACE 由 [@peacezha](https://github.com/peacezha) 开发，DSH 集成由 BioEyes 维护。[TRACE 上游](https://github.com/peacezha/TRACE) · [DSH 插件下载](https://github.com/wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw/releases)

## 安装与使用

核对下载包的 SHA-256 后解压。在 DSH 插件管理器中添加 `file:` 加解压后 `package` 目录的绝对路径并启用插件。升级时，在原 DSH profile 中更新同一个 `dsh-hpclaw` 插件。

- 左侧「科研工作台」提供实验批次、集群和文件、科研资料库。
- 右上角「检查更新」会查询 GitHub Release，发现有新版本后可下载、校验并安装；安装完成后重启 DSH 生效。
- 新建会话可选择「科研」。右侧「科研」显示当前任务、审查和产物，工作台可按需启动「科研审查」子 Agent。
- 集群和文件功能按需启动本机 TRACE 后端，使用 SSH、SFTP 及 LSF、Slurm 或 PBS。账号、模型、检索和审批沿用 DSH 配置。

## 数据和随包资源

独立安装的科研数据库、索引和集群配置保存在 `%LOCALAPPDATA%\bioeyes-agent\dsh-hpclaw\<DSH_HOME 摘要>\`。资料库提供技能和工作流的中文速览、启动话术及参数准备清单。549 项技能、流程文件及合成数据演示位于 `payload/`。PDF 文字提取需要可导入 PyMuPDF 的本地 Python 环境。

许可与来源见 `payload/NOTICE.txt`、`payload/manifest.json` 和 `payload/licenses/`。[项目文档](https://github.com/wohaishigechuzhongsheng-hue/bioeyes-dsh-hpclaw)
