/**
 * Curated X (Twitter) community posts on Claude anti-ban practices.
 * Manually maintained — structured for easy future API integration.
 */

export type CommunityPostTag =
  | 'payment'
  | 'registration'
  | 'appeal'
  | 'infrastructure'
  | 'claude-code'
  | 'multi-account'
  | 'usage';

export interface CommunityPostEngagement {
  likes?: number;
  reposts?: number;
  replies?: number;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  handle: string;
  profileUrl: string;
  postUrl: string;
  publishedAt: string;
  title: { en: string; zh: string };
  text: { en: string; zh: string };
  takeaway: { en: string; zh: string };
  tags: CommunityPostTag[];
  /** Guide that covers the same topic in depth. */
  relatedGuideSlug?: string;
  engagement?: CommunityPostEngagement;
}

export const POST_TAGS: Record<CommunityPostTag, { en: string; zh: string }> = {
  payment: { en: 'Payment', zh: '支付' },
  registration: { en: 'Registration', zh: '注册' },
  appeal: { en: 'Appeal', zh: '申诉解封' },
  infrastructure: { en: 'Infrastructure', zh: '基础设施' },
  'claude-code': { en: 'Claude Code', zh: 'Claude Code' },
  'multi-account': { en: 'Multi-Account', zh: '多账号' },
  usage: { en: 'Usage Behavior', zh: '使用行为' },
};

