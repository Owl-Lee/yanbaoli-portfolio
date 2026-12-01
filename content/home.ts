import type { Language } from "./types";

type Project = {
  title: string;
  caseSlug?: string;
  year: string;
  kicker: string;
  status: string;
  statusTone: "green" | "red";
  summary: string;
  highlights: string[];
  tags: string[];
  image: { src: string; alt: string; caption: string; width: number; height: number; position?: string };
  websiteUrl: string;
  websiteLabel: string;
  sourceUrl: string;
};

type ResearchItem = {
  title: string;
  year: string;
  kicker: string;
  body: string;
  award?: string;
  paperUrl?: string;
  tags?: string[];
};

type Content = {
  homepage: string;
  skipToContent: string;
  navigationLabel: string;
  languageLabel: string;
  identityLabel: string;
  nav: { projects: string; research: string; about: string; awards: string; writing: string };
  resume: string;
  greeting: string;
  name: { primary: string; alt: string };
  status: string;
  intro: { before: string; strong: string; after: string };
  viewResume: string;
  seeProjects: string;
  writingLabel: string;
  photoAlt: string;
  photoRole: string;
  facts: [string, string][];
  projectsTitle: string;
  projectsIntro: string;
  projects: Project[];
  researchTitle: string;
  researchIntro: string;
  research: ResearchItem[];
  readPaper: string;
  source: string;
  aboutTitle: string;
  about: string[];
  education: { date: string; school: string; degree: string; detail: string; logo: { src: string; alt: string } }[];
  awardsTitle: string;
  awards: [string, string, string][];
  skillsTitle: string;
  skills: { title: string; items: string[] }[];
  contactTitle: string;
  contactBody: string;
  copy: string;
  copied: string;
  resumePdf: string;
  backToTop: string;
};

export const EMAIL = "liyanbao06@outlook.com";
export const RESUME_URL = "/Yanbao-Li-Resume.pdf";
export const GITHUB_URL = "https://github.com/Owl-Lee";
export const LINKEDIN_URL = "https://www.linkedin.com/in/yanbao-li-772a45377/";
export const WRITING_URL = "https://writing.yanbaoli.me/";

const projectMeta = {
  videoHarvester: {
    title: "VideoHarvester",
    caseSlug: "videoharvester",
    year: "2026",
    statusTone: "green",
    tags: ["C#", "Windows Forms", "yt-dlp", "FFmpeg"],
    image: { src: "/projects/videoharvester-ui.png", width: 921, height: 840 },
    websiteUrl: "https://github.com/Owl-Lee/VideoHarvester/releases/latest",
    sourceUrl: "https://github.com/Owl-Lee/VideoHarvester",
  },
  adMind: {
    title: "AdMind",
    caseSlug: "admind",
    year: "2026",
    statusTone: "red",
    tags: ["TypeScript", "Fastify", "Zod", "TwelveLabs", "MediaPipe"],
    image: { src: "/projects/admind-ui.png", width: 1672, height: 941 },
    websiteUrl: "https://admind.yanbaoli.me/",
    sourceUrl: "https://github.com/Owl-Lee/AdMind",
  },
  sona: {
    title: "Sona",
    caseSlug: "sona",
    year: "2026",
    statusTone: "green",
    tags: ["Flutter", "Dart", "Riverpod", "SQLite", "Supabase"],
    image: { src: "/projects/sona-player.jpg", width: 1346, height: 813 },
    websiteUrl: "https://sona.yanbaoli.me/",
    sourceUrl: "https://github.com/Owl-Lee/Sona",
  },
} as const;

const technicalSkills = {
  languages: ["Python", "TypeScript", "C#", "Dart", "Java", "SQL"],
  frameworks: ["Fastify", "Flutter", "PyTorch", "Spring Boot"],
  tools: ["SQLite", "MySQL", "Supabase", "Git", "FFmpeg", "yt-dlp", "MATLAB"],
};

