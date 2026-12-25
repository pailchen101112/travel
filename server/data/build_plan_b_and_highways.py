import json
import os
import sqlite3
import math

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_DIR = os.path.dirname(BASE_DIR)
CLIENT_DATA_DIR = os.path.join(os.path.dirname(SERVER_DIR), 'client', 'src', 'data')

# -------------------------------------------------------------
# 1. 方案 B：13天逐日自驾明细数据 (Plan B Days)
# -------------------------------------------------------------
plan_b_days = [
  {
    "id": "main-d01",
    "plan_id": "plan-main",
    "day_number": 1,
    "date_str": "09.25",
    "start_city": "杭州",
    "end_city": "宜春/温汤",
    "title": "破局西进·赣江双子塔与富硒温汤泉",
    "distance_km": 760,
    "drive_hours": 7.5,
    "highway_codes": "杭长高速 / 沪昆高速 / 昌栗高速",
    "is_toll_free": 0,
    "toll_amount": 345,
    "lodging_city": "宜春温汤镇/明月山天沐温泉周边 (带专属大车位地库，首日下高速即住)",
    "phase": "节前内陆错峰篇",
    "from_coords": "120.1551,30.2741",
    "to_coords": "114.2882,27.7667",
    "energy_tips": "杭州至南昌走沪昆高速极通畅，在上饶或鹰潭服务区休整补能；南昌到宜春走昌栗高速车流极少。",
    "ticket_tips": "滕王阁外景与秋水广场免费；温汤古井地热免费参观；温泉中心泡汤提前预订。",
    "morning_plan": "清晨06:30自杭州启程沿杭长/沪昆高速飞驰，节前工作日路况一马平川，穿行浙西青山绿水与赣东走廊。",
    "afternoon_plan": "中午12:30抵达江西南昌！不赶景点，直奔老城吃地道南昌拌粉、瓦罐煨汤与南昌小炒；在秋水广场/滕王阁下吹赣江清风，充分午休至16:30后启程，仅2小时轻快驶入宜春温汤镇。",
    "evening_plan": "夜宿宜春温汤天然富硒温泉酒店，泡汤彻底消除首日760km车马劳顿；晚餐品尝宜春温汤发糕、富硒土鸡汤与江西小炒肉。",
    "highlights": "南昌老字号拌粉瓦罐汤、滕王阁赣江清风、温汤独步天然富硒温泉",
    "driving_tips": "首日760km虽长，但中午在南昌有整整3.5小时深度午歇，且傍晚到温汤即泡温泉解乏，驾驶舒适度高。"
  },
  {
    "id": "main-d02",
    "plan_id": "plan-main",
    "day_number": 2,
    "date_str": "09.26",
    "start_city": "宜春/温汤",
    "end_city": "长沙",
    "title": "直驱湘中·岳麓书香与星城漫步",
    "distance_km": 150,
    "drive_hours": 1.8,
    "highway_codes": "沪昆高速 / 长浏高速",
    "is_toll_free": 0,
    "toll_amount": 75,
    "lodging_city": "长沙湘江中路/五一广场西 (带独立地下车库江景酒店)",
    "phase": "节前内陆错峰篇",
    "from_coords": "114.2882,27.7667",
    "to_coords": "112.9388,28.2282",
    "energy_tips": "仅150km车程，车辆直接开入酒店地下车库慢充保养。",
    "ticket_tips": "岳麓书院门票¥40；爱晚亭免费；坡子街免费。",
    "morning_plan": "在宜春吃一碗热气腾腾的土扎粉，上午沿长浏高速仅需1.8小时，10:30轻松抵达湖南省会长沙！",
    "afternoon_plan": "下午游览岳麓山，探寻中国四大书院之首岳麓书院理学文脉，瞻仰爱晚亭红枫与橘子洲头青年雕塑。",
    "evening_plan": "漫步太平老街、坡子街与超级文和友，打卡茶颜悦色幽兰拿铁，品尝笨萝卜浏阳蒸菜、东瓜山肉肠与扬帆夜市。",
    "highlights": "超短车程无压力转场、岳麓书院千年理学圣地、长沙不夜城火辣烟火",
    "driving_tips": "长沙核心商圈停车紧张，车停酒店地下车库，市内出行使用地铁2号线/4号线极为便利。"
  },
  {
    "id": "main-d03",
    "plan_id": "plan-main",
    "day_number": 3,
    "date_str": "09.27",
    "start_city": "长沙",
    "end_city": "怀化/镇远",
    "title": "雪峰天堑·穿越高桥走廊与镇远古城",
    "distance_km": 480,
    "drive_hours": 5.5,
    "highway_codes": "G60沪昆高速 (雪峰山天堑走廊)",
    "is_toll_free": 0,
    "toll_amount": 230,
    "lodging_city": "镇远古城舞阳河畔客栈 (自驾专用带院落停车位特色民宿)",
    "phase": "西南高桥奇观篇",
    "from_coords": "112.9388,28.2282",
    "to_coords": "108.4289,27.0519",
    "energy_tips": "雪峰山服务区定点补能，翻山路段电耗上升20%。",
    "ticket_tips": "镇远古城免费；芷江受降旧址免费预约；龙津桥免费。",
    "morning_plan": "早起沿G60沪昆高速向西深入湘西，穿越壮阔的雪峰山特长隧道群与峡谷天路高架群。",
    "afternoon_plan": "打卡芷江世界第一大全木榫卯龙津风雨桥，下午跨省驶入黔东南东方威尼斯镇远古城。",
    "evening_plan": "漫步㵲阳河畔看吊脚楼红灯笼夜色倒影，晚餐品尝正宗苗家酸汤牛肉、侗乡甜酒米豆腐，惬意听水声入眠。",
    "highlights": "穿越雪峰山天堑隧道群、世界第一龙津风雨桥、镇远太极古城绝美水夜",
    "driving_tips": "山区隧道多限速80km/h，保持安全车距。"
  },
  {
    "id": "main-d04",
    "plan_id": "plan-main",
    "day_number": 4,
    "date_str": "09.28",
    "start_city": "镇远",
    "end_city": "贵阳/兴义",
    "title": "世界第一高桥·花江大峡谷与万峰林夕阳",
    "distance_km": 460,
    "drive_hours": 5.5,
    "highway_codes": "贵翁高速 / 贵黄高速 / 纳晴高速 / 关兴公路",
    "is_toll_free": 0,
    "toll_amount": 220,
    "lodging_city": "黔西南兴义·万峰林核心景区下客栈 (院子停自驾车，推窗见峰林)",
    "phase": "西南高桥奇观篇",
    "from_coords": "108.4289,27.0519",
    "to_coords": "104.8979,25.0888",
    "energy_tips": "关岭或兴仁服务区补能一次，山区爬坡耗电增加。",
    "ticket_tips": "清水河大桥观景台免费；花江峡谷公路免费；万峰林免费漫步。",
    "morning_plan": "清晨离开镇远驶上贵翁高速，横跨世界级清水河特大桥（垂直落差406米），在贵阳甲秀楼下吃碗酸汤鱼或老素粉。",
    "afternoon_plan": "下午驶向安顺与关岭，穿过世界在建第一高桥花江峡谷大桥（垂直落差高达625米！横跨地球裂缝奇迹），抵达布依族苗族自治州首府兴义。",
    "evening_plan": "夜宿万峰林客栈，在喀斯特万座峰林中观赏金色夕阳余晖，品尝地道万峰林蛋炒饭、布依八大碗与酸笋牛肉。",
    "highlights": "清水河大桥云端飞渡、花江峡谷625米世界第一高桥震撼视觉、万峰林磅礴峰丛夕照",
    "driving_tips": "关兴天路山势雄奇落差大，观景台停车注意安全，进出隧道注意明暗适应。"
  },
  {
    "id": "main-d05",
    "plan_id": "plan-main",
    "day_number": 5,
    "date_str": "09.29",
    "start_city": "兴义/罗平",
    "end_city": "云南昆明",
    "title": "彩云之南·罗平九龙瀑布与春城滇池天际",
    "distance_km": 310,
    "drive_hours": 3.5,
    "highway_codes": "G78汕昆高速 / 昆石高速 (滇黔入滇黄金走廊)",
    "is_toll_free": 0,
    "toll_amount": 155,
    "lodging_city": "昆明西山区/翠湖公园周边 (带独立地下车位商旅酒店，近地铁与充电桩)",
    "phase": "西南高桥奇观篇",
    "from_coords": "104.8979,25.0888",
    "to_coords": "102.7123,25.0406",
    "energy_tips": "兴义至昆明全程仅310km，石林服务区补能一次，昆明市内快充资源充沛。",
    "ticket_tips": "滇池海埂大坝免费；翠湖公园免费；陆军讲武堂免费预约；斗南花市免费入场。",
    "morning_plan": "清晨在万峰林看晨雾缭绕，上午驶入G78汕昆高速，仅40km即跨越省界进入云南！途经油菜花之乡罗平与石林景区，中午12:30抵达春城昆明！",
    "afternoon_plan": "下午漫步滇池海埂大坝，吹高原微风；游览昆明市中心翠湖公园与近代将帅摇篮云南陆军讲武堂。",
    "evening_plan": "傍晚打卡斗南花卉市场感受鲜花海洋，晚餐品尝正宗百年蒙自过桥米线、野生菌火锅与汽锅鸡。",
    "highlights": "正式入滇春城漫步、滇池海埂大坝高原湖光、地道云南野生菌火锅与过桥米线",
    "driving_tips": "兴义到昆明仅310km全线高速极好开，下午有充裕时间深度游览昆明，市内自驾注意单行线。"
  },
  {
    "id": "main-d06",
    "plan_id": "plan-main",
    "day_number": 6,
    "date_str": "09.30",
    "start_city": "昆明",
    "end_city": "广西百色",
    "title": "云桂走廊·广昆天路俯冲红色百色 (单人减负)",
    "distance_km": 560,
    "drive_hours": 6.0,
    "highway_codes": "G80广昆高速 (云贵高原下坡走廊)",
    "is_toll_free": 0,
    "toll_amount": 275,
    "lodging_city": "百色右江区核心商圈商旅酒店 (配专属大型地下车库)",
    "phase": "两广迎秋逆流篇",
    "from_coords": "102.7123,25.0406",
    "to_coords": "106.6180,23.9010",
    "energy_tips": "广昆高速下坡路段能耗降低，弥勒或富宁服务区补能一次。今晚充满电迎接国庆！",
    "ticket_tips": "百色起义纪念馆免费预约；右江风光带免费。",
    "morning_plan": "昆明早起喝一杯地道云南小粒咖啡，10:30从容启程驶上G80广昆高速。避开狂飙800km的极端疲劳，只开560km至百色！",
    "afternoon_plan": "广昆高速沿云贵高原一路顺畅下坡，穿越石林、弥勒、富宁，穿行于喀斯特热带绿水青山间，傍晚顺畅抵达广西百色。",
    "evening_plan": "漫步右江河畔，打卡百色起义纪念园外景；晚餐品尝地道田阳烤乳猪、田东芒果甜品与烤卷筒粉，今晚24点起全国高速免收过路费！",
    "highlights": "大幅减负舒适驾驶、广昆高速高原大下坡天路、右江红色名城烟火",
    "driving_tips": "今晚24点起高速免通！今日为节前最后一天收费路段，百色中转让长途驾驶极为从容安全。"
  },
  {
    "id": "main-d07",
    "plan_id": "plan-main",
    "day_number": 7,
    "date_str": "10.01",
    "start_city": "百色",
    "end_city": "广西南宁",
    "title": "国庆免通·右江平原舒缓挺进八桂绿城",
    "distance_km": 230,
    "drive_hours": 2.5,
    "highway_codes": "G80广昆高速 (国庆免通立省过路费)",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "南宁青秀区/朝阳广场周边 (选配专属地下车库品质酒店，近地铁与夜市)",
    "phase": "两广迎秋逆流篇",
    "from_coords": "106.6180,23.9010",
    "to_coords": "108.3665,22.8170",
    "energy_tips": "国庆免通首日！全天仅230km，南宁市内充电桩极充沛。",
    "ticket_tips": "青秀山门票¥20；平西夜市免费；三街两巷免费。",
    "morning_plan": "国庆免通首日！全省大军往西出城堵塞，我们反向往东一路顺风！沿广昆高速仅2.5小时直插绿城南宁，完全不堵车！",
    "afternoon_plan": "下午漫步南宁绿肺青秀山风景名胜区，观赏热带雨林荫生植物园与观音禅寺，呼吸超高负氧离子。",
    "evening_plan": "夜战南宁平西夜市或三街两巷，万人同街狂欢嗦粉，品尝非遗复记老友粉、生榨米粉与酸野水果。",
    "highlights": "国庆首日超短途不塞车、青秀山热带植物奇观、平西夜市万人嗦老友粉",
    "driving_tips": "今日高速路桥费全免立省¥110！全天仅230km车程，充分休息调整状态。"
  },
  {
    "id": "main-d08",
    "plan_id": "plan-main",
    "day_number": 8,
    "date_str": "10.02",
    "start_city": "南宁",
    "end_city": "广东珠海",
    "title": "逆流对冲·两广通途直插海滨珠海口岸",
    "distance_km": 560,
    "drive_hours": 6.5,
    "highway_codes": "G80广昆高速 / 广佛江珠高速 (逆向东进黄金走廊)",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "珠海香洲区/情侣路或港珠澳大桥口岸周边 (配专属地库，出门看海)",
    "phase": "大湾区直通港澳篇",
    "from_coords": "108.3665,22.8170",
    "to_coords": "113.5589,22.2031",
    "energy_tips": "梧州或江门服务区补能一次，今日高速免通路费立省¥270。",
    "ticket_tips": "情侣路海滨公园免费；日月贝大剧院外观免费。",
    "morning_plan": "早起沿广昆高速向东进发，避开广州城核心拥堵点，走广佛江珠高速直插海滨珠海。",
    "afternoon_plan": "下午从容抵达珠海，直接把私家车开入预定好的口岸周边酒店地库，免去次日赶路折腾。",
    "evening_plan": "漫步情侣路吹晚风，近看海面上映照的日月贝大剧院与港珠澳大桥人工岛夜色，晚餐大口吃白藤头现捞海鲜大排档。",
    "highlights": "逆向行车畅行无阻避开大堵车、直通珠海免去次日折腾、情侣路浪漫海滨夜景",
    "driving_tips": "今日高速全免立省¥270！东行方向开阔通畅，注意保持安全车距。"
  },
  {
    "id": "main-d09",
    "plan_id": "plan-main",
    "day_number": 9,
    "date_str": "10.03",
    "start_city": "珠海/澳门",
    "end_city": "深圳",
    "title": "港珠澳大桥·澳门全天慢享与深中跨海通道",
    "distance_km": 150,
    "drive_hours": 2.0,
    "highway_codes": "港珠澳大桥金巴 / 深中通道 (超级跨海工程)",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "深圳南山区后海/深圳湾口岸周边 (配大型地下车库商旅酒店)",
    "phase": "大湾区直通港澳篇",
    "from_coords": "113.5589,22.2031",
    "to_coords": "114.0579,22.5431",
    "energy_tips": "车停珠海口岸地下P1/P2停车场慢充，轻装通关。",
    "ticket_tips": "澳门大三巴免费；金巴车票约¥65；深中通道免费通行省¥66。",
    "morning_plan": "睡到自然醒，直接在口岸地库停车通关进入澳门，打卡大三巴牌坊、恋爱巷与大炮台。",
    "afternoon_plan": "漫步官也街品尝安德鲁葡挞与大利来记猪扒包，搭乘免费发财车游览威尼斯人/伦敦人金光大道璀璨建筑群。",
    "evening_plan": "傍晚回珠海口岸取车，开上新开通的世纪工程深中通道跨越伶仃洋直抵深圳，夜宿深圳湾看春笋大厦天际线。",
    "highlights": "澳门世界文化遗产街区、金光大道欧式奢华景致、深中通道震撼跨海落日",
    "driving_tips": "私家车停珠海口岸P1/P2室内停车场（单日约¥100），乘直梯直接通关，省心安全。深中通道免费通行省¥66。"
  },
  {
    "id": "main-d10",
    "plan_id": "plan-main",
    "day_number": 10,
    "date_str": "10.04",
    "start_city": "深圳/香港",
    "end_city": "潮汕/汕头",
    "title": "香江晨韵·维港天际线与世界潮汕美食之都",
    "distance_km": 350,
    "drive_hours": 4.0,
    "highway_codes": "G15沈海高速 / 深汕西高速 (已拓宽八车道)",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "汕头金平区小公园周边 (老妈宫附近商旅酒店，配专属停车位)",
    "phase": "东南黄金海岸篇",
    "from_coords": "114.0579,22.5431",
    "to_coords": "116.6819,23.3540",
    "energy_tips": "车停深圳酒店地库；深汕西高速扩建后路况开阔，陆丰服务区补能一次。",
    "ticket_tips": "天星小轮约HK$5；汕头小公园免费开放。",
    "morning_plan": "早上车放酒店地库，轻装从深圳湾口岸/福田口岸过关进香港，乘西铁到尖沙咀星光大道看维港天际线，坐百年天星小轮到中环。",
    "afternoon_plan": "下午过关返回深圳取车，走拓宽后的深汕西高速一路通畅驶向世界美食之都潮汕。",
    "evening_plan": "晚餐直奔八合里海记牛肉火锅总店享用鲜切匙柄、五花趾与手打牛筋丸；夜游汕头小公园骑楼老街，吃老妈宫粽球与老牌豆花。",
    "highlights": "维多利亚港传奇天际线、百年天星小轮渡海、潮汕鲜切牛肉火锅世界天花板",
    "driving_tips": "深圳车停酒店地库坐地铁过关，免去私家车进港办昂贵手续及天价停车费。深汕西八车道极好开。"
  },
  {
    "id": "main-d11",
    "plan_id": "plan-main",
    "day_number": 11,
    "date_str": "10.05",
    "start_city": "潮汕/潮州",
    "end_city": "厦门",
    "title": "古桥潮韵·海上花园鹭岛与八市海鲜夜",
    "distance_km": 260,
    "drive_hours": 3.0,
    "highway_codes": "G15沈海高速",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "厦门思明区/环岛路或曾厝垵海边客栈 (带独立停车场，出门见海)",
    "phase": "东南黄金海岸篇",
    "from_coords": "116.6226,23.6569",
    "to_coords": "118.0894,24.4798",
    "energy_tips": "厦门岛内快充站密集，今晚充满迎接后半程。",
    "ticket_tips": "潮州广济桥上桥¥20；演武大桥观海平台免费；八市免费。",
    "morning_plan": "上午游览潮州广济桥与牌坊街，领略十八梭船廿四洲奇观，随后跨省驶入福建厦门。",
    "afternoon_plan": "自驾厦门环岛路打卡白城沙滩，漫步演武大桥观景平台感受海平面近在咫尺的震撼。",
    "evening_plan": "夜战厦门第八市场（八市）品尝姜母鸭、沙茶面与现挑鲜活海鲜大排档，夜游沙坡尾艺术西区避风坞。",
    "highlights": "广济桥浮桥奇观、环岛路海滨绝美公路、八市原生态海鲜夜市",
    "driving_tips": "厦门岛内晚高峰鹭江道易堵，建议车停客栈，共享单车或打车游览。"
  },
  {
    "id": "main-d12",
    "plan_id": "plan-main",
    "day_number": 12,
    "date_str": "10.06",
    "start_city": "厦门",
    "end_city": "霞浦/宁波",
    "title": "闽浙天路·霞浦东壁滩涂与乐清湾跨海直抵宁波",
    "distance_km": 580,
    "drive_hours": 6.5,
    "highway_codes": "G15沈海高速 / G228沿海景观公路 / 甬莞高速",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "宁波海曙区/老外滩周边高品质酒店 (配独立地库，下高速即入)",
    "phase": "东南黄金海岸篇",
    "from_coords": "118.0894,24.4798",
    "to_coords": "121.5440,29.8683",
    "energy_tips": "霞浦或台州服务区补能一次，全天免过路费省¥290。",
    "ticket_tips": "霞浦东壁悬崖栈道免费；霞浦滩涂观景免费；老外滩免费。",
    "morning_plan": "上午自厦门沿沈海高速北上，经泉州、莆田外环，中午抵达中国最美滩涂霞浦县。",
    "afternoon_plan": "下午漫步霞浦东壁村绝美悬崖栈道，看金黄色夕阳洒在浩瀚光影滩涂与渔排船只上，品尝三沙现捞小海鲜。",
    "evening_plan": "傍晚跨越乐清湾跨海特大桥进入浙江，沿通畅高速直达港城宁波，夜宿老外滩三江口，享用正宗宁波老字号海鲜。",
    "highlights": "霞浦东壁悬崖栈道光影滩涂、乐清湾跨海长桥壮观海景、宁波老外滩百年夜色",
    "driving_tips": "全天全线沿海高速路况优良，提前避开长三角返程核心节点，夜宿宁波让次日回杭极度从容！"
  },
  {
    "id": "main-d13",
    "plan_id": "plan-main",
    "day_number": 13,
    "date_str": "10.07",
    "start_city": "宁波",
    "end_city": "杭州",
    "title": "山海终章·天一书香与进退自如凯旋归杭",
    "distance_km": 160,
    "drive_hours": 1.8,
    "highway_codes": "杭甬高速 G92 或 G104/G329 国道省道 (进退自如任选)",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "杭州温馨的家",
    "phase": "东南黄金海岸篇",
    "from_coords": "121.5440,29.8683",
    "to_coords": "120.1551,30.2741",
    "energy_tips": "全天进退自如，24:00前下高速或走国道均全免费！",
    "ticket_tips": "天一阁门票¥30；月湖公园免费；老外滩免费。",
    "morning_plan": "睡到自然醒！上午深度游览四百年私家藏书楼天一阁·月湖，中午在天一广场大嚼正宗红膏炝蟹、雪菜大汤黄鱼与缸鸭狗水磨汤圆。",
    "afternoon_plan": "下午在老外滩喝下午茶，稍作休整。宁波距离杭州仅160km，高速1.8小时、国道省道仅2.5小时。",
    "evening_plan": "傍晚走杭甬高速或G104国道悠闲听歌回杭，24:00前无压力压哨凯旋大圆满！",
    "highlights": "天一阁四百年藏书风骨、宁波老外滩百年商埠、进退自如从容归杭大圆满",
    "driving_tips": "最后一天仅160km，彻底告别国庆返程大堵车焦虑！"
  }
]

