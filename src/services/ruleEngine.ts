import type {
  ConfigRecommendationRow,
  FamilyProfileData,
  ProductRecommendationItem,
  RoomWaterPlan,
  WaterSolutionResult,
} from '../types/water';

function parseFamilyCount(familySize: string): number {
  if (familySize.includes('5')) return 5;
  if (familySize.includes('4')) return 4;
  if (familySize.includes('3')) return 3;
  if (familySize.includes('2')) return 2;
  return 1;
}

function parseAreaTier(houseArea: string): 'small' | 'medium' | 'large' | 'xlarge' {
  if (houseArea.includes('200㎡ 以上')) return 'xlarge';
  if (houseArea.includes('150–200')) return 'large';
  if (houseArea.includes('100–150')) return 'medium';
  return 'small';
}

function parseBudgetTier(budget: string): 'entry' | 'standard' | 'comfort' | 'premium' | 'whole' | 'unknown' {
  if (!budget || budget === '暂时不确定' || budget === '已跳过') return 'unknown';
  if (budget.includes('1000 元以内')) return 'entry';
  if (budget.includes('1000–3000')) return 'standard';
  if (budget.includes('3000–5000')) return 'comfort';
  if (budget.includes('5000–10000')) return 'premium';
  if (budget.includes('10000')) return 'whole';
  return 'unknown';
}

/**
 * 本地规则引擎：在未配置大语言模型 API 或网络异常时，
 * 依据家庭人数、户型、面积、场景、现有设备、预算及补充关注生成差异化家庭用水方案（明确标记演示模式）。
 */
