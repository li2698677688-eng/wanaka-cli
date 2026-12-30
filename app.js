import { mountTerminalWorld } from './terminal-world.js';
import { inspectZipFile, buildPlayablePreviewFromZip } from './zip-inspector.js';

/* ==========================================================================
   1. Multi-Language Dictionary (Real Wanaka CLI Terminology + Concise EN)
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
    'upload.foundIndex': '找到启动文件 index.html，正在准备试玩环境…',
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
    'link.hostWeb': (host) => `游戏保留在原站 ${host}，点击右侧直接预览试玩。`,
    'link.hostZip': (host) => `检测到 ${host} 的 ZIP 直链，点击右侧进入预览。`,
    'link.tip': '支持公开 H5 网页试玩地址或直链 .zip 压缩包 · 点击右侧按钮读取剪贴板',
    'link.invalid': '请输入有效的 http:// 或 https:// 链接',
    'link.emptyClipboard': '剪贴板为空，请直接在此输入或粘贴游戏链接',
    'preview.back': '返回上传页',
    'preview.private': '仅自己可见',
    'preview.ready': '本地试玩预览',
    'preview.readyUrl': '在线网页预览',
    'preview.openExt': '在新标签页打开',
    'preview.replace': '更换文件',
    'preview.replaceLink': '更换链接',
    'preview.noteZip': (name, count) => `已本地解压 ${name}（共 ${count} 个文件），仅供当前浏览器预览试玩。`,
    'preview.noteUrl': (host) => `正在加载来自 ${host} 的游戏页面。若目标站点限制内嵌，可点击右上角「在新标签页打开」。`,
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

  /* Concise, punchy native English — real Wanaka CLI terminology */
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
    'upload.foundIndex': 'Found index.html — preparing live preview…',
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
    'preview.private': 'Private',
    'preview.ready': 'Local preview',
    'preview.readyUrl': 'Web preview',
    'preview.openExt': 'Open in new tab',
    'preview.replace': 'Replace ZIP',
    'preview.replaceLink': 'Change link',
    'preview.noteZip': (name, count) => `Unpacked ${name} locally (${count} files) for instant browser playtest.`,
    'preview.noteUrl': (host) => `Loading game from ${host}. If embedding is blocked by the host, use "Open in new tab".`,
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

  'zh-TW': {
    pageTitle: 'Wanaka CLI — 將你的遊戲接入 Wanaka，用 Wanaka 發佈你的遊戲',
    'hero.title1': '將你的遊戲接入Wanaka',
    'hero.title2': '用Wanaka發佈你的遊戲',
    'tabs.agent': '透過你的 Agent 安裝',
    'tabs.manual': '手動安裝',
    'tabs.upload': '上傳本地檔案',
    'tabs.link': '貼上連結',
    'snippet.agent': '幫我執行 curl -fsSL https://get.wanaka.app/install.sh | bash 安裝 Wanaka CLI，執行 wanaka skill install --all 配置配套 skill，驗證安裝成功後引導我執行 wanaka login 登入。',
    'cta.copyPrompt': '複製提示詞',
    'cta.copyCmd': '複製指令',
    'cta.copied': '已複製',
    'cta.copyFail': '複製失敗，請手動選取複製',
    'upload.title': '拖入你的遊戲 ZIP 到這裡',
    'upload.sub': 'ZIP 根目錄需包含 index.html，支援本地 H5 遊戲包直接預覽試玩。',
    'upload.cta': '選擇 ZIP',
    'upload.cancel': '取消',
    'upload.retry': '重新選擇 ZIP',
    'upload.checkingFiles': '正在檢查遊戲檔案…',
    'upload.foundIndex': '找到啟動檔案 index.html，正在準備試玩環境…',
    'upload.errNotZipTitle': '檔案格式不正確',
    'upload.errNotZipDesc': '請上傳標準 .zip 格式的 H5 遊戲壓縮包，並確保根目錄包含 index.html。',
    'upload.errNestedTitle': '找不到啟動檔案',
    'upload.errNestedDesc': (folder) => `啟動檔案多套了一層資料夾，請打開 ${folder}，選取裡面的檔案重新壓縮。`,
    'upload.errMissingTitle': '找不到啟動檔案 index.html',
    'upload.errMissingDesc': (name, count, sample) =>
      count > 0
        ? `壓縮包 ${name} 中未找到 index.html（共偵測到 ${count} 個檔案，如 ${sample}）。請打包包含 index.html 的 H5 遊戲根目錄後重新上傳。`
        : `壓縮包 ${name} 為空或未偵測到 index.html，請確認後重新壓縮上傳。`,
    'upload.errInvalidTitle': '無法讀取該壓縮包',
    'upload.errInvalidDesc': (name) => `${name} 不是有效的 ZIP 壓縮包或檔案已損壞，請重新打包後上傳。`,
    'link.placeholder': 'https://...',
    'link.cta': '貼上連結',
    'link.previewCta': '預覽試玩',
    'link.hostWeb': (host) => `遊戲保留在原站 ${host}，點擊右側直接預覽試玩。`,
    'link.hostZip': (host) => `偵測到 ${host} 的 ZIP 直鏈，點擊右側進入預覽。`,
    'link.tip': '支援公開 H5 試玩網址或直鏈 .zip 壓縮包 · 點擊右側按鈕讀取剪貼簿',
    'link.invalid': '請輸入有效的 http:// 或 https:// 連結',
    'link.emptyClipboard': '剪貼簿為空，請直接貼上遊戲連結',
    'preview.back': '返回上傳頁',
    'preview.private': '僅自己可見',
    'preview.ready': '本地試玩預覽',
    'preview.readyUrl': '線上網頁預覽',
    'preview.openExt': '在新分頁開啟',
    'preview.replace': '更換檔案',
    'preview.replaceLink': '更換連結',
    'preview.noteZip': (name, count) => `已本地解壓 ${name}（共 ${count} 個檔案），僅供目前瀏覽器預覽試玩。`,
    'preview.noteUrl': (host) => `正在載入來自 ${host} 的遊戲頁面。若原站限制內嵌，可點右上角「在新分頁開啟」。`,
    'agents.title': '和你常用的 Agent 一起工作',
    'caps.title': '從終端機到可玩的遊戲',
    'caps.c1.title': '模板與資產庫',
    'caps.c1.desc': '搜尋並復用現成遊戲模板，直接取得 2D 精靈、3D 模型與音訊等即用資產，不必從零開始。',
    'caps.c2.title': '即時引擎規範',
    'caps.c2.desc': '即時查詢 Wanaka 引擎的行為、物件、特效、品類配方與腳本 API，讓 Agent 寫對每一行邏輯。',
    'caps.c3.title': '雲端專案與發佈',
    'caps.c3.desc': '建立或複製雲端專案，推送本地變更，一鍵在 Wanaka Studio 開啟除錯或生成試玩連結。',
    'workflow.title': '從一個想法，到一個可玩的遊戲',
    'workflow.s1.title': '登入並建立專案',
    'workflow.s1.desc': '在瀏覽器完成裝置碼授權，搜尋合適模板並拉取雲端專案到本地。',
    'workflow.s2.title': '查引擎與素材做遊戲',
    'workflow.s2.desc': '讓 Agent 查詢最新引擎行為與腳本 API，需要素材時直接從資產庫檢索下載。',
    'workflow.s3.title': '部署並在 Studio 開啟',
    'workflow.s3.desc': '將本地修改推送到雲端專案，生成預覽試玩連結或在 Wanaka Studio 即時除錯。',
    'workflow.cont.title': '持續打磨同一個專案',
    'workflow.cont.desc': '隨時在任意終端或新的 Agent 工作階段透過 .wanaka/project.json 或 project list 找回專案並接續迭代。',
    'faq.eyebrow': '支援與說明',
    'faq.title': '你可能想知道',
    'faq.helpPrefix': '需要協助？',
    'faq.helpLink': '加入我們的 Discord 頻道',
    'faq.helpSuffix': '提問交流。',
    'faq.q1': '需要額外配置 Node.js 或 MCP 服務嗎？',
    'faq.a1': '不需要。安裝腳本會下載原生 wanaka CLI 並校驗 SHA-256，執行 wanaka login 即可登入，無需手動配置 MCP 服務。',
    'faq.q2': 'Agent 怎麼知道 Wanaka 引擎與 CLI 能力？',
    'faq.a2': '執行 wanaka skill install --all 會自動配置配套 Skill；開發中可隨時用 wanaka engine 取得最新引擎 Schema。',
    'faq.q3': '除了 CLI，還可以怎麼把遊戲接入 Wanaka？',
    'faq.a3': '除了用 wanaka project deploy 推送專案外，也可直接上傳根目錄含 index.html 的 H5 ZIP 包，或貼上公開試玩連結。',
    'faq.q4': '如何升級 CLI 並同步 Skill？怎麼找回既有專案？',
    'faq.a4': '執行 wanaka upgrade 即可同步升級 CLI 與所有已安裝 Skill；隨時用 wanaka project list 與 project open 開啟專案。',
    'footer.statement': '與 AI 協作者一起打造可玩的遊戲世界、機制、場景與角色。',
    'footer.tagline': 'AI 原生 3D 遊戲引擎、創作工具與可玩世界。',
    'footer.supportLabel': '支援',
    'footer.col1': '產品與能力',
    'footer.col2': '開發者指南',
    'footer.col3': '社群與探索',
    'footer.l1': 'Wanaka Studio',
    'footer.l2': 'Wanaka CLI',
    'footer.l3': 'AI 遊戲開發',
    'footer.l4': '遊戲模板庫',
    'footer.l5': '2D / 3D 資產庫',
    'footer.l6': '即時引擎規範',
    'footer.l7': '方案與定價',
    'footer.l8': '登入 Studio',
    'footer.l10': '安裝 Wanaka CLI',
    'footer.l11': '核心能力概覽',
    'footer.l12': '快速開始流程',
    'footer.l13': '常見問題 FAQ',
    'footer.l14': 'Wanaka 官網',
    'footer.l15': '探索遊戲社群',
    'footer.l16': 'Discord 社群',
    'footer.l17': 'Product Hunt',
    'footer.l18': 'YouTube 頻道',
    'footer.meta': '歡迎創意 AI 遊戲專案。',
    'footer.copyright': '© 2026 Wanaka Studio Limited. 保留所有權利。',
    'footer.legal1': '服務條款',
    'footer.legal2': '隱私政策',
    'footer.legal3': '退款政策',
    'footer.legal4': 'Wanaka Games 隱私政策',
    'motion.pause': '暫停背景動畫',
    'motion.play': '繼續播放背景動畫',
  },

  ja: {
    pageTitle: 'Wanaka CLI — ゲームを Wanaka に接続し、そのまま公開',
    'hero.title1': 'ゲームを Wanaka に接続',
    'hero.title2': 'Wanaka でゲームを公開',
    'tabs.agent': 'Agent で導入',
    'tabs.manual': '手動導入',
    'tabs.upload': 'ZIP をアップロード',
    'tabs.link': 'リンクを貼る',
    'snippet.agent': 'curl -fsSL https://get.wanaka.app/install.sh | bash で Wanaka CLI を導入し、wanaka skill install --all を実行後、wanaka login の認証を案内してください。',
    'cta.copyPrompt': 'プロンプトをコピー',
    'cta.copyCmd': 'コピー',
    'cta.copied': 'コピー済み',
    'cta.copyFail': 'コピーできませんでした',
    'upload.title': 'ゲームの ZIP をここにドロップ',
    'upload.sub': 'ルートに index.html を含めると即座にプレビューできます。',
    'upload.cta': 'ZIP を選択',
    'upload.cancel': 'キャンセル',
    'upload.retry': 'ZIP を選び直す',
    'upload.checkingFiles': 'ゲームファイルを確認中…',
    'upload.foundIndex': 'index.html を検出 · プレビューを準備中…',
    'upload.errNotZipTitle': '対応していない形式です',
    'upload.errNotZipDesc': 'ルートに index.html を含む .zip 形式の H5 ゲームを選択してください。',
    'upload.errNestedTitle': '起動ファイルが見つかりません',
    'upload.errNestedDesc': (folder) => `${folder} フォルダを開き、中のファイルを直接 ZIP に圧縮し直してください。`,
    'upload.errMissingTitle': 'index.html が見つかりません',
    'upload.errMissingDesc': (name, count, sample) =>
      count > 0
        ? `${name} 内に index.html がありません（${count} 件検出、例: ${sample}）。H5 ゲームのルートを圧縮して再試行してください。`
        : `${name} が空か index.html が含まれていません。`,
    'upload.errInvalidTitle': 'ZIP を読み込めませんでした',
    'upload.errInvalidDesc': (name) => `${name} は有効な ZIP アーカイブではないか破損しています。`,
    'link.placeholder': 'https://...',
    'link.cta': 'リンクを貼る',
    'link.previewCta': 'プレビュー',
    'link.hostWeb': (host) => `ゲームは ${host} に残ります。`,
    'link.hostZip': (host) => `${host} の ZIP リンクを検出しました。`,
    'link.tip': '公開 H5 URL または直リンク .zip に対応 · ボタンでクリップボードを読み込み',
    'link.invalid': '有効な http:// または https:// URL を入力してください',
    'link.emptyClipboard': 'クリップボードが空です。URL を貼り付けてください',
    'preview.back': 'アップロードに戻る',
    'preview.private': '自分のみ公開',
    'preview.ready': 'ローカルプレビュー',
    'preview.readyUrl': 'Web プレビュー',
    'preview.openExt': '新しいタブで開く',
    'preview.replace': 'ファイルを変更',
    'preview.replaceLink': 'リンクを変更',
    'preview.noteZip': (name, count) => `${name}（${count} ファイル）をブラウザ内で展開してプレビューしています。`,
    'preview.noteUrl': (host) => `${host} のゲームを表示中。埋め込み制限がある場合は右上の「新しいタブで開く」をご利用ください。`,
    'agents.title': 'お気に入りの Agent と連携',
    'caps.title': 'ターミナルから遊べるゲームへ',
    'caps.c1.title': 'テンプレート & アセット',
    'caps.c1.desc': '既存テンプレートや 2D スプライト・3D モデル・音声アセットを検索して即再利用。',
    'caps.c2.title': 'リアルタイムエンジン仕様',
    'caps.c2.desc': 'ビヘイビア・オブジェクト・エフェクト・API を最新スキーマから取得し正確に実装。',
    'caps.c3.title': 'クラウドプロジェクト & 公開',
    'caps.c3.desc': '作成・クローン・デプロイから Wanaka Studio での確認と試遊リンク発行まで完結。',
    'workflow.title': 'アイデアから遊べるゲームへ',
    'workflow.s1.title': 'ログイン & 作成',
    'workflow.s1.desc': 'ブラウザでデバイス認証し、テンプレートからプロジェクトを作成。',
    'workflow.s2.title': 'エンジン参照 & 素材取得',
    'workflow.s2.desc': 'Agent が最新エンジン仕様とアセットカタログを参照して開発。',
    'workflow.s3.title': 'デプロイ & Studio で確認',
    'workflow.s3.desc': 'ローカル変更をクラウドへ反映し、プレビュー発行や Studio で編集。',
    'workflow.cont.title': '同じプロジェクトを継続開発',
    'workflow.cont.desc': '.wanaka/project.json や project list / clone で別セッションからもすぐに開発を再開。',
    'faq.eyebrow': 'サポート & FAQ',
    'faq.title': 'よくある質問',
    'faq.helpPrefix': 'お困りですか？',
    'faq.helpLink': 'Discord チャンネルへ参加',
    'faq.helpSuffix': 'して質問できます。',
    'faq.q1': 'Node.js や MCP は必要ですか？',
    'faq.a1': '不要です。検証済みネイティブバイナリを導入し、wanaka login ですぐ利用できます。',
    'faq.q2': 'Agent は Wanaka の仕様をどう認識しますか？',
    'faq.a2': 'wanaka skill install --all で自動設定でき、wanaka engine から最新スキーマを都度参照します。',
    'faq.q3': 'CLI 以外の接続方法はありますか？',
    'faq.a3': 'wanaka project deploy に加え、index.html を含む H5 ZIP のアップロードや公開 URL 貼り付けにも対応します。',
    'faq.q4': 'CLI の更新と既存プロジェクトの確認方法は？',
    'faq.a4': 'wanaka upgrade で CLI と Skill を一括更新でき、wanaka project list / open でいつでも確認できます。',
    'footer.statement': 'AI と共に遊べる世界・メカニクス・キャラクターを創ろう。',
    'footer.tagline': 'AI ネイティブ 3D ゲームエンジンとクリエイションプラットフォーム。',
    'footer.supportLabel': 'サポート',
    'footer.col1': 'プロダクト',
    'footer.col2': '開発者ガイド',
    'footer.col3': 'コミュニティ',
    'footer.l1': 'Wanaka Studio',
    'footer.l2': 'Wanaka CLI',
    'footer.l3': 'AI ゲーム開発',
    'footer.l4': 'テンプレート',
    'footer.l5': '2D / 3D アセット',
    'footer.l6': 'エンジン仕様',
    'footer.l7': '料金プラン',
    'footer.l8': 'Studio ログイン',
    'footer.l10': 'CLI インストール',
    'footer.l11': '主な機能',
    'footer.l12': 'クイックスタート',
    'footer.l13': 'よくある質問',
    'footer.l14': 'Wanaka 公式',
    'footer.l15': 'ゲームを探す',
    'footer.l16': 'Discord',
    'footer.l17': 'Product Hunt',
    'footer.l18': 'YouTube',
    'footer.meta': 'クリエイティブな AI ゲームを歓迎します。',
    'footer.copyright': '© 2026 Wanaka Studio Limited. All rights reserved.',
    'footer.legal1': '利用規約',
    'footer.legal2': 'プライバシーポリシー',
    'footer.legal3': '返金ポリシー',
    'footer.legal4': 'Wanaka Games プライバシー',
    'motion.pause': '背景アニメーションを一時停止',
    'motion.play': '背景アニメーションを再生',
  },
};

