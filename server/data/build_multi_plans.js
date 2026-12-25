const fs = require('fs');
const path = require('path');

const serverDataDir = __dirname;
const clientDataDir = path.resolve(__dirname, '../../client/src/data');
const historyDataDir = '/Users/pailchen/LocalHub/01-apps/travel/server/data';

// 1. Yunnan Sub-Plan 1: 自驾游 (小米 YU7 纯电 SUV)
const ynEvDays = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'reverseDays.json'), 'utf-8')).map((d) => ({
  ...d,
  id: `ynev-d0${d.day_number}`,
  plan_id: 'plan-yn-ev',
}));
const ynBasePois = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'reversePois.json'), 'utf-8'));
const ynBaseTraj = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'highwayTrajectories.json'), 'utf-8'));

// 2. Historical Project: South China 13-Day Roadtrip
const scDaysRaw = JSON.parse(fs.readFileSync(path.join(historyDataDir, 'reverseDays.json'), 'utf-8'));
const scPoisRaw = JSON.parse(fs.readFileSync(path.join(historyDataDir, 'reversePois.json'), 'utf-8'));
const scTrajRaw = JSON.parse(fs.readFileSync(path.join(historyDataDir, 'highwayTrajectories.json'), 'utf-8'));

const scDays = scDaysRaw.map((d) => ({
  ...d,
  id: `sc-d${String(d.day_number).padStart(2, '0')}`,
  plan_id: 'plan-south-china',
}));
const scPois = scPoisRaw.map((p, idx) => ({
  ...p,
  id: `sc-poi-${idx + 1}`,
  plan_id: 'plan-south-china',
}));

