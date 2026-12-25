const fs = require('fs');
const path = require('path');

const serverDataDir = __dirname;
const clientDataDir = path.resolve(__dirname, '../../client/src/data');

// Load existing 2 projects (proj-yunnan 3 sub-plans + proj-south-china 1 sub-plan)
const existingPlans = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'allPlans.json'), 'utf-8'))
  .filter((p) => !p.id.startsWith('plan-meili'))
  .map((p) => ({
    ...p,
    is_default: 0,
    project_name:
      p.project_id === 'proj-yunnan'
        ? '🚙 云南昆大丽跨年 7天游 (12.29 - 01.04)'
        : p.project_name,
  }));

const existingDays = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'allDays.json'), 'utf-8'));
const existingPois = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'allPois.json'), 'utf-8'));
const existingTraj = JSON.parse(fs.readFileSync(path.join(serverDataDir, 'allTrajectories.json'), 'utf-8'));

// Base 7 Days for Sub-Plan 1: 🥾 户外纯玩徒步小团 (4-8人越野/商务领队版)
const meiliTourDays = [
  {
    id: 'ml-tour-d01',
    plan_id: 'plan-meili-tour',
    day_number: 1,
    date_str: '12.29',
    start_city: '杭州✈️丽江三义',
    end_city: '丽江古城/束河',
    title: '飞抵丽江集合 · 2,400m 第一阶梯海拔适应与装备补给',
    distance_km: 32,
    drive_hours: 0.8,
    highway_codes: '丽江机场高速 · 户外小团24h接机（海拔 2,400m）',
    is_toll_free: 0,
    toll_amount: 0,
    lodging_city: '丽江古城外围/束河含早精品客栈（团含，车到门口免拖箱）',
    phase: '高原适应篇',
    from_coords: '100.2465,26.6788',
    to_coords: '100.2335,26.8668',
    energy_tips:
      '落地丽江三义机场即有小团专车接机送达酒店；大件行李箱整理好，进雨崩的2天大箱子可免费寄存在随团保障车/飞来寺酒店，只背 25-30L 轻便背包进村！',
    ticket_tips: '杭州萧山→丽江三义直飞约 3h30m；晚间领队开行前说明会并分发登山杖与防滑冰爪。',
    morning_plan:
      '从杭州萧山国际机场出发，搭乘直飞航班飞往丽江三义国际机场（LJG），备齐硬壳冲锋衣、厚羽绒服、抓绒衣、高帮防水徒步鞋与偏光雪镜。',
    afternoon_plan:
      '下午落地丽江，接机专车 40 分钟送达古城南门/束河酒店入住。前往市区户外店或药店补齐【金属齿冰爪（必带）】【便携氧气瓶 2-3罐】【巧克力/能量胶路餐】。',
    evening_plan:
      '漫步丽江古城或白沙远眺玉龙雪山晚霞，晚餐吃清淡热乎的菌汤或腊排骨小锅；★ 高原铁律：首晚严禁饮酒、不要洗过久热水澡，22:30 前入睡充分适应 2,400m 海拔。',
    highlights: '丽江无缝接机集合、轻装进村行李分流准备、2,400m 黄金缓冲适应',
    driving_tips:
      '冬季滇西北徒步切忌从平原直飞 3,300m+ 香格里拉，首晚住丽江 2,400m 是预防后面雨崩和孔雀山高反最关键的一步！',
    start_weather: '☁️ 杭州多云',
    start_temp: '3°C ~ 11°C',
    start_rain_prob: 15,
    end_weather: '☀️ 丽江晴朗干冷',
    end_temp: '-2°C ~ 15°C',
    end_rain_prob: 10,
    weather_summary: '丽江冬季旱季晴空万里（-2~15°C），阳光温暖但入夜迅速跌破冰点，空气干燥。',
    weather_tips: '随身涂润唇膏与保湿霜，多喝温水提升血氧饱和度。',
  },
  {
    id: 'ml-tour-d02',
    plan_id: 'plan-meili-tour',
    day_number: 2,
    date_str: '12.30',
    start_city: '丽江古城',
    end_city: '虎跳峡·香格里拉',
    title: '虎跳峡高路轻徒步（中途客栈·龙洞瀑布）→ 独克宗古城',
    distance_km: 185,
    drive_hours: 3.5,
    highway_codes: '西景线 G214 + 虎跳峡高路（徒步精华段约 6 km · 升至 3,300m）',
    is_toll_free: 0,
    toll_amount: 0,
    lodging_city: '香格里拉独克宗古城供氧含早酒店（海拔 3,300m，团含弥散式供氧房）',
    phase: '峡谷进藏篇',
    from_coords: '100.2335,26.8668',
    to_coords: '99.7068,27.8132',
    energy_tips:
      '完美复刻小牧视频 Day1！保障车直接把人送到虎跳峡高路精华段起点，全程无需背重包，轻装徒步打卡最震撼机位。',
    ticket_tips: '虎跳峡景区门票 ¥45（团含）；中途客栈 Halfway 观景露台咖啡自选（约 ¥35）。',
    morning_plan:
      '08:00 丽江出发，约 1.5 小时抵达世界级峡谷【虎跳峡】。开启高路精华轻徒步（约 6 km / 3h），直面玉龙雪山与哈巴雪山夹峙的金沙江天堑，打卡【龙洞瀑布】。',
    afternoon_plan:
      '中午抵达视频同款网红机位【中途客栈（Halfway）】，“爽死你大阳台”正对玉龙十三峰绝壁喝杯咖啡休整；15:00 乘车盘山上升进入迪庆藏区，17:00 抵达【香格里拉（3,300m）】。',
    evening_plan:
      '傍晚逛【独克宗月光古城】，与众人合力转动龟山公园吉尼斯世界最大转经筒祈福；晚餐吃热气腾腾的藏式铜锅牦牛肉火锅御寒，入住供氧酒店。',
    highlights: '虎跳峡高路轻徒步、中途客栈爽死你阳台雪山群峰、独克宗巨型鎏金转经筒',
    driving_tips:
      '海拔从 2,400m 跃升至 3,300m，走龟山公园台阶务必放慢一半步速；夜间若轻微头胀属正常反应，开启房间供氧设备即可安睡。',
    start_weather: '☀️ 晴朗微风',
    start_temp: '-1°C ~ 14°C',
    start_rain_prob: 10,
    end_weather: '☀️ 高原晴冷',
    end_temp: '-7°C ~ 9°C',
    end_rain_prob: 10,
    weather_summary: '虎跳峡河谷晴暖（2~16°C）徒步极舒适；傍晚进入香格里拉高原气温骤降至 -7~9°C。',
    weather_tips: '虎跳峡午间晒、香格里拉入夜刺骨冷，下车逛独克宗必须立刻换上厚羽绒服与毛线帽。',
  },
  {
    id: 'ml-tour-d03',
    plan_id: 'plan-meili-tour',
    day_number: 3,
    date_str: '12.31',
    start_city: '香格里拉',
    end_city: '德钦·飞来寺',
    title: '纳帕海·金沙江大拐弯·穿白马雪山 → 飞来寺直面梅里十三峰跨年',
    distance_km: 180,
    drive_hours: 3.8,
    highway_codes: 'G214 滇藏线（白马雪山特长隧道 · 雾浓顶 · 飞来寺 3,400m）',
    is_toll_free: 0,
    toll_amount: 0,
    lodging_city: '德钦飞来寺梅里雪山正景含早酒店（海拔 3,400m，推窗见卡瓦格博）',
    phase: '朝圣梅里篇',
    from_coords: '99.7068,27.8132',
    to_coords: '98.8865,28.4520',
    energy_tips:
      '冬季走白马雪山新特长隧道安全高效，避开 4,292m 老垭口厚冰；今晚在飞来寺把不带进雨崩的换洗衣物装大箱寄存酒店/随团车。',
    ticket_tips: '纳帕海环湖免费、金沙江大拐弯观景台（团含）、雾浓顶与飞来寺观景台均已含。',
    morning_plan:
      '08:30 出发环游冬季候鸟栖息的【纳帕海依拉草原】（打卡水上公路与雪山草原同框），随后沿 G214 滇藏线深入横断山脉腹地，俯瞰气势磅礴的【金沙江大拐弯（月亮湾）】。',
    afternoon_plan:
      '穿越白马雪山林海雪原，15:30 先抵达【雾浓顶十三迎宾塔】经典网红机位拍摄白塔与梅里雪山全景；16:30 入住【飞来寺（3,400m）】雪山观景酒店。',
    evening_plan:
      '18:00 蹲守卡瓦格博与神女峰落日晚霞（日照银山/粉山），在梅里十三峰璀璨银河星空下迎接 2027 跨年夜！早点钻进电热毯被窝，备战明早日照金山与进雨崩。',
    highlights: '金沙江 Ω 大拐弯、雾浓顶神山机位、飞来寺直面 6,740m 梅里主峰跨年',
    driving_tips:
      'G214 白马雪山背阴弯道冬季全天可能有暗冰，四驱保障车老司机控速稳行；今晚务必检查冰爪、头灯、保温杯与登山杖已放入明日随身冲顶包。',
    start_weather: '☀️ 晴冷霜冻',
    start_temp: '-7°C ~ 8°C',
    start_rain_prob: 10,
    end_weather: '☀️ 梅里晴朗通透',
    end_temp: '-9°C ~ 6°C',
    end_rain_prob: 10,
    weather_summary: '滇西北冬季旱季优势尽显，飞来寺高空晴朗少云（-9~6°C），次日清晨看到日照金山概率极高！',
    weather_tips: '飞来寺夜间接近 -10°C，相机和手机贴好暖宝宝防低温掉电。',
  },
  {
    id: 'ml-tour-d04',
    plan_id: 'plan-meili-tour',
    day_number: 4,
    date_str: '01.01',
    start_city: '飞来寺/西当',
    end_city: '雨崩村·神瀑徒步',
    title: '元旦梅里「日照金山」→ 西当进雨崩 → 徒步【神瀑线 12km】',
    distance_km: 47,
    drive_hours: 5.5,
    highway_codes: '车程 35km 至西当 + 官方接驳车进村 + 神瀑徒步往返 12km (5-6h)',
    is_toll_free: 1,
    toll_amount: 0,
    lodging_city: '雨崩下村/上村雪山观景客栈（海拔 3,050m，森林富氧反而比飞来寺更好睡！）',
    phase: '雨崩徒步篇',
    from_coords: '98.8865,28.4520',
    to_coords: '98.7795,28.3690',
    energy_tips:
      '★ 2026最新规则：老旧村民越野皮卡已全面停运，西当方向现统一换乘【景区官方接驳中巴】（至上雨崩 ¥167 / 下雨崩 ¥198），免去早年徒步翻南争垭口的体能消耗！',
    ticket_tips: '雨崩景区门票 ¥55（团含）；西当官方接驳中巴按实自理或含在升级套餐内。',
    morning_plan:
      '07:45 在酒店露台或飞来寺观景台守候震撼灵魂的 2027 元旦第一缕【梅里雪山日照金山】（金光依次点亮卡瓦格博十三峰）！早餐后乘车 50 分钟抵西当，换乘官方接驳车直达世外桃源【雨崩村】。',
    afternoon_plan:
      '11:30 客栈放好背包简单路餐，领队带领轻装徒步视频同款【雨崩神瀑线】（往返约 12 km，累计爬升约 600m，耗时 5~5.5h）：穿千年原始冷杉苔藓森林、经五树同根与漫山五彩经幡，直抵神女峰与五冠峰脚下的圣洁冰瀑（3,657m）绕瀑祈福！',
    evening_plan:
      '17:30 返回雨崩村客栈，围炉喝酥油茶、吃藏香猪炖汤补充蛋白质，用热水泡脚解乏，枕着雪山松涛入眠。',
    highlights: '2027 新年梅里日照金山、闯入与世隔绝雨崩村、神瀑冰帘与漫山经幡朝圣',
    driving_tips:
      '神瀑线后半段（莲花生大师修行洞至神瀑石板坡）冬季背阴处常结薄冰，务必套上【金属齿冰爪】再上下坡，稳如平地！',
    start_weather: '☀️ 日照金山大晴',
    start_temp: '-8°C ~ 6°C',
    start_rain_prob: 5,
    end_weather: '☀️ 雨崩晴冷',
    end_temp: '-6°C ~ 8°C',
    end_rain_prob: 10,
    weather_summary: '元旦高气压晴好天气！清晨飞来寺能见度极佳，雨崩村海拔降至 3,050m 白天阳光下体感舒适。',
    weather_tips: '徒步爬坡出汗切忌猛脱外衣吹冷风，到神瀑停下拍照时立刻穿上羽绒内胆防失温。',
  },
  {
    id: 'ml-tour-d05',
    plan_id: 'plan-meili-tour',
    day_number: 5,
    date_str: '01.02',
    start_city: '雨崩村',
    end_city: '雨崩冰湖 → 返飞来寺',
    title: '硬核徒步【冰湖线 14km / 4,100m】→ 傍晚出村二进飞来寺休整',
    distance_km: 49,
    drive_hours: 6.5,
    highway_codes: '冰湖线徒步往返 14km (6-7h · 最高4,100m) + 接驳/尼农出村返飞来寺 35km',
    is_toll_free: 0,
    toll_amount: 0,
    lodging_city: '返回德钦县城或飞来寺舒适供氧含早酒店（洗热水澡满血复活，备战明日孔雀山）',
    phase: '雨崩徒步篇',
    from_coords: '98.8040,28.3975',
    to_coords: '98.7650,28.4320',
    energy_tips:
      '完美复刻小牧视频 Day4！随身保温杯装满滚烫可乐姜茶/红糖水 + 士力架牛肉干；傍晚出村回飞来寺住高标酒店，为次日翻德贡公路去孔雀山储蓄满格体力！',
    ticket_tips:
      '★ 冬季实况兜底预案：12-1月若遇当周暴雪，景区为防雪崩可能临时封控冰湖线；若遇封控则无缝改走【尼农大峡谷绝壁秘境徒步 14km 出村 + 雾浓顶下午茶】，同样震撼且下坡轻松！',
    morning_plan:
      '07:30 早餐后从上雨崩出发挑战王牌【冰湖线】（往返约 14 km，爬升约 950m）：穿过挂满雾凇的高山杜鹃与冷杉林，翻越 3,700m 笑农垭口，抵达中日联合登山队遗址【笑农大本营（3,600m）】休整补给。',
    afternoon_plan:
      '11:30 冲顶海拔 4,100m 的卡瓦格博冰川母湖【雨崩冰湖】——冬季湖面凝结湛蓝冰层、背后冰川悬垂如天梯！13:00 原路下撤回村，乘傍晚接驳车（或走尼农）出村，18:00 回到飞来寺/德钦酒店。',
    evening_plan:
      '回到现代供氧酒店痛快洗个热水澡，晚餐大口吃松茸炖土鸡火锅回血，领队实时确认明日德贡公路孔雀山垭口交警清雪通行状态。',
    highlights: '笑农大本营雪山牧场、4,100m 冰川翡翠蓝冰湖、二进飞来寺舒适休整',
    driving_tips:
      '翻笑农垭口至冰湖最后 2 公里积雪较厚，全程必须佩戴【冰爪 + 雪套 + 偏光墨镜（严防雪盲症）】，跟随领队脚印切勿偏离成熟步道。',
    start_weather: '☀️ 晴间多云',
    start_temp: '-6°C ~ 7°C',
    start_rain_prob: 10,
    end_weather: '❄️ 冰湖晴冷(-11°C)',
    end_temp: '-12°C ~ 4°C',
    end_rain_prob: 15,
    weather_summary: '雨崩村晴冷（-6~7°C），4,100m 冰湖高海拔风力较大，午间气温约 -4°C、清晨低至 -12°C。',
    weather_tips: '冲顶冰湖最后一段风口极冷，防风面罩/魔术头巾与触屏防风手套缺一不可。',
  },
  {
    id: 'ml-tour-d06',
    plan_id: 'plan-meili-tour',
    day_number: 6,
    date_str: '01.03',
    start_city: '飞来寺/德钦',
    end_city: '孔雀山垭口 → 香格里拉',
    title: '穿越德贡公路 · 徒步【孔雀山垭口小环线 6km】雪山海子同框 → 返香格里拉',
    distance_km: 280,
    drive_hours: 5.5,
    highway_codes: '德贡公路至孔雀山垭口(3,880m · 徒步6km) + G214 返香格里拉',
    is_toll_free: 0,
    toll_amount: 0,
    lodging_city: '香格里拉市区/独克宗舒适含早酒店（把明日回丽江赶飞机车程压缩到 1.5h！）',
    phase: '孔雀山秘境篇',
    from_coords: '98.6350,28.0885',
    to_coords: '99.7068,27.8132',
    energy_tips:
      '这就是视频里说的“雨崩和孔雀山离得不远，中间就隔了梅里”！从德钦顺德贡公路仅 1.5h 即可绕到梅里西侧的孔雀山垭口，小环线仅 6 km 爬升缓、风景封神！',
    ticket_tips:
      '孔雀山垭口原生态秘境无门票；★ 冬季冰雪预案：德贡公路垭口若遇隔夜暴雪交警临时管制清雪，老司机确认放行后再上；若极端封路则无缝切换【普达措国家公园属都湖栈道】。',
    morning_plan:
      '清晨可二刷飞来寺日照金山！08:30 乘配防滑链的四驱车沿【德贡公路】向西爬升至迪庆与怒江交界的【孔雀山垭口（3,880m）】，开启视频同款 6 km 轻徒步小环线：打卡冰封蓝宝石【天心十二湖】、经幡垭口与梅里雪山群峰湖泊同框！',
    afternoon_plan:
      '13:30 结束孔雀山秘境徒步，告别梅里雪山，乘车沿 G214 南下穿越白马雪山隧道，约 18:00 顺利返回【香格里拉】入住休息。',
    evening_plan:
      '庆功晚餐！品尝正宗藏家青稞饼、酥油茶与尼西土锅鸡，在独克宗买点风干牦牛肉干作伴手礼。',
    highlights: '德贡公路云端天路、孔雀山天心十二湖雪山同框、极小众北欧感高山秘境',
    driving_tips:
      '孔雀山老垭口盘山路段冬季多积雪暗冰且无手机信号区较多，跟紧领队走成熟 6 km 小环线轨迹（提前缓存两步路离线轨迹），绝不单人擅自乱穿。',
    start_weather: '☀️ 晴朗微云',
    start_temp: '-8°C ~ 6°C',
    start_rain_prob: 15,
    end_weather: '❄️ 垭口晴冷 / 香市晴',
    end_temp: '-9°C ~ 8°C',
    end_rain_prob: 10,
    weather_summary: '上午孔雀山垭口高空晴冷（-10~2°C）视野通透，下午返抵香格里拉晴朗干爽（-7~8°C）。',
    weather_tips: '垭口横风明显，带好防风帽与墨镜；返回香格里拉海拔下降后睡眠更踏实。',
  },
  {
    id: 'ml-tour-d07',
    plan_id: 'plan-meili-tour',
    day_number: 7,
    date_str: '01.04',
    start_city: '香格里拉',
    end_city: '丽江三义机场✈️杭州',
    title: '松赞林寺晨光金顶 → 香丽高速/动车返丽江 → 直飞归杭',
    distance_km: 185,
    drive_hours: 2.5,
    highway_codes: 'G0613 香丽高速 (2.5h) 或 丽香动车 (1h20m · ¥65) 直抵丽江机场',
    is_toll_free: 0,
    toll_amount: 0,
    lodging_city: '温暖的家（杭州）',
    phase: '圆满归航篇',
    from_coords: '99.7032,27.8685',
    to_coords: '100.2465,26.6788',
    energy_tips:
      '昨晚已提前退回香格里拉，今天回丽江三义机场仅 2.5h 全程高速（或坐动车 1h20m），时间极其宽裕，搭乘下午 15:00 以后起飞回杭州的航班稳稳当当！',
    ticket_tips: '噶丹·松赞林寺门票+环保车约 ¥90（可按返程航班时间灵活选游或外观拉姆央措湖倒影）。',
    morning_plan:
      '08:30 早餐后前往“小布达拉宫”【噶丹·松赞林寺】，绕拉姆央措圣湖拍清晨金顶雪山倒影与盘旋飞鸟；10:30 退房集合返程。',
    afternoon_plan:
      '沿【香丽高速】一路向南降低海拔（或搭乘丽香高铁），13:30 抵达【丽江三义国际机场（LJG）】，办理值机搭乘直飞航班飞返杭州萧山机场。',
    evening_plan:
      '傍晚平安降落杭州，7天6晚「丽江—虎跳峡—梅里日照金山—雨崩双线—孔雀山秘境」史诗徒步闭环圆满收官！',
    highlights: '松赞林寺拉姆央措晨曦倒影、香丽高速从容返程、丽江无缝直飞杭州',
    driving_tips:
      '★ 登机红线提醒：把没吸完的便携氧气瓶、打火机留在车上或机场安检前丢弃（压缩氧气罐严禁随身或托运）！冰爪与金属登山杖必须办理行李托运（不可随身登机）！',
    start_weather: '☀️ 香格里拉晴',
    start_temp: '-6°C ~ 9°C',
    start_rain_prob: 5,
    end_weather: '☁️ 丽江晴 / 杭州多云',
    end_temp: '3°C ~ 11°C',
    end_rain_prob: 15,
    weather_summary: '滇西北返程一路晴好无雾延误风险；傍晚落地杭州冬日多云（3~11°C）。',
    weather_tips: '★ 重点：登山杖与冰爪请务必塞进托运行李箱，不能随身过安检！',
  },
];