# -------------------------------------------------------------
# 2. 方案 B：特色点位数据 (Plan B POIs)
# -------------------------------------------------------------
plan_b_pois = [
  {
    "id": "poi-main-01a",
    "plan_id": "plan-main",
    "day_number": 1,
    "city": "南昌",
    "name": "滕王阁与秋水广场赣江风光带",
    "category": "attraction",
    "tag": "江南三大名楼·落霞孤鹜",
    "rating": 4.9,
    "must_try": "正宗南昌拌粉、瓦罐煨肉饼汤、江西小炒肉",
    "open_hours": "08:00 - 18:30 (秋水广场喷泉 19:30)",
    "ticket_info": "外景免费，登阁¥50",
    "address": "南昌市东湖区仿古街58号",
    "lat": 28.6820,
    "lng": 115.8579,
    "tips": "首日中午从容进南昌吃午餐与午歇，江风怡人，不赶时间，饭后经昌栗高速去温汤。"
  },
  {
    "id": "poi-main-01b",
    "plan_id": "plan-main",
    "day_number": 1,
    "city": "宜春",
    "name": "温汤镇天然富硒古井与温泉中心",
    "category": "attraction",
    "tag": "世界级天然富硒温泉",
    "rating": 4.9,
    "must_try": "温汤发糕、富硒土鸡汤、宜春扎粉",
    "open_hours": "全天开放 (温泉中心 09:00 - 23:00)",
    "ticket_info": "古井免费，温泉中心约¥120",
    "address": "宜春市袁州区温汤镇温泉路",
    "lat": 27.7667,
    "lng": 114.2882,
    "tips": "温汤地热温泉水温常年68℃可饮可浴，首日长途自驾泡汤极度解乏。"
  },
  {
    "id": "poi-main-02a",
    "plan_id": "plan-main",
    "day_number": 2,
    "city": "长沙",
    "name": "岳麓书院与爱晚亭",
    "category": "attraction",
    "tag": "千年学府·四大书院之首",
    "rating": 4.9,
    "must_try": "茶颜悦色幽兰拿铁、笨萝卜浏阳小炒",
    "open_hours": "07:30 - 18:00",
    "ticket_info": "¥40",
    "address": "长沙市岳麓区麓山南路岳麓山国家重点名胜区内",
    "lat": 28.1832,
    "lng": 112.9351,
    "tips": "“惟楚有材，于斯为盛”，古树参天庭院深邃，下午漫游湖湘理学文脉圣地。"
  },
  {
    "id": "poi-main-02b",
    "plan_id": "plan-main",
    "day_number": 2,
    "city": "长沙",
    "name": "坡子街、超级文和友与扬帆夜市",
    "category": "night_market",
    "tag": "星城不夜城烟火核心",
    "rating": 4.9,
    "must_try": "黑色经典灌汤臭豆腐、糖油粑粑、口味小龙虾",
    "open_hours": "全天开放 (夜市 18:00 - 02:00)",
    "ticket_info": "免费",
    "address": "长沙市天心区坡子街 / 海信广场超级文和友",
    "lat": 28.1932,
    "lng": 112.9712,
    "tips": "车停酒店地库乘地铁游览，文和友打卡80年代老长沙市井风貌。"
  },
  {
    "id": "poi-main-03a",
    "plan_id": "plan-main",
    "day_number": 3,
    "city": "怀化",
    "name": "芷江龙津风雨桥",
    "category": "attraction",
    "tag": "吉尼斯世界纪录最长全木风雨桥",
    "rating": 4.8,
    "must_try": "芷江酸辣鸭、侗乡甜酒米豆腐",
    "open_hours": "全天开放",
    "ticket_info": "免费",
    "address": "怀化市芷江侗族自治县龙津路",
    "lat": 27.4437,
    "lng": 109.6849,
    "tips": "明代全木榫卯结构跨越㵲水河，长桥如长龙卧波，亭台楼阁连绵。"
  },
  {
    "id": "poi-main-03b",
    "plan_id": "plan-main",
    "day_number": 3,
    "city": "黔东南",
    "name": "镇远古城与㵲阳河水夜",
    "category": "attraction",
    "tag": "东方威尼斯·太极水城",
    "rating": 4.9,
    "must_try": "苗家酸汤牛肉、㵲阳河烤鱼",
    "open_hours": "全天开放",
    "ticket_info": "免费",
    "address": "黔东南苗族侗族自治州镇远县兴隆街",
    "lat": 27.0519,
    "lng": 108.4289,
    "tips": "㵲阳河以‘S’形穿城而过形成八卦太极奇观，入夜红灯笼倒影水色极美。"
  },
  {
    "id": "poi-main-04a",
    "plan_id": "plan-main",
    "day_number": 4,
    "city": "贵阳",
    "name": "清水河特大桥与甲秀楼",
    "category": "attraction",
    "tag": "406米高空飞渡与明代城标",
    "rating": 4.9,
    "must_try": "贵阳老素粉、老凯俚酸汤牛肉",
    "open_hours": "全天开放 (甲秀楼 09:00 - 17:00)",
    "ticket_info": "免费",
    "address": "贵阳市南明区翠微巷8号",
    "lat": 26.5742,
    "lng": 106.7161,
    "tips": "贵翁高速横跨喀斯特大峡谷天堑，中午甲秀楼下看南明河波光。"
  },
  {
    "id": "poi-main-04b",
    "plan_id": "plan-main",
    "day_number": 4,
    "city": "安顺/兴义",
    "name": "花江峡谷世界第一高桥与万峰林",
    "category": "attraction",
    "tag": "垂直落差625米·世界第一高桥奇迹",
    "rating": 5.0,
    "must_try": "万峰林蛋炒饭、布依八大碗、酸笋牛肉",
    "open_hours": "全天开放",
    "ticket_info": "观景免费，万峰林漫步免费",
    "address": "贵州关岭县与贞丰县交界花江峡谷",
    "lat": 25.6892,
    "lng": 105.5891,
    "tips": "垂直落差相当于200层楼高！横跨地球裂缝，视觉震撼直击灵魂。"
  },
  {
    "id": "poi-main-05a",
    "plan_id": "plan-main",
    "day_number": 5,
    "city": "昆明",
    "name": "滇池海埂大坝与西山湖光",
    "category": "attraction",
    "tag": "高原明珠·春城浩渺海景",
    "rating": 4.9,
    "must_try": "百年蒙自过桥米线、野生菌汽锅鸡",
    "open_hours": "全天开放",
    "ticket_info": "免费",
    "address": "昆明市西山区观景路滇池海埂大坝",
    "lat": 24.9750,
    "lng": 102.6680,
    "tips": "漫步大坝吹高原微风，远眺西山睡美人，下午游玩极为惬意。"
  },
  {
    "id": "poi-main-05b",
    "plan_id": "plan-main",
    "day_number": 5,
    "city": "昆明",
    "name": "翠湖公园、云南陆军讲武堂与斗南花市",
    "category": "attraction",
    "tag": "将帅摇篮·亚洲最大鲜花海洋",
    "rating": 4.9,
    "must_try": "烤乳扇、鲜花饼、野生菌铜锅焖饭",
    "open_hours": "讲武堂 09:00 - 17:00 / 斗南花市夜市 20:00 - 02:00",
    "ticket_info": "免费",
    "address": "昆明市五华区翠湖西路22号",
    "lat": 25.0500,
    "lng": 102.7020,
    "tips": "探访朱德、叶剑英元帅母校；晚上去斗南花市看鲜花论斤卖的壮观场面。"
  },
  {
    "id": "poi-main-06a",
    "plan_id": "plan-main",
    "day_number": 6,
    "city": "百色",
    "name": "百色起义纪念馆与右江风光带",
    "category": "attraction",
    "tag": "右江红色走廊·生态名城",
    "rating": 4.8,
    "must_try": "田阳烤乳猪、百色烤卷筒粉、田东芒果捞",
    "open_hours": "09:00 - 17:00 (园区全天)",
    "ticket_info": "免费预约",
    "address": "百色市右江区城东大道迎龙山公园",
    "lat": 23.9010,
    "lng": 106.6180,
    "tips": "云贵下坡俯冲至右江谷地，傍晚江风习习，品尝特色烤乳猪。"
  },
  {
    "id": "poi-main-07a",
    "plan_id": "plan-main",
    "day_number": 7,
    "city": "南宁",
    "name": "青秀山风景区与热带荫生植物园",
    "category": "attraction",
    "tag": "绿城绿肺·国家5A生态胜地",
    "rating": 4.8,
    "must_try": "复记老友粉、生榨米粉、酸野水果",
    "open_hours": "06:00 - 24:00",
    "ticket_info": "¥20",
    "address": "南宁市青秀区凤岭南路6号",
    "lat": 22.7880,
    "lng": 108.3840,
    "tips": "空气负氧离子极高，观赏热带雨林巨型王莲与千年苏铁林。"
  },
  {
    "id": "poi-main-07b",
    "plan_id": "plan-main",
    "day_number": 7,
    "city": "南宁",
    "name": "平西夜市与三街两巷历史街区",
    "category": "night_market",
    "tag": "八桂不夜城·万人嗦粉狂欢",
    "rating": 4.9,
    "must_try": "现炒老友牛肉伊面、烤猪眼睛、甘蔗汁",
    "open_hours": "17:30 - 02:00",
    "ticket_info": "免费",
    "address": "南宁市江南区平西村路 / 兴宁区民族大道三街两巷",
    "lat": 22.8100,
    "lng": 108.3150,
    "tips": "国庆首日夜市极热闹，烟火锅气扑面而来，老友粉酸辣浓郁醒胃。"
  },
  {
    "id": "poi-main-08a",
    "plan_id": "plan-main",
    "day_number": 8,
    "city": "珠海",
    "name": "情侣路、珠海大剧院(日月贝)与口岸",
    "category": "attraction",
    "tag": "浪漫海滨之城·跨海工程门厅",
    "rating": 4.9,
    "must_try": "白藤头鲜活海鲜大排档、横琴蚝",
    "open_hours": "全天开放",
    "ticket_info": "免费",
    "address": "珠海市香洲区情侣中路野狸岛",
    "lat": 22.2831,
    "lng": 113.5789,
    "tips": "中国唯一建在海岛上的歌剧院，傍晚情侣路吹风，车停口岸酒店地库。"
  },
  {
    "id": "poi-main-09a",
    "plan_id": "plan-main",
    "day_number": 9,
    "city": "澳门",
    "name": "大三巴牌坊、官也街与金光大道",
    "category": "attraction",
    "tag": "世界文化遗产·东方拉斯维加斯",
    "rating": 4.9,
    "must_try": "安德鲁葡挞、大利来记猪扒包、玛嘉烈蛋挞",
    "open_hours": "全天开放",
    "ticket_info": "免费",
    "address": "澳门半岛耶稣会纪念广场 / 氹仔官也街",
    "lat": 22.1977,
    "lng": 113.5409,
    "tips": "私家车停珠海口岸地库，自助过关极快，口岸免费发财车直通威尼斯人。"
  },
  {
    "id": "poi-main-09b",
    "plan_id": "plan-main",
    "day_number": 9,
    "city": "深圳",
    "name": "深中通道跨海工程与深圳湾天际线",
    "category": "attraction",
    "tag": "世纪工程·跨越伶仃洋超级通道",
    "rating": 5.0,
    "must_try": "深圳湾海风下午茶、光明乳鸽",
    "open_hours": "全天通车",
    "ticket_info": "国庆免过路费省¥66",
    "address": "珠江口伶仃洋深中跨海通道",
    "lat": 22.5180,
    "lng": 113.7850,
    "tips": "双向八车道海天一色，从伶仃洋大桥穿入海底沉管隧道，傍晚看春笋大厦晚霞。"
  },
  {
    "id": "poi-main-10a",
    "plan_id": "plan-main",
    "day_number": 10,
    "city": "香港",
    "name": "尖沙咀星光大道与维多利亚港天星小轮",
    "category": "attraction",
    "tag": "东方之珠·百年渡海风华",
    "rating": 4.9,
    "must_try": "港式丝袜奶茶、菠萝油、九记牛腩",
    "open_hours": "全天开放",
    "ticket_info": "星光大道免费，天星小轮约HK$5",
    "address": "香港九龙尖沙咀海滨花园",
    "lat": 22.2930,
    "lng": 114.1720,
    "tips": "地铁从深圳湾/福田口岸过关至尖沙咀仅40分钟，坐天星小轮看中环摩天大楼。"
  },
  {
    "id": "poi-main-10b",
    "plan_id": "plan-main",
    "day_number": 10,
    "city": "汕头",
    "name": "八合里海记总店与汕头小公园骑楼街",
    "category": "night_market",
    "tag": "世界美食之都·鲜切牛肉天花板",
    "rating": 4.9,
    "must_try": "鲜切五花趾、匙柄、手打牛筋丸、老妈宫粽球",
    "open_hours": "10:30 - 23:00",
    "ticket_info": "免费进街",
    "address": "汕头市金平区黄岗路 / 安平路小公园",
    "lat": 23.3540,
    "lng": 116.6819,
    "tips": "四小时内现宰温体牛肉切片下锅涮八秒，小公园近看二十世纪民国老洋楼。"
  },
  {
    "id": "poi-main-11a",
    "plan_id": "plan-main",
    "day_number": 11,
    "city": "潮州",
    "name": "潮州广济桥与牌坊街",
    "category": "attraction",
    "tag": "中国四大古桥·十八梭船廿四洲",
    "rating": 4.9,
    "must_try": "潮州鸭母捻、腐乳饼、工夫茶",
    "open_hours": "09:00 - 17:30",
    "ticket_info": "¥20",
    "address": "潮州市湘桥区环城东路广济门外",
    "lat": 23.6569,
    "lng": 116.6226,
    "tips": "晨启浮桥开渡、夕闭桥合，亭台楼阁各具异趣，牌坊街二十二座明清石牌坊连绵。"
  },
  {
    "id": "poi-main-11b",
    "plan_id": "plan-main",
    "day_number": 11,
    "city": "厦门",
    "name": "环岛路演武大桥与第八市场(八市)",
    "category": "attraction",
    "tag": "海上花园·中国最接地气海鲜夜市",
    "rating": 4.9,
    "must_try": "阿杰五香、八市姜母鸭、沙茶面、土笋冻",
    "open_hours": "全天开放 (八市清晨至深夜)",
    "ticket_info": "免费",
    "address": "厦门市思明区开元路第八市场 / 环岛南路",
    "lat": 24.4600,
    "lng": 118.0770,
    "tips": "环岛路看双子塔与白城沙滩海天一色，八市原生态现挑海鲜即加工大排档。"
  },
  {
    "id": "poi-main-12a",
    "plan_id": "plan-main",
    "day_number": 12,
    "city": "霞浦",
    "name": "霞浦东壁村悬崖栈道与光影滩涂",
    "category": "attraction",
    "tag": "中国最美滩涂·国家地理摄影胜地",
    "rating": 5.0,
    "must_try": "三沙闽南糊、现捞剑蛏、紫菜海蛎煎",
    "open_hours": "全天开放 (落日最佳 16:30 - 17:45)",
    "ticket_info": "免费",
    "address": "福建省宁德市霞浦县三沙镇东壁村",
    "lat": 26.8850,
    "lng": 120.0150,
    "tips": "依崖面海修筑的木栈道，夕阳下万亩光影滩涂泛着金色波光，渔排如画。"
  },
  {
    "id": "poi-main-12b",
    "plan_id": "plan-main",
    "day_number": 12,
    "city": "宁波",
    "name": "宁波老外滩三江口与乐清湾长桥",
    "category": "attraction",
    "tag": "百年通商口岸·浙东海味天花板",
    "rating": 4.9,
    "must_try": "宁波红膏炝蟹、雪菜大汤黄鱼、苔菜米馒头",
    "open_hours": "全天开放",
    "ticket_info": "免费",
    "address": "宁波市江北区中马路老外滩",
    "lat": 29.8760,
    "lng": 121.5590,
    "tips": "飞跨乐清湾特大桥一路直达宁波，夜游甬江、姚江、奉化江三江汇流处欧式商埠。"
  },
  {
    "id": "poi-main-13a",
    "plan_id": "plan-main",
    "day_number": 13,
    "city": "宁波",
    "name": "天一阁·月湖景区与缸鸭狗",
    "category": "attraction",
    "tag": "中国现存最早私家藏书楼",
    "rating": 4.9,
    "must_try": "缸鸭狗水磨汤圆、宁波油赞子",
    "open_hours": "08:30 - 17:00",
    "ticket_info": "¥30",
    "address": "宁波市海曙区天一街10号",
    "lat": 29.8732,
    "lng": 121.5367,
    "tips": "“天一生水，地六成之”，四百年书香园林宁静致远，品尝百年非遗水磨汤圆。"
  }
]

