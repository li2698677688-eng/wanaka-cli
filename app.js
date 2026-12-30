import { mountTerminalWorld } from './terminal-world.js';
import { inspectZipFile, buildPlayablePreviewFromZip } from './zip-inspector.js';

/* ==========================================================================
   1. Multi-Language Dictionary (Real Wanaka CLI + Wanaka Studio main Publish)
   ========================================================================== */
const I18N = {
  'zh-CN': {
    pageTitle: 'Wanaka CLI — 将你的游戏接入 Wanaka，用 Wanaka 发布你的游戏',
    'hero.title1': '将你的游戏接入Wanaka',
    'hero.title2': '用Wanaka发布你的游戏',
    'tabs.agent': '通过你的 Agent 安装',
    'tabs.manual': '手动安装',
    'tabs.upload': '上传本地文件',
    'tabs.link': '粘贴链接',
    'snippet.agent': '帮我运行 curl -fsSL https://get.wanaka.app/install.sh | bash 安装 Wanaka CLI，执行 wanaka skill install --all 配置配套 skill，验证安装成功后引导我运行 wanaka login 登录。',
    'cta.copyPrompt': '复制提示词',
    'cta.copyCmd': '复制命令',
    'cta.copied': '已复制',
    'cta.copyFail': '复制失败，请手动选中复制',
    'upload.title': '拖入你的游戏 ZIP 到这里',
    'upload.sub': 'ZIP 根目录需包含 index.html，支持本地 H5 游戏包直接预览试玩。',
    'upload.cta': '选择 ZIP',
    'upload.cancel': '取消',
    'upload.retry': '重新选择 ZIP',
    'upload.checkingFiles': '正在检查游戏文件…',
    'upload.foundIndex': '找到启动文件 index.html，正在准备本地环境…',
    'upload.readyBadge': '已通过检测',
    'upload.publishedBadge': '已发布',
    'upload.readyMeta': (count, kb) => `index.html · ${count} 个文件 · ${kb} KB · 可先试玩确认，或直接填写发布信息`,
    'upload.publishedMeta': (url) => `已发布至 ${url} · 可继续试玩或更新发布配置`,
    'upload.playBtn': '试玩预览',
    'upload.publishBtn': '直接去发布',
    'upload.manageBtn': '查看 / 修改发布',
    'upload.errNotZipTitle': '文件格式不正确',
    'upload.errNotZipDesc': '请上传标准 .zip 格式的 H5 游戏压缩包，并确保根目录包含 index.html。',
    'upload.errNestedTitle': '找不到启动文件',
    'upload.errNestedDesc': (folder) => `启动文件多套了一层文件夹，请打开 ${folder}，选中里面的文件重新压缩。`,
    'upload.errMissingTitle': '找不到启动文件 index.html',
    'upload.errMissingDesc': (name, count, sample) =>
      count > 0
        ? `压缩包 ${name} 中未找到 index.html（共检测到 ${count} 个文件，如 ${sample}）。请打包包含 index.html 的 H5 游戏根目录后重新上传。`
        : `压缩包 ${name} 为空或未检测到 index.html，请确认后重新压缩上传。`,
    'upload.errInvalidTitle': '无法读取该压缩包',
    'upload.errInvalidDesc': (name) => `${name} 不是有效的 ZIP 压缩包或文件已损坏，请重新打包后上传。`,
    'link.placeholder': 'https://...',
    'link.cta': '粘贴链接',
    'link.previewCta': '预览试玩',
    'link.hostWeb': (host) => `游戏保留在原站 ${host}，点击右侧直接预览试玩或发布。`,
    'link.hostZip': (host) => `检测到 ${host} 的 ZIP 直链，点击右侧进入预览。`,
    'link.tip': '支持公开 H5 网页试玩地址或直链 .zip 压缩包 · 点击右侧按钮读取剪贴板',
    'link.invalid': '请输入有效的 http:// 或 https:// 链接',
    'link.emptyClipboard': '剪贴板为空，请直接在此输入或粘贴游戏链接',
    'preview.back': '返回上传页',
    'preview.backToPublish': '返回发布配置',
    'preview.private': '仅自己可见',
    'preview.publicLive': '已公开上线',
    'preview.ready': '本地试玩预览',
    'preview.readyPublished': '已发布 · 在线运行',
    'preview.readyUrl': '在线网页预览',
    'preview.openExt': '在新标签页打开',
    'preview.replace': '更换文件',
    'preview.replaceLink': '更换链接',
    'preview.goPublish': '去发布游戏',
    'preview.editPublish': '发布设置',
    'preview.noteZip': (name, count) => `已本地解压 ${name}（共 ${count} 个文件），试玩满意后点击右上角「去发布游戏」。`,
    'preview.notePublished': (url) => `已发布上线：${url} · 可随时复制分享链接或修改发布配置。`,
    'preview.noteUrl': (host) => `正在加载来自 ${host} 的游戏页面。若目标站点限制内嵌，可点击右上角「在新标签页打开」。`,
    'pub.title': '发布游戏',
    'pub.tryPlay': '试玩预览',
    'pub.mediaHeading': '游戏封面',
    'pub.coverEmpty': '上传 16:9 游戏封面，或一键生成',
    'pub.uploadCover': '上传封面',
    'pub.genCover': '自动生成封面',
    'pub.regenCover': '重新生成',
    'pub.coverHint': '建议 16:9（PNG / JPG / WebP），用于社区广场与分享卡片展示。',
    'pub.bundleLabel': '当前包体',
    'pub.bundleOk': '✓ 已通过结构检测',
    'pub.bundleUrlOk': '✓ 外部试玩链接已就绪',
    'pub.bundleDetailZip': (count, kb) => `index.html · ${count} 个文件 · ${kb} KB`,
    'pub.basicsHeading': '基础信息',
    'pub.nameLabel': '游戏名称',
    'pub.namePlaceholder': '给你的游戏起个名字',
    'pub.genreLabel': '游戏类型',
    'pub.genrePlaceholder': '选择游戏类型',
    'pub.descLabel': '游戏简介',
    'pub.descPlaceholder': '介绍一下核心玩法、操作方式或创作灵感…',
    'pub.mobileHeading': '移动端游玩配置',
    'pub.orientLabel': '屏幕方向',
    'pub.orientLandscape': '横屏',
    'pub.orientPortrait': '竖屏',
    'pub.orientAdaptive': '自适应',
    'pub.networkLabel': '需要联网',
    'pub.networkSub': '展示在 Wanaka Game App 详情页',
    'pub.instrLabel': '操作说明（选填）',
    'pub.instrPlaceholder': '例如：方向键 / 触屏摇杆控制移动，空格跳跃',
    'pub.optionsHeading': '发布选项',
    'pub.visLabel': '可见范围',
    'pub.visPublic': '公开',
    'pub.visPrivate': '仅自己可见',
    'pub.visHint': '公开网页游戏将立即上线，发布后可能接受平台合规复核。',
    'pub.privateMobileHint': '仅自己可见的私密游戏不会提交到公开移动端广场。',
    'pub.declLabel': '内容声明',
    'pub.declQuestion': '游戏内是否包含以下需要声明的内容？',
    'pub.declNo': '否（无敏感内容）',
    'pub.declYes': '是（选择涉及项）',
    'pub.tViolence': '战斗或暴力画面',
    'pub.tBlood': '血腥或受伤细节',
    'pub.tHorror': '恐怖或惊吓元素',
    'pub.tSexual': '性暗示或裸露内容',
    'pub.tLanguage': '粗俗或冒犯性语言',
    'pub.mobileReviewHeading': '移动端分发',
    'pub.submitMobile': '同时提交到 Wanaka 移动端',
    'pub.quickTrial': '包含快速试玩（Quick Trial）',
    'pub.noWatermark': '去除 Wanaka 水印',
    'pub.confirmBtn': '确认发布',
    'pub.needFields': (missing) => `还需完善：${missing.join('、')}`,
    'pub.mCover': '游戏封面',
    'pub.mName': '游戏名称',
    'pub.mGenre': '游戏类型',
    'pub.mDecl': '内容声明',
    'pub.stage0': '正在校验封面与发布配置…',
    'pub.stage1': '正在打包并检测 H5 游戏包资源完整性…',
    'pub.stage2': '正在提交发布并生成试玩链接…',
    'pub.step1': '校验封面图、游戏类型与内容声明',
    'pub.step2': '打包并检测 H5 游戏包资源完整性',
    'pub.step3': '提交发布并生成可分享试玩链接',
    'pub.cancelPublishing': '取消发布',
    'pub.successTitle': '发布成功',
    'pub.successReviewTitle': '已上线网页版 · 移动端审核中',
    'pub.copyLink': '复制链接',
    'pub.done': '完成',
    'pub.openGame': '打开游戏试玩',
    'agents.title': '和你常用的 Agent 一起工作',
    'caps.title': '从终端到可玩的游戏',
    'caps.c1.title': '模板与资产库',
    'caps.c1.desc': '搜索并复用现成游戏模板，直接获取 2D 精灵、3D 模型与音频等即用资产，不必从零开始。',
    'caps.c2.title': '实时引擎规范',
    'caps.c2.desc': '实时查询 Wanaka 引擎的行为、对象、特效、品类配方与脚本 API，让 Agent 写对每一行逻辑。',
    'caps.c3.title': '云端项目与发布',
    'caps.c3.desc': '创建或克隆云端项目，推送本地变更，一键在 Wanaka Studio 打开调试或生成可分享的试玩链接。',
    'workflow.title': '从一个想法，到一个可玩的游戏',
    'workflow.s1.title': '登录并创建项目',
    'workflow.s1.desc': '在浏览器完成设备码授权，搜索合适模板并拉取云端项目到本地。',
    'workflow.s2.title': '查引擎与素材做游戏',
    'workflow.s2.desc': '让 Agent 查询最新引擎行为与脚本 API，需要素材时直接从资产库检索下载。',
    'workflow.s3.title': '部署并在 Studio 打开',
    'workflow.s3.desc': '将本地修改推送到云端项目，生成预览试玩链接或在 Wanaka Studio 实时调试。',
    'workflow.cont.title': '继续打磨同一个项目',
    'workflow.cont.desc': '随时在任意终端或新的 Agent 会话里通过 .wanaka/project.json 或 project list 找回云端项目，克隆并继续迭代。',
    'faq.eyebrow': '支持与说明',
    'faq.title': '你可能想知道',
    'faq.helpPrefix': '需要帮助？',
    'faq.helpLink': '加入我们的 Discord 频道',
    'faq.helpSuffix': '提问交流。',
    'faq.q1': '需要额外配置 Node.js 或 MCP 服务吗？',
    'faq.a1': '不需要。安装脚本会下载原生 wanaka CLI 二进制并校验 SHA-256，安装后直接运行 wanaka login 完成设备码登录，无需手动配置 MCP 服务。',
    'faq.q2': 'Agent 怎么知道 Wanaka 引擎和 CLI 能力？',
    'faq.a2': '安装完成后可运行 wanaka skill install --all 为检测到的 Agent 自动配置配套 Skill；开发中可通过 wanaka engine 实时获取最新引擎 Schema，不依赖模型过时记忆。',
    'faq.q3': '除了 CLI，还可以怎么把游戏接入 Wanaka？',
    'faq.a3': '除了用 wanaka project deploy 推送本地项目到 Wanaka Studio，也可以直接在顶部上传根目录包含 index.html 的 H5 ZIP 游戏包，或粘贴公开的网页试玩地址 / ZIP 直链。',
    'faq.q4': '如何升级 CLI 并同步 Skill？怎么找回已有项目？',
    'faq.a4': '运行 wanaka upgrade 会自动升级 CLI 并同步更新所有已安装的 Agent Skill；随时运行 wanaka project list 查看名下云端项目，并用 wanaka project open 在 Studio 中打开。',
    'footer.statement': '与 AI 协作者一起构建可玩的游戏世界、机制、场景和角色。',
    'footer.tagline': 'AI 原生 3D 游戏引擎、创作工具与可玩世界。',
    'footer.supportLabel': '支持',
    'footer.col1': '产品与能力',
    'footer.col2': '开发者指南',
    'footer.col3': '社区与探索',
    'footer.l1': 'Wanaka Studio',
    'footer.l2': 'Wanaka CLI',
    'footer.l3': 'AI 游戏开发',
    'footer.l4': '游戏模板库',
    'footer.l5': '2D / 3D 资产库',
    'footer.l6': '实时引擎规范',
    'footer.l7': '方案与定价',
    'footer.l8': '登录 Studio',
    'footer.l10': '安装 Wanaka CLI',
    'footer.l11': '核心能力概览',
    'footer.l12': '快速开始流程',
    'footer.l13': '常见问题 FAQ',
    'footer.l14': 'Wanaka 官网',
    'footer.l15': '发现游戏社区',
    'footer.l16': 'Discord 社区',
    'footer.l17': 'Product Hunt',
    'footer.l18': 'YouTube 频道',
    'footer.meta': '欢迎创意 AI 游戏项目。',
    'footer.copyright': '© 2026 Wanaka Studio Limited. 保留所有权利。',
    'footer.legal1': '服务条款',
    'footer.legal2': '隐私政策',
    'footer.legal3': '退款政策',
    'footer.legal4': 'Wanaka Games 隐私政策',
    'motion.pause': '暂停背景动画',
    'motion.play': '继续播放背景动画',
  },

  en: {
    pageTitle: 'Wanaka CLI — Connect & publish your game with Wanaka',
    'hero.title1': 'Connect your game to Wanaka',
    'hero.title2': 'Publish your game with Wanaka',
    'tabs.agent': 'Agent Install',
    'tabs.manual': 'Manual',
    'tabs.upload': 'Upload ZIP',
    'tabs.link': 'Paste Link',
    'snippet.agent': 'Run curl -fsSL https://get.wanaka.app/install.sh | bash to install Wanaka CLI, run wanaka skill install --all, verify wanaka --version, then guide me through wanaka login.',
    'cta.copyPrompt': 'Copy prompt',
    'cta.copyCmd': 'Copy',
    'cta.copied': 'Copied',
    'cta.copyFail': 'Copy failed — select manually',
    'upload.title': 'Drop your game ZIP here',
    'upload.sub': 'Include index.html at root for instant H5 preview.',
    'upload.cta': 'Choose ZIP',
    'upload.cancel': 'Cancel',
    'upload.retry': 'Choose ZIP again',
    'upload.checkingFiles': 'Checking game files…',
    'upload.foundIndex': 'Found index.html — preparing local sandbox…',
    'upload.readyBadge': 'Ready',
    'upload.publishedBadge': 'Published',
    'upload.readyMeta': (count, kb) => `index.html · ${count} ${count === 1 ? 'file' : 'files'} · ${kb} KB · Playtest first or publish now`,
    'upload.publishedMeta': (url) => `Live at ${url} · Playtest or update publish settings`,
    'upload.playBtn': 'Playtest',
    'upload.publishBtn': 'Publish now',
    'upload.manageBtn': 'View / Edit publish',
    'upload.errNotZipTitle': 'Unsupported file type',
    'upload.errNotZipDesc': 'Upload a .zip H5 game bundle with index.html at its root.',
    'upload.errNestedTitle': 'Entry file not at root',
    'upload.errNestedDesc': (folder) => `Open ${folder}, select the files inside, and zip them directly.`,
    'upload.errMissingTitle': 'Missing index.html',
    'upload.errMissingDesc': (name, count, sample) =>
      count > 0
        ? `No index.html found in ${name} (${count} files found, e.g. ${sample}). Zip your H5 game root folder and retry.`
        : `${name} is empty or missing index.html. Re-zip your H5 build and retry.`,
    'upload.errInvalidTitle': 'Could not read archive',
    'upload.errInvalidDesc': (name) => `${name} is not a valid ZIP archive or appears corrupted.`,
    'link.placeholder': 'https://...',
    'link.cta': 'Paste link',
    'link.previewCta': 'Preview',
    'link.hostWeb': (host) => `This game stays on ${host}.`,
    'link.hostZip': (host) => `ZIP link detected on ${host}.`,
    'link.tip': 'Public H5 URL or direct .zip link · Click button to read clipboard',
    'link.invalid': 'Enter a valid http:// or https:// link',
    'link.emptyClipboard': 'Clipboard empty — paste a game link here',
    'preview.back': 'Back to upload',
    'preview.backToPublish': 'Back to publish',
    'preview.private': 'Private',
    'preview.publicLive': 'Public · Live',
    'preview.ready': 'Local playtest',
    'preview.readyPublished': 'Published · Live',
    'preview.readyUrl': 'Web preview',
    'preview.openExt': 'Open in new tab',
    'preview.replace': 'Replace ZIP',
    'preview.replaceLink': 'Change link',
    'preview.goPublish': 'Publish game',
    'preview.editPublish': 'Publish settings',
    'preview.noteZip': (name, count) => `Unpacked ${name} locally (${count} ${count === 1 ? 'file' : 'files'}). Click "Publish game" when ready.`,
    'preview.notePublished': (url) => `Published live at ${url} · Copy share link or edit settings anytime.`,
    'preview.noteUrl': (host) => `Loading game from ${host}. If embedding is blocked, use "Open in new tab".`,
    'pub.title': 'Publish Game',
    'pub.tryPlay': 'Playtest',
    'pub.mediaHeading': 'Cover art',
    'pub.coverEmpty': 'Upload a 16:9 cover or generate one',
    'pub.uploadCover': 'Upload cover',
    'pub.genCover': 'Auto-generate',
    'pub.regenCover': 'Regenerate',
    'pub.coverHint': '16:9 PNG, JPG, or WebP shown on game cards and share links.',
    'pub.bundleLabel': 'Bundle',
    'pub.bundleOk': '✓ Passed checks',
    'pub.bundleUrlOk': '✓ External URL ready',
    'pub.bundleDetailZip': (count, kb) => `index.html · ${count} ${count === 1 ? 'file' : 'files'} · ${kb} KB`,
    'pub.basicsHeading': 'Basic info',
    'pub.nameLabel': 'Game name',
    'pub.namePlaceholder': 'Name your game',
    'pub.genreLabel': 'Genre',
    'pub.genrePlaceholder': 'Select a genre',
    'pub.descLabel': 'Description',
    'pub.descPlaceholder': 'Describe gameplay, controls, or inspiration…',
    'pub.mobileHeading': 'Mobile play settings',
    'pub.orientLabel': 'Screen orientation',
    'pub.orientLandscape': 'Landscape',
    'pub.orientPortrait': 'Portrait',
    'pub.orientAdaptive': 'Adaptive',
    'pub.networkLabel': 'Requires network',
    'pub.networkSub': 'Shown in Wanaka Game App',
    'pub.instrLabel': 'Mobile instructions (optional)',
    'pub.instrPlaceholder': 'e.g. Drag to move, tap to jump',
    'pub.optionsHeading': 'Publishing options',
    'pub.visLabel': 'Visibility',
    'pub.visPublic': 'Public',
    'pub.visPrivate': 'Private',
    'pub.visHint': 'Public web games go live immediately and may be reviewed.',
    'pub.privateMobileHint': 'Private games stay unlisted and are not submitted to mobile.',
    'pub.declLabel': 'Content declaration',
    'pub.declQuestion': 'Any content you need to declare?',
    'pub.declNo': 'No',
    'pub.declYes': 'Yes',
    'pub.tViolence': 'Combat or violence',
    'pub.tBlood': 'Blood or graphic injuries',
    'pub.tHorror': 'Horror or jump scares',
    'pub.tSexual': 'Sexual themes or nudity',
    'pub.tLanguage': 'Strong or offensive language',
    'pub.mobileReviewHeading': 'Mobile distribution',
    'pub.submitMobile': 'Also publish to mobile',
    'pub.quickTrial': 'Include Quick Trial',
    'pub.noWatermark': 'Without Watermark',
    'pub.confirmBtn': 'Publish Game',
    'pub.needFields': (missing) => `Required: ${missing.join(', ')}`,
    'pub.mCover': 'Cover',
    'pub.mName': 'Game name',
    'pub.mGenre': 'Genre',
    'pub.mDecl': 'Content declaration',
    'pub.stage0': 'Preparing cover & metadata…',
    'pub.stage1': 'Verifying playable H5 bundle…',
    'pub.stage2': 'Publishing game & generating link…',
    'pub.step1': 'Verify cover, genre & content declaration',
    'pub.step2': 'Check H5 bundle integrity & entry assets',
    'pub.step3': 'Publish and create shareable play link',
    'pub.cancelPublishing': 'Cancel',
    'pub.successTitle': 'Successfully published!',
    'pub.successReviewTitle': 'Live on web · Mobile in review',
    'pub.copyLink': 'Copy link',
    'pub.done': 'Done',
    'pub.openGame': 'Open Game',
    'agents.title': 'Works with your favorite Agents',
    'caps.title': 'From terminal to playable game',
    'caps.c1.title': 'Templates & Assets',
    'caps.c1.desc': 'Fork starter templates and pull ready-to-use 2D sprites, 3D models, and audio.',
    'caps.c2.title': 'Live Engine Surface',
    'caps.c2.desc': 'Query live behaviors, objects, effects, genre presets, and logic APIs on demand.',
    'caps.c3.title': 'Cloud Projects',
    'caps.c3.desc': 'Create, clone, and deploy projects straight to Wanaka Studio with live preview links.',
    'workflow.title': 'From idea to playable game',
    'workflow.s1.title': 'Sign in & create',
    'workflow.s1.desc': 'Authorize via device login, search templates, and scaffold locally.',
    'workflow.s2.title': 'Build with Agent',
    'workflow.s2.desc': 'Inspect live engine schemas and pull game-ready catalog assets.',
    'workflow.s3.title': 'Deploy & open',
    'workflow.s3.desc': 'Push local changesets to the cloud and launch directly in Wanaka Studio.',
    'workflow.cont.title': 'Keep iterating',
    'workflow.cont.desc': 'Resume any project across sessions via .wanaka/project.json, project list, and project clone.',
    'faq.eyebrow': 'Support & Info',
    'faq.title': 'Common questions',
    'faq.helpPrefix': 'Need help?',
    'faq.helpLink': 'Join our Discord',
    'faq.helpSuffix': 'to chat with the team.',
    'faq.q1': 'Need Node.js or MCP?',
    'faq.a1': 'No. The script installs a native verified binary—just run wanaka login with no MCP setup required.',
    'faq.q2': 'How do Agents learn Wanaka?',
    'faq.a2': 'Run wanaka skill install --all to configure supported Agents, then query live schemas anytime via wanaka engine.',
    'faq.q3': 'Other ways to connect a game?',
    'faq.a3': 'Beyond wanaka project deploy, you can drop a local H5 ZIP (with index.html at root) or paste a public game URL above.',
    'faq.q4': 'How to upgrade CLI or find projects?',
    'faq.a4': 'Run wanaka upgrade to update both the CLI and installed skills. Use wanaka project list and project open anytime.',
    'footer.statement': 'Build playable worlds, mechanics, and characters with AI.',
    'footer.tagline': 'AI-native 3D game engine, creation tools, and playable worlds.',
    'footer.supportLabel': 'Support',
    'footer.col1': 'Product',
    'footer.col2': 'Developers',
    'footer.col3': 'Community',
    'footer.l1': 'Wanaka Studio',
    'footer.l2': 'Wanaka CLI',
    'footer.l3': 'AI Game Dev',
    'footer.l4': 'Templates',
    'footer.l5': '2D / 3D Assets',
    'footer.l6': 'Engine Surface',
    'footer.l7': 'Pricing',
    'footer.l8': 'Sign In',
    'footer.l10': 'Install CLI',
    'footer.l11': 'Capabilities',
    'footer.l12': 'Quickstart',
    'footer.l13': 'FAQ',
    'footer.l14': 'Wanaka Home',
    'footer.l15': 'Discover Games',
    'footer.l16': 'Discord',
    'footer.l17': 'Product Hunt',
    'footer.l18': 'YouTube',
    'footer.meta': 'Creative AI game projects welcome.',
    'footer.copyright': '© 2026 Wanaka Studio Limited. All rights reserved.',
    'footer.legal1': 'Terms of Service',
    'footer.legal2': 'Privacy Policy',
    'footer.legal3': 'Refund Policy',
    'footer.legal4': 'Wanaka Games Privacy',
    'motion.pause': 'Pause background animation',
    'motion.play': 'Play background animation',
  },
};