export const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'valkyrie-network-switch-direct-exit',
    authorName: '有志出海',
    handle: '0xValkyrie_ai',
    profileUrl: 'https://x.com/0xValkyrie_ai',
    postUrl: 'https://x.com/0xValkyrie_ai/status/2131697037758673157',
    publishedAt: '2026-12-12',
    title: {
      en: 'After a network switch, traffic can go out directly until the VPN reconnects',
      zh: '切换网络后、VPN 重新连上之前，流量会直连出去',
    },
    text: {
      en: 'Quoting a report of a ban right after hotel Wi-Fi, the author argues the gap is any network switch, not the hotel network itself. While the VPN is up on the first network, the routing table sends traffic into the tunnel. After the machine joins a second network, the VPN drops and has to reconnect. Until that tunnel is back, the author says the routing table no longer has a VPN route, so traffic from an already-open Claude session leaves directly on the new network. The author also infers that a connection from a China network is banned outright, with no KYC. That last step is the author\'s inference.',
      zh: '作者引用了一条连上酒店 Wi-Fi 后立刻被封的反馈，认为这和酒店 Wi-Fi 无关：只要在 Claude 还开着的时候切换网络，就会出现下面这段空隙。VPN 还连在前一个网络上时，路由表会把流量送进隧道。机器改连另一个网络后，VPN 断开并需要重连。作者说，在隧道重新建立之前，路由表里已经没有 VPN 路由，仍开着的 Claude 会从新网络直连出去。作者还推断，来自中国网络的连接会被直接封掉，不必再做 KYC。最后这一步是作者的推断。',
    },
    takeaway: {
      en: 'The author\'s concrete point is the reconnect gap: after a network change, and before the VPN is back, traffic can leave directly on the new network. The claim that a China-network connection is banned with no KYC is the author\'s inference.',
      zh: '作者写明的具体情况是重连空隙：换网之后、VPN 重新连上之前，流量会从新网络直连出去。来自中国网络的连接会被直接封掉、不必 KYC，这是作者的推断。',
    },
    tags: ['infrastructure'],
    relatedGuideSlug: 'vpn-and-proxy-selection',
  },
  {
    id: 'uzioyo-kyc-passport-unsupported-region',
    authorName: 'uzioyo',
    handle: 'uzioyo',
    profileUrl: 'https://x.com/uzioyo',
    postUrl: 'https://x.com/uzioyo/status/2131270158849339445',
    publishedAt: '2026-12-11',
    title: {
      en: 'Author says a Chinese-passport KYC was followed at once by a ban for an unsupported region',
      zh: '作者称用中国护照做完 KYC 后立刻被封，理由是不支持的国家或地区',
    },
    text: {
      en: 'The author\'s account of one morning: the account was banned; before that, Google warned of unusual activity and clients including Claude Code were forced offline. After a password change and a new login, the author says they had Claude Code continue a backup script, and KYC appeared within a few minutes. The author says completing that check with a Chinese passport led to an immediate ban, with the reason that the account was used in an unsupported country or region. The appeal email attached to the post names a violation of the Supported Countries Policy. The author also says this was a three-year-old account with about 70 days of Pro. This is the author\'s report and the material they posted. This site has not checked the account, the document, or the location.',
      zh: '作者自述当天早上的经过：账号被封；封号前谷歌账户提示异常活动，Claude Code 等客户端被强制下线。作者称改密码并重新登录后，继续让 Claude Code 处理备份脚本，大约几分钟后出现 KYC；用中国护照完成验证后立刻被封，给出的理由是账户在不支持的国家或地区使用。原帖附图的申诉结果邮件写的是违反 Supported Countries Policy。作者还称这是使用了三年的老号，Pro 大约 70 天。以上是作者的讲述和作者贴出的材料，本站没有核实该账号、证件或所在地。',
    },
    takeaway: {
      en: 'In the author\'s telling, KYC with a Chinese passport was followed immediately by a ban for an unsupported country or region. That is one person\'s account, not a site finding about documents or regional policy.',
      zh: '按作者的讲述，用中国护照做完 KYC 之后，账号立刻因不支持的国家或地区被封。这是一位作者的经历，不是本站对证件或地区政策的结论。',
    },
    tags: ['registration', 'appeal'],
    relatedGuideSlug: 'ban-case-studies',
  },
  {
    id: 'nikdotai-three-paid-accounts-banned',
    authorName: 'Nik.ai',
    handle: 'nikdotai',
    profileUrl: 'https://x.com/nikdotai',
    postUrl: 'https://x.com/nikdotai/status/2130716802992775316',
    publishedAt: '2026-12-09',
    title: {
      en: 'Three paid accounts rotated for quota, then all permanently banned',
      zh: '三个付费号轮换用量之后，全部被永久封禁',
    },
    text: {
      en: 'A counterexample of rotating accounts, not a setup to copy. The author says they bought three paid subscriptions for work on their own language-learning app and switched by hand whenever one hit its usage limit. They say the subscriptions were used for their own development, debugging, and analytics, and were not offered to the app\'s users. All three accounts were permanently suspended overnight, with no warning, no specific explanation, a rejected appeal, and no refund. The author guesses that switching between paid accounts may violate the terms. This site has not checked that guess against the terms.',
      zh: '这是多账号轮换的反例，不是可以照搬的配置。作者称自己为开发语言学习应用买了三个付费订阅，一个号用量到顶就手动换到另一个。作者称这些订阅用于自己的开发、调试和分析，没有提供给应用的用户。三个号在一夜之间都被永久封禁，没有事先警告，没有具体说明，申诉被拒，也没有退款。作者推测，在付费账号之间切换可能违反服务条款。本站没有把这句推测核对成条款原文。',
    },
    takeaway: {
      en: 'The author\'s outcome after rotating three paid accounts for quota was a permanent ban on all three. Recorded here as a counterexample.',
      zh: '作者在三个付费号之间轮换用量之后，三个号都被永久封禁。这里作为反例记录。',
    },
    tags: ['multi-account', 'usage'],
    relatedGuideSlug: 'multi-account-management',
  },
  {
    id: 'breakinfogap-three-bans-one-appeal',
    authorName: '冲破信息差',
    handle: 'breakinfogap',
    profileUrl: 'https://x.com/breakinfogap',
    postUrl: 'https://x.com/breakinfogap/status/2130206582654779490',
    publishedAt: '2026-12-08',
    title: {
      en: 'Author logs three bans and one restored appeal, and says a new account should not start at full intensity',
      zh: '作者记录三次封号和一次申诉恢复，并说新号不要一开始就高强度使用',
    },
    text: {
      en: 'The author describes three bans. In their telling, the first appeal was rejected and the second ban was not appealed. The third followed heavy Claude Code tasks. The post includes a hold page dated 2026-12-07 that cites unusual activity, and a later notice saying the platform believed the earlier action was a mistake and had restored access. The author says that appeal was written from what actually happened and came back in about two hours, and adds that a new account should not be put on heavy work right away. Network, payment, and identity details in the post are the author\'s own account and are not restated here as steps.',
      zh: '作者自述一共遇到三次封号。按作者的说法，第一次申诉被拒，第二次没有申诉，第三次发生在让 Claude Code 做高强度任务之后。原帖附图里有一张日期为 2026-12-07 的暂停页，写明因 unusual activity 被暂停，以及一封稍后的通知，称平台认为先前的处理是个错误并已恢复访问。作者说这次申诉按实际情况撰写，大约两小时后恢复，并提醒新号不要一上来就高强度使用。帖子里的网络、支付和证件细节是作者自述，这里不展开成步骤。',
    },
    takeaway: {
      en: 'The author\'s log is three bans, one of which was restored after an appeal, plus their caution that a new account should not start with heavy use.',
      zh: '作者记录了三次封号，其中一次在申诉后恢复，并提醒新号不要一开始就高强度使用。',
    },
    tags: ['appeal', 'usage'],
    relatedGuideSlug: 'account-appeal-and-recovery-sop',
  },
  {
    id: 'tiagerbao-auth-telemetry-other-exit',
    authorName: '旺旺',
    handle: 'TiagerBao',
    profileUrl: 'https://x.com/TiagerBao',
    postUrl: 'https://x.com/TiagerBao/status/2127322190790131801',
    publishedAt: '2026-11-30',
    title: {
      en: 'Main requests on the proxy, while auth, telemetry, and CDN may use another exit',
      zh: '主请求走代理时，认证、遥测和 CDN 可能走另一个出口',
    },
    text: {
      en: 'The author warns that a dedicated IP on the main request does not mean authentication, telemetry, and CDN stay on that same exit. Those requests can still leave through another address. The post points at a community Surge rule file aimed at Claude domains, the CDN, authentication, and telemetry hosts such as Sentry, Statsig, and Datadog. The author also writes that some shared domains can be routed by mistake, and that the file is not a guarantee against bans. This site does not endorse that third-party rule file.',
      zh: '作者提醒，主请求配了独享 IP，并不等于认证、遥测和 CDN 也走同一个出口，这些请求仍可能从另一个地址出去。原帖指向一份社区整理的 Surge 规则，目标是覆盖 Claude 域名、CDN、认证，以及 Sentry、Statsig、Datadog 等遥测主机。作者同时写明，部分共享域名可能被误分流，这套规则也不是防封保证。本站不背书该第三方规则。',
    },
    takeaway: {
      en: 'In the author\'s account, a proxy on the main request can still leave auth, telemetry, and CDN on another exit. The shared rule file is a community post, and the author does not present it as protection that holds.',
      zh: '按作者的说法，主请求走代理时，认证、遥测和 CDN 仍可能从另一个出口出去。那份分享出来的规则是社区文件，作者也没有把它写成站得住的防护。',
    },
    tags: ['infrastructure', 'claude-code'],
    relatedGuideSlug: 'environment-cleanup-and-ip-setup',
  },
  {
    id: 'pj-marcum-banned-without-a-stated-act',
    authorName: 'John Marcum',
    handle: 'PJ_Marcum',
    profileUrl: 'https://x.com/PJ_Marcum',
    postUrl: 'https://x.com/PJ_Marcum/status/2127186011746652398',
    publishedAt: '2026-11-29',
    title: {
      en: 'Banned with no specific act named; appeal denied; author says sign-in will not allow an export',
      zh: '被封后没有写出具体行为，申诉被拒，作者称无法登录导出内容',
    },
    text: {
      en: 'A ban report, not an anti-ban guide. John Marcum says Claude banned the account and would not say what he had done. He does not believe he broke the rules. The email in the post says the appeal was denied, access would not be restored, the stated ground is a Usage Policy violation with no specific act, and the decision is final. In the post itself he says he does not think he can even sign in to export the content he paid for.',
      zh: '这是封号经历，不是防封教程。John Marcum 称 Claude 封了账号，却不说明自己做了什么。作者认为自己没有违规。原帖附图的邮件写明申诉被拒、访问不予恢复，理由是违反 Usage Policy，但没有指出具体行为，并写明决定是最终的。作者在正文里说，自己甚至觉得无法登录去导出已经付费的内容。',
    },
    takeaway: {
      en: 'What the author reports is a ban that names no specific act, a denied appeal, and no sign-in path he could find for exporting paid content. Kept as a case, not as a method.',
      zh: '作者报告的是一次没有写出具体行为的封号、被拒的申诉，以及他找不到登录后导出已付费内容的办法。这里只作案例，不作方法。',
    },
    tags: ['appeal'],
    relatedGuideSlug: 'ban-case-studies',
  },
  {
    id: 'mulight-community-lore-vs-evidence',
    authorName: 'Mulight 沐光',
    handle: 'Mulight',
    profileUrl: 'https://x.com/Mulight',
    postUrl: 'https://x.com/Mulight/status/2126901981495382331',
    publishedAt: '2026-11-29',
    title: {
      en: 'Author separates community stories from official rules, and says aged Gmail, warming, and timezone changes lack reliable evidence',
      zh: '作者把社区经验和官方规则分开，并指出老 Gmail、养号、改时区缺少可靠证据',
    },
    text: {
      en: 'The author gathered ban stories from GitHub, Reddit, LINUX DO, and V2EX, set them next to Anthropic\'s documentation, and labels those stories as community experience whose causes Anthropic has not necessarily confirmed. In the same post the author writes that practices circulating online — an aged Gmail, seven days of account warming, a fingerprint browser, and changing the system timezone or language — do not currently have reliable evidence that they prevent bans. That is the author\'s judgment. This card does not adopt it as a site conclusion, and it does not repost the tool list or third-party links from the thread.',
      zh: '作者整理了 GitHub、Reddit、LINUX DO 和 V2EX 上的封号见闻，并对照 Anthropic 的文档，把这些见闻标成社区经验，具体原因不一定已经得到官方确认。同一篇帖子里，作者写道：网上流传的老 Gmail、养号 7 天、指纹浏览器，以及修改系统时区或语言，目前都没有可靠证据证明可以防封。这是作者的判断。本卡片不把它写成站方结论，也不转载原帖里的工具清单和第三方链接。',
    },
    takeaway: {
      en: 'The post\'s point, in the author\'s words, is to keep community stories apart from official rules, and to treat aged Gmail, account warming, and timezone changes as practices that still lack reliable evidence.',
      zh: '这篇帖子里，作者要把社区经验和官方规则分开，并把老 Gmail、养号和改时区看成仍然缺少可靠证据的做法。',
    },
    tags: ['registration', 'usage', 'infrastructure'],
    relatedGuideSlug: 'antiban-essentials',
  },
  {
    id: 'ayi-ainotes-national-day-antiban-guide',
    authorName: 'AYi',
    handle: 'AYi_AInotes',
    profileUrl: 'https://x.com/AYi_AInotes',
    postUrl: 'https://x.com/AYi_AInotes/status/2106639522586829094',
    publishedAt: '2026-10-04',
    title: {
      en: 'Long-form anti-ban guide after the National Day ban reports: environment, payment, usage, local settings',
      zh: '国庆封号反馈后的万字防封指南：环境、支付、使用行为与本机设置',
    },
    text: {
      en: 'An X article organized in four layers. Environment: one fixed exit node per account, TUN mode, system timezone matched to the exit region, and WebRTC, DNS, and leftover-proxy checks. Account and payment: App Store in-app purchase as a refund fallback, and ramping from Free to Pro before Max. Usage: do not drain the weekly quota. Claude Code: official client only, with telemetry switches set in `settings.json`. It ends with an 11-step minimum setup and an ordered checklist for appeals and refunds. The post contains affiliate links for third-party IP and card services; this site does not endorse them.',
      zh: '一篇按四层组织的 X 长文。环境：每个账号固定一个出口节点、开启 TUN 模式、系统时区与出口地区一致，并检查 WebRTC、DNS 与代理残留。账号与支付：优先走 App Store 内购以保留退款退路，按 Free → Pro → Max 的顺序升级。使用行为：不要把周额度刷空。Claude Code：只用官方客户端，并在 `settings.json` 中设置遥测开关。文末给出 11 步最低稳法，以及申诉与退款的处理顺序。原帖含第三方 IP 与银行卡服务的推广链接，本站不做背书。',
    },
    takeaway: {
      en: 'Fix one exit node and one device per account, and check WebRTC, DNS, and leftover proxy variables (`ANTHROPIC_BASE_URL`, `HTTPS_PROXY`) before every login. Keep code in local Git so a ban does not take project state with it.',
      zh: '每个账号固定一个出口节点和一台设备，每次登录前检查 WebRTC、DNS 与残留代理变量（`ANTHROPIC_BASE_URL`、`HTTPS_PROXY`）。代码保存在本地 Git，避免封号时连项目状态一起丢失。',
    },
    tags: ['infrastructure', 'payment', 'claude-code'],
    relatedGuideSlug: 'antiban-essentials',
  },
  {
    id: 'minlibuilds-two-accounts-banned-same-day',
    authorName: '实践哥 Li',
    handle: 'MinLiBuilds',
    profileUrl: 'https://x.com/MinLiBuilds',
    postUrl: 'https://x.com/MinLiBuilds/status/2105890192108536029',
    publishedAt: '2026-10-02',
    title: {
      en: 'Two accounts banned on the same day with different notices: network is not the only trigger',
      zh: '两个号同日被封且提示不同：只盯网络不够',
    },
    text: {
      en: 'After sharing anti-ban tips with a friend, the author lost two accounts on the same day. One notice said the login country was wrong; the other cited a Usage Policy violation. The author says they regularly use Claude for borderline tasks such as decompilation and adult-content research, and suspects content, not only network, contributed to the ban.',
      zh: '作者向朋友传授防封经验后，自己的两个账号同日被封。一个提示登录国家不对，另一个提示违反 Usage Policy。作者表示自己常让 Claude 处理反编译、成人内容调研等边缘任务，怀疑封号不只与网络有关，内容也是原因之一。',
    },
    takeaway: {
      en: 'Bans arrive through two separate channels: access signals (region, login country) and content (Usage Policy). A clean network setup does not protect an account whose prompts trigger policy classifiers.',
      zh: '封号有两条独立通道：访问信号（地区、登录国家）与内容（Usage Policy）。网络环境再干净，也挡不住提示词触发策略分类器。',
    },
    tags: ['usage'],
    relatedGuideSlug: 'ban-case-studies',
  },
  {
    id: 'wangray-six-month-stable-setup',
    authorName: 'Ray Wang',
    handle: 'wangray',
    profileUrl: 'https://x.com/wangray',
    postUrl: 'https://x.com/wangray/status/2105658146685608265',
    publishedAt: '2026-10-01',
    title: {
      en: 'Six-month stable setup, shared during the National Day ban reports',
      zh: '国庆封号反馈期间分享：半年稳定使用的配置',
    },
    text: {
      en: 'Shares a configuration used for six months without a ban: a dedicated Mac, US-West timezone, one account that was never switched, Surge in rule mode, a dedicated residential IP in Hawaii, a US credit card, 50–80% weekly quota use, and remote access to the host when away. The author adds that no method is 100% safe and that a stable IP plus moderate usage most likely lowers the risk.',
      zh: '分享过去半年未被封的配置：独立 Mac 主机、美西时区、单账号从未切换、Surge 规则模式常开、夏威夷独立家宽 IP、美国信用卡、每周用量 50%–80%，外出时远程访问主机发起任务。作者强调不存在 100% 防封的方法，稳定 IP 加非高频使用大概率能降低风险。',
    },
    takeaway: {
      en: 'Keep it boring: one account, one device, one exit IP, and a weekly quota that stays below the limit.',
      zh: '保持稳定、少变化：一个账号、一台设备、一个出口 IP，周额度留出余量。',
    },
    tags: ['infrastructure', 'payment', 'usage'],
    relatedGuideSlug: 'environment-cleanup-and-ip-setup',
  },
  {
    id: 'realchendahuang-three-layer-defense',
    authorName: '陈大黄',
    handle: 'realchendahuang',
    profileUrl: 'https://x.com/realchendahuang',
    postUrl: 'https://x.com/realchendahuang/status/2104455272614035947',
    publishedAt: '2026-09-28',
    title: {
      en: 'Three-layer anti-ban review from dozens of field reports: leaks, billing credit, usage pacing',
      zh: '几十位用户反馈整理：网络泄漏、账单信用、调用节奏三层防线',
    },
    text: {
      en: 'Summarizes feedback from dozens of users. Many bans trace to DNS or WebRTC exposing the real location, not to the IP type. Billing credit weighs as much as network: web-page billing with domestic dual-currency or virtual cards is a frequent ban pattern, while an App Store in-app purchase with a US Apple ID hides issuer details. New accounts need a ramp-up period, and the weekly quota should not be exhausted every cycle. The author says language is not the deciding factor; network fingerprint and call frequency are.',
      zh: '整理几十位用户的反馈。不少封号的诱因是 DNS 或 WebRTC 暴露了真实位置，而不是 IP 类型。账单信用的权重不低于网络：网页端绑定国内双币卡或虚拟卡是封号高发场景，而用美区 Apple ID 走 App Store 内购可以隔离发卡行信息。新号需要缓冲期，周额度也不要每次耗尽。作者认为语言不是判定指标，网络指纹与调用频率才是。',
    },
    takeaway: {
      en: 'Run a leak check (WebRTC, DNS, system language, timezone) before each login, avoid web-page virtual-card billing, and leave quota headroom on new accounts instead of draining them within days.',
      zh: '每次登录前做泄漏自查（WebRTC、DNS、系统语言、时区），避开网页端虚拟卡支付，新号别在几天内把额度刷干，留出余量。',
    },
    tags: ['infrastructure', 'payment', 'usage'],
    relatedGuideSlug: 'antiban-essentials',
  },
  {
    id: 'kieranji404-virtual-card-ban',
    authorName: 'Kieran Ji',
    handle: 'kieranji404',
    profileUrl: 'https://x.com/kieranji404',
    postUrl: 'https://x.com/kieranji404/status/2096384314992910370',
    publishedAt: '2026-09-05',
    title: {
      en: 'Second Claude ban — likely triggered by virtual U-card payment',
      zh: 'Claude 第二次封号 — 排查原因为虚拟 U 卡支付',
    },
    text: {
      en: 'Claude account banned for the second time. After ruling out IP and registration issues, the most likely cause is paying with a high-risk virtual U-card. Recommend using Wise inbound transfers or a real debit card instead.',
      zh: 'Claude 第二次被封号。排除 IP 与注册问题后，大概率因使用虚拟 U 卡支付触发风控。建议尽量使用 Wise 入金或真实借记卡。',
    },
    takeaway: {
      en: 'Avoid high-risk virtual-card BINs; prefer Wise overseas accounts or real Visa/Mastercard debit cards.',
      zh: '避免高风险虚拟卡/U 卡卡头，推荐 Wise 境外账户或真实 Visa/Mastercard 借记卡。',
    },
    tags: ['payment'],
    relatedGuideSlug: 'payment-methods-comparison',
  },
  {
    id: 'qianyuwing-clean-gmail-registration',
    authorName: '芊羽Wing',
    handle: 'qianyuwing',
    profileUrl: 'https://x.com/qianyuwing',
    postUrl: 'https://x.com/qianyuwing/status/2096175929911296432',
    publishedAt: '2026-09-04',
    title: {
      en: 'Stable Claude Code setup amid recent ban wave',
      zh: 'Claude Code 封号潮下的稳定注册经验',
    },
    text: {
      en: 'Sharing what has kept my Claude Code account stable through the recent ban wave: use a clean Gmail registered months ago, bind a real US phone number, and set an aged Gmail as recovery email.',
      zh: '针对近期 Claude Code 封号潮的稳定经验：采用几个月前注册的干净 Gmail、绑定真实美区手机号，辅助邮箱绑定老 Gmail。',
    },
    takeaway: {
      en: 'Registration environment and email reputation matter — avoid disposable numbers and fresh throwaway inboxes.',
      zh: '注册环境与邮箱权重至关重要，避免临时虚拟号接码。',
    },
    tags: ['registration', 'claude-code'],
    relatedGuideSlug: 'account-registration-and-payment-antiban',
  },
  {
    id: 'neoaicompiler-appeal-success-day2',
    authorName: 'Neo',
    handle: 'NeoAiCompiler',
    profileUrl: 'https://x.com/NeoAiCompiler',
    postUrl: 'https://x.com/NeoAiCompiler/status/2096081821771669534',
    publishedAt: '2026-09-03',
    title: {
      en: 'Account restored on day 2 via official appeal',
      zh: '封号第 2 天通过官方申诉顺利恢复',
    },
    text: {
      en: 'Claude account disabled — submitted the standard English appeal through the official channel and got access back on day 2. Do not spin up replacement accounts while waiting.',
      zh: 'Claude 封号第 2 天通过官方申诉顺利恢复账号。申诉期间不要重复建号。',
    },
    takeaway: {
      en: 'After a ban, use the standard English appeal flow at claude.ai/restricted — reinstatement is achievable.',
      zh: '封号后不要慌乱重复建号，通过 claude.ai/restricted 标准英文申诉流程有明确成功解封概率。',
    },
    tags: ['appeal'],
    relatedGuideSlug: 'account-appeal-and-recovery-sop',
  },
  {
    id: 'raymondzhu-appeal-with-proof',
    authorName: 'Raymond Zhu',
    handle: 'raymondzhu',
    profileUrl: 'https://x.com/raymondzhu',
    postUrl: 'https://x.com/raymondzhu/status/2096210657184207105',
    publishedAt: '2026-09-04',
    title: {
      en: 'Successful reinstatement after official appeal — sharing confirmation email',
      zh: '官方申诉渠道提交后成功解封，分享解封通知邮件',
    },
    text: {
      en: 'Submitted an appeal through Anthropic\'s official channel with proof of legitimate academic/development use. Received reinstatement confirmation email within a few days.',
      zh: '在官方申诉渠道提交后成功解封 Claude 账号，分享解封通知邮件。申诉中提供了合规学术/开发用途证明。',
    },
    takeaway: {
      en: 'Include verifiable academic or development-use proof in appeals; it gives reviewers something to check.',
      zh: '申诉时附上可验证的学术或开发用途证明，让审核方有可核对的内容。',
    },
    tags: ['appeal'],
    relatedGuideSlug: 'account-appeal-and-recovery-sop',
  },
  {
    id: 'orientlinden-multi-account-failover',
    authorName: '林微明',
    handle: 'OrientLinden',
    profileUrl: 'https://x.com/OrientLinden',
    postUrl: 'https://x.com/OrientLinden/status/2096270753968628132',
    publishedAt: '2026-09-05',
    title: {
      en: 'Multi-account failover strategy with isolated IPs',
      zh: '多账号容灾策略 — 独立隔离 IP 养号',
    },
    text: {
      en: 'Production should never depend on a single Claude account. I run isolated residential IPs for separate Claude and ChatGPT backup accounts so a primary ban does not halt delivery.',
      zh: '分享多账号容灾策略：使用独立隔离 IP 分别养 Claude 与 ChatGPT 备用号，防止主号遭遇风控阻断生产业务。',
    },
    takeaway: {
      en: 'Never single-point your production stack — build an isolated primary/backup account matrix.',
      zh: '生产环境严禁单点依赖，建立隔离环境的主备账号矩阵。',
    },
    tags: ['multi-account', 'infrastructure'],
    relatedGuideSlug: 'multi-account-management',
  },
  {
    id: 'daodaodl-residential-ip-claude-code',
    authorName: 'DaoDaodl',
    handle: 'JichuanT45327',
    profileUrl: 'https://x.com/JichuanT45327',
    postUrl: 'https://x.com/JichuanT45327/status/2096151684602904651',
    publishedAt: '2026-09-03',
    title: {
      en: 'Claude Code global deployment anti-ban guide',
      zh: 'Claude Code 全局部署防封指南',
    },
    text: {
      en: 'Claude Code deployment checklist: clean US dual-ISP static residential IP, OS timezone aligned with IP region, WebRTC leak prevention on Windows/Mac. Datacenter IPs are the #1 ban trigger.',
      zh: 'Claude Code 全局部署防封指南：配置纯净美国双 ISP 静态住宅 IP + Windows/Mac 系统时区与 WebRTC 防泄漏。数据中心机房 IP 是封号重灾区。',
    },
    takeaway: {
      en: 'Datacenter IPs are high-risk — pair Claude Code with residential broadband and fully aligned local timezone.',
      zh: '数据中心机房 IP 是封号重灾区，Claude Code 需搭配住宅家宽 IP 与本地系统时区完全对齐。',
    },
    tags: ['infrastructure', 'claude-code'],
    relatedGuideSlug: 'claude-code-and-api-safety',
  },
  {
    id: 'yifanxu-claude-code-rate-limits',
    authorName: 'Yifan Xu',
    handle: 'yifanxu_ephai',
    profileUrl: 'https://x.com/yifanxu_ephai',
    postUrl: 'https://x.com/yifanxu_ephai/status/2096315059240894701',
    publishedAt: '2026-09-05',
    title: {
      en: 'Claude Code frequency and token-consumption risk boundaries',
      zh: 'Claude Code 频次与 Token 消耗风控体验',
    },
    text: {
      en: 'Documenting where high-frequency tool_use and automated requests cross from normal usage into model refusals or org-level disable. Short bursts of extreme concurrency are worse than sustained moderate load.',
      zh: '讨论高频工具调用与自动化请求触发模型拒答或组织禁用的边界。短时间超高频 tool_use 比持续中等负载更危险。',
    },
    takeaway: {
      en: 'Throttle Claude Code automation frequency and concurrent tool calls — avoid burst patterns that look like distillation.',
      zh: '控制 Claude Code 自动化频率与单次并发，避免短时间超高频 tool_use。',
    },
    tags: ['claude-code'],
    relatedGuideSlug: 'automation-safety-practices',
  },
];

/** Most recent first. */
export function getLatestCommunityPosts(limit?: number): CommunityPost[] {
  const sorted = [...COMMUNITY_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  return limit ? sorted.slice(0, limit) : sorted;
}
