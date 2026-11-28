import fs from 'node:fs';

export const CATEGORY_LABELS_ZH = {
  bioSkills: '生物信息技能库',
  skills: '集群与核心技能',
  lsf_skills: 'LSF 调度技能',
  donau_skills: '多瑙调度技能',
  pipelines: '内置流程脚本',
  assets: '配套资源',
};

export const SUBCATEGORY_LABELS_ZH = {
  workflows: '端到端流程',
  chemoinformatics: '化学信息学',
  'data-visualization': '数据可视化',
  'crispr-screens': 'CRISPR 筛选',
  'database-access': '公共数据库检索',
  'single-cell': '单细胞组学',
  'comparative-genomics': '比较基因组学',
  'variant-calling': '变异检测',
  'atac-seq': 'ATAC-seq 染色质开放性',
  'chip-seq': 'ChIP-seq 表观调控',
  'clinical-biostatistics': '临床生物统计',
  'clinical-databases': '临床基因组数据库',
  'clip-seq': 'CLIP-seq 蛋白-RNA 互作',
  'causal-genomics': '因果基因组学',
  'copy-number': '拷贝数变异 (CNV)',
  'spatial-transcriptomics': '空间转录组',
  'alignment-files': '比对文件处理 (SAM/BAM)',
  'alternative-splicing': '可变剪接分析',
  'genome-assembly': '基因组组装',
  'hi-c-analysis': 'Hi-C 三维基因组',
  'long-read-sequencing': '长读长测序',
  metabolomics: '代谢组学',
  proteomics: '蛋白质组学',
  'sequence-io': '序列读写与格式转换',
  'flow-cytometry': '流式细胞术',
  'genome-intervals': '基因组区间运算',
  phylogenetics: '系统发育分析',
  alignment: '序列比对',
  'genome-annotation': '基因组注释',
  'imaging-mass-cytometry': '成像质谱流式 (IMC)',
  'liquid-biopsy': '液体活检',
  metagenomics: '宏基因组学',
  'read-qc': '测序读段质控',
  'sequence-manipulation': '序列处理',
  'differential-expression': '差异表达分析',
  'ecological-genomics': '生态基因组学',
  'gene-regulatory-networks': '基因调控网络',
  immunoinformatics: '免疫信息学',
  'machine-learning': '机器学习与建模',
  microbiome: '微生物组分析',
  'pathway-analysis': '通路与富集分析',
  'population-genetics': '群体遗传学',
  'structural-biology': '结构生物学',
  'epidemiological-genomics': '流行病基因组学',
  epitranscriptomics: '表观转录组学',
  'experimental-design': '实验设计',
  'expression-matrix': '表达矩阵处理',
  'genome-engineering': '基因编辑与工程',
  'methylation-analysis': 'DNA 甲基化分析',
  reporting: '分析报告生成',
  'ribo-seq': 'Ribo-seq 翻译组',
  'small-rna-seq': '小 RNA 测序',
  'systems-biology': '系统生物学',
  'tcr-bcr-analysis': 'TCR/BCR 免疫组库',
  'temporal-genomics': '时序基因组分析',
  'multi-omics-integration': '多组学整合',
  'phasing-imputation': '单倍型分相与填补',
  'read-alignment': '测序读段比对',
  'restriction-analysis': '酶切位点分析',
  'rna-quantification': 'RNA 表达定量',
  'workflow-management': '工作流编排',
  'primer-design': '引物设计',
  'rna-structure': 'RNA 二级结构',
  bio: '通用生信报告',
  hpc: '高性能计算与内存调优',
  research: '科研复现与规范',
  'bioskills-installer': '技能库安装器',
  'github-mirror': 'GitHub 镜像加速',
  'ncbi-reference-to-cluster': 'NCBI 参考基因组下载',
  'cluster-bio-router': '集群生信路由',
  'cluster-data-manage': '集群数据管理',
  'cluster-lsf': 'LSF 作业调度',
  'cluster-software': '集群软件调优',
  'provision-bioinformatics-software': '生信软件环境部署',
  'wheatomics-query': 'WheatOmics 小麦数据查询',
};

export const TOOL_TYPE_LABELS_ZH = {
  cli: '命令行工具 (CLI)',
  python: 'Python 生态',
  r: 'R / Bioconductor',
  mixed: '混合工具链 (CLI / Python / R)',
};

const CORE_ZH_OVERRIDES = {
  'lsf_skills/SKILL.md': {
    titleZh: '集群 LSF 作业调度指南',
    summaryZh: '面向集群 LSF 环境，涵盖 normal、smp、high、gpu、parallel 等队列与串行、多线程、MPI、GPU、数组作业；规范编写 .lsf 脚本并使用 bsub、bjobs、bpeek、bkill、bhist 等命令管理作业。',
    whenToUseZh: '适用于在 LSF 集群编写和提交作业、选择队列与 slot 数、查询作业状态或排查调度问题时。',
  },
  'donau_skills/SKILL.md': {
    titleZh: '多瑙（Donau）作业调度指南',
    summaryZh: '面向多瑙（Donau）调度环境，覆盖 .dsub 作业脚本编写、串行/多线程/MPI/NPU 任务提交、dsub/djobs 状态查询与常见调度规则。',
    whenToUseZh: '适用于在多瑙调度集群编写和提交 .dsub 作业、核查队列与资源申请或排查作业运行异常时。',
  },
  'skills/bio/analysis-report/SKILL.md': {
    titleZh: '图文分析与质检报告生成',
    summaryZh: '按固定模板基于真实分析产物生成图文并茂的分析报告、实验总结报告与 QC 质检报告，自动汇总关键指标表与真实结果图。',
    whenToUseZh: '适用于流程收尾交付阶段，需要整理实验报告、质控报告或阶段性科研汇报文档时。',
  },
  'skills/github-mirror/SKILL.md': {
    titleZh: 'GitHub 加速镜像自动优选',
    summaryZh: '自动探测当前网络环境下最快的 GitHub 镜像代理，加速仓库克隆、源码拉取与 Release 资产下载。',
    whenToUseZh: '适用于国内网络环境下执行 git clone、下载 GitHub 文件或 Release 资产缓慢超时时。',
  },
  'skills/hpc/job-review/SKILL.md': {
    titleZh: '计算作业提交前复核',
    summaryZh: '在集群提交前系统核对调度器类型、资源要求、输入/输出路径、预计运行时间与验收条件，并在完成后记录作业标识与输出校验结果。',
    whenToUseZh: '适用于向 HPC 集群提交正式计算作业前，需要逐项核验路径、资源配额和影响范围时。',
  },
  'skills/hpc/file-integrity/SKILL.md': {
    titleZh: '文件传输与完整性核对',
    summaryZh: '记录文件名、字节数与 SHA-256 摘要，在传输前确认目标位置与覆盖策略，并在完成后独立核验目的端摘要与差异记录。',
    whenToUseZh: '适用于本地与集群间大文件上传下载、数据归档移交或核查测序文件是否损坏时。',
  },
  'skills/research/reproducibility/SKILL.md': {
    titleZh: '科研结果复现证据记录',
    summaryZh: '为科研产物规范记录数据来源与版本、软件版本、随机种子、关键参数、核心日志与输出校验，并将推断与实测结果严格区分。',
    whenToUseZh: '适用于阶段性实验结案、提交独立审查前或准备论文复现材料时。',
  },
  'skills/hpc/lsf-memory-scaling/SKILL.md': {
    titleZh: 'LSF 作业内存扩容与 OOM 排查',
    summaryZh: '针对 LSF 作业因内存不足触发 SSUSP、EXIT 或 MEMLIMIT 的情况，按单 slot 内存配额估算可用运行内存，并通过调整 bsub -n 的 slot 数扩容。',
    whenToUseZh: '适用于 LSF 作业因内存不足被挂起或终止，需要估算 #BSUB -n 核数或比较不同队列单 slot 内存限制时。',
  },
  'skills/cluster-data-manage/SKILL.md': {
    titleZh: '集群基因组数据压缩与全生命周期管理',
    summaryZh: '覆盖集群数据规范、genozip 等高压缩比归档、组内 ACL 安全共享、大文件清理、磁盘配额核查与 MD5/GZIP/BAM 完整性校验。',
    whenToUseZh: '适用于清理集群磁盘空间、压缩 FASTQ/BAM/VCF、跨账号共享数据或核验文件完整性时。',
  },
  'skills/cluster-lsf/SKILL.md': {
    titleZh: '集群 LSF 作业调度与脚本规范',
    summaryZh: '说明集群 LSF 队列的作业提交与资源选择，覆盖串行、多线程、MPI、GPU 和数组作业，并按集群规范保持作业脚本简洁可读。',
    whenToUseZh: '适用于在 LSF 集群编写 .lsf 脚本、通过 bsub 提交任务、用 bjobs/bpeek/bhist 查看状态与输出，或排查队列和作业失败问题。',
  },
  'skills/cluster-software/SKILL.md': {
    titleZh: '集群生信软件选型与加速优化',
    summaryZh: '汇总集群环境 module 与容器软件的常见避坑点、多线程加速技巧、资源节省策略及软件选型建议。',
    whenToUseZh: '适用于在集群上通过 module/Singularity 调用生信软件、排查运行异常或优化计算效率时。',
  },
  'skills/wheatomics-query/SKILL.md': {
    titleZh: 'WheatOmics 小麦多组学数据查询',
    summaryZh: '对接 WheatOmics 平台查询小麦及麦族基因信息、表达谱、共表达、蛋白互作、同源共线性、BLAST、GO/KEGG 富集与引物设计。',
    whenToUseZh: '适用于小麦及麦族作物的功能基因检索、表达分析、同源定位、变异查询与引物设计时。',
  },
};

