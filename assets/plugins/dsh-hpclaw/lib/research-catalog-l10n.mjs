import fs from 'node:fs';

export const CATEGORY_LABELS_ZH = {
  bioSkills: '生物信息技能库',
  skills: '集群与核心技能',
  lsf_skills: 'LSF 调度技能',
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
  'bioskills-installer': '技能库安装器',
  'github-mirror': 'GitHub 镜像加速',
  'ncbi-reference-to-cluster': 'NCBI 参考基因组下载',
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
  'skills/hpc/lsf-memory-scaling/SKILL.md': {
    titleZh: 'LSF 作业内存扩容与 OOM 排查',
    summaryZh: '针对本集群 LSF 作业因内存不足触发 SSUSP、EXIT 或 MEMLIMIT 的情况，按约 5GB/slot 估算可用运行内存，并通过增加 bsub -n 的 slot 数调整容量。',
    whenToUseZh: '适用于本集群作业因内存不足被挂起或终止，需要按 5GB/slot 估算 #BSUB -n，或比较 normal、smp、high 队列的单 slot 内存限制时。',
  },
  'skills/wheatomics-query/SKILL.md': {
    titleZh: 'WheatOmics 小麦多组学数据查询',
    summaryZh: '对接 WheatOmics 平台查询小麦及麦族基因信息、表达谱、共表达、蛋白互作、同源共线性、BLAST、GO/KEGG 富集与引物设计。',
    whenToUseZh: '适用于小麦及麦族作物的功能基因检索、表达分析、同源定位、变异查询与引物设计时。',
  },
};

const HEADING_ZH_MAP = new Map([
  ['version compatibility', '版本兼容性说明'],
  ['overview', '功能概览'],
  ['quick start', '快速开始'],
  ['getting started', '快速入门'],
  ['core workflow', '核心分析流程'],
  ['workflow', '标准流程'],
  ['standard workflow', '标准分析流程'],
  ['when to use', '适用场景'],
  ['prerequisites', '前置条件'],
  ['installation', '环境与安装'],
  ['input requirements', '输入要求'],
  ['inputs', '输入数据'],
  ['outputs', '输出结果'],
  ['output format', '输出格式'],
  ['key parameters', '关键参数说明'],
  ['parameters', '核心参数'],
  ['common patterns', '常见用法模式'],
  ['code patterns', '常用代码模式'],
  ['examples', '典型示例'],
  ['best practices', '最佳实践'],
  ['quality control', '质量控制 (QC)'],
  ['qc metrics', '质控指标'],
  ['troubleshooting', '常见问题与排障'],
  ['common pitfalls', '常见注意事项'],
  ['common issues', '常见问题'],
  ['performance tips', '性能优化建议'],
  ['related skills', '相关技能'],
  ['references', '参考资料'],
  ['decision guide', '方法选型建议'],
  ['tool comparison', '工具对比'],
  ['summary', '要点总结'],
]);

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
  'FastQC raw read QC': 'FastQC 原始测序读段质控',
  'Generate analysis report': '生成图文分析报告',
  'BWA MEM alignment and sorting': 'BWA-MEM 序列比对与排序',
  'Alignment filtering and PCR dedup': '比对结果过滤与 PCR 重复去除',
  'QC: strand cross-correlation and library complexity': '质控：链交叉相关性与文库复杂度',
  'MACS2 narrow-peak calling and blacklist filtering': 'MACS2 窄峰检测与黑名单区域过滤',
  'QC: RPKM bigWig tracks, SPOT and peak snapshots': '质控：RPKM bigWig 信号轨迹、SPOT 与峰区快照',
  'QC: FRiP and cross-replicate IDR consistency': '质控：FRiP 富集比与跨重复 IDR 一致性',
  'SPP broad-peak calling and blacklist filtering': 'SPP 宽峰检测与黑名单区域过滤',
  'STAR alignment': 'STAR 转录组剪接比对',
  'RSEM gene and isoform quantification': 'RSEM 基因与异构体表达定量',
  'QC: alignment rate, rRNA fraction and duplication': '质控：比对率、rRNA 比例与重复率',
  'QC: cross-replicate expression correlation and gene-body coverage': '质控：重复间表达相关性与基因体覆盖均匀度',
  'Bowtie2 alignment and sorting': 'Bowtie2 序列比对与排序',
  'Filtering (organelle/mito+chloroplast removal, MAPQ≥30, dedup, blacklist)': '过滤（去除线粒体/叶绿体、MAPQ≥30、去重与黑名单过滤）',
  'Tn5 shift correction and MACS2 peak calling': 'Tn5 切割偏移校正与 MACS2 峰检测',
  'QC: TSS enrichment, FRiP, SPOT, signal tracks and peak snapshots': '质控：TSS 富集度、FRiP、SPOT、信号轨迹与峰区快照',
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
  analysis: '分析',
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
  let fence = null;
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
    if (!m) continue;
    const rawHeading = m[1].trim();
    if (!rawHeading || /^version compatibility$/i.test(rawHeading)) continue;
    const zh = HEADING_ZH_MAP.get(rawHeading.toLowerCase());
    outline.push(zh ? `${zh}（${rawHeading}）` : rawHeading);
    if (outline.length >= 10) break;
  }

  return {
    toolType,
    toolTypeLabel: toolTypeLabelZh(toolType),
    primaryTool,
    versionCompatibility,
    outline,
  };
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

  return {
    title,
    summary,
    whenToUse,
    categoryLabel: catLabel,
    subcategoryLabel: subLabel,
    toolType: toolType || '',
    toolTypeLabel: ttLabel,
    primaryTool: primaryTool || '',
    hasChineseIntro: Boolean(entry || hasZhDesc),
  };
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
      titleZh: TEMPLATE_STEP_TITLE_ZH[step.title] || step.title,
      phaseZh: TEMPLATE_PHASE_ZH[String(step.phase || '').toLowerCase()] || preserveChineseOrEmpty(step.phase) || '',
      notesZh: preserveChineseOrEmpty(step.notes) || '',
    }))
    : [];
  return {
    ...tpl,
    nameZh,
    categoryZh,
    descriptionZh,
    hasChineseDescription: Boolean(descriptionZh),
    steps,
  };
}