# -------------------------------------------------------------
# 3. 高精度高速导航轨迹库 (High-Precision Expressway Trajectories)
# -------------------------------------------------------------

def interpolate_points(p1, p2, count=8):
    """Linear interpolation between two coords to create smooth expressway paths"""
    points = []
    lat1, lng1 = p1
    lat2, lng2 = p2
    for i in range(count):
        t = i / float(count)
        points.append([round(lat1 + (lat2 - lat1) * t, 5), round(lng1 + (lng2 - lng1) * t, 5)])
    return points

def build_dense_highway_corridor(nodes, density=6):
    """Build dense coordinates through waypoints along the expressway"""
    dense_path = []
    for i in range(len(nodes) - 1):
        seg = interpolate_points(nodes[i], nodes[i+1], count=density)
        dense_path.extend(seg)
    dense_path.append(nodes[-1])
    return dense_path

# 13 天的高德高速公路精准关键节点 (Highways + Interchanges + Bridges + Tunnels)
highway_definitions = [
  {
    "day_number": 1,
    "title": "D01 杭州 ➔ 南昌 ➔ 宜春温汤",
    "highways": "S14杭长高速 / G60沪昆高速 / S38昌栗高速",
    "color": "#38bdf8",
    "milestones": [
      {"name": "杭州西出发枢纽", "coords": [30.2741, 120.1551], "type": "hub"},
      {"name": "桐庐/新安江大桥", "coords": [29.8000, 119.6800], "type": "bridge"},
      {"name": "衢州常山枢纽", "coords": [28.9000, 118.5100], "type": "hub"},
      {"name": "上饶信江特大桥", "coords": [28.4500, 117.9600], "type": "bridge"},
      {"name": "南昌滕王阁/秋水广场", "coords": [28.6820, 115.8579], "type": "poi"},
      {"name": "昌栗高速高安枢纽", "coords": [28.4200, 115.3700], "type": "hub"},
      {"name": "宜春温汤天然富硒古井", "coords": [27.7667, 114.2882], "type": "poi"}
    ],
    "raw_nodes": [
      [30.2741, 120.1551], [30.1200, 120.0200], [29.9800, 119.8200], [29.8000, 119.6800],
      [29.5800, 119.4200], [29.3500, 119.1800], [29.0800, 118.9800], [28.9500, 118.8700],
      [28.9000, 118.5100], [28.7500, 118.3200], [28.6200, 118.1500], [28.4500, 117.9600],
      [28.4100, 117.4400], [28.2900, 117.2100], [28.2400, 117.0600], [28.2300, 116.6100],
      [28.2600, 116.2600], [28.5200, 116.0200], [28.6820, 115.8579], [28.6900, 115.7500],
      [28.7200, 115.5200], [28.6100, 115.3200], [28.4200, 115.3700], [28.3200, 115.0500],
      [28.2300, 114.9300], [28.1800, 114.6500], [28.0500, 114.4800], [27.8100, 114.4100],
      [27.7667, 114.2882]
    ]
  },
  {
    "day_number": 2,
    "title": "D02 宜春温汤 ➔ 湖南长沙",
    "highways": "G60沪昆高速 / S20长浏高速",
    "color": "#38bdf8",
    "milestones": [
      {"name": "温汤温泉古镇启程", "coords": [27.7667, 114.2882], "type": "hub"},
      {"name": "萍乡芦溪枢纽", "coords": [27.6300, 114.0400], "type": "hub"},
      {"name": "湘赣省界长兴特大桥", "coords": [27.6400, 113.6800], "type": "bridge"},
      {"name": "长浏高速黄花互通", "coords": [28.1900, 113.2200], "type": "hub"},
      {"name": "长沙岳麓书院/五一广场", "coords": [28.2282, 112.9388], "type": "poi"}
    ],
    "raw_nodes": [
      [27.7667, 114.2882], [27.7200, 114.1500], [27.6300, 114.0400], [27.6200, 113.8500],
      [27.6400, 113.6800], [27.6800, 113.5200], [27.8200, 113.4800], [28.0500, 113.4900],
      [28.1400, 113.3800], [28.1900, 113.2200], [28.2100, 113.0800], [28.2282, 112.9388]
    ]
  },
  {
    "day_number": 3,
    "title": "D03 长沙 ➔ 雪峰山天堑 ➔ 镇远古城",
    "highways": "G60沪昆高速 (雪峰山隧道走廊) / S25镇远支线",
    "color": "#f59e0b",
    "milestones": [
      {"name": "长沙西大门进高速", "coords": [28.2282, 112.9388], "type": "hub"},
      {"name": "湘乡水府庙特大桥", "coords": [27.7300, 112.5300], "type": "bridge"},
      {"name": "雪峰山7000米特长隧道群", "coords": [27.2100, 110.3200], "type": "tunnel"},
      {"name": "芷江世界第一龙津风雨桥", "coords": [27.4437, 109.6849], "type": "bridge"},
      {"name": "新晃㵲水大桥", "coords": [27.3600, 109.1700], "type": "bridge"},
      {"name": "镇远东方威尼斯太极水城", "coords": [27.0519, 108.4289], "type": "poi"}
    ],
    "raw_nodes": [
      [28.2282, 112.9388], [28.1000, 112.8800], [27.8300, 112.9300], [27.7300, 112.5300],
      [27.7000, 112.0000], [27.6900, 111.6600], [27.4200, 111.5500], [27.2400, 111.4700],
      [27.1800, 111.2200], [27.1100, 111.0300], [27.0600, 110.5700], [27.2100, 110.3200],
      [27.1800, 110.0800], [27.3800, 109.9800], [27.5600, 109.9600], [27.4437, 109.6849],
      [27.3600, 109.1700], [27.2400, 108.9100], [27.0800, 108.7500], [26.9600, 108.6700],
      [27.0100, 108.5200], [27.0519, 108.4289]
    ]
  },
  {
    "day_number": 4,
    "title": "D04 镇远 ➔ 贵阳 ➔ 花江峡谷大桥 ➔ 兴义万峰林",
    "highways": "贵翁高速 / 贵黄高速 / 关兴公路 (高桥黄金天路)",
    "color": "#f59e0b",
    "milestones": [
      {"name": "清水河406米云端大桥", "coords": [27.0289, 107.1350], "type": "bridge"},
      {"name": "贵阳甲秀楼/青云路", "coords": [26.5742, 106.7161], "type": "poi"},
      {"name": "坝陵河370米大跨度悬索桥", "coords": [25.9650, 105.6200], "type": "bridge"},
      {"name": "花江峡谷625米世界第一高桥", "coords": [25.6892, 105.5891], "type": "bridge"},
      {"name": "兴义万峰林布依峰丛", "coords": [25.0888, 104.8979], "type": "poi"}
    ],
    "raw_nodes": [
      [27.0519, 108.4289], [27.0300, 108.1200], [26.9000, 107.9000], [26.9800, 107.6500],
      [27.0700, 107.4700], [27.0289, 107.1350], [27.0600, 106.9600], [26.8500, 106.8200],
      [26.6470, 106.6302], [26.5500, 106.4700], [26.4100, 106.2600], [26.2500, 105.9300],
      [25.9900, 105.7600], [25.9650, 105.6200], [25.8200, 105.6100], [25.6892, 105.5891],
      [25.5500, 105.4200], [25.4300, 105.1800], [25.2600, 105.0200], [25.0888, 104.8979]
    ]
  },
  {
    "day_number": 5,
    "title": "D05 兴义 ➔ 罗平油菜花海 ➔ 石林 ➔ 云南昆明",
    "highways": "G78汕昆高速 / 昆石高速",
    "color": "#f59e0b",
    "milestones": [
      {"name": "兴义万峰林出发", "coords": [25.0888, 104.8979], "type": "hub"},
      {"name": "黔滇界江底特大桥", "coords": [25.0100, 104.5500], "type": "bridge"},
      {"name": "云南罗平油菜花之乡", "coords": [24.8845, 104.3085], "type": "poi"},
      {"name": "石林风景名胜区互通", "coords": [24.8160, 103.3250], "type": "hub"},
      {"name": "昆明滇池海埂大坝/翠湖", "coords": [25.0406, 102.7123], "type": "poi"}
    ],
    "raw_nodes": [
      [25.0888, 104.8979], [25.1000, 104.8500], [25.0500, 104.7200], [25.0100, 104.5500],
      [24.9500, 104.4200], [24.8845, 104.3085], [24.8500, 104.1800], [24.8280, 103.9900],
      [24.9200, 103.8200], [25.0200, 103.6600], [24.9200, 103.4500], [24.8160, 103.3250],
      [24.9100, 103.1400], [24.9500, 102.9800], [24.8800, 102.8200], [25.0406, 102.7123]
    ]
  },
  {
    "day_number": 6,
    "title": "D06 昆明 ➔ 广昆高速 ➔ 弥勒 ➔ 广西百色",
    "highways": "G80广昆高速 (云贵下坡生态走廊)",
    "color": "#a855f7",
    "milestones": [
      {"name": "昆明春城东出站", "coords": [25.0406, 102.7123], "type": "hub"},
      {"name": "弥勒温泉之都互通", "coords": [24.4080, 103.4420], "type": "hub"},
      {"name": "文山砚山壮乡互通", "coords": [23.6120, 104.3350], "type": "hub"},
      {"name": "滇桂省界罗村口隧道", "coords": [23.6300, 105.8200], "type": "tunnel"},
      {"name": "百色右江红色起义名城", "coords": [23.9010, 106.6180], "type": "poi"}
    ],
    "raw_nodes": [
      [25.0406, 102.7123], [24.8800, 102.8200], [24.9100, 103.1400], [24.7800, 103.3100],
      [24.6200, 103.3800], [24.4080, 103.4420], [24.1200, 103.5800], [23.8500, 103.8800],
      [23.7100, 103.2600], [23.6120, 104.3350], [23.5800, 104.8500], [23.6270, 105.6320],
      [23.6300, 105.8200], [23.7500, 106.1200], [23.8500, 106.3800], [23.9010, 106.6180]
    ]
  },
  {
    "day_number": 7,
    "title": "D07 广西百色 ➔ 广昆高速 ➔ 八桂首府南宁",
    "highways": "G80广昆高速 (国庆免通黄金走廊)",
    "color": "#a855f7",
    "milestones": [
      {"name": "百色右江启程", "coords": [23.9010, 106.6180], "type": "hub"},
      {"name": "田东香芒之乡", "coords": [23.6000, 107.1200], "type": "hub"},
      {"name": "平果铝都枢纽", "coords": [23.3300, 107.5900], "type": "hub"},
      {"name": "南宁石埠立交", "coords": [22.8800, 108.1800], "type": "hub"},
      {"name": "南宁青秀山/平西夜市", "coords": [22.8170, 108.3665], "type": "poi"}
    ],
    "raw_nodes": [
      [23.9010, 106.6180], [23.7800, 106.7500], [23.7300, 106.9100], [23.6000, 107.1200],
      [23.4500, 107.3800], [23.3300, 107.5900], [23.1700, 107.6900], [23.0500, 107.8200],
      [22.9500, 108.0100], [22.8800, 108.1800], [22.8170, 108.3665]
    ]
  },
  {
    "day_number": 8,
    "title": "D08 广西南宁 ➔ 逆流对冲 ➔ 广东珠海口岸",
    "highways": "G80广昆高速 / S47广佛江珠高速",
    "color": "#a855f7",
    "milestones": [
      {"name": "南宁东互通直插广东", "coords": [22.8170, 108.3665], "type": "hub"},
      {"name": "横州茉莉花大桥", "coords": [22.6800, 109.2600], "type": "bridge"},
      {"name": "玉林容县枢纽", "coords": [22.8600, 110.5500], "type": "hub"},
      {"name": "江门西江特大桥", "coords": [22.5800, 113.0800], "type": "bridge"},
      {"name": "珠海情侣路/日月贝/口岸", "coords": [22.2031, 113.5589], "type": "poi"}
    ],
    "raw_nodes": [
      [22.8170, 108.3665], [22.7500, 108.6800], [22.7100, 108.9500], [22.6800, 109.2600],
      [22.8500, 109.5200], [23.1000, 109.6000], [22.8200, 109.8500], [22.6300, 110.1500],
      [22.8600, 110.5500], [22.9200, 111.0200], [22.7700, 111.5600], [22.8500, 111.8200],
      [22.9300, 112.0400], [22.6500, 112.3500], [22.3700, 112.6900], [22.5800, 113.0800],
      [22.3800, 113.2200], [22.2100, 113.2900], [22.2031, 113.5589]
    ]
  },
  {
    "day_number": 9,
    "title": "D09 珠海 ➔ 澳门通关 ➔ 世纪工程深中通道 ➔ 深圳",
    "highways": "港珠澳大桥金巴 / 深中通道 (跨海大桥+沉管隧道)",
    "color": "#a855f7",
    "milestones": [
      {"name": "珠海口岸地库轻装通关", "coords": [22.2031, 113.5589], "type": "hub"},
      {"name": "澳门大三巴/金光大道", "coords": [22.1977, 113.5409], "type": "poi"},
      {"name": "深中通道伶仃洋跨海大桥", "coords": [22.5180, 113.7100], "type": "bridge"},
      {"name": "深中西人工岛海底隧道入口", "coords": [22.5200, 113.7850], "type": "tunnel"},
      {"name": "深圳前海春笋天际线", "coords": [22.5431, 114.0579], "type": "poi"}
    ],
    "raw_nodes": [
      [22.2031, 113.5589], [22.1977, 113.5409], [22.2031, 113.5589], [22.3200, 113.5600],
      [22.4500, 113.5200], [22.4900, 113.5300], [22.5100, 113.6200], [22.5180, 113.7100],
      [22.5200, 113.7850], [22.5350, 113.8500], [22.5400, 113.9200], [22.5431, 114.0579]
    ]
  },
  {
    "day_number": 10,
    "title": "D10 深圳 ➔ 香港维港 ➔ 深汕西高速 ➔ 潮汕世界美食之都",
    "highways": "G15沈海高速 / 深汕西八车道高速",
    "color": "#10b981",
    "milestones": [
      {"name": "深圳口岸地铁直通香港", "coords": [22.5431, 114.0579], "type": "hub"},
      {"name": "香港维多利亚港/天星小轮", "coords": [22.2930, 114.1720], "type": "poi"},
      {"name": "深汕西八车道大亚湾段", "coords": [22.8100, 114.4700], "type": "hub"},
      {"name": "鲘门海景服务区", "coords": [22.7500, 115.0800], "type": "hub"},
      {"name": "汕头小公园/八合里总店", "coords": [23.3540, 116.6819], "type": "poi"}
    ],
    "raw_nodes": [
      [22.5431, 114.0579], [22.2930, 114.1720], [22.5431, 114.0579], [22.6500, 114.1500],
      [22.7200, 114.2400], [22.8100, 114.4700], [22.9800, 114.7200], [22.8800, 114.9200],
      [22.7500, 115.0800], [22.7800, 115.3600], [22.9400, 115.6500], [23.0300, 116.2900],
      [23.2600, 116.6000], [23.3540, 116.6819]
    ]
  },
  {
    "day_number": 11,
    "title": "D11 潮汕 ➔ 潮州广济桥 ➔ 沈海高速 ➔ 福建厦门",
    "highways": "G15沈海高速 / 厦门海沧跨海大桥",
    "color": "#10b981",
    "milestones": [
      {"name": "潮州广济桥十八梭船", "coords": [23.6569, 116.6226], "type": "bridge"},
      {"name": "闽粤省界分水关", "coords": [23.6800, 117.0800], "type": "hub"},
      {"name": "漳浦天福海景服务区", "coords": [24.1100, 117.6100], "type": "hub"},
      {"name": "厦门海沧跨海特大桥", "coords": [24.4900, 118.0300], "type": "bridge"},
      {"name": "厦门环岛路/演武大桥/八市", "coords": [24.4798, 118.0894], "type": "poi"}
    ],
    "raw_nodes": [
      [23.3540, 116.6819], [23.5100, 116.6500], [23.6569, 116.6226], [23.6600, 117.0000],
      [23.6800, 117.0800], [23.7100, 117.1700], [23.9500, 117.3300], [24.1100, 117.6100],
      [24.3200, 117.7500], [24.5100, 117.6500], [24.5500, 117.8800], [24.4900, 118.0300],
      [24.4798, 118.0894]
    ]
  },
  {
    "day_number": 12,
    "title": "D12 厦门 ➔ G228霞浦东壁滩涂 ➔ 乐清湾大桥 ➔ 宁波老外滩",
    "highways": "G15沈海高速 / G228沿海天路 / 乐清湾特大桥 / 甬莞高速",
    "color": "#10b981",
    "milestones": [
      {"name": "泉州湾跨海大桥", "coords": [24.8700, 118.6700], "type": "bridge"},
      {"name": "霞浦东壁悬崖栈道与滩涂", "coords": [26.8850, 120.0150], "type": "poi"},
      {"name": "闽浙界分水关天堑", "coords": [27.3500, 120.2500], "type": "tunnel"},
      {"name": "乐清湾38公里跨海特大桥", "coords": [28.2100, 121.1200], "type": "bridge"},
      {"name": "台州三门湾跨海大桥", "coords": [29.1100, 121.3800], "type": "bridge"},
      {"name": "宁波老外滩三江口夜色", "coords": [29.8683, 121.5440], "type": "poi"}
    ],
    "raw_nodes": [
      [24.4798, 118.0894], [24.6200, 118.2200], [24.7800, 118.5700], [24.8700, 118.6700],
      [25.0300, 118.7900], [25.4300, 119.0000], [25.7200, 119.3800], [26.0800, 119.4200],
      [26.4900, 119.5500], [26.6500, 119.5200], [26.8850, 120.0150], [27.1200, 120.1500],
      [27.3200, 120.2100], [27.5100, 120.4000], [27.6600, 120.5600], [27.7800, 120.6500],
      [28.0200, 120.7200], [28.2100, 121.1200], [28.3700, 121.3800], [28.5800, 121.3700],
      [28.8500, 121.1200], [29.1100, 121.3800], [29.2800, 121.4200], [29.6500, 121.4100],
      [29.8683, 121.5440]
    ]
  },
  {
    "day_number": 13,
    "title": "D13 宁波 ➔ 天一阁藏书楼 ➔ 杭甬高速/G104 ➔ 杭州凯旋闭环",
    "highways": "G92杭甬高速 或 G104/G329国道 (进退自如任选)",
    "color": "#10b981",
    "milestones": [
      {"name": "宁波天一阁四百年藏书楼", "coords": [29.8732, 121.5367], "type": "poi"},
      {"name": "余姚舜江特大桥", "coords": [30.0500, 121.1500], "type": "bridge"},
      {"name": "绍兴柯桥立交枢纽", "coords": [30.0800, 120.4900], "type": "hub"},
      {"name": "杭州钱塘江复兴大桥", "coords": [30.2100, 120.2000], "type": "bridge"},
      {"name": "10.07 杭州大圆满凯旋", "coords": [30.2741, 120.1551], "type": "poi"}
    ],
    "raw_nodes": [
      [29.8683, 121.5440], [29.8732, 121.5367], [29.9500, 121.3500], [30.0500, 121.1500],
      [30.0100, 120.8700], [30.0500, 120.6500], [30.0800, 120.4900], [30.1500, 120.2600],
      [30.2100, 120.2000], [30.2741, 120.1551]
    ]
  }
]