const CURATED_SKILL_PROMPTS_ZH = {
  'skills/hpc/job-review/SKILL.md': [
    { tag: '提交前复核', text: '准备向集群提交这批分析作业，请先帮我逐项复核调度器类型、核数与内存申请、输入输出路径及验收条件。' },
    { tag: '结果登记', text: '这批计算作业已跑完，请帮我汇总作业号、关键输出路径和校验结果，记入本次科研任务。' },
  ],
  'skills/hpc/file-integrity/SKILL.md': [
    { tag: '传输核验', text: '我要把这批测序数据上传到集群工作目录，请先记录本地文件大小与 SHA-256，传输后独立核对远端摘要。' },
    { tag: '覆盖确认', text: '请先检查目标目录是否存在同名文件并明确覆盖策略，再协助完成文件传输与完整性比对。' },
  ],
  'skills/research/reproducibility/SKILL.md': [
    { tag: '复现清单', text: '请为当前实验整理一份可复现记录表，包含输入数据版本、软件版本、随机种子、主要参数和输出校验摘要。' },
    { tag: '证据区分', text: '帮我核对这份实验总结，把实际运行测量值与推断结论明确分开标注，补齐缺失的关键日志路径。' },
  ],
  'skills/cluster-bio-router/SKILL.md': [
    { tag: '任务规划', text: '我有一批测序数据在集群目录里，请先根据集群环境帮我梳理推荐软件组合、分析步骤和需要预检的依赖。' },
    { tag: '选型核对', text: '帮我核对当前集群已有模块与参考数据位置，推荐适合本任务的调度队列和执行方案。' },
  ],
  'skills/cluster-lsf/SKILL.md': [
    { tag: '写作业脚本', text: '请先查一下当前集群节点空闲核数和可用 module，再把这条分析命令写成简洁规范的 .lsf 脚本。' },
    { tag: '批量与排障', text: '帮我把这批样本整理成带前后依赖的批量 LSF 提交方案，或排查已提交作业一直 PEND / 异常 EXIT 的原因。' },
  ],
  'lsf_skills/SKILL.md': [
    { tag: '提交作业', text: '请按集群 LSF 规范为我的多样本分析生成 .lsf 作业脚本，合理选择队列和核数并保留标准输出日志。' },
    { tag: '状态查询', text: '帮我查看近期 LSF 作业的状态、历史耗时和输出日志，定位排队慢或运行失败的原因。' },
  ],
  'donau_skills/SKILL.md': [
    { tag: '写 .dsub 脚本', text: '请按多瑙调度规范为我的计算任务编写 .dsub 脚本，核对必填队列参数与线程配置。' },
    { tag: '作业监控', text: '帮我检查当前多瑙作业的运行状态和日志输出，并给出资源调整建议。' },
  ],
  'skills/provision-bioinformatics-software/SKILL.md': [
    { tag: '环境审计', text: '请先检查集群 module 与本地环境中是否已装齐本流程需要的生信软件，列出缺失项和推荐加载命令。' },
    { tag: '补齐依赖', text: '某个生信工具在集群上缺失或版本过旧，请帮我制定不污染系统环境的隔离安装或容器运行方案。' },
  ],
  'skills/bio/analysis-report/SKILL.md': [
    { tag: '生成质控报告', text: '请基于当前目录已产出的真实统计表和结果图，按规范生成一份图文分析与 QC 总结报告。' },
    { tag: '汇报整理', text: '帮我把这轮实验的关键指标、样本质控通过率和核心图表汇总成可直接审阅的中文分析报告。' },
  ],
  'skills/hpc/lsf-memory-scaling/SKILL.md': [
    { tag: 'OOM 扩容', text: '我的 LSF 作业因为 MEMLIMIT / OOM 退出了，请按集群单 slot 内存配额核算需要调整的 #BSUB -n 核数并改写脚本。' },
    { tag: '队列评估', text: '对比一下集群各队列的单 slot 内存配额，帮我判断这个大内存任务应该选哪个队列重跑。' },
  ],
  'skills/bioSkills/read-qc/fastp-workflow/SKILL.md': [
    { tag: '原始质控', text: '请使用 fastp 对当前目录的双端 FASTQ 做去接头、低质量过滤和质控报告生成，并汇总过滤前后保留率。' },
    { tag: '参数调优', text: '帮我检查这批样本的 fastp JSON 质控结果，判断是否存在接头残留、polyG 或测序质量异常。' },
  ],
  'skills/bioSkills/differential-expression/deseq2-basics/SKILL.md': [
    { tag: '差异表达', text: '请用 DESeq2 对当前目录的 counts 矩阵和样本分组表做 treated vs control 差异分析，显式设置参考组并输出 apeglm 收缩结果表。' },
    { tag: '配对与排障', text: '我的实验包含批次或同病人配对设计，请帮我核对 DESeq2 设计公式，并排查 padj=NA 或方向反转问题。' },
  ],
  'skills/bioSkills/single-cell/preprocessing/SKILL.md': [
    { tag: '单细胞质控', text: '请对这份 10X 单细胞表达矩阵执行线粒体比例、基因数与双细胞质控过滤，并输出 QC 分布图和标准化方案。' },
    { tag: '阈值复核', text: '帮我评估当前单细胞样本的过滤阈值是否过严或过松，并对比 Seurat 与 Scanpy 的推荐预处理参数。' },
  ],
  'skills/bioSkills/machine-learning/model-validation/SKILL.md': [
    { tag: '防泄漏验证', text: '请为当前组学特征表设计严格防数据泄漏的嵌套交叉验证框架，确保缩放和特征选择只在训练折内完成。' },
    { tag: '结果核查', text: '帮我审查现有机器学习评估脚本是否存在信息泄漏、样本分组混入或校准偏差，并补充稳健指标。' },
  ],
  'skills/bioSkills/workflows/rnaseq-to-de/SKILL.md': [
    { tag: '全流程设计', text: '请按 RNA-seq 从原始 FASTQ 到差异表达的标准流程，结合我的样本目录与参考基因组规划完整步骤和质控门控。' },
    { tag: '工具选型', text: '帮我对比 STAR+featureCounts 与 Salmon+tximport 两种路线，结合我的样本量与注释文件选定最佳执行方案。' },
  ],
  'skills/bioSkills/workflow-management/snakemake-workflows/SKILL.md': [
    { tag: '编排流程', text: '请帮我把这套多样本分析步骤整理成可复现的 Snakemake Snakefile，拆分 config.yaml 并配置日志与资源规则。' },
    { tag: '集群适配', text: '检查当前 Snakefile 的通配符与依赖规则，优化为适合 HPC 集群批量提交的可断点续跑流程。' },
  ],
  'skills/bioSkills/workflow-management/nextflow-pipelines/SKILL.md': [
    { tag: 'DSL2 流程', text: '请用 Nextflow DSL2 编写标准化的多样本分析管线，配置 process 资源标签和容器运行参数。' },
    { tag: '排障续跑', text: '帮我排查 Nextflow 流程中断报错，并确认如何安全使用 -resume 复用已完成步骤的缓存。' },
  ],
};