// 3. Yunnan Sub-Plan 2: 全程纯玩小团 (6-8人商务车一价全包全程跟走)
function makeFullTourDays() {
  const overrides = {
    1: {
      title: '飞抵昆明·纯玩小团专车接机入住滇池/市区酒店',
      highway_codes: '6-8人纯玩小团专车 24h 接机（零租车手续）',
      toll_amount: 0,
      lodging_city: '团含昆明舒适型含早酒店（无需自行找房，管家提前安排）',
      energy_tips: '落地出航站楼即有接机专车送到酒店门口，全程不用自己开车或找充电桩。',
      ticket_tips: '全程 6-8人纯玩商务车小团（7天6晚昆大丽全包套餐约 ¥3,180~3,580/人，含6晚含早住宿+全程商务车+苍山/玉龙雪山大索道+门票+氧气防寒服）。',
      afternoon_plan: '下午飞抵昆明长水机场，小团接机管家专车迎候，50 分钟直达酒店办理入住，签正规纯玩无购物电子合同。',
      driving_tips: '选团铁律：认准携程/飞猪自营或高分「6-8人纯玩商务车小团（0购物0自费）」，拒绝大巴低价团。',
    },
    2: {
      title: '海埂大坝喂鸥·随小团商务车西进大理古城',
      highway_codes: '6-8人纯玩商务车全程随行（新昆楚大高速约 3.8h）',
      toll_amount: 0,
      lodging_city: '团含大理古城周边特色客栈/含早舒适酒店',
      energy_tips: '车上补觉看风景即可，中途服务区自由休整，无任何驾驶与补能压力。',
      morning_plan: '08:30 随小团商务车前往【海埂大坝】喂红嘴鸥、拍西山远景；午餐品尝地道过桥米线。',
      afternoon_plan: '13:00 乘坐宽敞商务车沿新昆楚大高速前往大理，17:00 入住酒店后自由夜游大理古城。',
      driving_tips: '12/30 降温阴雨路段由当地资深专职司兼导稳健驾驶，自己在后排安心休息。',
    },
    3: {
      title: '大理跟团畅玩·苍山索道踏雪 + 崇圣寺/喜洲人文',
      highway_codes: '6-8人纯玩商务车景区接驳',
      toll_amount: 0,
      lodging_city: '续住团含大理含早酒店（跨年夜免抢房溢价）',
      energy_tips: '领队统一预约并衔接苍山索道票，若遇大风停运无缝切换备选索道。',
      ticket_tips: '苍山索道及进山门票均已包含在纯玩小团团费中，免排队抢票。',
      driving_tips: '晚上散团后自由在大理古城人民路/洱海边跨年，既有跟团省心又有夜晚自由度。',
    },
    4: {
      title: '元旦环洱海全景跟车旅拍·龙龛水杉至双廊文笔村',
      highway_codes: '6-8人纯玩商务车环洱海（含单车骑行体验+随车旅拍点）',
      is_toll_free: 1,
      toll_amount: 0,
      lodging_city: '续住团含大理或双廊周边含早酒店',
      energy_tips: '司兼导熟知海西生态廊道与海东所有免排队机位，下车拍照、上车暖风休息。',
      morning_plan: '08:00 商务车出发打卡【龙龛码头/生态廊道】冬日红水杉与红嘴鸥 → 【磻溪 S 弯】骑行 → 【喜洲古镇】尝喜洲粑粑。',
      afternoon_plan: '午后沿环海东路畅游【双廊古镇】【小普陀】【文笔村/理想邦】俯瞰苍山日落。',
      driving_tips: '元旦环海车流密集，小团司机负责找车位与接应，彻底告别停车焦虑。',
    },
    5: {
      title: '商务车北上丽江·束河/白沙古镇与丽江夜景',
      highway_codes: '6-8人纯玩商务车（G5611 大丽高速 2.5h）',
      toll_amount: 0,
      lodging_city: '团含丽江古城外围舒适含早酒店（车到门口免拖箱）',
      energy_tips: '行李全程放商务车后备箱直达丽江酒店门口，不用上下高铁搬箱子。',
      morning_plan: '09:30 早餐后乘商务车沿大丽高速轻松北上，中午抵达丽江用纳西特色餐。',
      afternoon_plan: '下午随团或半自由漫游【束河古镇】【白沙古镇】仰望玉龙雪山，领队分发次日雪山氧气瓶与防寒服。',
      driving_tips: '初到 2,400m 海拔听从领队建议慢走多喝温水，早睡蓄力。',
    },
    6: {
      title: '玉龙雪山 4680m 冰川大索道 + 蓝月谷（团含锁票）',
      distance_km: 62,
      drive_hours: 1.5,
      highway_codes: '6-8人纯玩商务车直达甘海子游客中心',
      toll_amount: 0,
      lodging_city: '续住团含丽江含早酒店',
      ticket_tips: '★ 全程小团最大优势：旅行社提前锁定冰川公园大索道团体名额 + 进山费 + 环保车 + 氧气 + 防寒羽绒服全包！',
    },
    7: {
      title: '黑龙潭晨景自由漫步·纯玩小团专车送机归杭',
      highway_codes: '纯玩小团 24h 专车送达丽江三义机场',
      toll_amount: 0,
      lodging_city: '温暖的家（杭州）',
      energy_tips: '根据你的返程航班时刻，送机专车提前 2.5 小时到酒店接人直达三义机场值机口。',
      afternoon_plan: '11:30 乘送机专车 40 分钟直抵【丽江三义国际机场】，轻松值机直飞回杭州。',
      driving_tips: '记得把未用完的便携氧气瓶留在车上或酒店（严禁带上飞机或托运）。',
    },
  };

  return ynEvDays.map((d) => ({
    ...d,
    ...(overrides[d.day_number] || {}),
    id: `yntour-d0${d.day_number}`,
    plan_id: 'plan-yn-tour',
  }));
}