export function generateLocalWaterSolution(
  profile: FamilyProfileData,
  fallbackReason?: string,
): WaterSolutionResult {
  const familyCount = parseFamilyCount(profile.familySize);
  const areaTier = parseAreaTier(profile.houseArea);
  const budgetTier = parseBudgetTier(profile.budget);
  const needs = profile.waterNeeds.length > 0 ? profile.waterNeeds : ['日常直饮', '厨房烹饪用水'];
  const existing = profile.existingDevices;
  const note = profile.additionalNeeds.trim();

  const wantsDrink = needs.includes('日常直饮') || needs.includes('多种场景都需要');
  const wantsKitchen = needs.includes('厨房烹饪用水') || needs.includes('多种场景都需要');
  const wantsBath = needs.includes('洗漱和沐浴') || needs.includes('全屋净水') || needs.includes('多种场景都需要');
  const wantsLaundry = needs.includes('洗衣及生活用水') || needs.includes('全屋净水') || needs.includes('多种场景都需要');
  const wantsWholeHouse =
    needs.includes('全屋净水') ||
    needs.includes('多种场景都需要') ||
    note.includes('全屋') ||
    profile.houseType === '别墅' ||
    profile.houseType === '大平层';

  const hasPreFilter = existing.includes('已安装前置过滤器') || existing.includes('已有多种净水设备');
  const hasUnderSink = existing.includes('已安装厨下净水器') || existing.includes('已有多种净水设备');
  const hasCentral = existing.includes('已安装中央净水设备') || existing.includes('已有多种净水设备');

  const prefersEasyInstall =
    note.includes('安装简单') || note.includes('租房') || note.includes('免安装') || profile.houseType === '公寓';
  const hasElderlyOrKids =
    note.includes('老人') || note.includes('孩子') || note.includes('宝宝') || note.includes('母婴');
  const prefersLowMaintenance = note.includes('换滤芯') || note.includes('麻烦') || note.includes('省心');

  const budgetDisplay = profile.budget && profile.budget !== '已跳过' ? profile.budget : '暂未限定预算';
  const familySummary = `${profile.familySize || '未填人数'} · ${profile.houseType || '普通住宅'}（${profile.houseArea || '面积待确认'}） · 关注${needs.slice(0, 3).join('、')} · ${budgetDisplay}`;

  // 动态需求分析
  const analysisParts: string[] = [];
  analysisParts.push(
    `根据你提供的信息，你家为${profile.familySize || '常规'}常住的${profile.houseType || '住宅'}（约 ${profile.houseArea || '常规面积'}），核心关注${needs.join('、')}。`,
  );

  if (wantsDrink || wantsKitchen) {
    if (familyCount >= 4) {
      analysisParts.push(
        `由于家庭成员较多，日常直饮与厨房做饭煲汤的用水高峰集中，建议优先配置接水效率更高的末端精滤方案。`,
      );
    } else if (prefersEasyInstall) {
      analysisParts.push(
        `结合你对安装便捷性或居住户型的考虑，可以优先评估免改水路的台式净饮方案，或在橱柜空间允许时配置紧凑型厨下净水设备。`,
      );
    } else {
      analysisParts.push(
        `建议先保障饮水与厨房烹饪这两大入口场景，再视水路空间与预算逐步延伸至生活用水防护。`,
      );
    }
  }

  if (wantsWholeHouse || wantsBath || wantsLaundry) {
    if (budgetTier === 'entry' || budgetTier === 'standard') {
      analysisParts.push(
        `在当前预算范围内，建议先从“入户前置过滤 + 末端饮水”打好基础，后续有余量或结合当地原水硬度检测后再评估中央净水与软水扩展。`,
      );
    } else if (areaTier === 'large' || areaTier === 'xlarge' || profile.houseType === '别墅' || profile.houseType === '大平层') {
      analysisParts.push(
        `房屋面积与多卫多点位特点很适合规划分层供水架构：入户总管先拦截大颗粒杂质，再区分生活净水/软水支路与厨房末端直饮支路。`,
      );
    } else {
      analysisParts.push(
        `针对洗漱、沐浴及洗衣需求，可在确认入户总管空间与当地原水硬度后，评估前置过滤叠加中央净水或软水设备。`,
      );
    }
  }

  if (hasUnderSink || hasPreFilter || hasCentral) {
    const installedList = existing.filter((d) => d !== '没有安装' && d !== '不太清楚').join('、');
    analysisParts.push(
      `注意到你家目前已有「${installedList}」，本方案将重点围绕查漏补缺与滤芯状态核查展开，避免重复投入。`,
    );
  }

  if (hasElderlyOrKids) {
    analysisParts.push(
      `针对家中有老人和孩子的特点，建议重点关注多档便捷温控饮水体验及定期滤芯提醒，让日常冲调与饮水更省心。`,
    );
  }

  if (prefersLowMaintenance) {
    analysisParts.push(
      `为了减少后期频繁维护的麻烦，建议优先考虑冲洗型前置搭配长效滤芯或快捷抽拉换芯结构的末端设备，并借助提醒机制统一安排保养。`,
    );
  }

  // 场景洞察要点
  const scenarioInsights: string[] = [];
  if (wantsDrink) {
    scenarioInsights.push(
      hasElderlyOrKids
        ? '饮水场景：老人与儿童日常饮水频次高，建议优先建立稳定直饮水源，并可配合即热温控提升日常便利度。'
        : `饮水场景：${profile.familySize || '家庭'}日常直饮建议优先落地末端精滤，按需匹配紧凑型或大通量机型。`,
    );
  }
  if (wantsKitchen) {
    scenarioInsights.push(
      '厨房烹饪：洗菜、淘米与煲汤用水量大于单次直饮，若厨房水槽下方条件允许，厨下直饮设备通常比台式水箱更省心。',
    );
  }
  if (wantsBath || wantsLaundry) {
    scenarioInsights.push(
      '洗浴与生活用水：改善沐浴触感与减少卫浴水垢高度依赖当地原水硬度，建议安装前先由顾问初测原水硬度与水压再定型。',
    );
  }
  if (scenarioInsights.length < 2) {
    scenarioInsights.push(
      '分步规划建议：净水系统可按照“先饮水安全、再全屋防护、后舒适软水”的顺序灵活分阶段落地。',
    );
  }

  // 推荐净水配置表
  const recommendedConfigs: ConfigRecommendationRow[] = [];

  if (wantsDrink) {
    recommendedConfigs.push({
      scene: '日常直饮',
      deviceType: prefersEasyInstall && familyCount <= 2 ? '台式净饮一体设备或紧凑型末端净水设备' : '厨下末端精滤净水设备',
      priority: hasUnderSink ? '按需评估' : '核心建议',
      note: hasUnderSink
        ? '已装厨下机型时，建议先核查滤芯使用周期，必要时在客厅补充台式即热净饮。'
        : familyCount >= 4
          ? '多人口家庭建议重点评估大通量规格，减少高峰接水等待。'
          : '优先覆盖每日直接入口饮水需求。',
    });
  }

  if (wantsKitchen) {
    recommendedConfigs.push({
      scene: '厨房烹饪用水',
      deviceType: '厨下净水设备（与日常直饮共用末端支路）',
      priority: hasUnderSink ? '按需评估' : '核心建议',
      note: '需提前确认水槽下方净空尺寸、电源插座及下水口条件。',
    });
  }

  recommendedConfigs.push({
    scene: '全屋前置过滤',
    deviceType: '入户前置过滤设备',
    priority: hasPreFilter ? '按需评估' : budgetTier === 'entry' ? '核心建议' : '核心建议',
    note: hasPreFilter
      ? '家中已安装前置过滤，建议定期按说明书冲洗排污并检查水压表状态。'
      : '作为全屋第一道物理拦截，可保护后端净水器、热水器与洗衣机进水阀。',
  });

  if (wantsBath || wantsLaundry || wantsWholeHouse) {
    recommendedConfigs.push({
      scene: '全屋多场景生活用水',
      deviceType:
        budgetTier === 'premium' || budgetTier === 'whole' || areaTier === 'large' || areaTier === 'xlarge'
          ? '中央净水系统 + 按原水硬度评估中央软水系统'
          : '根据水源硬度、安装空间及预算阶段评估中央净水/软水设备',
      priority: hasCentral ? '按需评估' : budgetTier === 'whole' || budgetTier === 'premium' ? '核心建议' : '进阶选配',
      note: '需结合入户总管布局、设备间/阳台承重及当地原水硬度实测后最终确定。',
    });
  }

  // 推荐沁园演示产品（严格引用 QINYUAN_DEMO_PRODUCTS 中的 ID）
  const recommendedProducts: ProductRecommendationItem[] = [];

  if (!hasPreFilter) {
    recommendedProducts.push({
      productId: 'qy-demo-prefilter',
      matchTag: budgetTier === 'entry' ? '高性价比起步' : '入户首道防护',
      reason: `针对你的${profile.houseType || '家庭'}入户管路，作为首道物理粗滤无须频繁换芯，可减少泥沙铁锈进入厨房净水与涉水家电。`,
    });
  }

  if (prefersEasyInstall || (hasUnderSink && hasElderlyOrKids)) {
    recommendedProducts.push({
      productId: 'qy-demo-desktop-hot',
      matchTag: hasElderlyOrKids ? '多档温控省心' : '免改水路直用',
      reason: hasElderlyOrKids
        ? '结合家中有老人与孩子的日常冲调泡茶需求，台式净饮一体机免改水路、多档温控更便捷。'
        : `契合你关注“${prefersEasyInstall ? '安装简单/公寓居住' : '灵活饮水'}”的需求，插电即可在客厅或桌面使用。`,
    });
  }

  if (!hasUnderSink && budgetTier !== 'entry') {
    if (familyCount >= 3 || budgetTier === 'comfort' || budgetTier === 'premium' || budgetTier === 'whole' || prefersLowMaintenance) {
      recommendedProducts.push({
        productId: 'qy-demo-ro-flagship',
        matchTag: familyCount >= 3 ? `适配 ${profile.familySize}` : '厨下核心推荐',
        reason: `针对${profile.familySize || '家庭'}的日常直饮与厨房烹饪需求，大通量架构接水更快${prefersLowMaintenance ? '，便捷换芯设计也有助于降低日常维护负担' : ''}。`,
      });
    } else {
      recommendedProducts.push({
        productId: 'qy-demo-ro-compact',
        matchTag: '紧凑橱柜优选',
        reason: `适配${profile.houseArea || '中小户型'}厨房空间与当前预算区间，专注解决日常直饮与基础做饭用水需求。`,
      });
    }
  } else if (!hasUnderSink && budgetTier === 'entry' && !prefersEasyInstall) {
    recommendedProducts.push({
      productId: 'qy-demo-ro-compact',
      matchTag: '预算进阶备选',
      reason: '若计划一步到位解决厨房直饮，可在前置过滤之外结合预算评估紧凑型厨下净水设备。',
    });
  }

  if (
    !hasCentral &&
    (wantsWholeHouse || wantsBath || wantsLaundry) &&
    (budgetTier === 'premium' || budgetTier === 'whole' || budgetTier === 'unknown' || areaTier === 'large' || areaTier === 'xlarge')
  ) {
    recommendedProducts.push({
      productId: 'qy-demo-central-purifier',
      matchTag: '全屋生活净水',
      reason: `针对你关注的${needs.filter((n) => n.includes('洗') || n.includes('全屋') || n.includes('多种')).join('、') || '全屋用水'}场景，覆盖多点位生活用水净化需求（需勘测总管空间）。`,
    });
  }

  if (
    (wantsBath || wantsWholeHouse) &&
    (budgetTier === 'whole' || areaTier === 'xlarge' || profile.houseType === '别墅' || note.includes('软水') || note.includes('水垢'))
  ) {
    recommendedProducts.push({
      productId: 'qy-demo-central-softener',
      matchTag: '舒适沐浴选配',
      reason: `结合${profile.houseType || '大空间'}多卫沐浴与生活洗护场景，建议在确认当地原水硬度后评估搭配中央软水系统。`,
    });
  }

  // 保底确保至少推荐 2 款演示产品
  if (recommendedProducts.length === 0) {
    recommendedProducts.push({
      productId: 'qy-demo-ro-flagship',
      matchTag: '家庭核心参考',
      reason: '作为家庭饮水升级与旧机换新参考配置，兼顾直饮与烹饪高频需求。',
    });
  }
  if (recommendedProducts.length === 1 && !recommendedProducts.some((p) => p.productId === 'qy-demo-desktop-hot')) {
    recommendedProducts.push({
      productId: 'qy-demo-desktop-hot',
      matchTag: '多场景补充',
      reason: '可作为客厅或书房的免安装即热饮水补充，与原有设备形成互补。',
    });
  }

  // 全屋五空间互动方案
  const roomPlans: RoomWaterPlan[] = [
    {
      roomId: 'kitchen',
      roomName: '厨房',
      sceneTitle: '饮水与烹饪核心区',
      recommendedDevice: hasUnderSink
        ? '现有厨下净水器核检 / 必要时升级大通量厨下净水设备'
        : familyCount >= 3
          ? '大通量厨下末端直饮净水器 + 入户前置过滤'
          : '紧凑型厨下直饮净水器 + 入户前置过滤',
      waterPurpose: '日常直饮、淘米洗菜、煲汤做饭与咖啡冲泡',
      isPrimaryNeed: wantsDrink || wantsKitchen,
      tips: '厨房是家庭入口用水的核心节点，建议优先确认水槽下方空间、三孔电源与独立饮水龙头安装孔位。',
    },
    {
      roomId: 'living',
      roomName: '客厅',
      sceneTitle: '会客与多温直饮区',
      recommendedDevice: hasElderlyOrKids || prefersEasyInstall ? '台式净饮一体机（免改水路）' : '按需选配台式净饮机或管线饮水机',
      waterPurpose: '日常随时饮水、长辈泡茶、儿童温水冲调与待客',
      isPrimaryNeed: wantsDrink && (hasElderlyOrKids || prefersEasyInstall || areaTier !== 'small'),
      tips: '若不想反复往返厨房烧水，在餐边柜或客厅摆放免安装台式净饮设备，能显著提升全家喝水便利度。',
    },
    {
      roomId: 'bathroom',
      roomName: '浴室',
      sceneTitle: '洗漱与沐浴护肤区',
      recommendedDevice:
        wantsBath && (budgetTier === 'premium' || budgetTier === 'whole' || areaTier === 'large' || areaTier === 'xlarge')
          ? '中央净水 + 按硬度评估中央软水系统'
          : '入户前置过滤（进阶可评估中央净水/软水）',
      waterPurpose: '日常洗脸刷牙、淋浴沐浴与花洒防堵护具',
      isPrimaryNeed: wantsBath,
      tips: '花洒易结垢或洗后皮肤紧绷常与原水硬度有关，是否需要软水建议结合当地水质硬度检测结果决定。',
    },
    {
      roomId: 'restroom',
      roomName: '卫生间',
      sceneTitle: '卫浴器具防护区',
      recommendedDevice: '入户前置过滤 + 全屋主路净化（按需）',
      waterPurpose: '智能马桶喷嘴保护、台盆龙头防泥沙堵塞',
      isPrimaryNeed: wantsWholeHouse || wantsBath,
      tips: '如果家中有智能马桶或恒温龙头，加装入户前置过滤器有助于拦截管道颗粒杂质，降低阀芯堵塞风险。',
    },
    {
      roomId: 'laundry',
      roomName: '洗衣区',
      sceneTitle: '衣物洗护与涉水家电区',
      recommendedDevice:
        wantsLaundry && (budgetTier === 'premium' || budgetTier === 'whole')
          ? '入户前置过滤 + 中央净水/软水支路'
          : '入户前置过滤保护进水阀',
      waterPurpose: '日常洗衣、贴身衣物漂洗与洗衣机进水保护',
      isPrimaryNeed: wantsLaundry,
      tips: '前置过滤可拦截管网泥沙保护洗衣机电磁阀；若水质偏硬且重视衣物柔软度，可进一步评估软水支路。',
    },
  ];

  // 设备管理与滤芯维护建议
  const maintenanceAdvice: string[] = [
    '入户前置过滤：建议每隔 15–30 天定时冲洗排污一次，保持滤网通畅，无须频繁更换常规滤芯。',
    prefersLowMaintenance
      ? '末端直饮设备：结合你希望减少换芯麻烦的偏好，建议优先关注长效复合滤芯结构并开启到期提醒，集中安排年度保养。'
      : '末端直饮设备：预处理复合滤芯与主膜滤芯更换周期不同，建议结合实际用水人数与设备提醒定期更换。',
    hasUnderSink || hasPreFilter || hasCentral
      ? '现有设备巡检：建议先查看家中已有净水设备上次换芯时间与出水流速变化，避免超期服役影响体验。'
      : '停用维护习惯：若全家外出多日未用水，归家后建议先打开净水龙头排放一小段存水后再饮用。',
  ];

  // 需要进一步确认的信息
  const confirmationItems: string[] = [
    '当地自来水原水水质情况（如 TDS、余氯及水硬度需通过专业上门初测或水务数据确认）。',
    '入户主水管位置、管径规格、静态水压范围以及周边是否具备排水地漏。',
    '厨房水槽下方净空尺寸（宽/深/高）及橱柜内是否已预留 220V 电源插座。',
    ...(wantsWholeHouse || wantsBath
      ? ['如考虑中央净水或软水系统，需提前确认设备摆放承重空间及饮用/生活双管路走向。']
      : []),
  ];

  const nextServiceSuggestions: string[] = [
    '预约沁园专业水顾问免费上门勘测橱柜与水路空间，获取精确安装可行性评估。',
    '对比推荐演示配置的核心参数与滤芯后期维护周期，确认更贴合预算的组合。',
    '若处于新房装修或旧房水电改造阶段，建议在水电交底前先确定全屋净水点位。',
  ];

  return {
    source: 'rule-engine',
    fallbackReason,
    generatedAt: Date.now(),
    familySummary,
    demandAnalysis: analysisParts.join(''),
    scenarioInsights,
    recommendedConfigs,
    recommendedProducts: recommendedProducts.slice(0, 4),
    roomPlans,
    maintenanceAdvice,
    confirmationItems,
    nextServiceSuggestions,
    disclaimer:
      '当前为演示模式（基于家庭用水规则引擎与演示产品资料生成），仅用于家庭智慧用水配置规划参考，不构成专业水质检测报告或真实产品性能认证。最终选型与安装请以实地水质与水路勘测为准。',
  };
}