// Inherit zh-TW & ja cleanly with core overrides while falling back to zh-CN/en for publish keys
I18N['zh-TW'] = {
  ...I18N['zh-CN'],
  pageTitle: 'Wanaka CLI — 將你的遊戲接入 Wanaka，用 Wanaka 發佈你的遊戲',
  'hero.title1': '將你的遊戲接入Wanaka',
  'hero.title2': '用Wanaka發佈你的遊戲',
  'tabs.agent': '透過你的 Agent 安裝',
  'tabs.manual': '手動安裝',
  'tabs.upload': '上傳本地檔案',
  'tabs.link': '貼上連結',
  'upload.playBtn': '試玩預覽',
  'upload.publishBtn': '直接去發佈',
  'pub.title': '發佈遊戲',
  'pub.confirmBtn': '確認發佈',
  'pub.successTitle': '發佈成功',
};

I18N.ja = {
  ...I18N.en,
  pageTitle: 'Wanaka CLI — ゲームを Wanaka に接続し、そのまま公開',
  'hero.title1': 'ゲームを Wanaka に接続',
  'hero.title2': 'Wanaka でゲームを公開',
  'tabs.agent': 'Agent で導入',
  'tabs.manual': '手動導入',
  'tabs.upload': 'ZIP をアップロード',
  'tabs.link': 'リンクを貼る',
  'upload.playBtn': '試遊プレビュー',
  'upload.publishBtn': '公開設定へ',
  'pub.title': 'ゲームを公開',
  'pub.confirmBtn': '公開する',
  'pub.successTitle': '公開しました',
};