# 生成高密度、平滑贴合高德底图的折线数据
highway_segments_output = []
for hdef in highway_definitions:
    dense_coords = build_dense_highway_corridor(hdef['raw_nodes'], density=7)
    highway_segments_output.append({
        "day_number": hdef['day_number'],
        "title": hdef['title'],
        "highways": hdef['highways'],
        "color": hdef['color'],
        "milestones": hdef['milestones'],
        "coords": dense_coords
    })

# -------------------------------------------------------------
# 4. 汇总 Plan 数据指标 (Plan Aggregation)
# -------------------------------------------------------------
total_km = sum(d['distance_km'] for d in plan_b_days)
total_tolls = sum(d['toll_amount'] for d in plan_b_days if not d['is_toll_free'])

single_plan = {
    "id": "plan-main",
    "name": "华南山海大环线 (13天·高桥云贵海岸慢游版)",
    "subtitle": "杭州→南昌(午休)→宜春(温汤温泉)→长沙→镇远→世界第一花江大桥→云南昆明(滇池/翠湖)→百色→南宁→珠海/澳门→深圳/香港→潮汕→厦门→霞浦滩涂→宁波(天一阁)→杭州",
    "description": "专为单人自驾量身打造！首日南昌拌粉午休3.5h解压，宿宜春天然富硒温泉；横跨清水河与花江峡谷世界第一高桥（625米垂直落差）；深入春城昆明漫步滇池翠湖；百色中转减负，国庆免通东进珠海澳门；深中通道跨海直奔香港维港；潮汕牛肉火锅、厦门环岛路、霞浦最美滩涂；最后一天宁波天一阁漫享与进退自如走国道/高速从容凯旋！",
    "total_days": 13,
    "total_distance_km": total_km,
    "est_toll_cost": total_tolls,
    "toll_saved": 1280,
    "est_fuel_cost": round(total_km * 7.5 / 100 * 8.2),
    "poi_count": len(plan_b_pois),
    "corridor_type": "高桥云贵与闽浙海岸全域走廊",
    "is_default": 1
}