/* Real Wanaka CLI install commands verified from https://get.wanaka.app/install.sh */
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
   3. 4-Mode Hero Switcher + Real ZIP Inspection + Full-Screen Game Preview
   ========================================================================== */
const methodTabs = document.querySelectorAll('[data-method-tab]');
const systemTabsWrap = document.getElementById('system-tabs');
const systemTabs = document.querySelectorAll('[data-system-tab]');
const copyBlock = document.getElementById('copy-block');
const copyCode = document.getElementById('copy-code');
const copyBtn = document.getElementById('copy-btn');
const copyLabel = document.getElementById('copy-label');

// Upload states: 'idle' | 'checking' | 'error'
const uploadBlock = document.getElementById('upload-block');
const uploadChecking = document.getElementById('upload-checking');
const uploadErrorCard = document.getElementById('upload-error-card');
const zipInput = document.getElementById('zip-file-input');
const chooseZipBtn = document.getElementById('choose-zip-btn');
const checkingFilename = document.getElementById('checking-filename');
const checkingPercent = document.getElementById('checking-percent');
const checkingStatus = document.getElementById('checking-status');
const checkingProgressbar = document.getElementById('checking-progressbar');
const checkingProgressFill = document.getElementById('checking-progress-fill');
const cancelUploadBtn = document.getElementById('cancel-upload-btn');
const uploadErrorTitle = document.getElementById('upload-error-title');
const uploadErrorDesc = document.getElementById('upload-error-desc');
const uploadErrorBadPath = document.getElementById('upload-error-bad-path');
const uploadErrorClose = document.getElementById('upload-error-close');
const retryZipBtn = document.getElementById('retry-zip-btn');