// Sub-Plan 2: 🚙 四驱 SUV 自驾 + 西当接驳版
const meiliSuvDays = meiliTourDays.map((d) => {
  const map = {
    1: {
      title: '飞抵丽江 · 机场提四驱越野/SUV（配防滑链）与装备采购',
      highway_codes: '三义机场提四驱 SUV（必备防滑链）→ 丽江古城 32km',
      toll_amount: 15,
      lodging_city: '丽江古城南门/束河免费停车含早酒店（约 ¥195）',
      energy_tips: '★ 自驾铁律：冬季跑白马雪山与德贡公路孔雀山，必须租【四驱 SUV / 硬派越野】（如坦克300/四驱SUV）并向车行索配金属防滑链，严禁开两驱轿车！',
      driving_tips: '提车现场试装一次防滑链、检查防冻液与低温玻璃水（-25°C标号）。',
    },
    2: {
      highway_codes: 'G0613 香丽高速转虎跳峡高路 → 香格里拉 (185 km)',
      toll_amount: 85,
      lodging_city: '香格里拉独克宗外围带地库供氧酒店（约 ¥220）',
      energy_tips: '香格里拉加油/快充极为方便，上德钦前在香格里拉加满油/充满电。',
      driving_tips: '虎跳峡高路弯窄会车注意礼让大巴，车可直接停中途客栈 Halfway 院内停车场。',
    },
    3: {
      highway_codes: 'G214 滇藏线自驾（穿白马雪山隧道 → 飞来寺 180 km）',
      toll_amount: 0,
      lodging_city: '飞来寺观景酒店（带免费停车场，约 ¥260）',
      energy_tips: '德钦县城加满油，检查胎压；大件行李锁在后备箱。',
      driving_tips: '白马雪山背阴弯道 10:00 前易有暗冰，过弯切忌踩急刹，善用低速挡发动机制动。',
    },
    4: {
      highway_codes: '自驾 35km 至西当温泉停车场锁车 → 官方接驳中巴进雨崩 + 神瀑徒步 12km',
      toll_amount: 0,
      lodging_city: '雨崩下村雪山客栈（约 ¥240）',
      energy_tips: '私家车统一停在【西当温泉景区生态停车场】（按天收费约 ¥20-30/天，有监控看管），轻装乘官方接驳中巴（¥167-198）进雨崩！',
    },
    5: {
      highway_codes: '冰湖徒步 14km → 接驳车回西当停车场取车 → 自驾返德钦/飞来寺 35km',
      toll_amount: 0,
      lodging_city: '德钦/飞来寺供氧酒店（约 ¥240）',
    },
    6: {
      highway_codes: '自驾德贡公路至孔雀山垭口(备防滑链) + G214 返香格里拉 (280 km)',
      toll_amount: 0,
      lodging_city: '香格里拉市区含早酒店（约 ¥210）',
      driving_tips: '★ 高危预警：早上出发前先问德钦交警/酒店前台当日孔雀山垭口是否积雪封控；若路面积雪厚务必挂防滑链慢行，无冰雪经验则改去雾浓顶+普达措！',
    },
    7: {
      highway_codes: '香丽高速 G0613 自驾直达丽江三义机场还车 (185 km · 2.5h)',
      toll_amount: 115,
      energy_tips: '提前 2.5 小时抵三义机场满油还车，冰爪与登山杖打包进托运行李箱，清空氧气瓶！',
    },
  };
  return {
    ...d,
    ...(map[d.day_number] || {}),
    id: `ml-suv-d0${d.day_number}`,
    plan_id: 'plan-meili-suv',
  };
});