// 4. Yunnan Sub-Plan 3: 高铁 + 打车自由行 (不租车、不跟团，城际动车 + 当地全程滴滴/网约车点对点自由行)
function makeTaxiFreeDays() {
  const overrides = {
    1: {
      start_city: '昆明长水机场',
      end_city: '昆明滇池/海埂',
      title: '飞抵昆明·滴滴网约车直达海埂片区含早酒店',
      distance_km: 40,
      drive_hours: 0.9,
      highway_codes: '网约车一口价直达（约 ¥85~100，免提车验车）',
      toll_amount: 0,
      energy_tips: '不租车、不跟团！落地在机场网约车上客区叫车，50 分钟直达酒店门口，轻松自在。',
      ticket_tips: '提前在 12306 购好次日中午昆明站→大理站动车票（二等座 ¥145，每天 30+ 趟）。',
      afternoon_plan: '下午落地长水机场，直接网约车前往滇池海埂/南亚风情园 200 元内含早快捷酒店入住，放下行李就能去吃过桥米线。',
      driving_tips: '全程零驾驶压力，晚高峰湿滑路况交给网约车司机即可。',
    },
    2: {
      start_city: '昆明站',
      end_city: '大理站/古城',
      title: '海埂打车喂鸥·动车 2h 抵大理 + 打车入住古城',
      distance_km: 330,
      drive_hours: 2.0,
      highway_codes: '昆楚大动车 D/G字头 (2h · ¥145) + 市内网约车 (约 ¥60)',
      toll_amount: 145,
      energy_tips: '海埂→酒店→昆明站打车仅 20 分钟（约 ¥25）；大理站出站打网约车到古城约 35 分钟（约 ¥38）。',
      ticket_tips: '海埂大坝免费；12306 电子客票直接刷身份证进站。',
      morning_plan: '08:30 酒店打车 10 分钟（¥12）直达【海埂大坝】喂红嘴鸥，想玩多久自己说了算；11:30 吃碗铜锅米线后打车去昆明站。',
      afternoon_plan: '13:30 乘动车 2 小时丝滑直抵【大理站】（完全不受高速阴雨团雾影响），出站叫网约车直达大理古城外围含早快捷酒店。',
      driving_tips: '大理站出站请走官方网约车候车区上车，一口价透明不绕路。',
    },
    3: {
      start_city: '大理古城',
      end_city: '苍山洗马潭·古城跨年',
      title: '网约车 15 分钟直达苍山索道踏雪·自由跨年',
      distance_km: 28,
      drive_hours: 0.6,
      highway_codes: '市内滴滴/高德打车点对点（全天打车约 ¥45）',
      toll_amount: 0,
      energy_tips: '古城打车到洗马潭索道下站仅 ¥18~22，下山打车去寂照庵/三塔也只要十几块，完全不用找景区停车位！',
      driving_tips: '跨年夜打车回酒店建议在 23:30 前或直接住古城外围步行回店，避开零点叫车排队。',
    },
    4: {
      start_city: '大理海西',
      end_city: '洱海分段打车自由行',
      title: '元旦洱海自由行·分段打车 + 生态廊道慢游随心走',
      distance_km: 120,
      drive_hours: 2.8,
      highway_codes: '分段滴滴网约车 / 顺风车（全天车费约 ¥160~220，随叫随走）',
      is_toll_free: 1,
      toll_amount: 0,
      energy_tips: '大理环海网约车极发达！分段打车（古城→龙龛 ¥15 → 喜洲 ¥45 → 双廊 ¥55 → 文笔村 ¥50 → 古城 ¥45）比租车/包车还便宜且随时可改计划！',
      ticket_tips: '沿途景点全免费；不想分段叫车也可临时约一台滴滴包时 8 小时（约 ¥360）。',
      morning_plan: '07:35 打车 15 分钟到【龙龛码头】看 2027 新年日出与红水杉，沿生态廊道散步/骑行至磻溪，再叫车直奔【喜洲古镇】吃现烤粑粑。',
      afternoon_plan: '下午打车去【双廊古镇】临海喝咖啡发呆 → 再打车去【小普陀】喂鸥、【文笔村】看苍山日落，看完直接叫车回市区吃晚饭。',
      driving_tips: '不用自己盯窄路和抢车位，在双廊喝杯咖啡微醺看海也完全没问题！',
    },
    5: {
      start_city: '大理站',
      end_city: '丽江站/白沙古城',
      title: '动车 1h50m 抵丽江·打车慢游白沙与束河古镇',
      distance_km: 175,
      drive_hours: 1.9,
      highway_codes: '大丽动车 D/C字头 (1h50m · ¥70) + 丽江市内网约车 (约 ¥65)',
      toll_amount: 70,
      energy_tips: '大理酒店→大理站打车 ¥35；丽江站→古城南门酒店打车仅 20 分钟（¥25）；下午古城↔白沙古镇打车单程约 ¥25。',
      morning_plan: '09:30 睡醒吃饱早餐，打车去大理站乘 10:30 动车，12:20 准时抵丽江站，打车到古城南门含早酒店放行李。',
      afternoon_plan: '下午完全自由节奏：打车 20 分钟去【白沙古镇】拍玉龙雪山全景、喝咖啡，傍晚顺路打车逛【束河古镇】。',
      driving_tips: '晚上在丽江市区药店买好 2 罐便携氧气瓶（¥25/罐），同时确认已抢好次日大索道票。',
    },
    6: {
      start_city: '丽江古城',
      end_city: '玉龙雪山·蓝月谷',
      title: '网约车/雪山专线直达玉龙雪山 4680m + 蓝月谷自由行',
      distance_km: 62,
      drive_hours: 1.5,
      highway_codes: '网约车往返（单程约 ¥75~90）或 101路雪山直达专线（¥15）',
      toll_amount: 0,
      energy_tips: '清晨不用自己在零下暗冰路上开车！07:20 酒店门口叫网约车 45 分钟直达甘海子游客中心（或坐 101 路专线）。',
      ticket_tips: '★ 自由行必看：12月27日 20:00 在「丽江旅游集团」小程序准点抢 1月3日 冰川大索道票（¥120）+ 进山费 ¥100 + 环保车 ¥20！（若没抢到票也可提前3天改订一日纯玩小团兜底）。',
      morning_plan: '07:20 打车直奔玉龙雪山甘海子（车上看日照金山），刷身份证乘环保车与冰川公园大索道登顶 4,506m → 挑战 4,680m，停留时长完全自由。',
      afternoon_plan: '下午按自己节奏深度逛【蓝月谷】与【甘海子】，拍够大片后在游客中心定位叫网约车（或乘 101 路）回丽江古城吃腊排骨。',
      driving_tips: '16:00–17:00 出山打车人稍多，可提前 15 分钟在滴滴/高德下单呼叫返程车。',
    },
    7: {
      start_city: '丽江古城',
      end_city: '丽江三义机场✈️杭州',
      title: '黑龙潭拍雪山倒影·网约车 40 分钟直飞归杭',
      distance_km: 32,
      drive_hours: 0.7,
      highway_codes: '网约车直达三义机场出发层（约 ¥75~85）',
      toll_amount: 0,
      energy_tips: '无任何还车验车耗时，退房后直接叫车 40 分钟到三义机场值机口！',
      afternoon_plan: '11:30 酒店退房打车直奔【丽江三义国际机场（LJG）】，轻松值机搭乘午后直飞航班回杭州。',
      driving_tips: '登机前务必丢弃未用完的便携氧气瓶（压缩助燃气体严禁随身或托运）。',
    },
  };

  return ynEvDays.map((d) => ({
    ...d,
    ...(overrides[d.day_number] || {}),
    id: `yntaxi-d0${d.day_number}`,
    plan_id: 'plan-yn-taxi',
  }));
}

