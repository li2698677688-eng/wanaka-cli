import { mountTerminalWorld } from './terminal-world.js';

/* ==========================================================================
   1. Multi-Language Dictionary (Concise Native English + Full zh-CN / zh-TW / ja)
   ========================================================================== */
const I18N = {
  'zh-CN': {
    pageTitle: 'Wanaka CLI — 用你熟悉的 Agent 做游戏，发布到 Wanaka',
    'hero.eyebrow': '让你的 Agent 接入 Wanaka',
    'hero.title1': '用你熟悉的 Agent 做游戏',
    'hero.title2': '发布到 Wanaka',
    'tabs.agent': '通过你的 Agent 安装',
    'tabs.manual': '手动安装',
    'tabs.upload': '上传本地文件',
    'tabs.link': '粘贴链接',
    'snippet.agent': '帮我按照 https://cdn.wanaka.fun/cli/install.md 安装 Wanaka CLI 和配套 skill。验证安装成功后，引导我登录账号。',
    'cta.copyPrompt': '复制提示词',
    'cta.copyCmd': '复制命令',
    'cta.copied': '已复制',
    'cta.copyFail': '复制失败，请手动选中复制',
    'upload.title': '拖入你的游戏 ZIP 到这里',
    'upload.sub': 'ZIP 根目录需包含 index.html，支持本地 H5 游戏包直接预览试玩。',
    'upload.cta': '选择 ZIP',
    'upload.ready': (name, kb) => `已加载 ${name} (${kb} KB) · 已通过本地检查，可随时预览发布`,
    'upload.invalid': '请上传 .zip 格式的 H5 游戏压缩包',
    'link.placeholder': '粘贴游戏网址或 ZIP 链接（https://...）',
    'link.sub': '网页链接保留在原站，仅 ZIP 文件会托管到 Wanaka。',
    'link.cta': '粘贴链接',
    'link.tip': '支持公开 H5 网页试玩地址或直链 .zip 压缩包 · 点击右侧按钮读取剪贴板',
    'link.okZip': '已识别 ZIP 压缩包链接 · 将托管至 Wanaka 并生成预览',
    'link.okUrl': '已识别在线试玩网址 · 原站保留并生成 Wanaka 预览',
    'link.invalid': '请输入有效的 http:// 或 https:// 链接',
    'link.emptyClipboard': '剪贴板为空，请直接在此粘贴游戏链接',
    'try.prompt': '手头没有现成游戏？',
    'try.cta': '试玩示例 Coast Racer',
    'agents.title': '和你常用的 Agent 一起工作',
    'caps.eyebrow': '一个 CLI，三项能力',
    'caps.title': '从终端到可玩的 Post',
    'caps.c1.title': '账号与 Credits',
    'caps.c1.desc': '安全登录，查看当前账号和剩余 Credits。',
    'caps.c2.title': '游戏素材',
    'caps.c2.desc': '生成、查找和下载图片、动画、音频等游戏素材。',
    'caps.c3.title': '游戏 Post',
    'caps.c3.desc': '上传 H5 成品和封面，创建 Post，选择电脑或手机平台，持续更新游戏。',
    'workflow.eyebrow': '开始使用',
    'workflow.title': '从一个想法，到一个可分享的游戏',
    'workflow.s1.title': '连接账号',
    'workflow.s1.desc': '在浏览器中完成授权，然后确认账号和 Credits。',
    'workflow.s2.title': '制作游戏',
    'workflow.s2.desc': '让 Agent 制作游戏，需要素材时查看可用的生成类型。',
    'workflow.s3.title': '发布到 Wanaka',
    'workflow.s3.desc': '准备好 H5 成品和封面，创建 Post，并选择游戏支持的设备。',
    'workflow.cont.title': '继续完善同一个游戏',
    'workflow.cont.desc': '更新已有 Post。另一个 Agent 任务可以通过 wanaka.json，或 post list 和 post get 找到游戏并继续操作。',
    'faq.eyebrow': '支持与说明',
    'faq.title': '你可能想知道',
    'faq.helpPrefix': '需要帮助？',
    'faq.helpLink': '加入我们的 Discord 频道',
    'faq.helpSuffix': '提问交流。',
    'faq.q1': '需要 Node.js 或 MCP 服务吗？',
    'faq.a1': '不需要。安装脚本会下载适合你系统的原生 CLI，无需 Node.js、Go 或 MCP 服务。',
    'faq.q2': 'Agent 怎么知道有哪些命令？',
    'faq.a2': '安装脚本会为检测到的 Agent 配置配套 skill。重启 Agent 或重新加载 skill 即可；之后安装了新的 Agent，可以运行 wanaka setup。',
    'faq.q3': '需要上传什么？',
    'faq.a3': '包含 index.html 的 H5 成品目录和封面图。创建时封面必填，更新时可选。不会上传源代码，这类 Post 不支持 Remix。',
    'faq.q4': '如何更新 CLI？发布后怎么查看状态？',
    'faq.a4': '运行 wanaka update 更新 CLI 和 skill。Post 的创建和更新会提交审核，可通过 post get 查看发布状态和审核结果。',
    'footer.statement': '与 AI 协作者一起构建可玩的游戏世界、机制、场景和角色。',
    'footer.tagline': 'AI 游戏世界、系统和可玩的想法。',
    'footer.supportLabel': '支持',
    'footer.col1': '游戏开发功能',
    'footer.col2': '学习',
    'footer.col3': '探索',
    'footer.l1': 'AI 游戏开发',
    'footer.l2': 'AI 游戏智能体',
    'footer.l3': 'AI 游戏制作器',
    'footer.l4': '文本生成游戏',
    'footer.l5': '游戏原型',
    'footer.l6': '游戏角色',
    'footer.l7': '视觉小说制作器',
    'footer.l8': '叙事游戏',
    'footer.l9': '游戏设计',
    'footer.l10': 'Wanaka V2 发布',
    'footer.l11': '功能概览',
    'footer.l12': '从对话到游戏',
    'footer.l13': 'Prompt 遵循指南',
    'footer.l14': '博客',
    'footer.l15': '战斗系统',
    'footer.l16': '游戏 UI 设计',
    'footer.l17': '游戏机制',
    'footer.l18': '关于我们',
    'footer.l19': '发现游戏',
    'footer.meta': '欢迎创意 AI 游戏项目。',
    'footer.copyright': '© 2026 Wanaka. 保留所有权利。',
    'footer.legal1': '使用条款',
    'footer.legal2': '隐私声明',
    'footer.legal3': '购买条款',
    'footer.legal4': '免责声明',
    'motion.pause': '暂停背景动画',
    'motion.play': '继续播放背景动画',
    'preview.coastTitle': 'Coast Racer · 试玩预览',
    'preview.coastDesc': '示例 H5 游戏包已就绪：根目录包含 index.html 与封面图，可直接通过 CLI 或 ZIP 上传发布至 Wanaka。',
    'preview.ok': '知道了',
  },

  /* Concise, punchy native English — tightened per user feedback */
  en: {
    pageTitle: 'Wanaka CLI — Build with your Agent, ship to Wanaka',
    'hero.eyebrow': 'Connect your Agent to Wanaka',
    'hero.title1': 'Build games with your Agent',
    'hero.title2': 'Ship to Wanaka',
    'tabs.agent': 'Agent Install',
    'tabs.manual': 'Manual',
    'tabs.upload': 'Upload ZIP',
    'tabs.link': 'Paste Link',
    'snippet.agent': 'Install Wanaka CLI and its skill from https://cdn.wanaka.fun/cli/install.md, verify it works, then help me sign in.',
    'cta.copyPrompt': 'Copy Prompt',
    'cta.copyCmd': 'Copy',
    'cta.copied': 'Copied',
    'cta.copyFail': 'Copy failed — select manually',
    'upload.title': 'Drop your game ZIP here',
    'upload.sub': 'Include index.html at root for instant H5 preview.',
    'upload.cta': 'Choose ZIP',
    'upload.ready': (name, kb) => `Loaded ${name} (${kb} KB) · Ready to preview & ship`,
    'upload.invalid': 'Please upload a .zip H5 game bundle',
    'link.placeholder': 'Paste a game URL or ZIP link',
    'link.sub': 'Web links stay hosted; ZIPs upload to Wanaka.',
    'link.cta': 'Paste Link',
    'link.tip': 'Public H5 URL or direct .zip · Click button to read clipboard',
    'link.okZip': 'ZIP URL detected · Ready to host on Wanaka',
    'link.okUrl': 'Game URL detected · Linked to original host',
    'link.invalid': 'Enter a valid http:// or https:// link',
    'link.emptyClipboard': 'Clipboard empty — paste a game link here',
    'try.prompt': 'No game handy?',
    'try.cta': 'Try Coast Racer',
    'agents.title': 'Works with your favorite Agents',
    'caps.eyebrow': 'ONE CLI, THREE TOOLS',
    'caps.title': 'From terminal to playable Post',
    'caps.c1.title': 'Account & Credits',
    'caps.c1.desc': 'Sign in securely and check your Credits balance.',
    'caps.c2.title': 'Game Assets',
    'caps.c2.desc': 'Generate, browse, and download art, animation & audio.',
    'caps.c3.title': 'Game Posts',
    'caps.c3.desc': 'Upload H5 builds, pick desktop or mobile, and ship updates.',
    'workflow.eyebrow': 'GET STARTED',
    'workflow.title': 'From idea to playable link',
    'workflow.s1.title': 'Sign in',
    'workflow.s1.desc': 'Authorize in browser and check Credits.',
    'workflow.s2.title': 'Build game',
    'workflow.s2.desc': 'Code with your Agent and generate assets.',
    'workflow.s3.title': 'Ship to Wanaka',
    'workflow.s3.desc': 'Upload your H5 build and cover to publish.',
    'workflow.cont.title': 'Keep iterating',
    'workflow.cont.desc': 'Update existing Posts anytime via wanaka.json, post list, or post get.',
    'faq.eyebrow': 'SUPPORT & FAQ',
    'faq.title': 'Common questions',
    'faq.helpPrefix': 'Need help? ',
    'faq.helpLink': 'Join our Discord',
    'faq.helpSuffix': '.',
    'faq.q1': 'Need Node.js or MCP?',
    'faq.a1': 'No. It installs a native binary—no Node.js, Go, or MCP required.',
    'faq.q2': 'How do Agents learn commands?',
    'faq.a2': 'The installer adds a matching skill automatically. Restart your Agent, or run wanaka setup later.',
    'faq.q3': 'What do I upload?',
    'faq.a3': 'An H5 folder with index.html plus a cover image. Source stays local; Remix is disabled.',
    'faq.q4': 'How to update or check status?',
    'faq.a4': 'Run wanaka update to upgrade. New Posts go through review—check status with post get.',
    'footer.statement': 'Build playable worlds, mechanics, and characters with AI.',
    'footer.tagline': 'AI game worlds, systems, and playable ideas.',
    'footer.supportLabel': 'Support',
    'footer.col1': 'GAME DEV',
    'footer.col2': 'LEARN',
    'footer.col3': 'EXPLORE',
    'footer.l1': 'AI Game Dev',
    'footer.l2': 'AI Game Agents',
    'footer.l3': 'AI Game Maker',
    'footer.l4': 'Text to Game',
    'footer.l5': 'Prototyping',
    'footer.l6': 'Characters',
    'footer.l7': 'Visual Novels',
    'footer.l8': 'Narrative Games',
    'footer.l9': 'Game Design',
    'footer.l10': 'Wanaka V2 Launch',
    'footer.l11': 'Features',
    'footer.l12': 'Chat to Game',
    'footer.l13': 'Prompt Guide',
    'footer.l14': 'Blog',
    'footer.l15': 'Combat Systems',
    'footer.l16': 'Game UI',
    'footer.l17': 'Game Mechanics',
    'footer.l18': 'About',
    'footer.l19': 'Discover',
    'footer.meta': 'Built for creative AI games.',
    'footer.copyright': '© 2026 Wanaka. All rights reserved.',
    'footer.legal1': 'Terms',
    'footer.legal2': 'Privacy',
    'footer.legal3': 'Purchase Terms',
    'footer.legal4': 'Disclaimer',
    'motion.pause': 'Pause background animation',
    'motion.play': 'Play background animation',
    'preview.coastTitle': 'Coast Racer · Preview',
    'preview.coastDesc': 'Sample H5 bundle ready with index.html at root and cover art—upload via CLI or ZIP.',
    'preview.ok': 'Got it',
  },

  'zh-TW': {
    pageTitle: 'Wanaka CLI — 用你熟悉的 Agent 做遊戲，發佈到 Wanaka',
    'hero.eyebrow': '讓你的 Agent 接入 Wanaka',
    'hero.title1': '用你熟悉的 Agent 做遊戲',
    'hero.title2': '發佈到 Wanaka',
    'tabs.agent': '透過 Agent 安裝',
    'tabs.manual': '手動安裝',
    'tabs.upload': '上傳本地檔案',
    'tabs.link': '貼上連結',
    'snippet.agent': '幫我按照 https://cdn.wanaka.fun/cli/install.md 安裝 Wanaka CLI 和配套 skill。驗證安裝成功後，引導我登入帳號。',
    'cta.copyPrompt': '複製提示詞',
    'cta.copyCmd': '複製指令',
    'cta.copied': '已複製',
    'cta.copyFail': '複製失敗，請手動選取複製',
    'upload.title': '拖入你的遊戲 ZIP 到這裡',
    'upload.sub': 'ZIP 根目錄需包含 index.html，支援本地 H5 遊戲包直接預覽。',
    'upload.cta': '選擇 ZIP',
    'upload.ready': (name, kb) => `已載入 ${name} (${kb} KB) · 可直接預覽與發佈`,
    'upload.invalid': '請上傳 .zip 格式的 H5 遊戲壓縮包',
    'link.placeholder': '貼上遊戲網址或 ZIP 連結（https://...）',
    'link.sub': '網頁連結保留在原站，僅 ZIP 檔案會託管到 Wanaka。',
    'link.cta': '貼上連結',
    'link.tip': '支援公開 H5 試玩網址或直鏈 .zip 壓縮包 · 點擊右側讀取剪貼簿',
    'link.okZip': '已辨識 ZIP 連結 · 將託管至 Wanaka',
    'link.okUrl': '已辨識線上試玩網址 · 保留於原站',
    'link.invalid': '請輸入有效的 http:// 或 https:// 連結',
    'link.emptyClipboard': '剪貼簿為空，請直接貼上遊戲連結',
    'try.prompt': '手邊沒有現成遊戲？',
    'try.cta': '試玩範例 Coast Racer',
    'agents.title': '和你常用的 Agent 一起工作',
    'caps.eyebrow': '一個 CLI，三項能力',
    'caps.title': '從終端機到可玩的 Post',
    'caps.c1.title': '帳號與 Credits',
    'caps.c1.desc': '安全登入，查看目前帳號與剩餘 Credits。',
    'caps.c2.title': '遊戲素材',
    'caps.c2.desc': '生成、尋找並下載圖片、動畫、音訊等遊戲素材。',
    'caps.c3.title': '遊戲 Post',
    'caps.c3.desc': '上傳 H5 成品與封面，建立 Post，選擇電腦或手機平台並持續更新。',
    'workflow.eyebrow': '開始使用',
    'workflow.title': '從一個想法，到一個可分享的遊戲',
    'workflow.s1.title': '連結帳號',
    'workflow.s1.desc': '在瀏覽器完成授權，確認帳號與 Credits。',
    'workflow.s2.title': '製作遊戲',
    'workflow.s2.desc': '讓 Agent 製作遊戲，需要素材時查看可用生成類型。',
    'workflow.s3.title': '發佈到 Wanaka',
    'workflow.s3.desc': '準備好 H5 成品與封面，建立 Post 並選擇支援裝置。',
    'workflow.cont.title': '持續完善同一個遊戲',
    'workflow.cont.desc': '更新既有 Post，可透過 wanaka.json、post list 或 post get 接續開發。',
    'faq.eyebrow': '支援與說明',
    'faq.title': '你可能想知道',
    'faq.helpPrefix': '需要協助？',
    'faq.helpLink': '加入我們的 Discord 頻道',
    'faq.helpSuffix': '提問交流。',
    'faq.q1': '需要 Node.js 或 MCP 服務嗎？',
    'faq.a1': '不需要。安裝腳本會下載原生 CLI，無需 Node.js、Go 或 MCP 服務。',
    'faq.q2': 'Agent 怎麼知道有哪些指令？',
    'faq.a2': '安裝腳本會自動配置 skill。重啟 Agent 即可；之後可執行 wanaka setup。',
    'faq.q3': '需要上傳什麼？',
    'faq.a3': '包含 index.html 的 H5 目錄與封面圖。不會上傳原始碼，此類 Post 不支援 Remix。',
    'faq.q4': '如何更新 CLI 與查看狀態？',
    'faq.a4': '執行 wanaka update 升級；發佈後可透過 post get 查看審核狀態。',
    'footer.statement': '與 AI 協作者一起打造可玩的遊戲世界、機制、場景與角色。',
    'footer.tagline': 'AI 遊戲世界、系統與可玩的想法。',
    'footer.supportLabel': '支援',
    'footer.col1': '遊戲開發功能',
    'footer.col2': '學習',
    'footer.col3': '探索',
    'footer.l1': 'AI 遊戲開發',
    'footer.l2': 'AI 遊戲智能體',
    'footer.l3': 'AI 遊戲製作器',
    'footer.l4': '文字生成遊戲',
    'footer.l5': '遊戲原型',
    'footer.l6': '遊戲角色',
    'footer.l7': '視覺小說製作器',
    'footer.l8': '敘事遊戲',
    'footer.l9': '遊戲設計',
    'footer.l10': 'Wanaka V2 發佈',
    'footer.l11': '功能概覽',
    'footer.l12': '從對話到遊戲',
    'footer.l13': 'Prompt 指南',
    'footer.l14': '部落格',
    'footer.l15': '戰鬥系統',
    'footer.l16': '遊戲 UI 設計',
    'footer.l17': '遊戲機制',
    'footer.l18': '關於我們',
    'footer.l19': '探索遊戲',
    'footer.meta': '歡迎創意 AI 遊戲專案。',
    'footer.copyright': '© 2026 Wanaka. 保留所有權利。',
    'footer.legal1': '使用條款',
    'footer.legal2': '隱私聲明',
    'footer.legal3': '購買條款',
    'footer.legal4': '免責聲明',
    'motion.pause': '暫停背景動畫',
    'motion.play': '繼續播放背景動畫',
    'preview.coastTitle': 'Coast Racer · 試玩預覽',
    'preview.coastDesc': '範例 H5 遊戲包已就緒：根目錄包含 index.html 與封面圖。',
    'preview.ok': '知道了',
  },

  ja: {
    pageTitle: 'Wanaka CLI — Agent でゲームを作り、Wanaka へ公開',
    'hero.eyebrow': 'Agent を Wanaka に接続',
    'hero.title1': 'いつもの Agent でゲーム制作',
    'hero.title2': 'Wanaka に公開',
    'tabs.agent': 'Agent で導入',
    'tabs.manual': '手動導入',
    'tabs.upload': 'ZIP をアップロード',
    'tabs.link': 'リンクを貼る',
    'snippet.agent': 'https://cdn.wanaka.fun/cli/install.md の手順で Wanaka CLI と skill を導入し、動作確認後にログインを案内してください。',
    'cta.copyPrompt': 'プロンプトをコピー',
    'cta.copyCmd': 'コピー',
    'cta.copied': 'コピー済み',
    'cta.copyFail': 'コピーできませんでした',
    'upload.title': 'ゲームの ZIP をここにドロップ',
    'upload.sub': 'ルートに index.html を含めると即座にプレビューできます。',
    'upload.cta': 'ZIP を選択',
    'upload.ready': (name, kb) => `${name} (${kb} KB) を読み込みました · プレビュー準備完了`,
    'upload.invalid': '.zip 形式の H5 ゲームを選択してください',
    'link.placeholder': 'ゲーム URL または ZIP リンクを貼り付け',
    'link.sub': 'Web ページは元サイトに残し、ZIP のみ Wanaka に保存します。',
    'link.cta': 'リンクを貼る',
    'link.tip': '公開 H5 URL または直リンク .zip に対応',
    'link.okZip': 'ZIP リンクを検出 · Wanaka でホスト可能',
    'link.okUrl': 'ゲーム URL を検出 · プレビュー準備完了',
    'link.invalid': '有効な http:// または https:// URL を入力してください',
    'link.emptyClipboard': 'クリップボードが空です。URL を貼り付けてください',
    'try.prompt': '手元にゲームがありませんか？',
    'try.cta': 'Coast Racer を試す',
    'agents.title': 'お気に入りの Agent と連携',
    'caps.eyebrow': '1つの CLI、3つの機能',
    'caps.title': 'ターミナルから遊べる Post へ',
    'caps.c1.title': 'アカウントと Credits',
    'caps.c1.desc': '安全にログインし、残高とアカウントを確認。',
    'caps.c2.title': 'ゲームアセット',
    'caps.c2.desc': '画像・アニメ・音声アセットを生成・検索・取得。',
    'caps.c3.title': 'ゲーム Post',
    'caps.c3.desc': 'H5 ビルドとカバーを公開し、PC・モバイル対応で更新。',
    'workflow.eyebrow': 'はじめに',
    'workflow.title': 'アイデアから遊べるゲームへ',
    'workflow.s1.title': 'サインイン',
    'workflow.s1.desc': 'ブラウザで認証し Credits を確認。',
    'workflow.s2.title': 'ゲーム制作',
    'workflow.s2.desc': 'Agent と開発し、必要な素材を生成。',
    'workflow.s3.title': 'Wanaka に公開',
    'workflow.s3.desc': 'H5 ビルドとカバーから Post を作成。',
    'workflow.cont.title': '継続してアップデート',
    'workflow.cont.desc': 'wanaka.json や post list / post get で既存ゲームをいつでも更新。',
    'faq.eyebrow': 'サポート & FAQ',
    'faq.title': 'よくある質問',
    'faq.helpPrefix': 'お困りですか？',
    'faq.helpLink': 'Discord チャンネルへ参加',
    'faq.helpSuffix': 'して質問できます。',
    'faq.q1': 'Node.js や MCP は必要ですか？',
    'faq.a1': '不要です。ネイティブ CLI のみで動作し、Node.js・Go・MCP は要りません。',
    'faq.q2': 'Agent はコマンドをどう認識しますか？',
    'faq.a2': 'インストーラーが skill を自動設定します。再起動、または wanaka setup を実行してください。',
    'faq.q3': '何をアップロードしますか？',
    'faq.a3': 'index.html を含む H5 フォルダとカバー画像です。ソースコードは送信されません。',
    'faq.q4': 'CLI の更新と審査状況の確認方法は？',
    'faq.a4': 'wanaka update で更新し、post get で審査・公開ステータスを確認できます。',
    'footer.statement': 'AI と共に遊べる世界・メカニクス・キャラクターを創ろう。',
    'footer.tagline': 'AI ゲームワールド、システム、遊べるアイデア。',
    'footer.supportLabel': 'サポート',
    'footer.col1': 'ゲーム開発機能',
    'footer.col2': '学ぶ',
    'footer.col3': '探す',
    'footer.l1': 'AI ゲーム開発',
    'footer.l2': 'AI ゲームエージェント',
    'footer.l3': 'AI ゲームメーカー',
    'footer.l4': 'テキストからゲーム',
    'footer.l5': 'プロトタイプ',
    'footer.l6': 'キャラクター',
    'footer.l7': 'ビジュアルノベル',
    'footer.l8': 'ナラティブゲーム',
    'footer.l9': 'ゲームデザイン',
    'footer.l10': 'Wanaka V2 リリース',
    'footer.l11': '機能一覧',
    'footer.l12': 'チャットからゲームへ',
    'footer.l13': 'プロンプトガイド',
    'footer.l14': 'ブログ',
    'footer.l15': 'バトルシステム',
    'footer.l16': 'ゲーム UI デザイン',
    'footer.l17': 'ゲームメカニクス',
    'footer.l18': '会社概要',
    'footer.l19': 'ゲームを探す',
    'footer.meta': 'クリエイティブな AI ゲームを歓迎します。',
    'footer.copyright': '© 2026 Wanaka. All rights reserved.',
    'footer.legal1': '利用規約',
    'footer.legal2': 'プライバシー',
    'footer.legal3': '購入規約',
    'footer.legal4': '免責事項',
    'motion.pause': '背景アニメーションを一時停止',
    'motion.play': '背景アニメーションを再生',
    'preview.coastTitle': 'Coast Racer · プレビュー',
    'preview.coastDesc': 'index.html とカバー画像を含む H5 サンプルバンドルです。',
    'preview.ok': '閉じる',
  },
};