// Sub-Plan 3: 🚄 丽香动车 + 当地越野包/拼车自由行
const meiliRailDays = meiliTourDays.map((d) => {
  const map = {
    1: {
      highway_codes: '三义机场网约车/大巴进丽江古城（约 ¥80）',
      lodging_city: '丽江古城南门外含早快捷酒店（约 ¥190）',
      ticket_tips: '提前在 12306 买好 D2 下午虎跳峡站→香格里拉站（或丽江→香格里拉 ¥65）及 D7 香格里拉→丽江动车票。',
    },
    2: {
      highway_codes: '丽江拼车/大巴至虎跳峡高路徒步 → 下午拼车/动车抵香格里拉',
      toll_amount: 90,
      lodging_city: '香格里拉独克宗供氧含早客栈（约 ¥210）',
      energy_tips: '虎跳峡高路行李可寄存桥头/张老师客栈，下午徒步完直接坐拼车 1.5h 到独克宗古城门口（约 ¥60/人）。',
    },
    3: {
      highway_codes: '香格里拉→飞来寺 当地藏族老司机四驱越野拼/包车 (拼车约 ¥120/人)',
      toll_amount: 120,
      lodging_city: '飞来寺梅里雪山观景客栈（约 ¥240）',
      energy_tips: '当地藏族老司机每天往返滇藏线，随停金沙江大拐弯与雾浓顶拍照，免去自己开暗冰山路烦恼！',
    },
    4: {
      highway_codes: '飞来寺拼车至西当 (¥30) + 官方接驳车进村 (¥180) + 自主徒步神瀑 12km',
      toll_amount: 210,
      lodging_city: '雨崩村内徒步客栈（约 ¥220，氛围极好易结伴）',
      energy_tips: '神瀑线全程有清晰路标与石板路，单人自由行跟着沿途徒步人群走非常安全！',
    },
    5: {
      highway_codes: '自主结伴徒步冰湖 14km + 接驳/尼农出村拼车回飞来寺 (¥190)',
      toll_amount: 190,
      lodging_city: '飞来寺/德钦供氧酒店（约 ¥220）',
      driving_tips: '冰湖线海拔 4,100m，自由行务必下载「两步路」离线轨迹并与客栈驴友结伴同行，切勿单人摸黑走！',
    },
    6: {
      highway_codes: '德钦当地四驱越野包/拼车游孔雀山垭口并送回香格里拉 (拼车约 ¥220/人)',
      toll_amount: 220,
      lodging_city: '香格里拉高铁站/独克宗周边含早酒店（约 ¥200）',
      energy_tips: '飞来寺客栈老板均可帮忙拼去孔雀山垭口的当地四驱越野车，老司机懂实时清雪路况最稳妥！',
    },
    7: {
      highway_codes: 'C/D字头丽香高铁（香格里拉站→丽江站 1h20m · ¥65）+ 打车去三义机场',
      toll_amount: 65,
      energy_tips: '丽香动车准点绝不堵车、无高反波动，出丽江站打车 25 分钟即达三义机场直飞杭州！',
    },
  };
  return {
    ...d,
    ...(map[d.day_number] || {}),
    id: `ml-rail-d0${d.day_number}`,
    plan_id: 'plan-meili-rail',
  };
});