const MANUAL_COMMANDS = {
  posix: {
    text: 'curl -fsSL https://get.wanaka.app/install.sh | bash',
    multiline: false,
  },
  windows: {
    text: 'wsl bash -c "curl -fsSL https://get.wanaka.app/install.sh | bash"',
    multiline: false,
  },
};

let currentLang = 'zh-CN';
let currentMethod = 'agent';
let currentSystem = 'posix';

const t = (key, ...args) => {
  const dict = I18N[currentLang] || I18N['zh-CN'];
  const val = dict[key] ?? I18N['zh-CN'][key] ?? key;
  return typeof val === 'function' ? val(...args) : val;
};

/* ==========================================================================
   2. Mount Interactive ASCII Dot-Matrix Hero Canvas & Motion Toggle
   ========================================================================== */
const heroBgEl = document.getElementById('hero-bg');
const heroBackdropZone = document.getElementById('hero-backdrop-zone');
const motionBtn = document.getElementById('motion-toggle');
const motionIconPause = document.getElementById('icon-pause');
const motionIconPlay = document.getElementById('icon-play');

if (heroBgEl) {
  mountTerminalWorld(heroBgEl, heroBackdropZone);
}

motionBtn?.addEventListener('click', () => {
  const paused = heroBgEl.dataset.paused === 'true';
  heroBgEl.dataset.paused = String(!paused);
  motionBtn.setAttribute('aria-label', paused ? t('motion.pause') : t('motion.play'));
  motionIconPause.style.display = paused ? 'block' : 'none';
  motionIconPlay.style.display = paused ? 'none' : 'block';
});