const HEADING_ZH_MAP = new Map([
  ['version compatibility', '版本兼容性说明'],
  ['overview', '功能概览'],
  ['quick start', '快速开始'],
  ['getting started', '快速入门'],
  ['core workflow', '核心分析流程'],
  ['workflow', '标准流程'],
  ['workflow overview', '分析流程总览'],
  ['standard workflow', '标准分析流程'],
  ['complete workflow', '完整分析流程'],
  ['common workflows', '常见分析流程'],
  ['pipeline overview', '流水线总览'],
  ['complete pipeline script', '完整流水线脚本'],
  ['when to use', '适用场景'],
  ['prerequisites', '前置条件'],
  ['required imports', '必需依赖与导入'],
  ['required import', '必需依赖与导入'],
  ['required setup', '前置环境配置'],
  ['installation', '环境与安装'],
  ['tool installation notes', '工具安装说明'],
  ['tool install notes', '工具安装说明'],
  ['input requirements', '输入要求'],
  ['inputs', '输入数据'],
  ['outputs', '输出结果'],
  ['output files', '输出文件说明'],
  ['output format', '输出格式'],
  ['export results', '结果导出'],
  ['format conversion', '格式转换'],
  ['key parameters', '关键参数说明'],
  ['parameters', '核心参数'],
  ['parameter recommendations', '关键参数建议'],
  ['common options', '常用参数选项'],
  ['basic usage', '基础用法'],
  ['quick reference', '常用命令与参数速查'],
  ['core commands', '核心命令'],
  ['core pattern', '核心用法模式'],
  ['common patterns', '常见用法模式'],
  ['code patterns', '常用代码模式'],
  ['examples', '典型示例'],
  ['best practices', '最佳实践'],
  ['quality control', '质量控制 (QC)'],
  ['qc metrics', '质控指标'],
  ['quality metrics', '质量指标'],
  ['qc checkpoints', '关键质控检查点'],
  ['quantitative thresholds', '定量判定阈值'],
  ['quantitative thresholds and conventions', '定量阈值与规范'],
  ['quality thresholds', '质量控制阈值'],
  ['decision guide', '方法选型建议'],
  ['decision tree', '方法选型决策树'],
  ['decision tree by scenario', '按场景选型决策树'],
  ['decision tree by experimental scenario', '按实验场景选型决策树'],
  ['decision tree by goal', '按分析目标选型决策树'],
  ['decision tree by use case', '按使用场景选型决策树'],
  ['algorithmic taxonomy', '算法与模型体系分类'],
  ['tool taxonomy', '工具生态分类'],
  ['method taxonomy', '方法体系分类'],
  ['methods taxonomy', '方法体系分类'],
  ['statistical model taxonomy', '统计模型分类'],
  ['tool comparison', '工具对比'],
  ['method comparison', '方法对比'],
  ['method selection', '方法选型'],
  ['tool selection matrix', '工具选型对照矩阵'],
  ['visualization', '结果可视化'],
  ['reconciliation', '多方法结果分歧协调'],
  ['reconciliation: when methods disagree', '多方法结果不一致时的协调策略'],
  ['reconciliation: when sources disagree', '多来源结果不一致时的协调策略'],
  ['reconciliation: when callers disagree', '多检测器结果不一致时的协调策略'],
  ['reconciliation: when tools disagree', '多工具结果不一致时的协调策略'],
  ['failure modes', '典型失效模式与修复'],
  ['per-method failure modes', '按方法的失效模式与排查'],
  ['per-tool failure modes', '按工具的失效模式与排查'],
  ['per-operation failure modes', '按操作的失效模式与排查'],
  ['common errors', '常见报错速查'],
  ['troubleshooting', '常见问题与排障'],
  ['common pitfalls', '常见注意事项与避坑'],
  ['common issues', '常见问题'],
  ['cohort gotchas', '队列数据常见注意事项'],
  ['anticipated reviewer pushback', '审稿人常见质疑与回应'],
  ['memory requirements', '内存与资源需求'],
  ['performance tips', '性能优化建议'],
  ['pysam python alternative', 'Python (pysam) 替代方案'],
  ['related skills', '相关技能'],
  ['references', '参考资料'],
  ['notes', '补充说明'],
  ['summary', '要点总结'],
]);

const HEADING_PATTERNS_ZH = [
  [/^the single most important\b/i, '核心关键认知'],
  [/^decision tree\b/i, '场景选型决策树'],
  [/^per-[a-z-]+ failure modes\b/i, '细分失效模式与排查'],
  [/^failure modes\b/i, '典型失效模式与排查'],
  [/^reconciliation\b/i, '多方法结果分歧协调'],
  [/^quantitative thresholds\b/i, '定量判定阈值'],
  [/^algorithmic taxonomy\b/i, '算法体系分类'],
  [/^anticipated reviewer\b/i, '审稿人常见质疑与回应'],
  [/^design formulas?\b/i, '实验设计公式与对比规范'],
  [/^lfc shrinkage\b/i, '效应量 (LFC) 收缩方法对比'],
  [/^independent filtering\b/i, '独立过滤、离群值与 padj=NA 排查'],
  [/^vst vs rlog\b/i, '可视化标准化变换对比 (VST / rlog)'],
  [/^wald vs lrt\b/i, 'Wald 检验与 LRT 似然比检验选择'],
  [/^tximport\b/i, '转录本定量导入 (tximport)'],
  [/^pydeseq2\b/i, 'Python 替代方案 (PyDESeq2)'],
  [/^prokaryotic\b/i, '原核生物分析专项适配'],
  [/^size factor\b/i, '文库缩放因子替代策略'],
  [/^common errors?\b/i, '常见报错速查'],
  [/^quality control\b/i, '质量控制与评估'],
];