// POIs for Meili-Yubeng-Kongqueshan (20 curated expedition POIs across all 4 tabs!)
const meiliPoisBase = [
  // Day 1 - 丽江集合
  {
    id: 'ml-poi-01',
    day_number: 1,
    city: '丽江',
    name: '丽江三义国际机场（杭州直飞集散枢纽）',
    category: 'ev_charging',
    tag: '起点/终点 · 直飞杭州3.5h',
    rating: 4.8,
    must_try: 'D1接机集合 / D7清空氧气瓶并将冰爪登山杖托运',
    open_hours: '24小时',
    ticket_info: '杭州↔丽江往返机票约 ¥1,600~1,800',
    address: '丽江市古城区七河镇三义国际机场',
    lat: 26.6788,
    lng: 100.2465,
    tips: '返程安检严查：氧气瓶禁带禁托运；金属冰爪与登山杖必须托运！',
  },
  {
    id: 'ml-poi-02',
    day_number: 1,
    city: '丽江',
    name: '丽江古城南门 / 束河 · 2400m缓冲含早住宿与户外补给',
    category: 'hotel',
    tag: '2,400m 海拔缓冲首晚',
    rating: 4.8,
    must_try: '采购金属齿冰爪、便携氧气瓶(¥25/罐)、巧克力能量胶',
    open_hours: '全天入住',
    ticket_info: '含早约 ¥180~200/晚',
    address: '丽江市古城区祥和路 / 束河古镇外围',
    lat: 26.8668,
    lng: 100.2335,
    tips: '首晚住 2,400m 充分睡眠不喝酒，比直接冲 3,300m 香格里拉高反率降低 70%！',
  },

  // Day 2 - 虎跳峡 & 香格里拉
  {
    id: 'ml-poi-03',
    day_number: 2,
    city: '虎跳峡',
    name: '虎跳峡高路 · 中途客栈(Halfway) & 龙洞瀑布',
    category: 'attraction',
    tag: '小牧视频同款 · 世界十大经典徒步',
    rating: 5.0,
    must_try: '“爽死你大阳台”正对玉龙雪山十三峰、龙洞飞瀑',
    open_hours: '08:00 - 17:30',
    ticket_info: '虎跳峡门票 ¥45',
    address: '迪庆州香格里拉市虎跳峡镇本地湾村 Halfway',
    lat: 27.2325,
    lng: 100.1285,
    tips: '高路精华段约 6 km 平缓好走，冬季晴天雪山峡谷压迫感极强，随手拍都是国家地理大片。',
  },
  {
    id: 'ml-poi-04',
    day_number: 2,
    city: '香格里拉',
    name: '独克宗月光古城 & 龟山公园世界最大转经筒',
    category: 'attraction',
    tag: '海拔 3,300m · 茶马古道重镇',
    rating: 4.9,
    must_try: '夜转 21米高鎏金巨型转经筒祈福、四方街锅庄舞',
    open_hours: '全天开放',
    ticket_info: '免费',
    address: '迪庆州香格里拉市建塘镇独克宗古城',
    lat: 27.8132,
    lng: 99.7068,
    tips: '初上 3,300m 爬龟山台阶请慢走深呼吸，夜晚古城低于 -5°C 穿厚羽绒服。',
  },
  {
    id: 'ml-poi-05',
    day_number: 2,
    city: '香格里拉',
    name: '香格里拉独克宗外围 · 弥散式供氧含早酒店',
    category: 'hotel',
    tag: '3,300m 供氧地暖保障',
    rating: 4.8,
    must_try: '认准带【弥散式供氧 + 地暖/电热毯】的酒店客栈',
    open_hours: '全天入住',
    ticket_info: '约 ¥200~240/晚（D2、D6两晚落脚点）',
    address: '香格里拉市独克宗古城东门/北门外围',
    lat: 27.8185,
    lng: 99.7120,
    tips: 'D2 上山适应、D6 孔雀山返程各住一晚，地暖+供氧能保证高原深度睡眠。',
  },
  {
    id: 'ml-poi-06',
    day_number: 2,
    city: '香格里拉',
    name: '藏式铜锅牦牛肉火锅 & 青稞饼酥油茶（一人食/小锅）',
    category: 'gourmet',
    tag: '高原抗寒高热量硬菜',
    rating: 4.9,
    must_try: '鲜切高原牦牛肉清汤小锅、甜咸酥油茶、青稞饼',
    open_hours: '10:30 - 22:30',
    ticket_info: '单人小锅约 ¥68~88',
    address: '独克宗古城仓房街 / 皮匠坡老店',
    lat: 27.8148,
    lng: 99.7082,
    tips: '冬季徒步前喝两碗热酥油茶不仅暖胃，还能显著缓解轻微高原反应！',
  },

  // Day 3 - 纳帕海 / 金沙江大拐弯 / 雾浓顶 / 飞来寺
  {
    id: 'ml-poi-07',
    day_number: 3,
    city: '香格里拉',
    name: '纳帕海依拉草原（冬季水上公路与越冬候鸟）',
    category: 'attraction',
    tag: '免费高原湿地草原',
    rating: 4.8,
    must_try: '导航“环湖路”，切勿导航付费马场！',
    open_hours: '全天开放',
    ticket_info: '免费',
    address: '香格里拉市纳帕海环湖公路',
    lat: 27.8860,
    lng: 99.6420,
    tips: '冬季成群黑颈鹤与斑头雁在此越冬，背后是皑皑雪山，顺路打卡不绕道。',
  },
  {
    id: 'ml-poi-08',
    day_number: 3,
    city: '德钦沿线',
    name: '金沙江大拐弯（月亮湾）& 白马雪山特长隧道',
    category: 'attraction',
    tag: 'G214 滇藏线奇观',
    rating: 4.8,
    must_try: '俯瞰金沙江绕金字塔山峰划出 180° Ω 巨型弧线',
    open_hours: '08:00 - 18:00',
    ticket_info: '观景台约 ¥20',
    address: '迪庆州德钦县奔子栏镇 G214 国道旁',
    lat: 28.2345,
    lng: 99.2980,
    tips: '过金沙江后穿白马雪山隧道直抵德钦，避开老垭口厚雪暗冰更安全。',
  },
  {
    id: 'ml-poi-09',
    day_number: 3,
    city: '德钦',
    name: '雾浓顶十三迎宾塔 & 飞来寺梅里雪山观景台',
    category: 'attraction',
    tag: '卡瓦格博 6,740m 日照金山封神机位',
    rating: 5.0,
    must_try: '清晨 07:50 守候梅里十三峰【日照金山】（旱季概率80%+）',
    open_hours: '全天开放',
    ticket_info: '观景台套票或酒店露台直看',
    address: '迪庆州德钦县升平镇飞来寺村 G214 旁',
    lat: 28.4520,
    lng: 98.8865,
    tips: '这里是串联东侧雨崩与西侧孔雀山的中轴大本营！D3晚与D5晚住此可看两次日照金山！',
  },
  {
    id: 'ml-poi-10',
    day_number: 3,
    city: '德钦',
    name: '飞来寺雪山观景含早酒店（寄存大件行李大本营）',
    category: 'hotel',
    tag: '3,400m 推窗见梅里 · 免费存箱',
    rating: 4.8,
    must_try: '选正对神女峰/卡瓦格博露台房，寄存大行李箱轻装进雨崩',
    open_hours: '全天入住',
    ticket_info: '约 ¥220~280/晚',
    address: '德钦县飞来寺景观大道沿线',
    lat: 28.4535,
    lng: 98.8850,
    tips: 'D4早把行李箱免费寄存在前台（D5晚回来续住），只背双肩包进雨崩轻松10倍！',
  },

  // Day 4 - 西当接驳 & 雨崩村 & 神瀑线
  {
    id: 'ml-poi-11',
    day_number: 4,
    city: '雨崩',
    name: '西当温泉 · 雨崩景区官方接驳中巴站（私家车停车点）',
    category: 'ev_charging',
    tag: '2026官方唯一接驳进村口',
    rating: 4.7,
    must_try: '乘官方中巴翻南争垭口直达上雨崩(¥167) / 下雨崩(¥198)',
    open_hours: '08:00 - 17:00（冬季视冰雪微调）',
    ticket_info: '雨崩门票 ¥55 + 官方接驳车单程 ¥167~198',
    address: '德钦县云岭乡西当村温泉停车场',
    lat: 28.4210,
    lng: 98.8380,
    tips: '老旧村民越野皮卡已停运！自驾车锁在西当监控停车场，坐官方中巴 45 分钟安全进村。',
  },
  {
    id: 'ml-poi-12',
    day_number: 4,
    city: '雨崩',
    name: '雨崩上/下村 · 雪山木屋客栈 & 藏香猪松茸炖鸡',
    category: 'hotel',
    tag: '海拔 3,050m 森林富氧世外桃源',
    rating: 4.9,
    must_try: '住下雨崩去神瀑近、住上雨崩去冰湖近；必喝热酥油茶',
    open_hours: '全天',
    ticket_info: '村内客栈约 ¥200~260/晚',
    address: '德钦县云岭乡雨崩行政村（梅里雪山东麓）',
    lat: 28.3975,
    lng: 98.8040,
    tips: '雨崩村被原始森林环抱且海拔仅 3,050m，氧气充沛，比飞来寺睡得更香！',
  },
  {
    id: 'ml-poi-13',
    day_number: 4,
    city: '雨崩',
    name: '【雨崩神瀑线】徒步（往返 12km · 3,657m 朝圣核心）',
    category: 'attraction',
    tag: '小牧视频同款 · 冬季常年开放',
    rating: 5.0,
    must_try: '原始冷杉苔藓森林、漫山五彩经幡、神女峰下圣洁冰瀑',
    open_hours: '建议 11:30 - 17:30 完成往返',
    ticket_info: '含在雨崩门票内',
    address: '下雨崩村南侧神女峰与五冠峰脚下',
    lat: 28.3690,
    lng: 98.7795,
    tips: '全程成熟步道往返 5 小时，最后 1.5km 石板陡坡冬季有暗冰，套上冰爪即可轻松登顶！',
  },
  {
    id: 'ml-poi-14',
    day_number: 4,
    city: '雨崩',
    name: '雨崩徒步能量美食：松茸土鸡汤 & 牦牛肉炒饭 & 姜汁可乐',
    category: 'gourmet',
    tag: '徒步回血必备',
    rating: 4.8,
    must_try: '热腾腾松茸土鸡小锅、青稞粑粑、沿途补给站热泡面/姜茶',
    open_hours: '07:00 - 21:30',
    ticket_info: '人均 ¥45~75',
    address: '雨崩上村/下村客栈餐厅及神瀑/笑农补给木屋',
    lat: 28.3990,
    lng: 98.8055,
    tips: '村内物资靠运输略贵一点但分量实在，徒步归来喝一锅热鸡汤瞬间满血复活。',
  },

  // Day 5 - 雨崩冰湖线 / 尼农大峡谷
  {
    id: 'ml-poi-15',
    day_number: 5,
    city: '雨崩',
    name: '【雨崩冰湖线】笑农大本营 & 4,100m 冰川母湖',
    category: 'attraction',
    tag: '小牧视频同款 · 雨崩徒步天花板',
    rating: 5.0,
    must_try: '3,700m笑农垭口、中日登山大本营草甸、4,100m冰封蓝冰湖',
    open_hours: '07:30 出发，14:30 前务必开始下撤',
    ticket_info: '含在雨崩门票内（冬季暴雪时听从景区白名单管控）',
    address: '上雨崩村西北卡瓦格博冰川脚下',
    lat: 28.4320,
    lng: 98.7650,
    tips: '★ 往返 14km 耗时 6-7h，必穿冰爪+雪镜！若当周遇大雪景区封控冰湖，则改走下方尼农峡谷线。',
  },
  {
    id: 'ml-poi-16',
    day_number: 5,
    city: '雨崩',
    name: '【尼农大峡谷】绝壁澜沧江出村步道（冬季晴好/备选线）',
    category: 'attraction',
    tag: '全程下坡 14km · 峡谷秘境出村通道',
    rating: 4.8,
    must_try: '沿雨崩河顺流而下直抵澜沧江大峡谷，全程下坡约 4h',
    open_hours: '09:00 - 16:30',
    ticket_info: '免费出村步道，尼农停车场拼车回德钦约 ¥40',
    address: '下雨崩村至德钦尼农村峡谷栈道',
    lat: 28.3560,
    lng: 98.8620,
    tips: '海拔一路降至 2,000m 极度富氧舒适，恐高者走靠山内侧即可。',
  },

  // Day 6 - 德贡公路 · 孔雀山垭口（天心十二湖）
  {
    id: 'ml-poi-17',
    day_number: 6,
    city: '德钦-孔雀山',
    name: '德贡公路 ·【孔雀山垭口 & 天心十二湖 6km 小环线】',
    category: 'attraction',
    tag: '小牧视频压轴秘境 · 梅里西侧湖泊雪山同框',
    rating: 5.0,
    must_try: '3,880m 经幡垭口、冰封高山蓝宝石海子群、远眺梅里与碧罗雪山',
    open_hours: '建议 09:30 - 14:00 晴朗无雾时段游览',
    ticket_info: '野生原生态秘境免费',
    address: '迪庆州德钦县与怒江州贡山县交界德贡公路旧垭口',
    lat: 28.0885,
    lng: 98.6350,
    tips: '★ 与雨崩仅隔一座梅里雪山！小环线 6km 爬升小极出片；冬季必须四驱车备防滑链并确认当日清雪放行。',
  },
  {
    id: 'ml-poi-18',
    day_number: 6,
    city: '德钦',
    name: '德钦县城 / 奔子栏 · 尼西黑陶土锅鸡一人小锅',
    category: 'gourmet',
    tag: '非遗黑陶慢炖 · 藏区地道美味',
    rating: 4.8,
    must_try: '尼西黑陶土锅藏香鸡、松茸青稞面',
    open_hours: '10:00 - 21:30',
    ticket_info: '人均 ¥50~70',
    address: '德钦县城 / G214 奔子栏镇沿线老店',
    lat: 28.4830,
    lng: 98.9160,
    tips: '孔雀山返程香格里拉途中在德钦或奔子栏吃一锅滚烫黑陶鸡，驱寒绝佳。',
  },

  // Day 7 - 松赞林寺 & 丽香高铁
  {
    id: 'ml-poi-19',
    day_number: 7,
    city: '香格里拉',
    name: '噶丹·松赞林寺 & 拉姆央措湖晨曦倒影',
    category: 'attraction',
    tag: '云南最大藏传佛教寺院 · 小布达拉宫',
    rating: 4.9,
    must_try: '清晨绕拉姆央措湖拍松赞林寺金顶倒影',
    open_hours: '07:40 - 18:00',
    ticket_info: '门票+环保车 ¥90（湖边远眺外景角度也可快速打卡）',
    address: '迪庆州香格里拉市建塘镇尼旺路3号',
    lat: 27.8685,
    lng: 99.7032,
    tips: '返程当天上午轻松游览 1.5 小时，随后直奔高铁站或香丽高速回丽江赶下午航班。',
  },
  {
    id: 'ml-poi-20',
    day_number: 7,
    city: '香格里拉',
    name: '香格里拉高铁站（丽香铁路 1h20m 直达丽江）',
    category: 'ev_charging',
    tag: '高原动车枢纽 · 二等座 ¥65',
    rating: 4.9,
    must_try: '1小时20分准点直抵丽江站，零堵车误机风险',
    open_hours: '07:00 - 21:30',
    ticket_info: '二等座约 ¥63~76',
    address: '香格里拉市建塘镇香格里拉站',
    lat: 27.8010,
    lng: 99.6850,
    tips: '动车自由行首选！出丽江站打车 25 分钟直达三义机场飞杭州。',
  },
];