// Paste Link elements
const linkBlock = document.getElementById('link-block');
const urlInput = document.getElementById('game-url-input');
const linkHostCaption = document.getElementById('link-host-caption');
const clearLinkBtn = document.getElementById('clear-link-btn');
const pasteLinkLabel = document.getElementById('paste-link-label');
const pasteLinkIcon = document.getElementById('paste-link-icon');

const stageStatus = document.getElementById('stage-status');
const linkTipRow = document.getElementById('link-tip-row');

// Full-Screen Preview Overlay
const previewOverlay = document.getElementById('game-preview-overlay');
const previewBackBtn = document.getElementById('preview-back-btn');
const previewGameName = document.getElementById('preview-game-name');
const previewStatusText = document.getElementById('preview-status-text');
const previewOpenExt = document.getElementById('preview-open-ext');
const previewReplaceBtn = document.getElementById('preview-replace-btn');
const previewFrame = document.getElementById('game-preview-frame');
const previewStageNote = document.getElementById('preview-stage-note');

let activeStatus = null; // { key, args, isError }
let uploadState = 'idle'; // 'idle' | 'checking' | 'error'
let uploadErrorData = null; // { kind, fileName, folderName, sampleFiles, fileCount }
let uploadRunToken = 0;
let activePreviewCleanup = null; // () => void
let activePreviewMode = null; // { type: 'zip'|'url', name, count, host, url }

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
    if (pasteLinkLabel) pasteLinkLabel.textContent = t('link.previewCta');
    if (pasteLinkIcon) pasteLinkIcon.style.display = 'none';
  } else {
    linkBlock?.classList.remove('has-valid-url');
    if (linkHostCaption) {
      linkHostCaption.textContent = '';
      linkHostCaption.hidden = true;
    }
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
  uploadErrorCard.hidden = !(isUpload && uploadState === 'error');
  if (isUpload && uploadState === 'error') {
    renderUploadErrorCard();
  }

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
  if (zipInput) zipInput.value = '';
  renderHeroStage(false);
}