export const homeContent: Record<Language, Content> = {
  en: {
    homepage: "Personal homepage",
    skipToContent: "Skip to content",
    navigationLabel: "Primary navigation",
    languageLabel: "Language selection",
    identityLabel: "Yanbao Li homepage",
    nav: { projects: "Projects", research: "Research", about: "About", awards: "Awards", writing: "Writing" },
    resume: "Résumé",
    greeting: "Hi, I’m Yan.",
    name: { primary: "Yanbao Li", alt: "Yan" },
    status: "Open to software engineering and applied AI roles",
    intro: {
      before: "Information Systems student at ",
      strong: "Stony Brook University",
      after:
        ". My projects include a Windows video downloader, a local music player, and a prototype that explains video-ad placement decisions.",
    },
    viewResume: "View résumé",
    seeProjects: "See projects",
    writingLabel: "Writing",
    photoAlt: "Portrait of Yanbao Li",
    photoRole: "Software & AI",
    facts: [
      ["Studying at SBU", "Information Systems"],
      ["Based in", "Stony Brook, New York"],
      ["Selected work", "3 projects"],
      ["Focus", "Backend · Applied AI"],
    ],
    projectsTitle: "Selected projects",
    projectsIntro: "Open a case study for implementation choices, remaining limits, and the source behind them.",
    projects: [
      {
        ...projectMeta.videoHarvester,
        tags: [...projectMeta.videoHarvester.tags],
        kicker: "Download queues & recovery",
        status: "Released · Windows",
        summary: "A Windows app for saving videos you are authorized to download from YouTube and Bilibili.",
        highlights: [
          "Shows the estimated size and save location before downloading, and offers to restore unfinished tasks on reopening.",
        ],
        image: { ...projectMeta.videoHarvester.image, alt: "VideoHarvester desktop window with download queue and task details", caption: "Desktop app · repository screenshot" },
        websiteLabel: "Download",
      },
      {
        ...projectMeta.adMind,
        tags: [...projectMeta.adMind.tags],
        kicker: "Ad timing, placement & blocking",
        status: "Public demo · Web / API",
        summary:
          "Three scenarios show when an ad can appear, where it can go, and why a placement may be deferred or blocked.",
        highlights: [
          "Applies frequency and scene rules, and shows no pause ad when visual evidence is unavailable.",
        ],
        image: { ...projectMeta.adMind.image, alt: "AdMind public demonstration website", caption: "Public demo · repository screenshot" },
        websiteLabel: "Live demo",
      },
      {
        ...projectMeta.sona,
        tags: [...projectMeta.sona.tags],
        kicker: "Local music & library management",
        status: "Preview · Windows & Android",
        summary:
          "A Windows and Android app for playing and organizing local music and music videos.",
        highlights: [
          "Records edits to song details; a full backup includes the library data and referenced media files.",
        ],
        image: { ...projectMeta.sona.image, alt: "Sona’s record player screen", caption: "Player screen · existing project screenshot" },
        websiteLabel: "Website",
      },
    ],
    researchTitle: "Research & modeling",
    researchIntro: "Competition and lab work in optimization and machine learning.",
    research: [
      {
        title: "CUMCM · Drone optimization",
        year: "2025",
        kicker: "Lead programmer · Optimization",
        body: "Built the geometric model and led the programming for coordinated drone deployment. Compared search and multi-objective optimization strategies to explore the tradeoffs between deployment plans.",
        award: "Third Prize",
        paperUrl: "/cumcm-2025-drone-optimization-paper.pdf",
      },
      {
        title: "Multimodal medical image fusion",
        year: "2024—25",
        kicker: "PyTorch research",
        body: "Implemented and tuned parts of a PyTorch multimodal image-fusion model in a four-person team, covering experiments, parameter tuning, data integration and evaluation.",
        tags: ["Python", "PyTorch"],
      },
      {
        title: "MCM/ICM · Problem F",
        year: "2025",
        kicker: "Lead programmer · Modeling",
        body: "Implemented the Python models for a cybercrime-policy study, using clustering, regression, and game-theoretic analysis to fit data and compare results.",
        award: "Successful Participant",
        paperUrl: "/mcm-icm-2025-problem-f-public.pdf",
      },
    ],
    readPaper: "Read paper",
    source: "Source",
    aboutTitle: "About & education",
    about: [
      "Before transferring to Stony Brook University to study Information Systems, I studied Digital Media Technology at Anhui University.",
      "These case studies follow the steps around each main feature: resuming an interrupted download, undoing an edit to song details, and withholding a pause ad when visual evidence is unavailable.",
    ],
    education: [
      {
        date: "Jul 2026 — Present",
        school: "Stony Brook University",
        degree: "B.S. studies, Information Systems",
        detail: "Stony Brook, New York",
        logo: { src: "/brands/sbu-logo.jpg", alt: "Stony Brook University logo" },
      },
      {
        date: "Aug 2024 — Jun 2026",
        school: "Anhui University",
        degree: "B.S. studies, Digital Media Technology",
        detail: "Hefei, China · Co-lead, Mathematical Modeling Club · TA, Probability Theory",
        logo: { src: "/brands/ahu-logo.png", alt: "Anhui University logo" },
      },
    ],
    awardsTitle: "Awards & leadership",
    awards: [
      ["2026—27", "Stony Brook University Tuition Scholarship", "2026–27 academic year"],
      ["2025", "CUMCM Mathematical Modeling Competition", "Third Prize"],
      ["2025", "ICM Mathematical Contest in Modeling", "Successful Participant"],
      ["2025", "Anhui University Student Innovation Competition", ""],
      ["2024—26", "Mathematical Modeling Club, Anhui University", "Co-lead"],
    ],
    skillsTitle: "Skills & interests",
    skills: [
      { title: "Languages", items: technicalSkills.languages },
      { title: "Frameworks", items: technicalSkills.frameworks },
      { title: "Data & tools", items: technicalSkills.tools },
      { title: "Interests", items: ["Backend systems", "Applied AI", "Machine learning", "Data & optimization"] },
    ],
    contactTitle: "Get in touch",
    contactBody:
      "For questions about these projects or software engineering and applied AI opportunities, email me.",
    copy: "Copy",
    copied: "Copied",
    resumePdf: "Résumé (PDF)",
    backToTop: "Back to top",
  },
  zh: {
    homepage: "个人主页",
    skipToContent: "跳到正文",
    navigationLabel: "主导航",
    languageLabel: "语言选择",
    identityLabel: "李彦宝个人主页",
    nav: { projects: "项目", research: "科研", about: "关于", awards: "奖项", writing: "随笔" },
    resume: "简历",
    greeting: "你好，我是 Yan。",
    name: { primary: "李彦宝", alt: "Yanbao Li" },
    status: "正在寻找软件工程与 AI 应用开发机会",
    intro: {
      before: "",
      strong: "石溪大学",
      after:
        " Information Systems 专业学生。我的个人项目包括 Windows 视频下载工具、本地音乐播放器，以及一个解释视频广告投放决定的原型。",
    },
    viewResume: "查看简历",
    seeProjects: "看看项目",
    writingLabel: "随笔",
    photoAlt: "李彦宝的照片",
    photoRole: "软件工程与 AI",
    facts: [
      ["石溪大学", "Information Systems"],
      ["所在地", "美国纽约州石溪"],
      ["代表作品", "3 个项目"],
      ["方向", "后端系统 · AI 应用"],
    ],
    projectsTitle: "主要项目",
    projectsIntro: "点开案例，可以看到实现取舍、尚未解决的问题和对应源码。",
    projects: [
      {
        ...projectMeta.videoHarvester,
        tags: [...projectMeta.videoHarvester.tags],
        kicker: "下载队列与恢复",
        status: "已发布 · Windows",
        summary: "在 Windows 上保存已获授权的 YouTube 与 Bilibili 视频。",
        highlights: [
          "下载前显示预计大小和保存位置，重新打开时可选择恢复未完成任务。",
        ],
        image: { ...projectMeta.videoHarvester.image, alt: "VideoHarvester 桌面窗口中的下载队列与任务详情", caption: "桌面应用 · 仓库界面截图" },
        websiteLabel: "下载",
      },
      {
        ...projectMeta.adMind,
        tags: [...projectMeta.adMind.tags],
        kicker: "广告时机、位置与阻断",
        status: "公开演示 · Web / API",
        summary: "三个场景演示广告何时出现、放在哪里，以及为什么需要顺延或阻断。",
        highlights: [
          "把频次限制和场景保护写进规则；拿不到视觉证据时，不展示暂停广告。",
        ],
        image: { ...projectMeta.adMind.image, alt: "AdMind 公开演示网站首页", caption: "公开演示站 · 仓库截图" },
        websiteLabel: "在线演示",
      },
      {
        ...projectMeta.sona,
        tags: [...projectMeta.sona.tags],
        kicker: "本地音乐与曲库整理",
        status: "预览版 · Windows 与 Android",
        summary: "在 Windows 与 Android 上播放、整理本地音乐和 MV。",
        highlights: [
          "保留歌曲资料的修改记录；完整备份包含曲库数据与引用的媒体文件。",
        ],
        image: { ...projectMeta.sona.image, alt: "Sona 黑胶播放页", caption: "播放器 · 已有项目截图" },
        websiteLabel: "官网",
      },
    ],
    researchTitle: "科研与建模",
    researchIntro: "优化与机器学习方向的竞赛和科研。",
    research: [
      {
        title: "国赛 · 无人机协同优化",
        year: "2025",
        kicker: "主要编程 · 优化建模",
        body: "负责无人机协同投放的编程与优化建模。建立统一几何模型，比较搜索与多目标优化方案，探索不同投放策略之间的取舍。",
        award: "三等奖",
        paperUrl: "/cumcm-2025-drone-optimization-paper.pdf",
      },
      {
        title: "多模态医学图像融合",
        year: "2024—25",
        kicker: "PyTorch 科研",
        body: "在四人团队中参与基于 PyTorch 的多模态图像融合模型实现与调参，负责部分实验、参数调整、数据整合与评估。",
        tags: ["Python", "PyTorch"],
      },
      {
        title: "MCM/ICM · Problem F",
        year: "2025",
        kicker: "主要编程 · 建模",
        body: "负责网络犯罪政策研究的 Python 模型实现，将聚类、回归和博弈分析用于数据拟合与结果比较。",
        award: "Successful Participant",
        paperUrl: "/mcm-icm-2025-problem-f-public.pdf",
      },
    ],
    readPaper: "阅读论文",
    source: "源码",
    aboutTitle: "关于与教育经历",
    about: [
      "转学到石溪大学学习 Information Systems 之前，我在安徽大学学习数字媒体技术。",
      "这些案例从主要功能前后的几步展开：下载中断后怎样继续，歌曲资料怎样撤销修改，以及缺少视觉证据时如何避免展示暂停广告。",
    ],
    education: [
      {
        date: "2026 年 7 月 — 至今",
        school: "石溪大学",
        degree: "Information Systems 本科学习",
        detail: "美国纽约州石溪",
        logo: { src: "/brands/sbu-logo.jpg", alt: "石溪大学校徽" },
      },
      {
        date: "2024 年 8 月 — 2026 年 6 月",
        school: "安徽大学",
        degree: "数字媒体技术 本科学习",
        detail: "中国合肥 · 数学建模社团联合负责人 · 概率论助教",
        logo: { src: "/brands/ahu-logo.png", alt: "安徽大学校徽" },
      },
    ],
    awardsTitle: "奖项与经历",
    awards: [
      ["2026—27", "石溪大学学费奖学金", "2026—2027 学年"],
      ["2025", "全国大学生数学建模竞赛", "三等奖"],
      ["2025", "美国大学生数学建模竞赛（ICM）", "Successful Participant"],
      ["2025", "安徽大学大学生创新大赛", ""],
      ["2024—26", "安徽大学数学建模社团", "联合负责人"],
    ],
    skillsTitle: "技能与方向",
    skills: [
      { title: "编程语言", items: technicalSkills.languages },
      { title: "框架", items: technicalSkills.frameworks },
      { title: "数据与工具", items: technicalSkills.tools },
      { title: "兴趣方向", items: ["后端系统", "AI 应用开发", "机器学习", "数据分析与优化"] },
    ],
    contactTitle: "联系我",
    contactBody:
      "想聊这些项目，或者有软件工程与 AI 应用相关的岗位，欢迎给我写邮件。",
    copy: "复制",
    copied: "已复制",
    resumePdf: "简历（PDF）",
    backToTop: "回到顶部",
  },
};