function cloneMeiliPois(planId) {
  return meiliPoisBase.map((p) => ({
    ...p,
    id: `${planId}-${p.id}`,
    plan_id: planId,
  }));
}

// High-precision 7-segment trajectories for Meili-Yubeng-Kongqueshan Loop (1..7 cleanly separated!)
const meiliTrajectories = [
  {
    day_number: 1,
    title: '丽江三义机场 → 丽江古城/束河集合 (32 km)',
    highways: '丽江机场高速 · 2,400m 海拔适应',
    color: '#38bdf8',
    coords: [
      [26.6788, 100.2465],
      [26.7450, 100.2420],
      [26.8120, 100.2380],
      [26.8668, 100.2335],
    ],
    milestones: [{ name: '✈️三义机场集合', coords: [26.6788, 100.2465] }],
  },
  {
    day_number: 2,
    title: '丽江 → 虎跳峡高路徒步(Halfway) → 香格里拉独克宗',
    highways: 'G214 + 虎跳峡高路轻徒步 6km (185 km · 升至3,300m)',
    color: '#f59e0b',
    coords: [
      [26.8668, 100.2335],
      [27.0150, 100.0620],
      [27.1850, 100.0850],
      [27.2325, 100.1285],
      [27.3920, 99.9850],
      [27.5860, 99.8420],
      [27.8132, 99.7068],
    ],
    milestones: [
      { name: '🥾虎跳峡Halfway', coords: [27.2325, 100.1285] },
      { name: '🙏独克宗古城', coords: [27.8132, 99.7068] },
    ],
  },
  {
    day_number: 3,
    title: '香格里拉 → 纳帕海 → 金沙江大拐弯 → 飞来寺观梅里',
    highways: 'G214 滇藏线 · 白马雪山特长隧道 (180 km · 3,400m)',
    color: '#a855f7',
    coords: [
      [27.8132, 99.7068],
      [27.8860, 99.6420],
      [28.0650, 99.4650],
      [28.2345, 99.2980],
      [28.3680, 99.0760],
      [28.4190, 98.9380],
      [28.4520, 98.8865],
    ],
    milestones: [
      { name: '🌊金沙江大拐弯', coords: [28.2345, 99.2980] },
      { name: '🏔️飞来寺观梅里', coords: [28.4520, 98.8865] },
    ],
  },
  {
    day_number: 4,
    title: '飞来寺日照金山 → 西当接驳进雨崩 → 徒步【神瀑线 12km】',
    highways: '西当官方接驳中巴 + 雨崩神瀑徒步往返 12km (3,657m)',
    color: '#10b981',
    coords: [
      [28.4520, 98.8865],
      [28.4210, 98.8380],
      [28.3975, 98.8040],
      [28.3810, 98.7910],
      [28.3690, 98.7795],
    ],
    milestones: [
      { name: '🚌西当接驳站', coords: [28.4210, 98.8380] },
      { name: '🙏雨崩神瀑3657m', coords: [28.3690, 98.7795] },
    ],
  },
  {
    day_number: 5,
    title: '雨崩徒步【冰湖线 14km / 4,100m】→ 傍晚出村返飞来寺',
    highways: '笑农大本营 → 4,100m 冰川蓝冰湖 + 出村返飞来寺休整',
    color: '#06b6d4',
    coords: [
      [28.3975, 98.8040],
      [28.4160, 98.7820],
      [28.4320, 98.7650],
      [28.4120, 98.8180],
      [28.4520, 98.8865],
    ],
    milestones: [{ name: '🧊雨崩冰湖4100m', coords: [28.4320, 98.7650] }],
  },
  {
    day_number: 6,
    title: '飞来寺/德钦 → 德贡公路【孔雀山垭口 6km 小环线】→ 香格里拉',
    highways: '德贡公路绕梅里西侧至孔雀山(3,880m) + 返香格里拉',
    color: '#ec4899',
    coords: [
      [28.4520, 98.8865],
      [28.4830, 98.9160],
      [28.3150, 98.8220],
      [28.1850, 98.7240],
      [28.0885, 98.6350],
      [28.2520, 99.0120],
      [28.0250, 99.4850],
      [27.8132, 99.7068],
    ],
    milestones: [{ name: '💎孔雀山·天心十二湖', coords: [28.0885, 98.6350] }],
  },
  {
    day_number: 7,
    title: '香格里拉(松赞林寺) → 香丽高速/动车返丽江三义机场✈️杭州',
    highways: '香丽高速 G0613 / 丽香铁路 (185 km · 顺畅归杭)',
    color: '#84cc16',
    coords: [
      [27.8132, 99.7068],
      [27.8685, 99.7032],
      [27.5120, 99.9150],
      [27.1450, 100.1350],
      [26.8668, 100.2335],
      [26.6788, 100.2465],
    ],
    milestones: [{ name: '🏯松赞林寺', coords: [27.8685, 99.7032] }],
  },
];