const TEMPLATE_NAME_ZH = {
  'ENCODE-DCC TF ChIP-seq v2.2.2 (official WDL)': 'ENCODE 官方转录因子 ChIP-seq v2.2.2（官方 WDL）',
  'ENCODE ENCPL002LPE · Long RNA-seq (PE stranded, official WDL)': 'ENCODE 官方双端链特异性长 RNA-seq（ENCPL002LPE 官方 WDL）',
  'ENCODE-DCC Histone ChIP-seq v2.2.2 (official WDL)': 'ENCODE 官方组蛋白修饰 ChIP-seq v2.2.2（官方 WDL）',
  'ENCODE-DCC ATAC-seq v2.2.3 (official WDL)': 'ENCODE 官方 ATAC-seq v2.2.3（官方 WDL）',
  'ENCODE-DCC DNase-seq v3.0.0-beta (official WDL)': 'ENCODE 官方 DNase-seq v3.0.0-beta（官方 WDL）',
  'ENCODE-DCC WGBS/RRBS v1.1.8 (official WDL)': 'ENCODE 官方全基因组/简化甲基化 WGBS/RRBS v1.1.8（官方 WDL）',
  'ENCODE-DCC Hi-C v1.15.1 (official WDL)': 'ENCODE 官方 Hi-C 三维基因组 v1.15.1（官方 WDL）',
  'ENCODE-DCC microRNA-seq v1.2.2 (official WDL)': 'ENCODE 官方 microRNA-seq v1.2.2（官方 WDL）',
  'ENCODE-DCC Long-read RNA-seq v2.1.0 (official WDL)': 'ENCODE 官方长读长 RNA-seq v2.1.0（官方 WDL）',
  'ENCODE partner protocol · ChIA-PET (ChIA-PIPE v1.0)': 'ENCODE 合作规范 · ChIA-PET（ChIA-PIPE v1.0）',
  'ENCODE partner protocol · eCLIP (YeoLab CWL v0.7.1)': 'ENCODE 合作规范 · eCLIP（YeoLab CWL v0.7.1）',
  'ENCODE ENCPL122WIM · RAMPAGE/CAGE (legacy DNAnexus)': 'ENCODE RAMPAGE/CAGE 转录起始位点流程（ENCPL122WIM）',
  'ENCODE TF ChIP-seq Analysis & QC Pipeline': 'ENCODE 转录因子 ChIP-seq 分析与质控流程',
  'ENCODE Histone ChIP-seq Analysis & QC Pipeline': 'ENCODE 组蛋白修饰 ChIP-seq 分析与质控流程',
  'ENCODE Bulk RNA-seq Analysis & QC Pipeline': 'ENCODE 批量 RNA-seq 分析与质控流程',
  'ENCODE ATAC-seq Analysis & QC Pipeline': 'ENCODE ATAC-seq 分析与质控流程',
  'DAP-seq Transcription-Factor Binding Analysis and QC (English)': 'DAP-seq 转录因子结合分析与质控（英文规范）',
  'ENCODE-aligned TF ChIP-seq Analysis and QC (English)': '参照 ENCODE 的转录因子 ChIP-seq 分析与质控（英文规范）',
  'ENCODE-aligned Histone ChIP-seq Analysis and QC (English)': '参照 ENCODE 的组蛋白修饰 ChIP-seq 分析与质控（英文规范）',
  'ENCODE-aligned ATAC-seq Analysis and QC (English)': '参照 ENCODE 的 ATAC-seq 分析与质控（英文规范）',
};

const TEMPLATE_DESCRIPTION_ZH = {
  'encode-rnaseq-bulk': '批量 RNA-seq 分析流程，涵盖读段质控、STAR 比对、RSEM 基因和转录本定量、比对质量与重复间一致性检查。',
  'encode-dnaseseq': '使用固定版本的 ENCODE-DCC 官方 DNase-seq WDL，涵盖样本比对与过滤、开放染色质峰和足迹识别、结果质控及格式转换。',
  'encode-wgbs': '使用 ENCODE-DCC 官方 WGBS/RRBS 流程和 gemBS，涵盖参考索引、按生物学重复的比对与甲基化检出、覆盖度和结果质控。',
  'encode-hic': '使用 ENCODE 官方 Hi-C 流程，涵盖读段比对与连接处理、接触矩阵构建和归一化、特征识别与数据质控。',
  'encode-chiapet': '按 ENCODE 合作规范封装 Jackson Laboratory 的 ChIA-PIPE v1.0。运行方式为合作方的 Shell 流程。',
  'encode-mirnaseq': '使用 ENCODE-DCC 官方 microRNA-seq 流程，涵盖接头处理、STAR 比对、miRNA 计数、链特异性信号与质控。',
  'encode-eclip': '按 ENCODE eCLIP 规范使用 YeoLab CWL v0.7.1，并单独标出峰集合并、SMInput 归一化与 IDR 分支。',
  'encode-longread-rnaseq': '使用 ENCODE-DCC 官方长读长 RNA-seq 流程，适用于 PacBio 或 ONT 数据，包含比对、校正、转录本定量和质控。',
  'encode-rampage': '使用 ENCODE 发布的旧版 DNAnexus 应用分析 RAMPAGE/CAGE 数据，生成 5′ 端信号与转录起始位点结果，并检查双重复的一致性。',
  'builtin-dapseq-tf-en': 'DAP-seq 数据质量控制与转录因子结合分析，使用裸基因组 DNA 作对照，提供峰检测、质量指标、序列基序富集和基因注释。',
  'encode-chipseq-tf-en': '参照 ENCODE 的转录因子 ChIP-seq 分析，涵盖比对与去重、窄峰检测、信号质量和生物学重复一致性评估。',
  'encode-chipseq-histone-en': '参照 ENCODE 的组蛋白修饰 ChIP-seq 分析，涵盖比对与去重、宽峰检测、信号质量和生物学重复一致性评估。',
  'encode-atacseq-en': '参照 ENCODE 的 ATAC-seq 分析，涵盖比对及读段过滤、开放染色质峰检测、TSS 富集和片段长度质控。',
};