/* ==========================================================================
   3. DOM References & Unified Upload -> Playtest <-> Publish State Machine
   ========================================================================== */
const methodTabs = document.querySelectorAll('[data-method-tab]');
const systemTabsWrap = document.getElementById('system-tabs');
const systemTabs = document.querySelectorAll('[data-system-tab]');
const copyBlock = document.getElementById('copy-block');
const copyCode = document.getElementById('copy-code');
const copyBtn = document.getElementById('copy-btn');
const copyLabel = document.getElementById('copy-label');

// Upload 4-state UI: 'idle' | 'checking' | 'ready' | 'error'
const uploadBlock = document.getElementById('upload-block');
const uploadChecking = document.getElementById('upload-checking');
const uploadReadyCard = document.getElementById('upload-ready-card');
const uploadErrorCard = document.getElementById('upload-error-card');
const zipInput = document.getElementById('zip-file-input');
const chooseZipBtn = document.getElementById('choose-zip-btn');
const checkingFilename = document.getElementById('checking-filename');
const checkingPercent = document.getElementById('checking-percent');
const checkingStatus = document.getElementById('checking-status');
const checkingProgressbar = document.getElementById('checking-progressbar');
const checkingProgressFill = document.getElementById('checking-progress-fill');
const cancelUploadBtn = document.getElementById('cancel-upload-btn');
const readyTitle = document.getElementById('ready-title');
const readyMeta = document.getElementById('ready-meta');
const readyResetBtn = document.getElementById('ready-reset-btn');
const readyPlayBtn = document.getElementById('ready-play-btn');
const readyPublishBtn = document.getElementById('ready-publish-btn');
const uploadErrorTitle = document.getElementById('upload-error-title');
const uploadErrorDesc = document.getElementById('upload-error-desc');
const uploadErrorBadPath = document.getElementById('upload-error-bad-path');
const uploadErrorClose = document.getElementById('upload-error-close');
const retryZipBtn = document.getElementById('retry-zip-btn');

// Paste Link
const linkBlock = document.getElementById('link-block');
const urlInput = document.getElementById('game-url-input');
const linkHostCaption = document.getElementById('link-host-caption');
const clearLinkBtn = document.getElementById('clear-link-btn');
const pasteLinkLabel = document.getElementById('paste-link-label');
const pasteLinkIcon = document.getElementById('paste-link-icon');

const stageStatus = document.getElementById('stage-status');
const linkTipRow = document.getElementById('link-tip-row');

// Full-Screen Playtest Overlay
const previewOverlay = document.getElementById('game-preview-overlay');
const previewBackBtn = document.getElementById('preview-back-btn');
const previewBackLabel = document.getElementById('preview-back-label');
const previewGameName = document.getElementById('preview-game-name');
const previewStatusText = document.getElementById('preview-status-text');
const previewOpenExt = document.getElementById('preview-open-ext');
const previewReplaceBtn = document.getElementById('preview-replace-btn');
const previewPublishBtn = document.getElementById('preview-publish-btn');
const previewFrame = document.getElementById('game-preview-frame');
const previewStageNote = document.getElementById('preview-stage-note');

// Publish Modal (Form -> Publishing -> Success)
const pubOverlay = document.getElementById('publish-modal-overlay');
const pubSourcePill = document.getElementById('publish-source-pill');
const pubTryPlayBtn = document.getElementById('publish-try-play-btn');
const pubCloseBtn = document.getElementById('publish-close-btn');
const pubFormPhase = document.getElementById('publish-form-phase');
const pubProgressPhase = document.getElementById('publish-progress-phase');
const pubSuccessPhase = document.getElementById('publish-success-phase');

const pubCoverBox = document.getElementById('pub-cover-box');
const pubCoverImg = document.getElementById('pub-cover-img');
const pubCoverEmpty = document.getElementById('pub-cover-empty');
const pubCoverBadge = document.getElementById('pub-cover-badge');
const pubCoverInput = document.getElementById('pub-cover-input');
const pubUploadCoverBtn = document.getElementById('pub-upload-cover-btn');
const pubGenCoverBtn = document.getElementById('pub-gen-cover-btn');
const pubBundleStatus = document.getElementById('pub-bundle-status');
const pubBundleDetail = document.getElementById('pub-bundle-detail');

const pubNameInput = document.getElementById('pub-name-input');
const pubNameCount = document.getElementById('pub-name-count');
const pubGenreSelect = document.getElementById('pub-genre-select');
const pubDescInput = document.getElementById('pub-desc-input');
const pubDescCount = document.getElementById('pub-desc-count');
const pubOrientSelect = document.getElementById('pub-orient-select');
const pubNetworkToggle = document.getElementById('pub-network-toggle');
const pubInstrInput = document.getElementById('pub-instr-input');

const pubVisBtns = document.querySelectorAll('[data-vis]');
const pubDeclBtns = document.querySelectorAll('[data-decl]');
const pubDeclTopicsWrap = document.getElementById('pub-decl-topics');
const pubDeclTopicBoxes = pubDeclTopicsWrap ? [...pubDeclTopicsWrap.querySelectorAll('input[type="checkbox"]')] : [];
const pubMobileToggle = document.getElementById('pub-mobile-toggle');
const pubQuickTrialRow = document.getElementById('pub-quicktrial-row');
const pubQuickTrialToggle = document.getElementById('pub-quicktrial-toggle');
const pubWatermarkToggle = document.getElementById('pub-watermark-toggle');

const pubValidationHint = document.getElementById('publish-validation-hint');
const pubCancelBtn = document.getElementById('publish-cancel-btn');
const pubSubmitBtn = document.getElementById('publish-submit-btn');

const pubStageTitle = document.getElementById('publish-stage-title');
const pubChecklistItems = [...document.querySelectorAll('#publish-checklist li')];
const pubAbortBtn = document.getElementById('publish-abort-btn');

const pubSuccessHeading = document.getElementById('pub-success-heading');
const pubSuccessCover = document.getElementById('pub-success-cover');
const pubSuccessName = document.getElementById('pub-success-name');
const pubSuccessTags = document.getElementById('pub-success-tags');
const pubSuccessDesc = document.getElementById('pub-success-desc');
const pubShareUrl = document.getElementById('pub-share-url');
const pubCopyShareBtn = document.getElementById('pub-copy-share-btn');
const pubDoneBtn = document.getElementById('pub-done-btn');
const pubOpenGameBtn = document.getElementById('pub-open-game-btn');

// Runtime State
let activeStatus = null;
let uploadState = 'idle'; // 'idle' | 'checking' | 'ready' | 'error'
let uploadErrorData = null;
let uploadRunToken = 0;
let publishRunToken = 0;

// Currently loaded ready bundle (persists across Playtest <-> Publish switches!)
let readyBundle = null; // { type: 'zip'|'url', fileName, title, fileCount, sizeKb, frameUrl, host?, url?, cleanup? }
let previewReturnTarget = 'upload'; // 'upload' | 'publish'

const GENRE_LABELS = {
  'zh-CN': {
    Action: '动作',
    Adventure: '冒险',
    Casual: '休闲',
    RPG: '角色扮演',
    Horror: '恐怖',
    Platformer: '平台跳跃',
    Puzzle: '益智解谜',
    Racing: '竞速',
    Shooter: '射击',
    Simulation: '模拟经营',
    Sports: '体育',
    Strategy: '策略',
    Other: '其他',
  },
  en: {
    Action: 'Action',
    Adventure: 'Adventure',
    Casual: 'Casual',
    RPG: 'RPG',
    Horror: 'Horror',
    Platformer: 'Platformer',
    Puzzle: 'Puzzle',
    Racing: 'Racing',
    Shooter: 'Shooter',
    Simulation: 'Simulation',
    Sports: 'Sports',
    Strategy: 'Strategy',
    Other: 'Other',
  },
};

function genreLabel(code) {
  const map = currentLang === 'en' || currentLang === 'ja' ? GENRE_LABELS.en : GENRE_LABELS['zh-CN'];
  return map[code] || code;
}

function orientLabel(code) {
  if (code === 'portrait') return t('pub.orientPortrait');
  if (code === 'adaptive') return t('pub.orientAdaptive');
  return t('pub.orientLandscape');
}

const readyBadgeEl = document.querySelector('#upload-ready-card .ready-badge');
const readyPublishLabel = readyPublishBtn?.querySelector('[data-i18n]');
const linkDirectPublishBtn = document.getElementById('link-direct-publish-btn');
const previewLockIcon = document.getElementById('preview-lock-icon');
const previewGlobeIcon = document.getElementById('preview-globe-icon');
const previewPrivacyText = document.getElementById('preview-privacy-text');
const previewCopyShareBtn = document.getElementById('preview-copy-share-btn');
const previewPublishLabel = document.getElementById('preview-publish-label');
const previewPublishArrow = document.getElementById('preview-publish-arrow');
const pubMobileRow = document.getElementById('pub-mobile-row');
const pubPrivateMobileHint = document.getElementById('pub-private-mobile-hint');