const ynTourDays = makeFullTourDays();
const ynTaxiDays = makeTaxiFreeDays();

// Rail/Transport Hub POIs for non-EV modes
const ynTransitHubPois = [
  {
    id: 'yn-hub-km',
    day_number: 2,
    city: '昆明',
    name: '昆明站（昆楚大动车始发站 · 打车20分钟可达）',
    category: 'ev_charging',
    tag: '高铁枢纽 · 每天30+班',
    rating: 4.8,
    must_try: 'D/G字头动车 2小时直达大理（二等座 ¥145）',
    open_hours: '06:00 - 22:30',
    ticket_info: '二等座 ¥145',
    address: '昆明市官渡区北京路南端昆明火车站',
    lat: 25.0165,
    lng: 102.7218,
    tips: '刷身份证直接进站，完全不受 12/30 高速降温团雾影响。',
  },
  {
    id: 'yn-hub-dl',
    day_number: 2,
    city: '大理',
    name: '大理站（动车到达/出发 · 官方网约车上客区）',
    category: 'ev_charging',
    tag: '高铁枢纽 · 打车35分钟进古城',
    rating: 4.8,
    must_try: '大理→丽江动车 1h50m（¥70）；出站网约车一口价 ¥38 到古城',
    open_hours: '06:30 - 22:30',
    ticket_info: '往丽江二等座 ¥70',
    address: '大理市下关街道巍山路大理火车站',
    lat: 25.5892,
    lng: 100.2512,
    tips: '出站按指示牌去官方网约车候车点，一口价透明省心。',
  },
  {
    id: 'yn-hub-lj',
    day_number: 5,
    city: '丽江',
    name: '丽江站（动车抵达 · 打车20分钟到古城南门）',
    category: 'ev_charging',
    tag: '高原高铁站 · 网约车¥25进城',
    rating: 4.8,
    must_try: '出站打车 20 分钟直达丽江古城南门外酒店',
    open_hours: '07:00 - 22:00',
    ticket_info: '网约车至古城约 ¥25',
    address: '丽江市玉龙纳西族自治县大丽铁路丽江站',
    lat: 26.8095,
    lng: 100.2460,
    tips: '走正规网约车通道上车，不要理会站外拉客黑车。',
  },
];