# -------------------------------------------------------------
# 5. 写入 JSON 与 SQLite 数据库
# -------------------------------------------------------------
# 保存 reverseDays.json
with open(os.path.join(BASE_DIR, 'reverseDays.json'), 'w', encoding='utf-8') as f:
    json.dump(plan_b_days, f, ensure_ascii=False, indent=2)

# 保存 reversePois.json
with open(os.path.join(BASE_DIR, 'reversePois.json'), 'w', encoding='utf-8') as f:
    json.dump(plan_b_pois, f, ensure_ascii=False, indent=2)

# 保存 highwayTrajectories.json 到 server/data
with open(os.path.join(BASE_DIR, 'highwayTrajectories.json'), 'w', encoding='utf-8') as f:
    json.dump(highway_segments_output, f, ensure_ascii=False, indent=2)

# 重构 SQLite 数据库 travel.db
db_path = os.path.join(SERVER_DIR, 'travel.db')
conn = sqlite3.connect(db_path)
cur = conn.cursor()

cur.execute("DROP TABLE IF EXISTS plans")
cur.execute("DROP TABLE IF EXISTS days")
cur.execute("DROP TABLE IF EXISTS pois")

cur.execute("""
    CREATE TABLE plans (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subtitle TEXT,
      description TEXT,
      total_days INTEGER,
      total_distance_km INTEGER,
      est_toll_cost INTEGER,
      toll_saved INTEGER,
      est_fuel_cost INTEGER,
      poi_count INTEGER,
      corridor_type TEXT,
      is_default INTEGER DEFAULT 1
    )
""")