// Publish form model (aligned to Wanaka Studio main PublishFormState)
const pubForm = {
  coverDataUrl: '',
  coverIsGenerated: false,
  gameName: '',
  genre: '',
  description: '',
  orientation: 'landscape',
  requiresNetwork: true,
  instructions: '',
  isPublic: true,
  declChoice: null, // null | 'no' | 'yes'
  declTopics: [],
  submitMobile: true,
  includeQuickTrial: true,
  withoutWatermark: false,
  shareUrl: '',
};

function setStageStatus(key, args = [], isError = false) {
  if (!stageStatus) return;
  if (!key) {
    activeStatus = null;
    stageStatus.textContent = '';
    stageStatus.classList.remove('is-error');
    return;
  }
  activeStatus = { key, args, isError };
  stageStatus.textContent = t(key, ...args);
  stageStatus.classList.toggle('is-error', isError);
}

function setCheckingProgress(pct, statusKey) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  if (checkingPercent) checkingPercent.textContent = `${clamped}%`;
  if (checkingProgressFill) checkingProgressFill.style.width = `${clamped}%`;
  if (checkingProgressbar) checkingProgressbar.setAttribute('aria-valuenow', String(clamped));
  if (statusKey && checkingStatus) checkingStatus.textContent = t(statusKey);
}

function revokeReadyBundle() {
  if (readyBundle?.cleanup) {
    readyBundle.cleanup();
  }
  readyBundle = null;
}

function renderUploadReadyCard() {
  if (!readyBundle || readyBundle.type !== 'zip') return;
  if (readyTitle) readyTitle.textContent = pubForm.gameName.trim() || readyBundle.title;
  if (readyBundle.published) {
    if (readyBadgeEl) readyBadgeEl.textContent = t('upload.publishedBadge');
    if (readyMeta) readyMeta.textContent = t('upload.publishedMeta', readyBundle.published.shareUrl);
    if (readyPublishLabel) readyPublishLabel.textContent = t('upload.manageBtn');
  } else {
    if (readyBadgeEl) readyBadgeEl.textContent = t('upload.readyBadge');
    if (readyMeta) readyMeta.textContent = t('upload.readyMeta', readyBundle.fileCount, readyBundle.sizeKb);
    if (readyPublishLabel) readyPublishLabel.textContent = t('upload.publishBtn');
  }
}

function renderUploadErrorCard() {
  if (!uploadErrorData) return;
  const { kind, fileName, folderName, sampleFiles, fileCount } = uploadErrorData;
  if (kind === 'not-zip') {
    uploadErrorTitle.textContent = t('upload.errNotZipTitle');
    uploadErrorDesc.textContent = t('upload.errNotZipDesc');
    uploadErrorBadPath.textContent = fileName;
  } else if (kind === 'nested') {
    uploadErrorTitle.textContent = t('upload.errNestedTitle');
    uploadErrorDesc.textContent = t('upload.errNestedDesc', folderName);
    uploadErrorBadPath.textContent = `${folderName} / index.html`;
  } else if (kind === 'missing') {
    const sampleText = sampleFiles?.[0] || fileName;
    uploadErrorTitle.textContent = t('upload.errMissingTitle');
    uploadErrorDesc.textContent = t('upload.errMissingDesc', fileName, fileCount, sampleText);
    uploadErrorBadPath.textContent = sampleFiles?.[0] || `${fileName} (empty)`;
  } else {
    uploadErrorTitle.textContent = t('upload.errInvalidTitle');
    uploadErrorDesc.textContent = t('upload.errInvalidDesc', fileName);
    uploadErrorBadPath.textContent = fileName;
  }
}

function parseValidHttpUrl(raw) {
  const value = (raw || '').trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed;
  } catch {
    return null;
  }
}

function renderLinkBarState() {
  const parsed = parseValidHttpUrl(urlInput?.value || '');
  const hasAny = Boolean((urlInput?.value || '').trim());
  if (clearLinkBtn) clearLinkBtn.hidden = !hasAny;

  if (parsed) {
    const isZip = parsed.pathname.toLowerCase().endsWith('.zip');
    linkBlock?.classList.add('has-valid-url');
    if (linkHostCaption) {
      linkHostCaption.textContent = isZip
        ? t('link.hostZip', parsed.hostname)
        : t('link.hostWeb', parsed.hostname);
      linkHostCaption.hidden = false;
    }
    if (linkDirectPublishBtn) linkDirectPublishBtn.hidden = false;
    if (pasteLinkLabel) pasteLinkLabel.textContent = t('link.previewCta');
    if (pasteLinkIcon) pasteLinkIcon.style.display = 'none';
  } else {
    linkBlock?.classList.remove('has-valid-url');
    if (linkHostCaption) {
      linkHostCaption.textContent = '';
      linkHostCaption.hidden = true;
    }
    if (linkDirectPublishBtn) linkDirectPublishBtn.hidden = true;
    if (pasteLinkLabel) pasteLinkLabel.textContent = t('link.cta');
    if (pasteLinkIcon) pasteLinkIcon.style.display = 'block';
  }
}

function renderHeroStage(preserveStatus = false) {
  methodTabs.forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.methodTab === currentMethod));
  });
  systemTabs.forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.systemTab === currentSystem));
  });

  const isCli = currentMethod === 'agent' || currentMethod === 'manual';
  const isUpload = currentMethod === 'upload';
  const isLink = currentMethod === 'link';

  systemTabsWrap.hidden = currentMethod !== 'manual';
  copyBlock.hidden = !isCli;

  uploadBlock.hidden = !(isUpload && uploadState === 'idle');
  uploadChecking.hidden = !(isUpload && uploadState === 'checking');
  uploadReadyCard.hidden = !(isUpload && uploadState === 'ready');
  uploadErrorCard.hidden = !(isUpload && uploadState === 'error');

  if (isUpload && uploadState === 'ready') renderUploadReadyCard();
  if (isUpload && uploadState === 'error') renderUploadErrorCard();

  linkBlock.hidden = !isLink;
  linkTipRow.hidden = !isLink;
  if (isLink) renderLinkBarState();

  if (isCli) {
    copyBlock.dataset.mode = currentMethod;
    if (currentMethod === 'agent') {
      copyCode.textContent = t('snippet.agent');
      copyLabel.textContent = t('cta.copyPrompt');
      copyBtn.setAttribute('aria-label', t('cta.copyPrompt'));
      copyBlock.dataset.multiline = 'false';
    } else {
      const cmd = MANUAL_COMMANDS[currentSystem];
      copyCode.textContent = cmd.text;
      copyLabel.textContent = t('cta.copyCmd');
      copyBtn.setAttribute('aria-label', t('cta.copyCmd'));
      copyBlock.dataset.multiline = String(cmd.multiline);
    }
  }

  if (preserveStatus && activeStatus) {
    setStageStatus(activeStatus.key, activeStatus.args, activeStatus.isError);
  } else if (!preserveStatus) {
    setStageStatus(null);
  }
}

function resetUploadToIdle() {
  uploadRunToken++;
  uploadState = 'idle';
  uploadErrorData = null;
  revokeReadyBundle();
  if (zipInput) zipInput.value = '';
  renderHeroStage(false);
}

/* ==========================================================================
   4. Full-Screen Playtest Overlay (Seamless switch to/from Publish Modal)
   ========================================================================== */
function renderPreviewOverlayText() {
  if (!readyBundle) return;
  const pub = readyBundle.published;
  previewBackLabel.textContent =
    previewReturnTarget === 'publish' ? t('preview.backToPublish') : t('preview.back');
  previewGameName.textContent = pubForm.gameName.trim() || readyBundle.title;

  // Sync published visibility & post-publish controls
  if (pub && pub.isPublic) {
    if (previewLockIcon) previewLockIcon.style.display = 'none';
    if (previewGlobeIcon) previewGlobeIcon.style.display = 'block';
    if (previewPrivacyText) previewPrivacyText.textContent = t('preview.publicLive');
  } else {
    if (previewLockIcon) previewLockIcon.style.display = 'block';
    if (previewGlobeIcon) previewGlobeIcon.style.display = 'none';
    if (previewPrivacyText) previewPrivacyText.textContent = t('preview.private');
  }

  if (previewCopyShareBtn) previewCopyShareBtn.hidden = !pub;
  if (previewPublishLabel) {
    previewPublishLabel.textContent = pub ? t('preview.editPublish') : t('preview.goPublish');
  }
  if (previewPublishArrow) previewPublishArrow.style.display = pub ? 'none' : 'inline';

  if (readyBundle.type === 'zip') {
    previewStatusText.textContent = pub ? t('preview.readyPublished') : t('preview.ready');
    previewReplaceBtn.textContent = t('preview.replace');
    previewOpenExt.hidden = true;
    previewStageNote.textContent = pub
      ? t('preview.notePublished', pub.shareUrl)
      : t('preview.noteZip', readyBundle.fileName, readyBundle.fileCount);
  } else {
    previewStatusText.textContent = pub ? t('preview.readyPublished') : t('preview.readyUrl');
    previewReplaceBtn.textContent = t('preview.replaceLink');
    previewOpenExt.href = readyBundle.url;
    previewOpenExt.hidden = false;
    previewStageNote.textContent = pub
      ? t('preview.notePublished', pub.shareUrl)
      : t('preview.noteUrl', readyBundle.host);
  }
}