// 3 Sub-Plans for New Default Project #1: proj-meili
const meiliPlans = [
  {
    id: 'plan-meili-tour',
    project_id: 'proj-meili',
    project_name: '🏔️ 梅里雨崩·孔雀山 7天游 (丽江进出)',
    sub_name: '🥾 户外纯玩徒步小团',
    name: '丽江进出 · 梅里日照金山 + 雨崩双线 + 孔雀山 7天徒步小团版',
    short_name: '🥾 户外纯玩徒步小团',
    transport_mode: '丽江集散 4-8人越野/商务纯玩徒步小团（含领队+四驱车+6晚住宿）',
    date_range: '12.29 – 01.04',
    weather_brief: '旱季日照金山概率80%+ (-12~15°C)',
    est_total_budget: 5280,
    subtitle: '杭州✈️丽江 → 虎跳峡Halfway → 香格里拉 → 飞来寺日照金山 → 雨崩(神瀑+冰湖) → 孔雀山垭口 → 丽江✈️杭州',
    description:
      '完美还原【小牧爱徒步】路线！“雨崩和孔雀山离得不远，中间就隔了梅里”——丽江集合解散，专业户外领队带队走完虎跳峡、雨崩神瀑(12km)+冰湖(14km)及德贡公路孔雀山垭口(6km)，大件行李寄存随团车，冬季冰雪最安全省心！',
    total_days: 7,
    total_distance_km: 958,
    est_toll_cost: 0,
    toll_saved: 1070,
    est_fuel_cost: 0,
    poi_count: meiliPoisBase.length,
    corridor_type: '滇西北梅里双翼（雨崩+孔雀山）史诗徒步环线',
    is_default: 1,
  },
  {
    id: 'plan-meili-suv',
    project_id: 'proj-meili',
    project_name: '🏔️ 梅里雨崩·孔雀山 7天游 (丽江进出)',
    sub_name: '🚙 四驱SUV自驾+接驳',
    name: '丽江进出 · 梅里雨崩 + 孔雀山 四驱 SUV 自驾版 (必备防滑链)',
    short_name: '🚙 四驱SUV自驾+接驳',
    transport_mode: '丽江机场租四驱越野/SUV(配防滑链) + 西当官方中巴进雨崩',
    date_range: '12.29 – 01.04',
    weather_brief: '旱季晴冷 · 垭口背阴防暗冰 (-12~15°C)',
    est_total_budget: 6350,
    subtitle: '丽江提四驱SUV → 虎跳峡 → 香格里拉 → 飞来寺 → 西当停车进雨崩2天 → 孔雀山垭口 → 返丽江还车',
    description:
      '适合有高原冰雪山路驾驶经验的老司机！丽江机场租四驱 SUV（配金属防滑链），进雨崩 2 天车停西当监控停车场换乘官方中巴进村，出村取车自驾德贡公路探秘孔雀山垭口后经香丽高速回丽江还车。',
    total_days: 7,
    total_distance_km: 958,
    est_toll_cost: 215,
    toll_saved: 0,
    est_fuel_cost: 680,
    poi_count: meiliPoisBase.length,
    corridor_type: 'G214滇藏线 + 德贡公路四驱越野走廊',
    is_default: 0,
  },
  {
    id: 'plan-meili-rail',
    project_id: 'proj-meili',
    project_name: '🏔️ 梅里雨崩·孔雀山 7天游 (丽江进出)',
    sub_name: '🚄 动车+当地越野拼包车',
    name: '丽江进出 · 丽香高铁 + 藏区老司机四驱拼包车自由行版',
    short_name: '🚄 动车+当地越野拼包车',
    transport_mode: '丽香动车(1h20m ¥65) + 德钦/孔雀山当地四驱越野拼包车',
    date_range: '12.29 – 01.04',
    weather_brief: '旱季日照金山黄金期 (-12~15°C)',
    est_total_budget: 5150,
    subtitle: '丽江拼车虎跳峡 → 香格里拉 → 藏族老司机越野车飞来寺/雨崩/孔雀山 → 丽香动车返丽江飞杭州',
    description:
      '独行侠高性价比自由方案！不绑死固定团期、也不用自己冒险开暗冰山路：丽江↔香格里拉坐丽香高铁（¥65），香格里拉↔飞来寺↔孔雀山约客栈合作藏族老司机四驱车拼/包车，雨崩村内与驴友结伴自由徒步！',
    total_days: 7,
    total_distance_km: 958,
    est_toll_cost: 895,
    toll_saved: 1200,
    est_fuel_cost: 0,
    poi_count: meiliPoisBase.length,
    corridor_type: '丽香高原铁路 + 德钦当地越野接力线',
    is_default: 0,
  },
];