/**
 * 本地对话问答降级引擎：在离线或未配置大模型 API 时响应用户自由提问。
 */
export function generateLocalChatReply(
  userMessage: string,
  profile: FamilyProfileData,
): { reply: string; source: 'rule-engine' } {
  const msg = userMessage.trim();

  if (msg.includes('滤芯') || msg.includes('维护') || msg.includes('换芯')) {
    return {
      source: 'rule-engine',
      reply:
        '不同设备类型的维护节奏有所不同：入户前置过滤通常只需定期排污冲洗；厨下直饮设备的复合前置滤芯一般建议约 6–12 个月结合实际用水量更换，主 RO 膜寿命通常更长（具体周期以所选型号官方说明及当地水质为准）。你可以继续完成下方问答，我会在方案里为你整理专属的维护建议。',
    };
  }

  if (msg.includes('水质') || msg.includes('检测') || msg.includes('TDS') || msg.includes('水垢')) {
    return {
      source: 'rule-engine',
      reply:
        '我无法仅凭线上对话直接得出你家的真实水质检测结果。如果日常烧水明显感到有水垢，通常提示当地自来水硬度偏高；建议后续预约沁园专业顾问携带工具上门初测原水情况，再确认是否需要叠加软水或特定滤芯组合。',
    };
  }

  if (msg.includes('安装') || msg.includes('租房') || msg.includes('打孔') || msg.includes('空间')) {
    return {
      source: 'rule-engine',
      reply:
        '如果担心橱柜空间小、没有预留电源或者属于租房不便改造水路，可以重点考虑免安装的台式净饮一体机（插电即可使用）；如果计划安装厨下净水器或全屋设备，建议先确认水槽下方宽深高尺寸、电源插座以及入户总管排污条件。',
    };
  }

  if (msg.includes('全屋') || msg.includes('中央') || msg.includes('软水') || msg.includes('预算')) {
    return {
      source: 'rule-engine',
      reply:
        '全屋净水并不一定要一次性全部配齐，可以根据预算与户型分步规划：基础级可先做“入户前置 + 厨下直饮”；进阶全屋再结合房屋面积、管道空间与原水硬度，依次评估中央净水（改善生活用水）与中央软水（改善沐浴洗衣触感）。',
    };
  }

  const contextHint = profile.familySize
    ? `结合你目前填写的「${profile.familySize}${profile.houseType ? ' · ' + profile.houseType : ''}」信息，`
    : '';

  return {
    source: 'rule-engine',
    reply: `${contextHint}我已记下你的关注点（“${msg.slice(0, 32)}${msg.length > 32 ? '…' : ''}”）。为了给出更精准的净水配置与产品建议，建议你继续点击下方选项完成需求收集，我会把你的补充问题一并纳入最终家庭用水方案中。（当前为演示问答模式）`,
  };
}