function openGamePreview(returnTarget = 'upload') {
  if (!readyBundle) return;
  previewReturnTarget = returnTarget;
  pubOverlay.hidden = true;

  renderPreviewOverlayText();
  previewFrame.src = readyBundle.frameUrl;
  previewOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  previewBackBtn?.focus();
}

function closeGamePreview(reopenPublish = false) {
  if (previewOverlay.hidden) return;
  previewOverlay.hidden = true;
  previewFrame.src = 'about:blank';
  if (reopenPublish) {
    pubOverlay.hidden = false;
    pubNameInput?.focus();
  } else {
    document.body.style.overflow = '';
  }
}

previewBackBtn?.addEventListener('click', () => {
  closeGamePreview(previewReturnTarget === 'publish');
});

previewCopyShareBtn?.addEventListener('click', async () => {
  const url = readyBundle?.published?.shareUrl;
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
    previewCopyShareBtn.textContent = t('cta.copied');
    setTimeout(() => {
      previewCopyShareBtn.textContent = t('pub.copyLink');
    }, 1600);
  } catch {}
});

previewPublishBtn?.addEventListener('click', () => {
  closeGamePreview(false);
  openPublishModal();
});

previewReplaceBtn?.addEventListener('click', () => {
  const wasZip = readyBundle?.type === 'zip';
  closeGamePreview(false);
  if (wasZip) {
    resetUploadToIdle();
    zipInput?.click();
  } else {
    urlInput?.focus();
    urlInput?.select();
  }
});

/* ==========================================================================
   5. Publish Game Modal (Aligned to Wanaka Studio main PublishGameDialog)
   ========================================================================== */
function generateEditorialCover(title, genre) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 540;
  const g = c.getContext('2d');
  if (!g) return '';

  // Monochrome editorial mesh backdrop with ASCII grid texture
  const grad = g.createLinearGradient(0, 0, 960, 540);
  grad.addColorStop(0, '#101216');
  grad.addColorStop(0.55, '#191c22');
  grad.addColorStop(1, '#0b0c0f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 960, 540);

  // Subtle dot-matrix pattern
  g.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 24; y < 540; y += 22) {
    for (let x = 24; x < 960; x += 22) {
      g.fillRect(x, y, 2, 2);
    }
  }

  // Soft white radial aura
  const rad = g.createRadialGradient(740, 140, 10, 740, 140, 380);
  rad.addColorStop(0, 'rgba(255,255,255,0.16)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 960, 540);

  // Top-left Wanaka pill tag
  g.fillStyle = 'rgba(255,255,255,0.1)';
  g.beginPath();
  g.roundRect(56, 52, 168, 36, 18);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.88)';
  g.font = '600 15px Inter, -apple-system, sans-serif';
  g.fillText('WANAKA · H5', 80, 76);

  if (genre) {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(238, 52, Math.max(96, genre.length * 11 + 36), 36, 18);
    g.fill();
    g.fillStyle = '#000000';
    g.font = '600 14px Inter, -apple-system, sans-serif';
    g.fillText(genre.toUpperCase(), 256, 75);
  }

  // Main game title
  const displayTitle = (title || 'Wanaka Game').slice(0, 26);
  g.fillStyle = '#ffffff';
  g.font = '700 54px "Noto Sans SC", Inter, sans-serif';
  g.fillText(displayTitle, 56, 330, 848);

  g.fillStyle = 'rgba(255,255,255,0.52)';
  g.font = '400 20px "Geist Mono", monospace';
  g.fillText('PLAYABLE WEB BUILD · STUDIO READY', 56, 384);

  // Subtle bottom hairline
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.fillRect(56, 462, 848, 1);
  g.fillStyle = 'rgba(255,255,255,0.45)';
  g.font = '500 15px Inter, sans-serif';
  g.fillText('wanaka.app', 56, 496);

  return c.toDataURL('image/png');
}

function renderCoverPreview() {
  if (pubForm.coverDataUrl) {
    pubCoverImg.src = pubForm.coverDataUrl;
    pubCoverImg.hidden = false;
    pubCoverEmpty.hidden = true;
    pubCoverBadge.hidden = false;
    pubCoverBox.classList.add('has-cover');
    pubGenCoverBtn.textContent = t('pub.regenCover');
  } else {
    pubCoverImg.src = '';
    pubCoverImg.hidden = true;
    pubCoverEmpty.hidden = false;
    pubCoverBadge.hidden = true;
    pubCoverBox.classList.remove('has-cover');
    pubGenCoverBtn.textContent = t('pub.genCover');
  }
}

function isDeclarationAccepted() {
  if (pubForm.declChoice === 'no') return true;
  if (pubForm.declChoice === 'yes') return pubForm.declTopics.length > 0;
  return false;
}

function validatePublishForm() {
  const missing = [];
  if (!pubForm.coverDataUrl) missing.push(t('pub.mCover'));
  if (!pubForm.gameName.trim()) missing.push(t('pub.mName'));
  if (!pubForm.genre) missing.push(t('pub.mGenre'));
  if (!isDeclarationAccepted()) missing.push(t('pub.mDecl'));

  const valid = missing.length === 0;
  if (pubSubmitBtn) pubSubmitBtn.disabled = !valid;
  if (pubValidationHint) {
    pubValidationHint.textContent = valid ? '' : t('pub.needFields', missing);
  }
  return valid;
}

function syncPublishFormUI() {
  pubNameInput.value = pubForm.gameName;
  pubNameCount.textContent = `${pubForm.gameName.length}/50`;
  pubGenreSelect.value = pubForm.genre;
  pubDescInput.value = pubForm.description;
  pubDescCount.textContent = `${pubForm.description.length}/1000`;
  pubOrientSelect.value = pubForm.orientation;
  pubNetworkToggle.checked = pubForm.requiresNetwork;
  pubInstrInput.value = pubForm.instructions;

  pubVisBtns.forEach((btn) => {
    const isPub = btn.dataset.vis === 'public';
    btn.setAttribute('aria-checked', String(pubForm.isPublic === isPub));
  });

  pubDeclBtns.forEach((btn) => {
    btn.setAttribute('aria-checked', String(pubForm.declChoice === btn.dataset.decl));
  });
  pubDeclTopicsWrap.hidden = pubForm.declChoice !== 'yes';
  pubDeclTopicBoxes.forEach((box) => {
    box.checked = pubForm.declTopics.includes(box.value);
  });

  // Localize genre select options cleanly
  if (pubGenreSelect) {
    [...pubGenreSelect.options].forEach((opt) => {
      if (opt.value) opt.textContent = genreLabel(opt.value);
    });
  }

  // Private games cannot be submitted to public mobile distribution (preserve user preference on toggle back)
  const mobileAllowed = pubForm.isPublic;
  pubMobileToggle.checked = mobileAllowed && pubForm.submitMobile;
  pubMobileToggle.disabled = !mobileAllowed;
  pubMobileRow?.classList.toggle('is-disabled', !mobileAllowed);
  if (pubPrivateMobileHint) pubPrivateMobileHint.hidden = mobileAllowed;

  const quickTrialActive = mobileAllowed && pubForm.submitMobile;
  pubQuickTrialToggle.checked = quickTrialActive && pubForm.includeQuickTrial;
  pubQuickTrialToggle.disabled = !quickTrialActive;
  pubQuickTrialRow.classList.toggle('is-disabled', !quickTrialActive);
  pubWatermarkToggle.checked = pubForm.withoutWatermark;

  if (readyBundle) {
    pubBundleDetail.textContent =
      readyBundle.type === 'zip'
        ? t('pub.bundleDetailZip', readyBundle.fileCount, readyBundle.sizeKb)
        : readyBundle.url;
  }

  renderCoverPreview();
  validatePublishForm();
}

function setPublishPhase(phase) {
  pubFormPhase.hidden = phase !== 'form';
  pubProgressPhase.hidden = phase !== 'publishing';
  pubSuccessPhase.hidden = phase !== 'success';
  pubTryPlayBtn.hidden = phase !== 'form';
}

function initPublishFormForBundle(bundle) {
  const cleanName = (bundle.title || '').slice(0, 50);
  if (pubForm._boundKey !== `${bundle.type}:${bundle.fileName || bundle.url}`) {
    pubForm._boundKey = `${bundle.type}:${bundle.fileName || bundle.url}`;
    pubForm.gameName = cleanName;
    pubForm.genre = '';
    pubForm.description = '';
    pubForm.orientation = 'landscape';
    pubForm.requiresNetwork = true;
    pubForm.instructions = '';
    pubForm.isPublic = true;
    pubForm.declChoice = null;
    pubForm.declTopics = [];
    pubForm.submitMobile = true;
    pubForm.includeQuickTrial = true;
    pubForm.withoutWatermark = false;
    pubForm.coverDataUrl = '';
    pubForm.coverIsGenerated = false;
    pubForm.shareUrl = '';
  }
}

