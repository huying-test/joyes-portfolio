// Project credits follow the PDF. A period marked 任职期间 is the employment
// period, used when the source does not give separate project dates.
(() => {
  const credits = {
    betterwe: {
      title: 'SKG × BetterWE 健身体能赛', ability: 'marketing',
      channels: '赛事现场、小红书', time: '2026.03–2026.07（任职期间）',
      role: '品牌方项目统筹', scope: '战队招募、合作对接、现场执行与传播协同'
    },
    oto: {
      title: 'OTO 香港母亲节营销', ability: 'marketing',
      channels: 'Instagram、Facebook、Google Ads、WhatsApp', time: '2026.05',
      role: '整合营销项目负责人', scope: '传播策划、红人协同、门店联动与投放优化'
    },
    remomo: {
      title: 'iReader × Remomo 品牌 IP', ability: 'brand',
      channels: '品牌内容、应用物料', time: '2023.11–2026.03（任职期间）',
      role: '品牌 IP 策划', scope: '人设定义、内容延展与应用规划'
    },
    merchandise: {
      title: 'iReader 品牌周边', ability: 'brand',
      channels: '小红书、抖音、微信', time: '2023.11–2026.03（任职期间）',
      role: '周边策划与执行', scope: '周边规划、打样、采购与复盘'
    },
    tango: {
      title: 'iReader Tango 新品上市', ability: 'marketing',
      channels: '小红书、品牌电商渠道', time: '2025.04–05',
      role: '营销与内容策划', scope: '小红书直播、UGC 活动与电商权益协同'
    },
    ocean4plus: {
      title: 'iReader Ocean 4 Plus 新品上市', ability: 'marketing',
      channels: '小红书', time: '2024.10',
      role: '旗舰新品整合营销负责人', scope: '营销策划、内容策划与帐号协同'
    },
    zhanqingyun: {
      title: 'iReader × 詹青云', ability: 'marketing',
      channels: '小红书、品牌电商页面', time: '2024.08–10',
      role: '营销侧策划与内容负责人', scope: '内容策划、官号宣发、媒介协同'
    },
    'user-growth': {
      title: 'iReader 用户活动与新品转化', ability: 'marketing',
      channels: '小红书、微博、微信、企业微信、淘宝、京东、抖音', time: '2023.11–2026.03',
      role: '项目负责人', scope: '活动策划、UGC 运营、社群与电商协同'
    },
    neo: {
      title: 'iReader 新品内容策划营销', ability: 'content',
      channels: '新品预热与上市传播', time: '2023.12–2025.01（其他新品案例）',
      role: '新品及系列传播策划', scope: '传播主题、传播文案与视觉创意方向'
    },
    longform: {
      title: 'iReader / LINGMEICHEN 长文策划', ability: 'content',
      channels: '微信公众号', time: '2022.11–2023.06、2023.11–2026.03（任职期间）',
      role: '长文内容策划', scope: '选题策划、文案撰写与图文结构'
    },
    fonts: {
      title: 'iReader 短内容策划', ability: 'content',
      channels: '小红书', time: '2023.11–2026.03（任职期间）',
      role: '短内容策划', scope: '字体推荐、主题屏保、玩机教程、笔记模板与场景内容'
    },
    xiaohongshu: {
      title: 'iReader 小红书官号与 KOS 矩阵', ability: 'account',
      channels: '小红书', time: '2023.11–2026.03（任职期间）',
      role: '官号与矩阵内容策划', scope: '官号定位与选题、CEO 及员工帐号内容规划'
    },
    wechat: {
      title: 'iReader 公众号运营', ability: 'account',
      channels: '微信公众号', time: '2023.11–2026.03（任职期间）',
      role: '公众号内容与用户运营', scope: '玩机教程、交流社区与积分商城'
    },
    double11: {
      title: 'iReader 双十一达人营销', ability: 'creator',
      channels: '小红书、抖音', time: '2025.09–11',
      role: '拉新项目负责人', scope: '达人拓展、合作选题、预算与投流'
    },
    'fashion-week': {
      title: 'LINGMEICHEN × 深圳时装周', ability: 'brand',
      channels: '线下秀场、受邀媒体', time: '2023',
      role: '项目负责人', scope: '活动策划、视觉与物料统筹、媒体邀约、现场执行'
    },
    'spring-summer': {
      title: 'LINGMEICHEN 春夏系列形象大片', ability: 'brand',
      channels: '品牌形象大片与传播物料', time: '2023 春夏',
      role: '创意团队协作', scope: '方案讨论、拍摄执行、后期与传播文案'
    },
    'holiday-content': {
      title: 'LINGMEICHEN 节日内容拍摄', ability: 'content',
      channels: '品牌社媒帐号', time: '2022.11–2023.06（任职期间）',
      role: '内容与拍摄策划', scope: '主题策划、拍摄执行与社媒发布'
    },
    'social-accounts': {
      title: 'LINGMEICHEN 微博与视频号', ability: 'account',
      channels: '微博、微信视频号', time: '2022.11–2023.06（任职期间）',
      role: '品牌帐号运营', scope: '选题与互动、脚本策划、视频制作协同'
    },
    'creator-partnerships': {
      title: 'LINGMEICHEN 达人合作与内容二创', ability: 'creator',
      channels: '品牌社媒帐号', time: '2022.11–2023.06（任职期间）',
      role: '达人合作与内容执行', scope: '达人筛选、素材审核、视觉二创与发布'
    }
  };
  const abilities = {
    brand: '品牌策划',
    marketing: '整合营销',
    content: '内容策划',
    account: '帐号运营',
    creator: '达人合作'
  };

  const mastheads = {
    betterwe: ['.screen-one .board > header', null, 'h1 span'],
    oto: ['.screen-one header', null, '.screen-one .story h1 em'],
    remomo: ['.board > header', '.role'],
    merchandise: ['.board > header', 'p'],
    tango: ['#one > header', ':scope > span:last-child', 'b'],
    ocean4plus: ['#one .board > header', ':scope > span:last-child'],
    zhanqingyun: ['.panel.intro .top', '.meta', '.accent'],
    'user-growth': ['.reference-activity .web-project-masthead', '.web-project-phase'],
    neo: ['#one > header', ':scope > span:last-child', 'h1 span'],
    longform: ['.stage header', '.header-label'],
    fonts: ['.hero header', '.section-name'],
    xiaohongshu: ['.site-header', '.platform'],
    wechat: ['.masthead', '.platform'],
    double11: ['.kol-overview-header .web-project-masthead', '.web-project-phase'],
    'fashion-week': ['.cover > header', '.phase'],
    'spring-summer': ['.hero .masthead', ':scope > span:last-child'],
    'holiday-content': ['.reference-shoot .web-project-masthead', '.web-project-phase'],
    'social-accounts': ['.page > header', ':scope > span:last-child'],
    'creator-partnerships': ['.creator-overview .web-project-masthead', '.web-project-phase']
  };

  function addDetail(list, label, value) {
    const detail = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    detail.append(term, description);
    list.append(detail);
  }

  const project = document.currentScript.dataset.project;
  const key = project?.replace(/^(skg|ireader|lingmeichen)-/, '');
  const credit = credits[key];
  const [mastheadSelector, rightSelector, accentSelector] = mastheads[key] ?? [];
  const masthead = mastheadSelector && document.querySelector(mastheadSelector);
  const slot = rightSelector ? masthead?.querySelector(rightSelector) : masthead;
  if (!credit || !slot) return;

  const ability = abilities[credit.ability];
  const originalLabel = slot.textContent.trim().replaceAll('账号', '帐号');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'case-credit-trigger';
  const label = document.createTextNode(originalLabel.includes(ability) ? '项目资料' : ability);
  // Reuse the handwritten outline around JOYE on the profile page.
  const svgNS = 'http://www.w3.org/2000/svg';
  const circle = document.createElementNS(svgNS, 'svg');
  circle.setAttribute('viewBox', '0 0 220 100');
  circle.setAttribute('preserveAspectRatio', 'none');
  circle.setAttribute('aria-hidden', 'true');
  const stroke = document.createElementNS(svgNS, 'path');
  stroke.setAttribute('d', 'M211 23C171 1 57-2 13 25-23 49 9 92 97 91c78 0 137-23 114-54C192 9 72 6 24 19');
  circle.append(stroke);
  trigger.append(label, circle);
  trigger.setAttribute('aria-label', ability + ' · 查看项目资料');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'case-credit-dialog');
  if (!rightSelector) {
    masthead.classList.add('case-credit-masthead');
  }
  const accent = accentSelector
    ? masthead.querySelector(accentSelector) || document.querySelector(accentSelector)
    : slot;
  const inheritedStyle = getComputedStyle(slot);
  const accentColor = getComputedStyle(accent || slot).color;
  trigger.style.color = accentColor;
  const placeTrigger = () => {
    const parent = rightSelector && getComputedStyle(slot).display === 'none'
      ? masthead
      : slot;
    if (trigger.parentElement === parent) return;
    trigger.classList.toggle('case-credit-trigger-inline', Boolean(rightSelector && parent === slot));
    trigger.classList.toggle('case-credit-trigger-standalone', Boolean(rightSelector && parent === masthead));
    parent.append(trigger);
  };
  placeTrigger();
  if (rightSelector) addEventListener('resize', placeTrigger, { passive: true });

  const dialog = document.createElement('dialog');
  dialog.id = 'case-credit-dialog';
  dialog.className = 'case-credit-dialog';
  dialog.style.fontFamily = inheritedStyle.fontFamily;
  dialog.style.setProperty('--case-credit-accent', accentColor);
  dialog.setAttribute('aria-labelledby', 'case-credit-title');
  const form = document.createElement('form');
  form.method = 'dialog';
  const close = document.createElement('button');
  close.type = 'submit';
  close.textContent = '关闭';
  close.autofocus = true;
  form.append(close);
  const name = document.createElement('p');
  name.id = 'case-credit-title';
  name.textContent = credit.title;
  const details = document.createElement('dl');
  addDetail(details, '平台 / 渠道', credit.channels);
  addDetail(details, '时间', credit.time);
  addDetail(details, '我的角色', credit.role);
  addDetail(details, '负责板块', credit.scope);
  dialog.append(form, name, details);
  document.body.append(dialog);
  trigger.addEventListener('click', () => dialog.showModal());
})();