const MANUAL_COMMANDS = {
  posix: {
    text: 'curl -fsSL https://cdn.wanaka.fun/cli/install.sh | sh',
    multiline: false,
  },
  windows: {
    text: '[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor\n[Net.SecurityProtocolType]::Tls12; irm https://cdn.wanaka.fun/cli/install.ps1 | iex',
    multiline: true,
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
const motionBtn = document.getElementById('motion-toggle');
const motionIconPause = document.getElementById('icon-pause');
const motionIconPlay = document.getElementById('icon-play');

if (heroBgEl) {
  mountTerminalWorld(heroBgEl);
}

motionBtn?.addEventListener('click', () => {
  const paused = heroBgEl.dataset.paused === 'true';
  heroBgEl.dataset.paused = String(!paused);
  motionBtn.setAttribute('aria-label', paused ? t('motion.pause') : t('motion.play'));
  motionIconPause.style.display = paused ? 'block' : 'none';
  motionIconPlay.style.display = paused ? 'none' : 'block';
});

/* ==========================================================================
   3. 4-Mode Hero Switcher (Agent / Manual / Upload ZIP / Paste Link)
   ========================================================================== */
const methodTabs = document.querySelectorAll('[data-method-tab]');
const systemTabsWrap = document.getElementById('system-tabs');
const systemTabs = document.querySelectorAll('[data-system-tab]');
const copyBlock = document.getElementById('copy-block');
const copyCode = document.getElementById('copy-code');
const copyBtn = document.getElementById('copy-btn');
const copyLabel = document.getElementById('copy-label');

const uploadBlock = document.getElementById('upload-block');
const zipInput = document.getElementById('zip-file-input');
const chooseZipBtn = document.getElementById('choose-zip-btn');

const linkBlock = document.getElementById('link-block');
const urlInput = document.getElementById('game-url-input');

const stageStatus = document.getElementById('stage-status');
const tryExampleRow = document.getElementById('try-example-row');
const linkTipRow = document.getElementById('link-tip-row');

// Keep structured status state so language switching updates active status cleanly
let activeStatus = null; // { key, args, isError }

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

function renderHeroStage(preserveStatus = false) {
  methodTabs.forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.methodTab === currentMethod));
  });
  systemTabs.forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.systemTab === currentSystem));
  });

  const isCli = currentMethod === 'agent' || currentMethod === 'manual';
  systemTabsWrap.hidden = currentMethod !== 'manual';
  copyBlock.hidden = !isCli;
  uploadBlock.hidden = currentMethod !== 'upload';
  linkBlock.hidden = currentMethod !== 'link';

  tryExampleRow.hidden = currentMethod === 'link';
  linkTipRow.hidden = currentMethod !== 'link';

  if (isCli) {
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

methodTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentMethod = btn.dataset.methodTab;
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

/* Upload Local ZIP Drag-and-Drop + Picker */
function handleZipFile(file) {
  if (!file) return;
  if (!file.name.toLowerCase().endsWith('.zip')) {
    setStageStatus('upload.invalid', [], true);
    return;
  }
  const kb = Math.max(1, Math.round(file.size / 1024));
  setStageStatus('upload.ready', [file.name, kb], false);
}

chooseZipBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  zipInput?.click();
});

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