const TEMPLATE_STEP_TITLE_ZH = {
  'Run official WDL: alignment, filtering and dedup': '运行官方 WDL：序列比对、过滤与去重',
  'xcor and library complexity QC': '链交叉相关 (xcor) 与文库复杂度质控',
  'p-value / fold-change signal tracks': '生成 p-value 与倍数变化信号轨迹',
  'MACS2 narrowPeak on true replicates': '在真实生物学重复上执行 MACS2 窄峰检测',
  'Self- and pooled-pseudoreplicate peaks': '自伪重复与合并伪重复峰检测',
  'overlap reproducibility and optimal/conservative peaks': '重叠一致性评估与最优/保守峰集筛选',
  'Run official WDL: trim, align, filter': '运行官方 WDL：接头修剪、比对与过滤',
  'Fragment distribution, TSS enrichment and xcor': '片段长度分布、TSS 富集度与链交叉相关质控',
  'Replicate and pooled signal tracks': '生成单重复与合并信号轨迹',
  'True replicate and pooled peaks': '真实重复与合并样本峰检测',
  'IDR/overlap and final peak sets': 'IDR/重叠一致性分析与最终峰集生成',
  'Run official WDL: concat, trim and BWA align': '运行官方 WDL：合并、修剪与 BWA 比对',
  'Merge, mark duplicates and nuclear filter': '合并、标记 PCR 重复与核基因组过滤',
  'Hotspot1/2, peaks and SPOT': 'Hotspot1/2 峰检测与 SPOT 信噪比评估',
  'Footprint model and 1% footprints': '转录因子足迹建模与 1% FDR 足迹识别',
  'Density normalization and bigWig/bigBed conversion': '信号密度标准化与 bigWig/bigBed 格式转换',
  'Summarize flagstats, duplication, preseq and peak QC': '汇总比对率、重复率、文库复杂度与峰质控',
  'Run official WDL: metadata/config, gemBS index, prepare and map': '运行官方 WDL：配置元数据、构建 gemBS 索引与比对',
  'gemBS methylation calling (BCF)': 'gemBS 甲基化位点检出 (BCF)',
  'Per-replicate mean coverage QC': '各重复样本平均测序深度质控',
  'CpG/CHG/CHH methylation extraction, bedMethyl/bigBed': '提取 CpG/CHG/CHH 甲基化并生成 bedMethyl/bigBed',
  'CpG coverage bigWig': '生成 CpG 覆盖度 bigWig 轨迹',
  'Mapping QC and two-replicate Pearson (exactly two replicates)': '比对质控与双重复 Pearson 相关性评估',
  'Run official WDL: read pairing and alignment': '运行官方 WDL：双端配对与序列比对',
  'Chimeric handling, merge and dedup': '嵌合读段处理、合并与去重',
  'Multi-resolution contact matrix / .hic': '构建多分辨率互作矩阵 (.hic)',
  'Matrix normalization and eigenvector': '互作矩阵标准化与 A/B 区室特征向量计算',
  'Feature calls: loops/domains etc.': '染色质环 (Loops) 与拓扑关联域 (TAD) 检出',
  'Mapping, ligation and contact QC': '比对、连接效率与三维互作质控',
  'Run official WDL: adapter trim and STAR align': '运行官方 WDL：接头切除与 STAR 比对',
  'miRNA ReadsPerGene counts': 'miRNA 基因水平计数定量',
  'unique/all × plus/minus signals': '生成唯一/全部 × 正负链信号轨迹',
  'STAR mapping and quantification QC': 'STAR 比对率与定量质控',
  'Two-replicate Spearman correlation': '双重复 Spearman 相关性检验',
  'Run official WDL: reference/spike-in/annotation preparation': '运行官方 WDL：参考基因组、Spike-in 与注释准备',
  'PacBio/ONT minimap2 alignment': 'PacBio/ONT 长读长 minimap2 比对',
  'TranscriptClean mismatch/indel/splice-junction correction': 'TranscriptClean 错配、插入缺失与剪接位点校正',
  'TALON label and transcript discovery': 'TALON 内源性标记与新转录本发现',
  'TALON abundance, GTF and detected genes': 'TALON 表达定量、GTF 导出与检出基因统计',
  'Read-only preflight: software, inputs and references': '只读预检：核查软件环境、输入数据与参考文件',
  'Preflight: software, inputs, and references': '只读预检：核查软件环境、输入数据与参考文件',
  'Preflight: official runtime and input JSON': '只读预检：核查官方运行环境与输入 JSON 配置',
  'Validate official input JSON contract': '校验官方输入 JSON 参数契约',
  'Summarize official metadata, outputs and source version': '汇总官方运行元数据、产物清单与源码版本',
  'FastQC raw read QC': 'FastQC 原始测序读段质控',
  'Raw-read QC with FastQC': 'FastQC 原始测序读段质控',
  'Generate analysis report': '生成图文分析报告',
  'Generate the English analysis and QC report': '生成英文分析与质控报告',
  'BWA MEM alignment and sorting': 'BWA-MEM 序列比对与排序',
  'BWA-MEM alignment and coordinate sorting': 'BWA-MEM 序列比对与坐标排序',
  'Alignment filtering and PCR dedup': '比对结果过滤与 PCR 重复去除',
  'High-quality alignment filtering and PCR duplicate removal': '高质量比对过滤与 PCR 重复去除',
  'QC: strand cross-correlation and library complexity': '质控：链交叉相关性与文库复杂度',
  'Strand cross-correlation and library-complexity QC': '质控：链交叉相关性与文库复杂度',
  'Extended QC: SPOT, TSS/gene-body profile, and signal tracks': '扩展质控：SPOT、TSS/基因体分布与信号轨迹',
  'MACS2 narrow-peak calling and blacklist filtering': 'MACS2 窄峰检测与黑名单区域过滤',
  'QC: RPKM bigWig tracks, SPOT and peak snapshots': '质控：RPKM bigWig 信号轨迹、SPOT 与峰区快照',
  'QC: FRiP and cross-replicate IDR consistency': '质控：FRiP 富集比与跨重复 IDR 一致性',
  'FRiP and cross-replicate IDR reproducibility': '质控：FRiP 富集比与跨重复 IDR 一致性',
  'SPP broad-peak calling and blacklist filtering': 'SPP 宽峰检测与黑名单区域过滤',
  'STAR alignment': 'STAR 转录组剪接比对',
  'RSEM gene and isoform quantification': 'RSEM 基因与异构体表达定量',
  'QC: alignment rate, rRNA fraction and duplication': '质控：比对率、rRNA 比例与重复率',
  'QC: cross-replicate expression correlation and gene-body coverage': '质控：重复间表达相关性与基因体覆盖均匀度',
  'Bowtie2 alignment and sorting': 'Bowtie2 序列比对与排序',
  'Filtering (organelle/mito+chloroplast removal, MAPQ≥30, dedup, blacklist)': '过滤（去除线粒体/叶绿体、MAPQ≥30、去重与黑名单过滤）',
  'Tn5 shift correction and MACS2 peak calling': 'Tn5 切割偏移校正与 MACS2 峰检测',
  'QC: TSS enrichment, FRiP, SPOT, signal tracks and peak snapshots': '质控：TSS 富集度、FRiP、SPOT、信号轨迹与峰区快照',
  'Quality Control': '质量控制 (QC)',
  'Quality Control with fastp': '使用 fastp 执行测序读段质控与过滤',
  'Visualization': '结果可视化绘图',
  'Data Preparation': '输入数据与环境准备',
  'BAM Processing': 'BAM 比对文件排序、过滤与去重',
  'OUTPUT': '结果整理与输出汇总',
  'Alignment with Bowtie2': '使用 Bowtie2 执行序列比对',
  'Peak Calling with MACS3': '使用 MACS3 执行峰检测',
};