function buildPoisForSubPlan(planId, mode) {
  if (mode === 'ev') {
    return ynBasePois.map((p) => ({ ...p, id: `${planId}-${p.id}`, plan_id: planId }));
  }
  const baseNonChargers = ynBasePois
    .filter((p) => p.category !== 'ev_charging' || p.name.includes('机场'))
    .map((p) => ({
      ...p,
      id: `${planId}-${p.id}`,
      plan_id: planId,
      name: p.name
        .replace('小米YU7提车与快充枢纽', mode === 'tour' ? '纯玩小团专车接机集合点' : '落地网约车上客枢纽')
        .replace('小米YU7异地还车点', mode === 'tour' ? '纯玩小团专车送机点' : '网约车直达出发层'),
    }));
  if (mode === 'taxi') {
    const hubs = ynTransitHubPois.map((h) => ({ ...h, id: `${planId}-${h.id}`, plan_id: planId }));
    return [...baseNonChargers, ...hubs];
  }
  return baseNonChargers;
}

// Two-Level Projects + Sub-Plans
const plans = [
  {
    id: 'plan-yn-ev',
    project_id: 'proj-yunnan',
    project_name: '🏔️ 云南跨年 7天游 (12.29 - 01.04)',
    sub_name: '🚙 自驾游 (小米YU7)',
    name: '云南跨年 7天游 · 自驾游版 (小米 YU7 纯电 SUV)',
    short_name: '🚙 自驾游 (小米YU7)',
    transport_mode: '昆明取小米 YU7 纯电 SUV 自驾 → 丽江异地还车',
    date_range: '12.29 – 01.04',
    weather_brief: '12.29-30 降温雨 → 12.31起放晴',
    est_total_budget: 6125,
    subtitle: '杭州✈️昆明(取YU7) → 海埂 → 新昆楚大 → 大理(苍山+环洱海) → 大丽高速 → 丽江(雪山小团/自驾) → 三义还车✈️杭州',
    description:
      '子方案①【自驾游】：落地昆明长水直接提小米 YU7 四驱纯电 SUV，沿新昆楚大与大丽高速自由驰骋，环洱海 130 km 随停随拍，丽江三义机场异地还车不走回头路；D6 玉龙雪山可自驾或把车停酒店报一日小团。',
    total_days: 7,
    total_distance_km: 754,
    est_toll_cost: 300,
    toll_saved: 290,
    est_fuel_cost: 145,
    poi_count: ynBasePois.length,
    corridor_type: '滇西高原纯电快充景观走廊',
    is_default: 1,
  },
  {
    id: 'plan-yn-tour',
    project_id: 'proj-yunnan',
    project_name: '🏔️ 云南跨年 7天游 (12.29 - 01.04)',
    sub_name: '🚌 全程纯玩小团',
    name: '云南跨年 7天游 · 全程纯玩小团版 (6-8人商务车)',
    short_name: '🚌 全程纯玩小团',
    transport_mode: '全程跟 6-8人纯玩商务车小团 (车导/住宿/门票索道一价全包)',
    date_range: '12.29 – 01.04',
    weather_brief: '12.29-30 降温雨 → 12.31起放晴',
    est_total_budget: 4980,
    subtitle: '昆明接机 → 海埂喂鸥 → 商务车大理(苍山+环洱海) → 丽江(玉龙雪山大索道锁票+蓝月谷) → 丽江送机',
    description:
      '子方案②【全程纯玩小团】：落地昆明即由 6-8 人正规纯玩商务车全程接送走完昆大丽（0购物），含 6 晚住宿、跨城商务车、苍山与玉龙雪山大索道团体锁票、氧气防寒服及送机，彻底零操心！',
    total_days: 7,
    total_distance_km: 760,
    est_toll_cost: 0,
    toll_saved: 1145,
    est_fuel_cost: 0,
    poi_count: buildPoisForSubPlan('plan-yn-tour', 'tour').length,
    corridor_type: '昆大丽 6-8人纯玩商务车全程随行线',
    is_default: 0,
  },
  {
    id: 'plan-yn-taxi',
    project_id: 'proj-yunnan',
    project_name: '🏔️ 云南跨年 7天游 (12.29 - 01.04)',
    sub_name: '🚕 高铁+打车自由行',
    name: '云南跨年 7天游 · 高铁 + 打车自由行版',
    short_name: '🚕 高铁+打车自由行',
    transport_mode: '城际动车 (昆→大→丽 ¥215) + 当地全程网约车自由行',
    date_range: '12.29 – 01.04',
    weather_brief: '12.29-30 降温雨 → 12.31起放晴',
    est_total_budget: 4580,
    subtitle: '昆明打车海埂 → 动车2h大理(打车苍山+分段打车环洱海) → 动车1h50m丽江(打车白沙/玉龙雪山) → 打车送机',
    description:
      '子方案③【打车自由行】：不租车、不绑死旅游团！城际坐高铁动车准点省钱（昆明→大理 2h ¥145，大理→丽江 1h50m ¥70），到了当地全程用滴滴/网约车点对点自由出行，想睡到几点、在哪多待全由自己掌控！',
    total_days: 7,
    total_distance_km: 787,
    est_toll_cost: 215,
    toll_saved: 1545,
    est_fuel_cost: 560,
    poi_count: buildPoisForSubPlan('plan-yn-taxi', 'taxi').length,
    corridor_type: '城际动车 + 全域滴滴点对点自由行',
    is_default: 0,
  },
  {
    id: 'plan-south-china',
    project_id: 'proj-south-china',
    project_name: '🗺️ 华南山海 13天游 (09.25 - 10.07)',
    sub_name: '🚗 单人跨省自驾版',
    name: '华南·山海全域自驾工坊 (9.25-10.7 · 13天历史存档)',
    short_name: '🚗 单人跨省自驾版',
    transport_mode: '单人跨省闭环自驾（9月底历史归档项目）',
    date_range: '09.25 – 10.07',
    weather_brief: '秋老虎晴热偶有分散阵雨 (22~35°C)',
    est_total_budget: 9800,
    subtitle: '杭州→宜春→长沙→镇远→贵阳→花江峡谷→兴义→昆明→南宁→珠海/澳门→深圳/香港→潮汕→厦门→霞浦→宁波→杭州',
    description:
      '历史独立大项目存档：完整保留你 9 月底设计的 13 天华南山海大环线、世界第一高桥轨迹、港澳通关策略与 14 处夜市图谱。',
    total_days: 13,
    total_distance_km: scDays.reduce((s, d) => s + (d.distance_km || 0), 0),
    est_toll_cost: scDays.reduce((s, d) => s + (d.is_toll_free ? 0 : d.toll_amount || 0), 0),
    toll_saved: 1680,
    est_fuel_cost: 2760,
    poi_count: scPois.length,
    corridor_type: '高桥山海与闽浙海岸全域走廊',
    is_default: 0,
  },
];