/* Full-Screen Game Preview Controls */
function renderPreviewOverlayText() {
  if (!activePreviewMode) return;
  if (activePreviewMode.type === 'zip') {
    previewStatusText.textContent = t('preview.ready');
    previewReplaceBtn.textContent = t('preview.replace');
    previewOpenExt.hidden = true;
    previewStageNote.textContent = t('preview.noteZip', activePreviewMode.name, activePreviewMode.count);
  } else {
    previewStatusText.textContent = t('preview.readyUrl');
    previewReplaceBtn.textContent = t('preview.replaceLink');
    previewOpenExt.href = activePreviewMode.url;
    previewOpenExt.hidden = false;
    previewStageNote.textContent = t('preview.noteUrl', activePreviewMode.host);
  }
}

function openGamePreview(config) {
  if (activePreviewCleanup) {
    activePreviewCleanup();
    activePreviewCleanup = null;
  }
  activePreviewCleanup = config.cleanup || null;
  activePreviewMode = config;

  previewGameName.textContent = config.title;
  renderPreviewOverlayText();
  previewFrame.src = config.frameUrl;
  previewOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  previewBackBtn?.focus();
}

function closeGamePreview() {
  if (previewOverlay.hidden) return;
  previewOverlay.hidden = true;
  document.body.style.overflow = '';
  previewFrame.src = 'about:blank';
  if (activePreviewCleanup) {
    activePreviewCleanup();
    activePreviewCleanup = null;
  }
  activePreviewMode = null;
}