cur.execute("""
    CREATE TABLE days (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      date_str TEXT NOT NULL,
      start_city TEXT NOT NULL,
      end_city TEXT NOT NULL,
      title TEXT NOT NULL,
      distance_km INTEGER NOT NULL,
      drive_hours REAL NOT NULL,
      highway_codes TEXT,
      is_toll_free INTEGER DEFAULT 0,
      toll_amount INTEGER DEFAULT 0,
      lodging_city TEXT,
      phase TEXT,
      from_coords TEXT,
      to_coords TEXT,
      energy_tips TEXT,
      ticket_tips TEXT,
      morning_plan TEXT,
      afternoon_plan TEXT,
      evening_plan TEXT,
      highlights TEXT,
      driving_tips TEXT
    )
""")

cur.execute("""
    CREATE TABLE pois (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      city TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      tag TEXT,
      rating REAL DEFAULT 4.8,
      must_try TEXT,
      open_hours TEXT,
      ticket_info TEXT,
      address TEXT,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      tips TEXT
    )
""")

cur.execute("""
    INSERT INTO plans (id, name, subtitle, description, total_days, total_distance_km, est_toll_cost, toll_saved, est_fuel_cost, poi_count, corridor_type, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
""", (
    single_plan['id'], single_plan['name'], single_plan['subtitle'], single_plan['description'],
    single_plan['total_days'], single_plan['total_distance_km'], single_plan['est_toll_cost'],
    single_plan['toll_saved'], single_plan['est_fuel_cost'], single_plan['poi_count'],
    single_plan['corridor_type'], single_plan['is_default']
))