function openPublishModal() {
  if (!readyBundle) return;
  initPublishFormForBundle(readyBundle);

  pubSourcePill.textContent =
    readyBundle.type === 'zip' ? readyBundle.fileName : readyBundle.host;
  pubBundleStatus.textContent =
    readyBundle.type === 'zip' ? t('pub.bundleOk') : t('pub.bundleUrlOk');
  pubBundleDetail.textContent =
    readyBundle.type === 'zip'
      ? t('pub.bundleDetailZip', readyBundle.fileCount, readyBundle.sizeKb)
      : readyBundle.url;

  setPublishPhase('form');
  syncPublishFormUI();
  pubOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  pubNameInput?.focus();
}

function closePublishModal() {
  publishRunToken++;
  pubOverlay.hidden = true;
  document.body.style.overflow = '';
}

pubTryPlayBtn?.addEventListener('click', () => openGamePreview('publish'));
pubCloseBtn?.addEventListener('click', closePublishModal);
pubCancelBtn?.addEventListener('click', closePublishModal);
pubDoneBtn?.addEventListener('click', closePublishModal);

pubOpenGameBtn?.addEventListener('click', () => {
  closePublishModal();
  openGamePreview('upload');
});

pubOverlay?.addEventListener('click', (ev) => {
  if (ev.target === pubOverlay && pubProgressPhase.hidden) {
    closePublishModal();
  }
});

// Form bindings
pubUploadCoverBtn?.addEventListener('click', () => pubCoverInput?.click());
pubCoverInput?.addEventListener('change', () => {
  const file = pubCoverInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pubForm.coverDataUrl = String(reader.result || '');
    pubForm.coverIsGenerated = false;
    renderCoverPreview();
    validatePublishForm();
  };
  reader.readAsDataURL(file);
});

function refreshGeneratedCoverIfActive() {
  if (!pubForm.coverIsGenerated) return;
  pubForm.coverDataUrl = generateEditorialCover(
    pubForm.gameName.trim() || readyBundle?.title || 'Wanaka Game',
    pubForm.genre ? genreLabel(pubForm.genre) : ''
  );
  renderCoverPreview();
}

pubGenCoverBtn?.addEventListener('click', () => {
  pubForm.coverIsGenerated = true;
  pubForm.coverDataUrl = generateEditorialCover(
    pubForm.gameName.trim() || readyBundle?.title || 'Wanaka Game',
    pubForm.genre ? genreLabel(pubForm.genre) : ''
  );
  renderCoverPreview();
  validatePublishForm();
});

pubNameInput?.addEventListener('input', () => {
  pubForm.gameName = pubNameInput.value.slice(0, 50);
  pubNameCount.textContent = `${pubForm.gameName.length}/50`;
  refreshGeneratedCoverIfActive();
  validatePublishForm();
});

pubGenreSelect?.addEventListener('change', () => {
  pubForm.genre = pubGenreSelect.value;
  refreshGeneratedCoverIfActive();
  validatePublishForm();
});

pubDescInput?.addEventListener('input', () => {
  pubForm.description = pubDescInput.value.slice(0, 1000);
  pubDescCount.textContent = `${pubForm.description.length}/1000`;
});

pubOrientSelect?.addEventListener('change', () => {
  pubForm.orientation = pubOrientSelect.value;
});

pubNetworkToggle?.addEventListener('change', () => {
  pubForm.requiresNetwork = pubNetworkToggle.checked;
});

pubInstrInput?.addEventListener('input', () => {
  pubForm.instructions = pubInstrInput.value;
});

pubVisBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    pubForm.isPublic = btn.dataset.vis === 'public';
    syncPublishFormUI();
  });
});

pubDeclBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    pubForm.declChoice = btn.dataset.decl;
    if (pubForm.declChoice === 'no') pubForm.declTopics = [];
    syncPublishFormUI();
  });
});

pubDeclTopicBoxes.forEach((box) => {
  box.addEventListener('change', () => {
    pubForm.declTopics = pubDeclTopicBoxes.filter((b) => b.checked).map((b) => b.value);
    validatePublishForm();
  });
});

pubMobileToggle?.addEventListener('change', () => {
  pubForm.submitMobile = pubMobileToggle.checked;
  syncPublishFormUI();
});

pubQuickTrialToggle?.addEventListener('change', () => {
  pubForm.includeQuickTrial = pubQuickTrialToggle.checked;
});

pubWatermarkToggle?.addEventListener('change', () => {
  pubForm.withoutWatermark = pubWatermarkToggle.checked;
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function updatePublishChecklist(activeStep) {
  pubChecklistItems.forEach((li, idx) => {
    li.classList.toggle('is-done', idx < activeStep);
    li.classList.toggle('is-active', idx === activeStep);
  });
}

function makeSlug(name) {
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  const rand = Math.random().toString(36).slice(2, 7);
  return ascii ? `${ascii}-${rand}` : `game-${rand}`;
}

pubFormPhase?.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!validatePublishForm()) return;

  const runId = ++publishRunToken;
  setPublishPhase('publishing');
  pubAbortBtn.disabled = false;

  // Step 0: Metadata & Cover check
  pubStageTitle.textContent = t('pub.stage0');
  updatePublishChecklist(0);
  await wait(450);
  if (runId !== publishRunToken) return;

  // Step 1: Bundle integrity check
  pubStageTitle.textContent = t('pub.stage1');
  updatePublishChecklist(1);
  await wait(550);
  if (runId !== publishRunToken) return;

  // Step 2: Final commit (mirrors Wanaka Studio main canCancelPublishStage: locked during final commit)
  pubStageTitle.textContent = t('pub.stage2');
  pubAbortBtn.disabled = true;
  updatePublishChecklist(2);
  await wait(500);
  if (runId !== publishRunToken) return;

  updatePublishChecklist(3);
  pubForm.shareUrl = readyBundle?.published?.shareUrl || `https://wanaka.app/play/${makeSlug(pubForm.gameName)}`;

  // Persist published status onto readyBundle so Playtest Overlay & Ready Card stay in sync!
  if (readyBundle) {
    readyBundle.published = {
      isPublic: pubForm.isPublic,
      shareUrl: pubForm.shareUrl,
      genre: pubForm.genre,
      orientation: pubForm.orientation,
      submitMobile: pubForm.isPublic && pubForm.submitMobile,
    };
    renderUploadReadyCard();
  }

  // Populate Published Success Sheet with consistently localized tags
  pubSuccessHeading.textContent =
    pubForm.isPublic && pubForm.submitMobile
      ? t('pub.successReviewTitle')
      : t('pub.successTitle');
  pubSuccessCover.src = pubForm.coverDataUrl;
  pubSuccessName.textContent = pubForm.gameName.trim();
  pubSuccessDesc.textContent = pubForm.description.trim();
  pubShareUrl.textContent = pubForm.shareUrl;
  pubCopyShareBtn.textContent = t('pub.copyLink');

  pubSuccessTags.innerHTML = '';
  const tags = [
    genreLabel(pubForm.genre),
    pubForm.isPublic ? t('pub.visPublic') : t('pub.visPrivate'),
    orientLabel(pubForm.orientation),
  ];
  for (const label of tags) {
    const span = document.createElement('span');
    span.className = 'pub-tag';
    span.textContent = label;
    pubSuccessTags.appendChild(span);
  }

  setPublishPhase('success');
});

pubAbortBtn?.addEventListener('click', () => {
  publishRunToken++;
  setPublishPhase('form');
});

pubCopyShareBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(pubForm.shareUrl);
    pubCopyShareBtn.textContent = t('cta.copied');
    setTimeout(() => {
      pubCopyShareBtn.textContent = t('pub.copyLink');
    }, 1600);
  } catch {}
});

document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  if (!previewOverlay.hidden) {
    closeGamePreview(previewReturnTarget === 'publish');
  } else if (!pubOverlay.hidden && pubProgressPhase.hidden) {
    closePublishModal();
  }
});

/* ==========================================================================
   6. Tabs, Copy, Upload ZIP Pipeline & Paste Link Pipeline
   ========================================================================== */
methodTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentMethod = btn.dataset.methodTab;
    if (currentMethod !== 'upload' && uploadState === 'checking') {
      uploadRunToken++;
      uploadState = 'idle';
    }
    renderHeroStage(false);
  });
});

systemTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentSystem = btn.dataset.systemTab;
    renderHeroStage(false);
  });
});

copyBtn?.addEventListener('click', async () => {
  const text = copyCode.textContent || '';
  try {
    await navigator.clipboard.writeText(text);
    copyLabel.textContent = t('cta.copied');
    setStageStatus('cta.copied', [], false);
    setTimeout(() => renderHeroStage(false), 1800);
  } catch {
    setStageStatus('cta.copyFail', [], true);
  }
});