previewBackBtn?.addEventListener('click', () => {
  closeGamePreview();
  if (currentMethod === 'upload') resetUploadToIdle();
});

previewReplaceBtn?.addEventListener('click', () => {
  const wasZip = activePreviewMode?.type === 'zip';
  closeGamePreview();
  if (wasZip) {
    resetUploadToIdle();
    zipInput?.click();
  } else {
    urlInput?.focus();
    urlInput?.select();
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && !previewOverlay.hidden) {
    closeGamePreview();
    if (currentMethod === 'upload') resetUploadToIdle();
  }
});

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

/* Upload Local ZIP: Real Byte-Level Inspection -> Checking Bar -> Error Card OR Live Playable Preview */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function handleZipFile(file) {
  if (!file) return;
  const runId = ++uploadRunToken;
  setStageStatus(null);

  // Guard non-.zip extensions immediately into the structured diagnostic card
  if (!file.name.toLowerCase().endsWith('.zip')) {
    uploadState = 'error';
    uploadErrorData = { kind: 'not-zip', fileName: file.name };
    renderHeroStage(false);
    return;
  }

  // Enter in-place checking progress state (Figma 52989:1539)
  uploadState = 'checking';
  uploadErrorData = null;
  if (checkingFilename) checkingFilename.textContent = file.name;
  setCheckingProgress(18, 'upload.checkingFiles');
  renderHeroStage(false);

  // Parse real ZIP Central Directory + animate progress smoothly
  const [inspection] = await Promise.all([inspectZipFile(file), wait(320)]);
  if (runId !== uploadRunToken) return;

  setCheckingProgress(64, 'upload.checkingFiles');
  await wait(240);
  if (runId !== uploadRunToken) return;

  if (inspection.status !== 'ok') {
    uploadState = 'error';
    uploadErrorData = {
      kind: inspection.status, // 'nested' | 'missing' | 'invalid'
      fileName: file.name,
      folderName: inspection.folderName,
      sampleFiles: inspection.sampleFiles,
      fileCount: inspection.fileCount,
    };
    renderHeroStage(false);
    return;
  }

  // Root index.html verified! Unpack assets locally and enter Playable Preview (Figma 52981:649)
  setCheckingProgress(92, 'upload.foundIndex');
  try {
    const playable = await buildPlayablePreviewFromZip(inspection);
    if (runId !== uploadRunToken) {
      playable.revokeAll();
      return;
    }
    setCheckingProgress(100, 'upload.foundIndex');
    await wait(180);
    if (runId !== uploadRunToken) {
      playable.revokeAll();
      return;
    }

    const cleanTitle = file.name.replace(/\.zip$/i, '');
    uploadState = 'idle';
    if (zipInput) zipInput.value = '';
    renderHeroStage(false);

    openGamePreview({
      type: 'zip',
      title: cleanTitle,
      name: file.name,
      count: inspection.fileCount,
      frameUrl: playable.entryUrl,
      cleanup: playable.revokeAll,
    });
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

cancelUploadBtn?.addEventListener('click', resetUploadToIdle);
uploadErrorClose?.addEventListener('click', resetUploadToIdle);

uploadBlock?.addEventListener('click', (e) => {
  if (e.target.closest('button')) return;
  zipInput?.click();
});

zipInput?.addEventListener('change', () => {
  if (zipInput.files?.[0]) handleZipFile(zipInput.files[0]);
});

uploadBlock?.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadBlock.classList.add('is-dragover');
});