for d in plan_b_days:
    cur.execute("""
        INSERT INTO days (
            id, plan_id, day_number, date_str, start_city, end_city, title,
            distance_km, drive_hours, highway_codes, is_toll_free, toll_amount,
            lodging_city, phase, from_coords, to_coords, energy_tips, ticket_tips,
            morning_plan, afternoon_plan, evening_plan, highlights, driving_tips
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        d['id'], d['plan_id'], d['day_number'], d['date_str'], d['start_city'], d['end_city'], d['title'],
        d['distance_km'], d['drive_hours'], d['highway_codes'], d['is_toll_free'], d['toll_amount'],
        d['lodging_city'], d['phase'], d['from_coords'], d['to_coords'], d['energy_tips'], d['ticket_tips'],
        d['morning_plan'], d['afternoon_plan'], d['evening_plan'], d['highlights'], d['driving_tips']
    ))

for p in plan_b_pois:
    cur.execute("""
        INSERT INTO pois (
            id, plan_id, day_number, city, name, category, tag, rating,
            must_try, open_hours, ticket_info, address, lat, lng, tips
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        p['id'], p['plan_id'], p['day_number'], p['city'], p['name'], p['category'], p['tag'], p['rating'],
        p['must_try'], p['open_hours'], p['ticket_info'], p['address'], p['lat'], p['lng'], p['tips']
    ))