/* Paste Link Form + Clipboard Reader */
function validateAndShowUrl(raw) {
  const value = raw.trim();
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('protocol');
    const isZip = parsed.pathname.toLowerCase().endsWith('.zip');
    setStageStatus(isZip ? 'link.okZip' : 'link.okUrl', [], false);
    return true;
  } catch {
    setStageStatus('link.invalid', [], true);
    return false;
  }
}

linkBlock?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const current = urlInput.value.trim();
  if (!current) {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) {
        urlInput.value = clip;
        validateAndShowUrl(clip);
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
  validateAndShowUrl(current);
});

/* ==========================================================================
   4. Language Switcher Menu (Modern Web Guidance Popover + Fallbacks)
   ========================================================================== */
const langTrigger = document.getElementById('lang-trigger');
const langPopover = document.getElementById('lang-popover');
const langLabel = document.getElementById('lang-label');
const langItems = langPopover ? [...langPopover.querySelectorAll('.lang-item')] : [];

// Feature-detect native popover; conditionally load polyfill only if missing
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

// Fallback positioning when CSS Anchor Positioning (position-area) is unavailable
function positionLangPopoverFallback() {
  if (!langTrigger || !langPopover || CSS.supports('position-area: block-end')) return;
  const r = langTrigger.getBoundingClientRect();
  const menuW = langPopover.offsetWidth || 224;
  const left = Math.max(12, Math.min(window.innerWidth - menuW - 12, r.right - menuW));
  langPopover.style.left = `${left}px`;
  langPopover.style.top = `${r.bottom + 8}px`;
}