uploadBlock?.addEventListener('dragleave', () => {
  uploadBlock.classList.remove('is-dragover');
});

uploadBlock?.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadBlock.classList.remove('is-dragover');
  const file = e.dataTransfer?.files?.[0];
  if (file) handleZipFile(file);
});

/* Paste Link Form: Paste -> Host Caption + Preview CTA -> Full-Screen Preview */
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
        if (!parsed) {
          setStageStatus('link.invalid', [], true);
        } else {
          setStageStatus(null);
        }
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

  const parsed = parseValidHttpUrl(current);
  if (!parsed) {
    setStageStatus('link.invalid', [], true);
    return;
  }

  setStageStatus(null);
  openGamePreview({
    type: 'url',
    title: parsed.hostname,
    host: parsed.hostname,
    url: parsed.href,
    frameUrl: parsed.href,
  });
});

/* ==========================================================================
   4. Language Switcher Menu (Modern Web Guidance Popover + Fallbacks)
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
  const faqGuideImg = document.querySelector('.faq-guide');
  if (faqGuideImg) {
    faqGuideImg.alt = langCode === 'en' ? 'Wana FAQ pixel detective cat' : 'Wana FAQ 像素侦探猫';
  }
  const paused = heroBgEl?.dataset.paused === 'true';
  motionBtn?.setAttribute('aria-label', paused ? t('motion.play') : t('motion.pause'));

  renderHeroStage(true);
  renderPreviewOverlayText();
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
   5. Exclusive Native <details> Accordion Fallback (Modern Web Guidance)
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