conn.commit()
conn.close()
print("✓ SQLite database travel.db successfully rebuilt with Plan B.")

# -------------------------------------------------------------
# 6. 生成客户端文件 (Client Fallback & Highway Trajectories)
# -------------------------------------------------------------
# 生成 client/src/data/fallbackData.js
fallback_js = f"""// Client-side instant fallback and offline dataset (Plan B: Single Dedicated Plan)
export const FALLBACK_PLANS = [
  {json.dumps(single_plan, ensure_ascii=False, indent=2)}
];

export const FALLBACK_DAYS = {{
  'plan-main': {json.dumps(plan_b_days, ensure_ascii=False, indent=2)}
}};

export const FALLBACK_POIS = {{
  'plan-main': {json.dumps(plan_b_pois, ensure_ascii=False, indent=2)}
}};
"""

with open(os.path.join(CLIENT_DATA_DIR, 'fallbackData.js'), 'w', encoding='utf-8') as f:
    f.write(fallback_js)
print("✓ client/src/data/fallbackData.js generated.")

# 生成 client/src/data/highwayTrajectories.js
trajectories_js = f"""// High-Precision Highway Navigation Trajectory Library (高精度高德高速导航轨迹库)
// Tracing real expressways, mountain passes, bridges, and tunnels for 0-ms instant render
export const HIGHWAY_SEGMENTS = {json.dumps(highway_segments_output, ensure_ascii=False, indent=2)};
"""

with open(os.path.join(CLIENT_DATA_DIR, 'highwayTrajectories.js'), 'w', encoding='utf-8') as f:
    f.write(trajectories_js)
print("✓ client/src/data/highwayTrajectories.js generated.")

print(f"\n[Done] Plan B fully generated: {total_km} km, {len(plan_b_days)} days, {len(plan_b_pois)} pois, {len(highway_segments_output)} highway corridors.")