// Merge all 3 Level-1 Projects (Meili first as new active project, preserving Yunnan Kun-Da-Li & South China!)
const mergedPlans = [...meiliPlans, ...existingPlans];

const mergedDays = {
  'plan-meili-tour': meiliTourDays,
  'plan-meili-suv': meiliSuvDays,
  'plan-meili-rail': meiliRailDays,
  ...existingDays,
};

const mergedPois = {
  'plan-meili-tour': cloneMeiliPois('plan-meili-tour'),
  'plan-meili-suv': cloneMeiliPois('plan-meili-suv'),
  'plan-meili-rail': cloneMeiliPois('plan-meili-rail'),
  ...existingPois,
};

const mergedTraj = {
  'plan-meili-tour': meiliTrajectories,
  'plan-meili-suv': meiliTrajectories,
  'plan-meili-rail': meiliTrajectories,
  ...existingTraj,
};

// Update checklists to cover Meili-Yubeng-Kongqueshan winter trekking essentials + EV driving
const meiliAndYunnanChecklists = [
  { id: 'ml-chk-01', category: '雨崩·孔雀山徒步保命装备', item_name: '金属齿防滑冰爪（10-14齿）+ 双登山杖 + 防水雪套', is_essential: 1, note: '12-1月雨崩神瀑后段、笑农垭口至冰湖及孔雀山背阴坡必结冰，带冰爪防摔保安全（注意返程登机必须托运！）' },
  { id: 'ml-chk-02', category: '雨崩·孔雀山徒步保命装备', item_name: '高帮防水徒步鞋（GORE-TEX最佳）+ 3双美利奴羊毛厚袜', is_essential: 1, note: '切勿穿普通网面运动鞋踩雪，鞋湿脚冻极易失温' },
  { id: 'ml-chk-03', category: '雨崩·孔雀山徒步保命装备', item_name: '洋葱式三层穿衣：速干排汗内衣 + 抓绒/轻羽绒 + 防风硬壳冲锋衣 + 厚羽绒服', is_essential: 1, note: '徒步爬升会出汗，停下拍冰湖/日照金山零下十度立刻套厚羽绒防感冒高反' },
  { id: 'ml-chk-04', category: '高海拔防高反与护眼', item_name: 'UV400偏光墨镜/雪镜 + 防风保暖帽/魔术头巾 + 触屏防风手套', is_essential: 1, note: '冰湖(4,100m)与孔雀山(3,880m)雪地紫外线反射极强，不戴墨镜易雪盲' },
  { id: 'ml-chk-05', category: '高海拔防高反与护眼', item_name: '丽江采购 2-3罐便携氧气瓶 + 布洛芬 + 葡萄糖口服液 + 保温杯', is_essential: 1, note: '首晚住丽江2,400m勿饮酒；★ 返程丽江三义机场安检前务必清空丢弃剩余氧气罐（禁带禁托运）！' },
  { id: 'ml-chk-06', category: '冬季路况与行李分流', item_name: '准备一个 25-30L 随身徒步双肩包（大行李箱寄存飞来寺/保障车）', is_essential: 1, note: '进雨崩2天切勿拖拉杆箱！只背一晚洗漱、羽绒内胆、冰爪与路餐轻装进村' },
  { id: 'ml-chk-07', category: '冬季路况与行李分流', item_name: '提前下载「两步路户外助手」离线轨迹（雨崩神瀑/冰湖 + 孔雀山天心十二湖）', is_essential: 1, note: '孔雀山垭口与冰湖后段无手机信号，离线轨迹+充电宝+暖宝宝贴手机防冻关机' },
  { id: 'ml-chk-08', category: '四驱自驾/纯电专项', item_name: '若选四驱自驾：确认配备金属防滑链 & 出发前核实孔雀山/冰湖当日冰雪管控', is_essential: 1, note: '德贡公路孔雀山垭口实行“大雪临封、清雪放行”，严禁两驱轿车冬季硬闯' },
];