const allDaysByPlan = {
  'plan-yn-ev': ynEvDays,
  'plan-yn-tour': ynTourDays,
  'plan-yn-taxi': ynTaxiDays,
  'plan-south-china': scDays,
};

const allPoisByPlan = {
  'plan-yn-ev': buildPoisForSubPlan('plan-yn-ev', 'ev'),
  'plan-yn-tour': buildPoisForSubPlan('plan-yn-tour', 'tour'),
  'plan-yn-taxi': buildPoisForSubPlan('plan-yn-taxi', 'taxi'),
  'plan-south-china': scPois,
};

const ynTaxiTraj = ynBaseTraj.map((seg) => {
  if (seg.day_number === 2) {
    return {
      ...seg,
      title: '昆明站 → 昆楚大动车 (2h) → 大理站 + 打车进古城',
      highways: '昆楚大动车 D/G字头 (¥145) + 网约车',
    };
  }
  if (seg.day_number === 4) {
    return {
      ...seg,
      title: '元旦环洱海 · 分段网约车/顺风车自由行',
      highways: '龙龛 → 喜洲 → 双廊 → 小普陀 → 文笔村 (分段打车随停随玩)',
    };
  }
  if (seg.day_number === 5) {
    return {
      ...seg,
      title: '大理站 → 大丽动车 (1h50m) → 丽江站 + 打车逛白沙',
      highways: '大丽动车 D/C字头 (¥70) + 网约车',
    };
  }
  if (seg.day_number === 6) {
    return {
      ...seg,
      title: '丽江古城 ↔ 玉龙雪山 4680m · 蓝月谷 (打车/101专线)',
      highways: '网约车或 101雪山专线直达甘海子游客中心',
    };
  }
  return seg;
});