const TEMPLATE_PARAM_LABEL_ZH = {
  'Prime Editing：pegRNA spacer': '引导编辑（Prime Editing）：pegRNA 间隔序列 (spacer)',
  'Prime Editing：pegRNA RTT+PBS extension': '引导编辑（Prime Editing）：pegRNA RTT+PBS 延伸序列',
  'Prime Editing：pegRNA scaffold': '引导编辑（Prime Editing）：pegRNA 支架序列',
  Threads: '计算线程数',
  'FASTQ directory (*_R1.fq.gz / *_R2.fq.gz)': '原始 FASTQ 文件目录（*_R1.fq.gz / *_R2.fq.gz）',
  'Gene annotation GTF path': '基因注释 GTF 文件路径',
  Queue: '集群提交队列',
  'STAR genome index directory': 'STAR 参考基因组索引目录',
  'RSEM index prefix': 'RSEM 参考索引前缀',
  Layout: '测序类型（双端 paired / 单端 single）',
  Strandedness: '链特异性模式（strandedness）',
  'Official pipeline input JSON': '官方流程输入参数 JSON 文件',
  'Caper LSF config': 'Caper LSF 调度配置文件',
  'Official task runtime': '官方容器 / 任务运行环境',
  'LSF queue': 'LSF 提交队列',
  'ChIA-PIPE official config file': 'ChIA-PIPE 官方配置文件',
  'LSF leader cores': 'LSF 主控节点申请核数',
  'eCLIP core CWL input YAML': 'eCLIP 核心 CWL 输入 YAML',
  'eCLIP core workflow': 'eCLIP 核心流程定义文件',
  'merge_peaks/IDR input YAML (NONE = explicit skip)': '峰合并 / IDR 输入 YAML（填 NONE 显式跳过）',
  'merge_peaks workflow': '峰合并流程定义文件',
  'rampageLaunch.py official arguments': 'rampageLaunch.py 官方运行参数',
  'DNAnexus result directory': 'DNAnexus 输出结果目录',
  'Local preflight queue (the launcher itself does not use LSF)': '本地预检队列（启动器本身不提交 LSF）',
  'Control-library directory': '对照文库（Input / IgG）目录',
  'BWA index prefix': 'BWA 参考基因组索引前缀',
  'Reference genome FASTA': '参考基因组 FASTA 文件',
  'Gene regions for the TSS profile (BED6/GTF/GFF)': 'TSS 富集曲线基因区间文件（BED6 / GTF / GFF）',
  'Gene annotation, BED/GFF': '基因注释文件（BED / GFF）',
  'MACS2 effective genome size': 'MACS2 有效基因组大小',
  'Motif database in MEME format': 'MEME 格式转录因子基序（Motif）数据库',
  'Bowtie2 index prefix': 'Bowtie2 参考基因组索引前缀',
  'Organelle chromosome-name pattern': '线粒体 / 叶绿体染色体名称匹配模式',
};

const TEMPLATE_CATEGORY_ZH = {
  'ChIP-seq': 'ChIP-seq 分析',
  'chip-seq': 'ChIP-seq 分析',
  'RNA-seq': 'RNA-seq 分析',
  'rna-seq': 'RNA-seq 分析',
  'Bulk RNA-seq': '批量 RNA-seq 分析',
  'ATAC-seq': 'ATAC-seq 分析',
  'DNase-seq': 'DNase-seq 分析',
  'WGBS/RRBS': 'DNA 甲基化测序分析',
  'Hi-C': 'Hi-C 三维基因组分析',
  'Long-read RNA-seq': '长读长 RNA-seq 分析',
  'microRNA-seq': 'microRNA-seq 分析',
};

const TEMPLATE_PHASE_ZH = {
  preflight: '只读预检',
  setup: '环境准备',
  preparation: '数据准备',
  preprocessing: '预处理',
  alignment: '序列比对',
  quantification: '定量分析',
  analysis: '核心分析',
  qc: '质量控制',
  report: '报告生成',
  output: '结果整理',
};

function preserveChineseOrEmpty(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  return /[\u4e00-\u9fff]/.test(text) ? text : '';
}

let cachedSkillZhDict = null;

function loadSkillZhDict() {
  if (cachedSkillZhDict !== null) return cachedSkillZhDict;
  try {
    const fileUrl = new URL('./research-catalog-zh.json', import.meta.url);
    const raw = fs.readFileSync(fileUrl, 'utf8');
    const parsed = JSON.parse(raw);
    cachedSkillZhDict = parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    cachedSkillZhDict = {};
  }
  return cachedSkillZhDict;
}

export function categoryLabelZh(category) {
  if (!category) return '';
  return CATEGORY_LABELS_ZH[category] || category;
}

export function subcategoryLabelZh(subcategory) {
  if (!subcategory) return '';
  return SUBCATEGORY_LABELS_ZH[subcategory] || subcategory;
}

export function toolTypeLabelZh(toolType) {
  if (!toolType) return '';
  return TOOL_TYPE_LABELS_ZH[String(toolType).toLowerCase()] || toolType;
}

function translateHeading(rawHeading) {
  const normalized = rawHeading.trim().toLowerCase();
  if (HEADING_ZH_MAP.has(normalized)) return HEADING_ZH_MAP.get(normalized);
  for (const [pattern, label] of HEADING_PATTERNS_ZH) {
    if (pattern.test(rawHeading)) return label;
  }
  return '';
}

function classifyOutlineGroup(rawHeading, zhHeading) {
  const lower = `${rawHeading} ${zhHeading}`.toLowerCase();
  if (/decision|taxonomy|comparison|selection|when to use|single most important|overview|选型|分类|对比|概览|定位/.test(lower)) {
    return '方法定位与选型';
  }
  if (/error|failure|troubleshoot|pitfall|gotcha|qc|quality|threshold|reviewer|reconcil|oom|memory|排障|排查|报错|失效|避坑|质控|阈值|审稿|质疑|分歧|内存/.test(lower)) {
    return '质控、排障与避坑';
  }
  if (/workflow|pipeline|pattern|example|usage|command|import|setup|install|script|visual|export|format|tximport|design|shrinkage|vst|wald|提交|流程|代码|命令|参数|模板|可视|导出/.test(lower)) {
    return '核心流程与实操';
  }
  return '专题说明与延伸';
}

function detectCodeLanguages(raw) {
  const langs = new Set();
  const re = /^\s{0,3}```([a-zA-Z0-9_+-]+)/gm;
  let match;
  while ((match = re.exec(raw)) !== null) {
    const lang = match[1].toLowerCase();
    if (lang === 'r') langs.add('R');
    else if (lang === 'python' || lang === 'py') langs.add('Python');
    else if (lang === 'bash' || lang === 'sh' || lang === 'shell' || lang === 'zsh') langs.add('Bash');
    else if (lang === 'sql') langs.add('SQL');
    else if (lang === 'nextflow' || lang === 'groovy') langs.add('Nextflow');
    else if (lang === 'snakemake') langs.add('Snakemake');
    else if (lang === 'wdl') langs.add('WDL');
  }
  return [...langs].slice(0, 3);
}

function extractCapabilities(body, headings) {
  const caps = [];
  const joined = headings.map(h => h.toLowerCase()).join('\n');
  const langs = detectCodeLanguages(body);
  const hasTable = /^\|.+\|\s*\n\|[\s:|-]+\|/m.test(body);

  if (/decision|taxonomy|comparison|selection|when to use/.test(joined) || hasTable) {
    caps.push({ id: 'decision', label: /decision|taxonomy|selection/.test(joined) ? '选型决策指南' : '参数与方法对照表' });
  }
  if (/^\s{0,3}```/m.test(body)) {
    caps.push({ id: 'code', label: langs.length ? `${langs.join(' / ')} 代码模板` : '可执行代码模板' });
  }
  if (/quantitative threshold|quality threshold|qc checkpoint|quality control|qc metrics|质控|阈值/.test(joined)) {
    caps.push({ id: 'qc', label: '定量质控阈值' });
  }
  if (/failure mode|common error|troubleshoot|pitfall|gotcha|reconcil|排查|排障|注意事项/.test(joined)) {
    caps.push({ id: 'troubleshoot', label: '常见报错与避坑' });
  }
  if (/reviewer pushback/.test(joined)) {
    caps.push({ id: 'reviewer', label: '审稿质疑应对' });
  }
  return caps.slice(0, 4);
}