async function handleZipFile(file) {
  if (!file) return;
  const runId = ++uploadRunToken;
  setStageStatus(null);
  revokeReadyBundle();

  if (!file.name.toLowerCase().endsWith('.zip')) {
    uploadState = 'error';
    uploadErrorData = { kind: 'not-zip', fileName: file.name };
    renderHeroStage(false);
    return;
  }

  uploadState = 'checking';
  uploadErrorData = null;
  if (checkingFilename) checkingFilename.textContent = file.name;
  setCheckingProgress(18, 'upload.checkingFiles');
  renderHeroStage(false);

  const [inspection] = await Promise.all([inspectZipFile(file), wait(300)]);
  if (runId !== uploadRunToken) return;

  setCheckingProgress(64, 'upload.checkingFiles');
  await wait(220);
  if (runId !== uploadRunToken) return;

  if (inspection.status !== 'ok') {
    uploadState = 'error';
    uploadErrorData = {
      kind: inspection.status,
      fileName: file.name,
      folderName: inspection.folderName,
      sampleFiles: inspection.sampleFiles,
      fileCount: inspection.fileCount,
    };
    renderHeroStage(false);
    return;
  }

  setCheckingProgress(90, 'upload.foundIndex');
  try {
    const playable = await buildPlayablePreviewFromZip(inspection);
    if (runId !== uploadRunToken) {
      playable.revokeAll();
      return;
    }
    setCheckingProgress(100, 'upload.foundIndex');
    await wait(160);
    if (runId !== uploadRunToken) {
      playable.revokeAll();
      return;
    }

    const fallbackTitle = file.name.replace(/\.zip$/i, '');
    const detectedTitle = (playable.detectedTitle || fallbackTitle).slice(0, 50);

    readyBundle = {
      type: 'zip',
      fileName: file.name,
      title: detectedTitle,
      fileCount: inspection.fileCount,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      frameUrl: playable.entryUrl,
      cleanup: playable.revokeAll,
    };

    // Enter Ready Decision Card: user decides whether to Playtest first OR Direct Publish!
    uploadState = 'ready';
    if (zipInput) zipInput.value = '';
    renderHeroStage(false);
  } catch {
    if (runId !== uploadRunToken) return;
    uploadState = 'error';
    uploadErrorData = { kind: 'invalid', fileName: file.name };
    renderHeroStage(false);
  }
}

chooseZipBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  zipInput?.click();
});

retryZipBtn?.addEventListener('click', () => {
  if (zipInput) zipInput.value = '';
  zipInput?.click();
});

readyResetBtn?.addEventListener('click', () => {
  resetUploadToIdle();
  zipInput?.click();
});

readyPlayBtn?.addEventListener('click', () => openGamePreview('upload'));
readyPublishBtn?.addEventListener('click', openPublishModal);

cancelUploadBtn?.addEventListener('click', resetUploadToIdle);
uploadErrorClose?.addEventListener('click', resetUploadToIdle);

uploadBlock?.addEventListener('click', (e) => {
  if (e.target.closest('button')) return;
  zipInput?.click();
});

zipInput?.addEventListener('change', () => {
  if (zipInput.files?.[0]) handleZipFile(zipInput.files[0]);
});

// Allow dragging a replacement ZIP directly onto dropzone, error card, or ready card
[uploadBlock, uploadErrorCard, uploadReadyCard].forEach((zone) => {
  if (!zone) return;
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('is-dragover');
  });
  zone.addEventListener('dragleave', () => {
    zone.classList.remove('is-dragover');
  });
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleZipFile(file);
  });
});

/* Paste Link Form: Supports BOTH Playtest AND Direct Publish */
function createUrlBundleFromInput() {
  const parsed = parseValidHttpUrl(urlInput?.value || '');
  if (!parsed) {
    setStageStatus('link.invalid', [], true);
    return null;
  }
  setStageStatus(null);
  if (!readyBundle || readyBundle.type !== 'url' || readyBundle.url !== parsed.href) {
    revokeReadyBundle();
    readyBundle = {
      type: 'url',
      fileName: parsed.hostname,
      title: parsed.hostname,
      host: parsed.hostname,
      url: parsed.href,
      frameUrl: parsed.href,
    };
  }
  return readyBundle;
}

linkDirectPublishBtn?.addEventListener('click', () => {
  if (createUrlBundleFromInput()) openPublishModal();
});
urlInput?.addEventListener('input', () => {
  setStageStatus(null);
  renderLinkBarState();
});

clearLinkBtn?.addEventListener('click', () => {
  if (urlInput) urlInput.value = '';
  setStageStatus(null);
  renderLinkBarState();
  urlInput?.focus();
});

linkBlock?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const current = (urlInput.value || '').trim();

  if (!current) {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) {
        urlInput.value = clip;
        const parsed = parseValidHttpUrl(clip);
        renderLinkBarState();
        if (!parsed) setStageStatus('link.invalid', [], true);
        else setStageStatus(null);
      } else {
        setStageStatus('link.emptyClipboard', [], false);
        urlInput.focus();
      }
    } catch {
      setStageStatus('link.emptyClipboard', [], false);
      urlInput.focus();
    }
    return;
  }

  if (createUrlBundleFromInput()) {
    openGamePreview('upload');
  }
});

/* ==========================================================================
   7. Language Switcher Menu (Modern Web Guidance Popover + Fallbacks)
   ========================================================================== */
const langTrigger = document.getElementById('lang-trigger');
const langPopover = document.getElementById('lang-popover');
const langLabel = document.getElementById('lang-label');
const langItems = langPopover ? [...langPopover.querySelectorAll('.lang-item')] : [];

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

function positionLangPopoverFallback() {
  if (!langTrigger || !langPopover || CSS.supports('position-area: block-end')) return;
  const r = langTrigger.getBoundingClientRect();
  const menuW = langPopover.offsetWidth || 224;
  const left = Math.max(12, Math.min(window.innerWidth - menuW - 12, r.right - menuW));
  langPopover.style.left = `${left}px`;
  langPopover.style.top = `${r.bottom + 8}px`;
}

if (!Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement') && langTrigger && langPopover) {
  langTrigger.addEventListener('click', () => {
    if (typeof langPopover.togglePopover === 'function') {
      langPopover.togglePopover();
    } else {
      langPopover.classList.toggle(':popover-open');
      const open = langPopover.classList.contains(':popover-open');
      langTrigger.setAttribute('aria-expanded', String(open));
      if (open) positionLangPopoverFallback();
    }
  });
}

langPopover?.addEventListener('toggle', (ev) => {
  const isOpen = ev.newState === 'open';
  langTrigger?.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) positionLangPopoverFallback();
});

if (!('focusGroup' in HTMLElement.prototype) && langPopover) {
  const group = langPopover.querySelector('[focusgroup~="menu"]');
  if (group) {
    group.setAttribute('role', 'menu');
    group.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const current = langItems.indexOf(document.activeElement);
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? langItems.length - 1
            : ((current < 0 ? 0 : current) + (event.key === 'ArrowUp' ? -1 : 1) + langItems.length) % langItems.length;
      event.preventDefault();
      langItems[next]?.focus({ preventScroll: true });
    });
  }
}

function applyLanguage(langCode) {
  if (!I18N[langCode]) return;
  currentLang = langCode;
  document.documentElement.lang = langCode;
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const translated = t(key);
    if (typeof translated === 'string') {
      el.textContent = translated;
    }
  });

  if (urlInput) {
    urlInput.placeholder = t('link.placeholder');
    urlInput.setAttribute('aria-label', t('link.placeholder'));
  }
  if (pubNameInput) pubNameInput.placeholder = t('pub.namePlaceholder');
  if (pubDescInput) pubDescInput.placeholder = t('pub.descPlaceholder');
  if (pubInstrInput) pubInstrInput.placeholder = t('pub.instrPlaceholder');

  const faqGuideImg = document.querySelector('.faq-guide');
  if (faqGuideImg) {
    faqGuideImg.alt = langCode === 'en' ? 'Wana FAQ pixel detective cat' : 'Wana FAQ 像素侦探猫';
  }
  const paused = heroBgEl?.dataset.paused === 'true';
  motionBtn?.setAttribute('aria-label', paused ? t('motion.play') : t('motion.pause'));

  renderHeroStage(true);
  renderPreviewOverlayText();
  if (!pubOverlay.hidden) syncPublishFormUI();
}

langItems.forEach((item) => {
  item.addEventListener('click', () => {
    langItems.forEach((el) => el.setAttribute('aria-checked', 'false'));
    item.setAttribute('aria-checked', 'true');
    if (langLabel) langLabel.textContent = item.dataset.langName;
    applyLanguage(item.dataset.lang);
    if (typeof langPopover.hidePopover === 'function') {
      try { langPopover.hidePopover(); } catch {}
    } else {
      langPopover.classList.remove(':popover-open');
    }
    langTrigger?.setAttribute('aria-expanded', 'false');
  });
});

/* ==========================================================================
   8. Exclusive Native <details> Accordion Fallback (Modern Web Guidance)
   ========================================================================== */
if (!Object.hasOwn(HTMLDetailsElement.prototype, 'name')) {
  document.addEventListener(
    'toggle',
    (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute('name')) return;
      const name = CSS.escape(details.getAttribute('name'));
      document.querySelectorAll(`details[name="${name}"]`).forEach((other) => {
        if (other !== details) other.open = false;
      });
    },
    { capture: true }
  );
}

/* Initialize UI */
renderHeroStage();