const ynTourTraj = ynBaseTraj.map((seg) => ({
  ...seg,
  highways: `6-8人纯玩小团商务车 · ${seg.highways.replace(/⚡[^)]+/g, '全程随行')}`,
}));

const allTrajectoriesByPlan = {
  'plan-yn-ev': ynBaseTraj,
  'plan-yn-tour': ynTourTraj,
  'plan-yn-taxi': ynTaxiTraj,
  'plan-south-china': scTrajRaw,
};

fs.writeFileSync(path.join(serverDataDir, 'allPlans.json'), JSON.stringify(plans, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'allDays.json'), JSON.stringify(allDaysByPlan, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'allPois.json'), JSON.stringify(allPoisByPlan, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'allTrajectories.json'), JSON.stringify(allTrajectoriesByPlan, null, 2));

fs.writeFileSync(
  path.join(clientDataDir, 'fallbackData.js'),
  `// Auto-generated V3 Two-Level Hierarchy Fallback Data (Projects -> Sub-Plans)
export const FALLBACK_PLANS = ${JSON.stringify(plans, null, 2)};

export const FALLBACK_DAYS = ${JSON.stringify(allDaysByPlan, null, 2)};

export const FALLBACK_POIS = ${JSON.stringify(allPoisByPlan, null, 2)};
`
);

fs.writeFileSync(
  path.join(clientDataDir, 'highwayTrajectories.js'),
  `// Auto-generated Per-Plan Route Trajectories
export const TRAJECTORIES_BY_PLAN = ${JSON.stringify(allTrajectoriesByPlan, null, 2)};
export const HIGHWAY_SEGMENTS = TRAJECTORIES_BY_PLAN['plan-yn-ev'];
`
);

console.log('✅ Built V3 Two-Level Hierarchy: 2 Trip Projects -> 3 Yunnan Sub-Plans + 1 South China Archive!');