// Fallback when Invoker Commands (commandfor) are not yet supported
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

// Keyboard fallback when native focusgroup is unsupported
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
}

langItems.forEach((item) => {
  item.addEventListener('click', () => {
    langItems.forEach((el) => el.setAttribute('aria-checked', 'false'));
    item.setAttribute('aria-checked', 'true');
    if (langLabel) langLabel.textContent = item.dataset.langName;
    applyLanguage(item.dataset.lang);
    setTimeout(() => {
      if (typeof langPopover.hidePopover === 'function') {
        try { langPopover.hidePopover(); } catch {}
      } else {
        langPopover.classList.remove(':popover-open');
        langTrigger?.setAttribute('aria-expanded', 'false');
      }
    }, 180);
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

/* ==========================================================================
   6. Try Coast Racer Lightweight Preview Dialog
   ========================================================================== */
const previewDialog = document.getElementById('preview-dialog');
const tryCoastBtn = document.getElementById('try-coast-btn');
const previewCloseBtn = document.getElementById('preview-dialog-close');
const previewOkBtn = document.getElementById('preview-dialog-ok');
const previewTitle = document.getElementById('preview-dialog-title');
const previewDesc = document.getElementById('preview-dialog-desc');

tryCoastBtn?.addEventListener('click', () => {
  if (!previewDialog) return;
  previewTitle.textContent = t('preview.coastTitle');
  previewDesc.textContent = t('preview.coastDesc');
  previewOkBtn.textContent = t('preview.ok');
  previewDialog.showModal();
});

previewCloseBtn?.addEventListener('click', () => previewDialog?.close());
previewOkBtn?.addEventListener('click', () => previewDialog?.close());
previewDialog?.addEventListener('click', (e) => {
  if (e.target === previewDialog) previewDialog.close();
});

/* Initialize UI */
renderHeroStage();