export function parseSkillDisplayMeta(content) {
  const raw = String(content || '').replace(/\r\n/g, '\n');
  const fmMatch = raw.match(/^---\s*\n([\s\S]*?)\n---(?:\s*\n|$)/);
  const fm = fmMatch ? fmMatch[1] : '';
  const body = fmMatch ? raw.slice(fmMatch[0].length) : raw;

  const toolType = fm.match(/^tool_type:\s*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, '') || '';
  const primaryTool = fm.match(/^primary_tool:\s*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, '') || '';

  const compatMatch = body.match(/Reference examples tested with:\s*([^\n]+)/i);
  const versionCompatibility = compatMatch ? compatMatch[1].trim() : '';

  const outline = [];
  const rawHeadings = [];
  const groupBuckets = new Map();
  const relatedSkills = [];
  let fence = null;
  let inRelated = false;

  for (const line of body.split('\n')) {
    const fenceMatch = /^\s{0,3}(```+|~~~+)/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!fence) fence = { marker, length: fenceMatch[1].length };
      else if (marker === fence.marker && fenceMatch[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const m = /^##\s+(.+)$/.exec(line.trim());
    if (m) {
      const rawHeading = m[1].trim();
      inRelated = /^related skills$/i.test(rawHeading);
      if (!rawHeading || /^version compatibility$/i.test(rawHeading)) continue;
      rawHeadings.push(rawHeading);
      const zh = translateHeading(rawHeading);
      const display = zh ? `${zh}（${rawHeading}）` : rawHeading;
      if (outline.length < 12) outline.push(display);
      if (!/^related skills$/i.test(rawHeading) && !/^references$/i.test(rawHeading)) {
        const group = classifyOutlineGroup(rawHeading, zh);
        if (!groupBuckets.has(group)) groupBuckets.set(group, []);
        const list = groupBuckets.get(group);
        if (list.length < 6) {
          list.push({ zh: zh || rawHeading, en: zh ? rawHeading : '', display });
        }
      }
      continue;
    }
    if (inRelated && relatedSkills.length < 8) {
      const relMatch = /^[-*]\s+`?([a-z0-9_-]+(?:\/[a-z0-9_-]+)?)`?(?:\s*[-–—:]+\s*(.+))?$/i.exec(line.trim());
      if (relMatch) {
        relatedSkills.push({
          ref: relMatch[1].trim(),
          desc: (relMatch[2] || '').trim().slice(0, 140),
        });
      }
    }
  }

  const groupOrder = ['方法定位与选型', '核心流程与实操', '质控、排障与避坑', '专题说明与延伸'];
  const outlineGroups = groupOrder
    .filter(group => groupBuckets.has(group))
    .map(group => ({ group, items: groupBuckets.get(group) }));

  const capabilities = extractCapabilities(body, rawHeadings);

  return {
    toolType,
    toolTypeLabel: toolTypeLabelZh(toolType),
    primaryTool,
    versionCompatibility,
    outline,
    outlineGroups,
    capabilities,
    relatedSkills,
  };
}

function buildAutoSkillPrompts({ title, whenToUse, primaryTool, subcategoryLabel }) {
  const cleanTitle = String(title || '').replace(/^[^·]+·\s*/, '').trim();
  const cleanWhen = String(whenToUse || '')
    .replace(/^适用于/, '')
    .replace(/[。；，]+$/, '')
    .replace(/的场景$/, '')
    .replace(/时$/, '')
    .trim();
  const toolPhrase = primaryTool ? `结合 ${primaryTool}` : (subcategoryLabel ? `按${subcategoryLabel}规范` : '按该技能规范');
  const first = cleanWhen
    ? `请${toolPhrase}，针对我当前项目的数据完成「${cleanTitle}」（重点：${cleanWhen.slice(0, 48)}），先核对输入文件再给出可执行方案。`
    : `请${toolPhrase}，针对当前工作区的数据帮我执行「${cleanTitle}」，并输出关键质控指标与结果文件。`;
  const second = primaryTool
    ? `我在做「${cleanTitle}」时想确认参数选型和常见避坑点，请结合 ${primaryTool} 的推荐规范帮我核查现有脚本或排查报错。`
    : `请根据「${cleanTitle}」的方法规范，帮我核查当前分析步骤的合理性、参数设置与质控标准。`;
  return [
    { tag: '快速上手', text: first },
    { tag: '核查与排障', text: second },
  ];
}

/**
 * Resolves parsed `## Related Skills` references to real catalog items with Chinese titles.
 */
export function resolveRelatedSkillsZh(rawRelated, allItems) {
  if (!Array.isArray(rawRelated) || rawRelated.length === 0 || !Array.isArray(allItems)) return [];
  const bySubAndDir = new Map();
  const byDir = new Map();
  const byName = new Map();
  for (const item of allItems) {
    if (!item || item.kind !== 'skill' || !item.path) continue;
    const parts = item.path.split('/');
    const dir = parts.length >= 2 ? parts.at(-2) : '';
    const sub = item.subcategory || '';
    if (sub && dir) bySubAndDir.set(`${sub}/${dir}`.toLowerCase(), item);
    if (dir && !byDir.has(dir.toLowerCase())) byDir.set(dir.toLowerCase(), item);
    if (item.name) byName.set(String(item.name).toLowerCase(), item);
  }
  const resolved = [];
  const seen = new Set();
  for (const entry of rawRelated) {
    const ref = String(entry?.ref || '').trim();
    if (!ref) continue;
    const key = ref.toLowerCase();
    const matched = bySubAndDir.get(key) || byDir.get(key) || byName.get(key)
      || (key.includes('/') ? byDir.get(key.split('/').at(-1)) : null);
    if (!matched || seen.has(matched.id)) continue;
    seen.add(matched.id);
    const zh = buildSkillDisplayZh(matched);
    resolved.push({
      id: matched.id,
      ref,
      titleZh: zh.title,
      subcategoryLabel: zh.subcategoryLabel || zh.categoryLabel,
      query: matched.name || ref.split('/').at(-1),
    });
    if (resolved.length >= 6) break;
  }
  return resolved;
}

/**
 * Builds human-facing Chinese introduction metadata for the Research Library UI.
 * NEVER modifies the original English SKILL.md bytes or model-facing fields.
 */
export function buildSkillDisplayZh({ path: relPath, name, description, category, subcategory, toolType, primaryTool }) {
  const dict = loadSkillZhDict();
  const entry = CORE_ZH_OVERRIDES[relPath] || dict[relPath] || null;
  const catLabel = categoryLabelZh(category);
  const subLabel = subcategoryLabelZh(subcategory);
  const ttLabel = toolTypeLabelZh(toolType);
  const hasZhDesc = /[\u4e00-\u9fff]/.test(String(description || ''));

  const title = entry?.titleZh || (hasZhDesc ? String(name || '') : `${subLabel || catLabel || '科研技能'} · ${name || ''}`);
  const summary = entry?.summaryZh || (hasZhDesc ? String(description || '') : (primaryTool ? `基于 ${primaryTool} 的${subLabel || '科研分析'}技能。` : String(description || '')));
  const whenToUse = entry?.whenToUseZh || '';
  const samplePrompts = CURATED_SKILL_PROMPTS_ZH[relPath]
    || (entry || hasZhDesc ? buildAutoSkillPrompts({ title, whenToUse, primaryTool, subcategoryLabel: subLabel }) : []);

  return {
    title,
    summary,
    whenToUse,
    categoryLabel: catLabel,
    subcategoryLabel: subLabel,
    toolType: toolType || '',
    toolTypeLabel: ttLabel,
    primaryTool: primaryTool || '',
    samplePrompts,
    hasChineseIntro: Boolean(entry || hasZhDesc),
  };
}

function localizeTemplateStepTitle(title) {
  const raw = String(title || '').trim();
  if (!raw) return '';
  if (/[\u4e00-\u9fff]/.test(raw)) return raw;
  if (TEMPLATE_STEP_TITLE_ZH[raw]) return TEMPLATE_STEP_TITLE_ZH[raw];
  const fetchPin = /^Fetch and pin\s+(.+)$/i.exec(raw);
  if (fetchPin) return `获取并锁定官方流程版本：${fetchPin[1]}`;
  const runOfficial = /^Run official\s+(WDL|CWL|pipeline|workflow):\s*(.+)$/i.exec(raw);
  if (runOfficial) return `运行官方 ${runOfficial[1]}：${runOfficial[2]}`;
  const qcWith = /^Quality Control with\s+(.+)$/i.exec(raw);
  if (qcWith) return `使用 ${qcWith[1]} 执行质量控制`;
  const alignWith = /^Alignment with\s+(.+)$/i.exec(raw);
  if (alignWith) return `使用 ${alignWith[1]} 执行序列比对`;
  const peakWith = /^Peak Calling with\s+(.+)$/i.exec(raw);
  if (peakWith) return `使用 ${peakWith[1]} 执行峰检测`;
  return raw;
}

function classifyTemplateStage(step) {
  const phaseKey = String(step.phase || '').toLowerCase();
  if (['preflight', 'setup'].includes(phaseKey)) return { key: 'preflight', label: '只读预检与环境准备', tone: 'neutral' };
  if (['preparation', 'preprocessing'].includes(phaseKey)) return { key: 'prep', label: '数据准备与预处理', tone: 'info' };
  if (['alignment', 'quantification', 'analysis'].includes(phaseKey)) return { key: 'analysis', label: '比对与核心分析', tone: 'info' };
  if (phaseKey === 'qc') return { key: 'qc', label: '质量控制与检验', tone: 'warn' };
  if (['report', 'output'].includes(phaseKey)) return { key: 'report', label: '结果汇总与报告交付', tone: 'ok' };

  const text = `${step.titleZh || ''} ${step.title || ''}`.toLowerCase();
  if (/预检|环境检查|preflight|validate.*input|fetch and pin|校验已部署|查询当前作业/.test(text)) {
    return { key: 'preflight', label: '只读预检与环境准备', tone: 'neutral' };
  }
  if (/fastqc|质控|qc|frip|idr|xcor|复杂度|相关性|覆盖|spot|校准|calibration/.test(text)) {
    return { key: 'qc', label: '质量控制与检验', tone: 'warn' };
  }
  if (/报告|汇总|输出|report|summarize|output|visual|可视化|绘图|shap/.test(text)) {
    return { key: 'report', label: '结果汇总与报告交付', tone: 'ok' };
  }
  if (/准备|预处理|过滤|修剪|接头|prepare|preprocess|trim|filter|split|划分/.test(text)) {
    return { key: 'prep', label: '数据准备与预处理', tone: 'info' };
  }
  return { key: 'analysis', label: '核心分析与计算', tone: 'info' };
}

function buildTemplateStages(steps) {
  if (!Array.isArray(steps) || steps.length === 0) return [];
  const stages = [];
  for (let idx = 0; idx < steps.length; idx++) {
    const step = steps[idx];
    const info = classifyTemplateStage(step);
    const prev = stages.at(-1);
    if (prev && prev.key === info.key) {
      prev.steps.push({ ...step, index: idx + 1 });
    } else {
      stages.push({ ...info, steps: [{ ...step, index: idx + 1 }] });
    }
  }
  return stages;
}

function localizeTemplateParam(param) {
  if (!param || typeof param !== 'object') return null;
  const label = String(param.label || param.name || '').trim();
  const labelZh = preserveChineseOrEmpty(label) || TEMPLATE_PARAM_LABEL_ZH[label] || label;
  const helpZh = preserveChineseOrEmpty(param.help) || '';
  const placeholderZh = preserveChineseOrEmpty(param.placeholder) || '';
  return {
    ...param,
    labelZh,
    helpZh,
    placeholderZh,
  };
}

function buildTemplatePromptsZh({ nameZh, name, params }) {
  const displayName = nameZh || name || '该工作流模板';
  const requiredNames = (Array.isArray(params) ? params : [])
    .filter(p => p && p.required !== false)
    .slice(0, 2)
    .map(p => p.labelZh || p.label || p.name)
    .filter(Boolean);
  const prepHint = requiredNames.length ? `，先帮我核对「${requiredNames.join('、')}」是否齐备` : '';
  return [
    {
      tag: '按模板开工',
      text: `请参考内置工作流模板「${displayName}」${prepHint}，结合我当前项目数据生成只读预检与可执行批次计划。`,
    },
    {
      tag: '调整参数',
      text: `我想基于「${displayName}」适配自己的物种或样本条件，请帮我核对哪些步骤和参数需要定制修改。`,
    },
  ];
}

export function localizeTemplateDisplay(tpl) {
  if (!tpl || typeof tpl !== 'object') return tpl;
  const nameZh = TEMPLATE_NAME_ZH[tpl.name] || tpl.name;
  const categoryZh = TEMPLATE_CATEGORY_ZH[tpl.category] || preserveChineseOrEmpty(tpl.category) || '';
  const skillWorkflow = tpl.source === 'builtin' && /^bioskills-([a-z0-9-]+)$/.exec(tpl.id || '');
  const skillSummaryZh = skillWorkflow ? loadSkillZhDict()[`skills/bioSkills/workflows/${skillWorkflow[1]}/SKILL.md`]?.summaryZh : '';
  const descriptionZh = preserveChineseOrEmpty(tpl.description) || TEMPLATE_DESCRIPTION_ZH[tpl.id] || skillSummaryZh || '';
  const steps = Array.isArray(tpl.steps)
    ? tpl.steps.map(step => ({
      ...step,
      titleZh: localizeTemplateStepTitle(step.title),
      phaseZh: TEMPLATE_PHASE_ZH[String(step.phase || '').toLowerCase()] || preserveChineseOrEmpty(step.phase) || '',
      notesZh: preserveChineseOrEmpty(step.notes) || '',
    }))
    : [];
  const params = Array.isArray(tpl.params)
    ? tpl.params.map(localizeTemplateParam).filter(Boolean)
    : [];
  const stages = buildTemplateStages(steps);
  const samplePrompts = buildTemplatePromptsZh({ nameZh, name: tpl.name, params });
  return {
    ...tpl,
    nameZh,
    categoryZh,
    descriptionZh,
    hasChineseDescription: Boolean(descriptionZh),
    params,
    steps,
    stages,
    samplePrompts,
  };
}
