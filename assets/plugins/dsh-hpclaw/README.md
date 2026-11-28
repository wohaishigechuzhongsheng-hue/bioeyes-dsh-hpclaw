# BioEyes 科研工作台

0.1.8 内置 TRACE 0.5.18，适用于 Windows 上的 DeepSeek Harness 0.2.2-rc.5。安装后可在左侧打开「科研工作台」，在当前会话右侧查看「科研」，或新建「科研」会话。

从发布页下载 .tgz 后解压，在 DSH 插件管理器添加 `file:` 加解压后 `package` 目录的绝对路径并启用插件。DSH 账号、模型、检索和审批沿用官方配置。

插件提供实验任务记录、审查、科研资料检索和 SSH/SFTP 工作区。公开版提供 BioSkills、集群与科研辅助技能以及随包流程脚本。集群连接、路径与队列由使用者按工作环境配置。两份合成数据演示位于 payload/demo-assets。PDF 文字层需要可导入 PyMuPDF 的本地 Python 环境。