fs.writeFileSync(path.join(serverDataDir, 'allPlans.json'), JSON.stringify(mergedPlans, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'allDays.json'), JSON.stringify(mergedDays, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'allPois.json'), JSON.stringify(mergedPois, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'allTrajectories.json'), JSON.stringify(mergedTraj, null, 2));
fs.writeFileSync(path.join(serverDataDir, 'checklists.json'), JSON.stringify(meiliAndYunnanChecklists, null, 2));

fs.writeFileSync(
  path.join(clientDataDir, 'fallbackData.js'),
  `// Auto-generated Multi-Project Fallback Data (Meili-Yubeng-Kongqueshan + Kun-Da-Li + South China)
export const FALLBACK_PLANS = ${JSON.stringify(mergedPlans, null, 2)};

export const FALLBACK_DAYS = ${JSON.stringify(mergedDays, null, 2)};

export const FALLBACK_POIS = ${JSON.stringify(mergedPois, null, 2)};
`
);

fs.writeFileSync(
  path.join(clientDataDir, 'highwayTrajectories.js'),
  `// Auto-generated Per-Plan Route Trajectories
export const TRAJECTORIES_BY_PLAN = ${JSON.stringify(mergedTraj, null, 2)};
export const HIGHWAY_SEGMENTS = TRAJECTORIES_BY_PLAN['plan-meili-tour'];
`
);

console.log(`✅ Merged ${mergedPlans.length} total plans across 3 Level-1 Trip Projects!`);
mergedPlans.forEach((p) => {
  console.log(`  - [${p.project_id}] ${p.id}: ${p.sub_name} (¥${p.est_total_budget})`);
});
