import json
import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_DIR = os.path.dirname(BASE_DIR)
CLIENT_DATA_DIR = os.path.join(os.path.dirname(SERVER_DIR), 'client', 'src', 'data')

# 1. Final 13 Days for Reverse Plan (Coastline + Bridge Corridor + Relaxed Finale)
reverse_days = [
    {
        "id": "rev-d01",
        "plan_id": "plan-reverse",
        "day_number": 1,
        "date_str": "09.25",
        "start_city": "杭州",
        "end_city": "宜春/温汤",
        "title": "逆流破局·掠过南昌直抵富硒温汤",
        "distance_km": 630,
        "drive_hours": 6.5,
        "highway_codes": "杭长高速 / 昌栗高速 (避堵黄金走廊)",
        "is_toll_free": 0,
        "toll_amount": 290,
        "lodging_city": "宜春温汤镇/萍乡高铁站周边 (大车位地库，首日下高速即住)",
        "phase": "节前内陆错峰篇",
        "from_coords": "120.1551,30.2741",
        "to_coords": "114.2882,27.7667",
        "energy_tips": "走昌栗高速双向四车道极度通畅，宜丰或万载服务区休整补能。",
        "ticket_tips": "温汤古井地热免费参观；温泉中心泡汤提前预订。",
        "morning_plan": "清晨自杭州沿杭长高速西进，穿行浙西青山绿水与赣东北丘陵，一路通畅飞驰。",
        "afternoon_plan": "果断经昌栗高速从南昌市域以北高速掠过，完全不进南昌市区堵车，下午直达‘中国温泉之乡’宜春温汤镇。",
        "evening_plan": "夜宿温汤天然富硒温泉酒店，泡汤消除自驾疲劳，晚餐大口品尝正宗江西小炒肉、富硒土鸡汤与温汤发糕。",
        "highlights": "昌栗高速黄金避堵通道、温汤独步天然富硒温泉、地道江西香辣小炒",
        "driving_tips": "首日行车630km虽长，但节前高速一马平川，昌栗高速车流极少，驾驶轻松惬意。"
    },
    {
        "id": "rev-d02",
        "plan_id": "plan-reverse",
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
        "morning_plan": "在宜春吃一碗热腾腾的土扎粉，上午沿高速仅需1.8小时，10:30即可轻松抵达湖南省会长沙！",
        "afternoon_plan": "下午游览【岳麓山风景名胜区】，探寻中国四大书院之首【岳麓书院】感受湖湘理学文脉，瞻仰爱晚亭红枫。",
        "evening_plan": "漫步太平历史文化老街、坡子街与超级文和友，打卡茶颜悦色幽兰拿铁，品尝笨萝卜浏阳小炒、扬帆夜市。",
        "highlights": "超短车程无压力转场、岳麓书院千年理学圣地、长沙不夜城火辣烟火",
        "driving_tips": "长沙核心商圈停车紧张，车停酒店地下车库，市内出行使用地铁2号线/4号线极为便利。"
    },
    {
        "id": "rev-d03",
        "plan_id": "plan-reverse",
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
        "afternoon_plan": "打卡芷江世界第一大全木榫卯【龙津风雨桥】，下午跨省驶入黔东南东方威尼斯【镇远古城】。",
        "evening_plan": "漫步㵲阳河畔看吊脚楼红灯笼夜色倒影，晚餐品尝正宗苗家酸汤牛肉、侗乡甜酒米豆腐，惬意听水声入眠。",
        "highlights": "穿越雪峰山天堑隧道群、世界第一龙津风雨桥、镇远太极古城绝美水夜",
        "driving_tips": "山区隧道多限速80km/h，保持安全车距。"
    },
    {
        "id": "rev-d04",
        "plan_id": "plan-reverse",
        "day_number": 4,
        "date_str": "09.28",
        "start_city": "镇远",
        "end_city": "贵阳",
        "title": "清水云端·清水河特大桥与甲秀南明夜",
        "distance_km": 190,
        "drive_hours": 2.5,
        "highway_codes": "贵黄高速 / 贵翁高速 (高桥黄金走廊)",
        "is_toll_free": 0,
        "toll_amount": 95,
        "lodging_city": "贵阳南明区/青云路周边 (配独立地下车库高品质酒店)",
        "phase": "西南高桥奇观篇",
        "from_coords": "108.4289,27.0519",
        "to_coords": "106.6302,26.6470",
        "energy_tips": "仅190km轻松无压力，贵阳市内充电桩充沛。",
        "ticket_tips": "清水河大桥观景台免费；甲秀楼免费需预约。",
        "morning_plan": "清晨晨曦漫步镇远古城石板街，上午驶上贵翁高速，横跨世界级【清水河特大桥】（桥面距谷底垂直落差406米）！",
        "afternoon_plan": "从容抵达“爽爽的贵阳”，漫步南明河畔，参观始建于明代万历年间的城市地标【甲秀楼】与翠微园。",
        "evening_plan": "夜战贵阳最潮文旅地标【青云市集】，大口享用非遗老凯俚酸汤鱼/酸汤牛肉，搭配恋爱豆腐果、丝娃娃、但家香酥鸭。",
        "highlights": "清水河特大桥云端飞渡奇迹、甲秀楼水光夜色、青云市集赛博夜市",
        "driving_tips": "路程极短仅2.5小时，充分享受喀斯特桥梁美景与贵阳城市悠闲慢生活。"
    },
    {
        "id": "rev-d05",
        "plan_id": "plan-reverse",
        "day_number": 5,
        "date_str": "09.29",
        "start_city": "贵阳",
        "end_city": "安顺/兴义",
        "title": "世界第一高桥·花江大峡谷与万峰林夕阳",
        "distance_km": 320,
        "drive_hours": 4.5,
        "highway_codes": "沪昆高速 / 纳晴高速 / 关兴公路",
        "is_toll_free": 0,
        "toll_amount": 160,
        "lodging_city": "黔西南兴义·万峰林核心景区下客栈 (院子停自驾车，推窗见峰林)",
        "phase": "西南高桥奇观篇",
        "from_coords": "106.6302,26.6470",
        "to_coords": "104.8979,25.0888",
        "energy_tips": "关岭或兴仁服务区补能一次，山区爬坡耗电增加。",
        "ticket_tips": "坝陵河大桥观景点免费；花江峡谷公路免费；万峰林免费漫步（观光车自选）。",
        "morning_plan": "清晨自贵阳出发驶向安顺，途经打卡国内首座山区钢桁加劲梁悬索桥【坝陵河大桥】（高370米）。",
        "afternoon_plan": "穿越世界在建/新建第一高桥【花江峡谷大桥】（桥面距水面垂直落差达625米！横跨地球裂缝奇迹），抵达布依族苗族自治州首府兴义。",
        "evening_plan": "夜宿【万峰林】客栈，在喀斯特万峰丛林中观赏金色夕阳余晖，品尝地道万峰林蛋炒饭与布依八大碗。",
        "highlights": "坝陵河大桥雄姿、花江峡谷625米世界第一高桥震撼视觉、万峰林磅礴峰丛夕照",
        "driving_tips": "花江峡谷段山势雄奇落差极大，严格遵守限速，观景点安全停车。"
    },
    {
        "id": "rev-d06",
        "plan_id": "plan-reverse",
        "day_number": 6,
        "date_str": "09.30",
        "start_city": "兴义",
        "end_city": "百色/南宁",
        "title": "右江走廊·马岭河峡谷俯冲八桂门户 (免通前夜)",
        "distance_km": 430,
        "drive_hours": 5.0,
        "highway_codes": "汕昆高速 / 百罗高速 / 广昆高速",
        "is_toll_free": 0,
        "toll_amount": 210,
        "lodging_city": "南宁青秀区/朝阳广场周边 (选配地下车库的高端酒店，近地铁夜市)",
        "phase": "西南高桥奇观篇",
        "from_coords": "104.8979,25.0888",
        "to_coords": "108.3665,22.8170",
        "energy_tips": "今晚24点起全国高速免通！今晚在南宁市内充满电备战国庆自驾。",
        "ticket_tips": "马岭河峡谷门票¥70；平西夜市免费。",
        "morning_plan": "清晨打卡【马岭河大峡谷】“地球上一道美丽的疤痕”百条瀑布群，随后沿高速穿过右江红色谷地一路南下。",
        "afternoon_plan": "途经百色起义纪念名城百色，沿平缓谷地高速一路通畅俯冲绿城南宁，傍晚顺利入城。",
        "evening_plan": "夜游【平西夜市】或【三街两巷】，万人同街狂欢嗦粉，品尝复记老友粉、生榨米粉与酸野水果。",
        "highlights": "马岭河峡谷百瀑齐飞奇景、右江红色公路走廊、平西夜市老友粉锅气",
        "driving_tips": "今晚24点起全国高速免收过路费！今日为节前最后一段收费，路况畅通。"
    },
    {
        "id": "rev-d07",
        "plan_id": "plan-reverse",
        "day_number": 7,
        "date_str": "10.01",
        "start_city": "南宁",
        "end_city": "珠海",
        "title": "国庆免通·逆流对冲直插珠海口岸 (直通大捷)",
        "distance_km": 560,
        "drive_hours": 6.5,
        "highway_codes": "G80广昆高速 / 广佛江珠高速 (逆向东进走廊)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "珠海香洲区/情侣路或口岸周边 (配专属地库，出门看海)",
        "phase": "大湾区直通港澳篇",
        "from_coords": "108.3665,22.8170",
        "to_coords": "113.5589,22.2031",
        "energy_tips": "国庆首日免通路桥费立省¥270！梧州或江门服务区补能一次。",
        "ticket_tips": "情侣路海滨公园免费；日月贝大剧院外观免费。",
        "morning_plan": "国庆免通首日！逆向避堵神策：全省都在拼命向西出城大堵车，我们沿广昆高速从广西通畅东进两广平原！",
        "afternoon_plan": "避开广州进出城堵点，走广佛江珠高速直插海滨珠海，直接把车开到口岸门口入住，省去次日赶路！",
        "evening_plan": "漫步珠海情侣路吹晚风，近看【日月贝大剧院】与港珠澳大桥人工岛夜色，晚餐大口吃白藤头现捞海鲜大排档。",
        "highlights": "逆向行车畅行无阻避开大塞车、直通珠海免去次日折腾、情侣路浪漫海滨夜景",
        "driving_tips": "今日高速全免立省¥270！两广交界长下坡注意控速，东行方向极为通畅。"
    },
    {
        "id": "rev-d08",
        "plan_id": "plan-reverse",
        "day_number": 8,
        "date_str": "10.02",
        "start_city": "珠海/澳门",
        "end_city": "深圳",
        "title": "港珠澳大桥·澳门全天慢享与深中跨海通道",
        "distance_km": 150,
        "drive_hours": 2.0,
        "highway_codes": "港珠澳大桥金巴 / 深中通道 (超级跨海工程)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "深圳南山区后海/深圳湾周边 (配大型地下车库商旅酒店)",
        "phase": "大湾区直通港澳篇",
        "from_coords": "113.5589,22.2031",
        "to_coords": "114.0579,22.5431",
        "energy_tips": "车停珠海口岸地下P1/P2停车场慢充，轻装通关。",
        "ticket_tips": "澳门大三巴免费；金巴车票约¥65；深中通道免费通行省¥66。",
        "morning_plan": "睡到自然醒，直接在口岸地库停车通关进入【澳门】，打卡大三巴牌坊、恋爱巷与大炮台。",
        "afternoon_plan": "漫步官也街品尝安德鲁葡挞与大利来记猪扒包，搭乘免费发财车游览威尼斯人/伦敦人金光大道璀璨建筑群。",
        "evening_plan": "傍晚回珠海口岸取车，开上新开通的世纪工程【深中通道】跨越伶仃洋直抵深圳，夜宿深圳湾，看春笋大厦天际线。",
        "highlights": "澳门世界文化遗产街区、金光大道欧式奢华景致、深中通道震撼跨海落日",
        "driving_tips": "私家车停珠海口岸P1/P2室内停车场（单日约¥100），乘直梯直接通关，省心安全。"
    },
    {
        "id": "rev-d09",
        "plan_id": "plan-reverse",
        "day_number": 9,
        "date_str": "10.03",
        "start_city": "深圳/香港",
        "end_city": "潮汕",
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
        "morning_plan": "早上车放酒店地库，轻装从深圳湾口岸/福田口岸过关进【香港】，乘西铁到尖沙咀星光大道看维港天际线，坐百年天星小轮到中环。",
        "afternoon_plan": "下午过关返回深圳取车，走拓宽后的深汕西高速一路通畅驶向世界美食之都潮汕。",
        "evening_plan": "晚餐直奔【八合里海记】牛肉火锅总店享用鲜切匙柄、五花趾与手打牛筋丸；夜游汕头小公园骑楼老街，吃老妈宫粽球与老牌豆花。",
        "highlights": "维多利亚港传奇天际线、百年天星小轮渡海、潮汕鲜切牛肉火锅世界天花板",
        "driving_tips": "深圳车停酒店地库坐地铁过关，免去私家车进港办昂贵手续及天价停车费。"
    },
    {
        "id": "rev-d10",
        "plan_id": "plan-reverse",
        "day_number": 10,
        "date_str": "10.04",
        "start_city": "潮汕",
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
        "morning_plan": "上午游览潮州【广济桥】与牌坊街，领略十八梭船廿四洲奇观，随后跨省驶入福建厦门。",
        "afternoon_plan": "自驾【厦门环岛路】打卡白城沙滩，漫步【演武大桥观景平台】感受海平面近在咫尺的震撼。",
        "evening_plan": "夜战【厦门第八市场（八市）】品尝姜母鸭、沙茶面与现挑鲜活海鲜大排档，夜游沙坡尾艺术西区避风坞。",
        "highlights": "广济桥浮桥奇观、环岛路海滨绝美公路、八市原生态海鲜夜市",
        "driving_tips": "厦门岛内晚高峰鹭江道易堵，建议车停客栈，共享单车或打车游览。"
    },
    {
        "id": "rev-d11",
        "plan_id": "plan-reverse",
        "day_number": 11,
        "date_str": "10.05",
        "start_city": "厦门",
        "end_city": "泉州/福州",
        "title": "海丝世遗·双塔古厝与三坊七巷闽味",
        "distance_km": 260,
        "drive_hours": 3.0,
        "highway_codes": "G15沈海高速 / 泉厦跨海快速通道",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "福州鼓楼区/三坊七巷周边 (步行至南后街且带地下车库的酒店)",
        "phase": "东南黄金海岸篇",
        "from_coords": "118.0894,24.4798",
        "to_coords": "119.2965,26.0745",
        "energy_tips": "福州服务区补能一次，全天免过路费省¥130。",
        "ticket_tips": "泉州开元寺免费；三坊七巷主街免费。",
        "morning_plan": "从厦门出发，中途停靠宋元海丝名城泉州，探访【开元寺】东西双塔与西街品尝水门国仔面线糊。",
        "afternoon_plan": "下午沿沈海高速北上抵达福州，漫步明清古建筑博物馆【三坊七巷】与林则徐纪念馆。",
        "evening_plan": "夜游【达明美食街】，大口享用同利肉燕、达道牛肉捞化与鼎边糊，夜登烟台山俯瞰闽江夜色。",
        "highlights": "泉州开元寺石塔古木、三坊七巷南后街夜景、达明路百味争艳",
        "driving_tips": "今日路程适中仅3小时，沈海高速福建段隧道多，注意测速限速。"
    },
    {
        "id": "rev-d12",
        "plan_id": "plan-reverse",
        "day_number": 12,
        "date_str": "10.06",
        "start_city": "福州",
        "end_city": "霞浦/温州",
        "title": "闽浙天路·霞浦东壁滩涂与乐清湾跨海桥",
        "distance_km": 280,
        "drive_hours": 3.5,
        "highway_codes": "G15沈海高速 / G228沿海景观公路",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "温州鹿城区/乐清湾沿海商旅 (配专属地下车库，下高速即达)",
        "phase": "东南黄金海岸篇",
        "from_coords": "119.2965,26.0745",
        "to_coords": "120.9619,28.1240",
        "energy_tips": "霞浦服务区补能一次，全天车程仅3.5h极度惬意。",
        "ticket_tips": "东壁悬崖栈道免费；霞浦滩涂观景免费。",
        "morning_plan": "不赶路！上午沿G228沿海天路驶向‘中国最美滩涂’霞浦，沿途山海相接。",
        "afternoon_plan": "下午漫步【霞浦东壁村】绝美悬崖栈道，看金黄色夕阳洒在浩瀚光影滩涂与渔排船只上，品尝三沙现捞小海鲜。",
        "evening_plan": "傍晚跨越壮观的乐清湾跨海特大桥进入温州，夜宿温州，吃正宗温州江蟹生、乐清湾鲜牡蛎与温州瘦肉丸。",
        "highlights": "霞浦东壁悬崖栈道光影滩涂、乐清湾跨海长桥壮观海景、温州地道海味宵夜",
        "driving_tips": "将长途赶路拆解为280km沿海慢游，彻底消除第12天长途疲劳！"
    },
    {
        "id": "rev-d13",
        "plan_id": "plan-reverse",
        "day_number": 13,
        "date_str": "10.07",
        "start_city": "温州/乐清",
        "end_city": "宁波/杭州",
        "title": "山海终章·天一书香与从容自若凯旋归杭",
        "distance_km": 400,
        "drive_hours": 4.5,
        "highway_codes": "G15沈海 / 杭甬高速 或 G104/G329国道省道 (任选自由进退)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "杭州温馨的家",
        "phase": "东南黄金海岸篇",
        "from_coords": "120.9619,28.1240",
        "to_coords": "120.1551,30.2741",
        "energy_tips": "全天进退自如，24:00前下高速或走国道均全免费！",
        "ticket_tips": "天一阁门票¥30；老外滩免费。",
        "morning_plan": "上午自温州乐清沿海北上抵达宁波（约240km/2.5h），中午在天一广场大嚼正宗红膏炝蟹与雪菜大汤黄鱼。",
        "afternoon_plan": "下午漫步中国现存最古老私家藏书楼【天一阁·月湖】，在【宁波老外滩】三江口喝下午茶、吃老字号缸鸭狗水磨汤圆。",
        "evening_plan": "傍晚吃完宁波海鲜，走杭甬高速（仅1.8h）或走G104/G329国道省道（仅2.5h）悠闲听歌回杭，24:00前无压力压哨凯旋！",
        "highlights": "天一阁四百年藏书风骨、宁波老外滩百年商埠、进退自如从容归杭大圆满",
        "driving_tips": "宁波回杭州仅160km，即使完全不走高速走国道省道也仅需2.5h，彻底告别长途堵车焦虑！"
    }
]

# 2. Matching POIs for all 13 days
reverse_pois = [
    {
        "id": "poi-rev-01",
        "plan_id": "plan-reverse",
        "day_number": 1,
        "city": "宜春",
        "name": "温汤镇天然富硒古井与温泉",
        "category": "attraction",
        "tag": "世界级天然富硒温泉",
        "rating": 4.9,
        "must_try": "温汤发糕、富硒土鸡汤、正宗江西小炒肉",
        "open_hours": "全天开放 (温泉中心 09:00 - 23:00)",
        "ticket_info": "古井免费，温泉中心约¥120",
        "address": "宜春市袁州区温汤镇温泉路",
        "lat": 27.7667,
        "lng": 114.2882,
        "tips": "温汤地热温泉水温常年68℃可饮可浴，首日长途自驾泡汤极度解乏。"
    },
    {
        "id": "poi-rev-02",
        "plan_id": "plan-reverse",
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
        "id": "poi-rev-03",
        "plan_id": "plan-reverse",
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
        "id": "poi-rev-04",
        "plan_id": "plan-reverse",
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
        "id": "poi-rev-05",
        "plan_id": "plan-reverse",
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
        "id": "poi-rev-06",
        "plan_id": "plan-reverse",
        "day_number": 4,
        "city": "贵阳",
        "name": "清水河特大桥观景台",
        "category": "attraction",
        "tag": "世界级超级工程·406米高空悬索",
        "rating": 4.9,
        "must_try": "观景台俯瞰喀斯特大峡谷全景",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "贵州省开阳县与瓮安县交界处贵翁高速",
        "lat": 27.0289,
        "lng": 107.1350,
        "tips": "主跨1130米，桥面至谷底406米，云雾缭绕如穿行天门。"
    },
    {
        "id": "poi-rev-07",
        "plan_id": "plan-reverse",
        "day_number": 4,
        "city": "贵阳",
        "name": "甲秀楼与青云市集",
        "category": "night_market",
        "tag": "明代古楼地标与赛博国潮夜市",
        "rating": 4.9,
        "must_try": "老凯俚酸汤鱼、恋爱豆腐果、但家香酥鸭、丝娃娃",
        "open_hours": "甲秀楼至21:30；青云市集至次日02:00",
        "ticket_info": "甲秀楼免费需预约；夜市免费",
        "address": "贵阳市南明区翠微巷8号 / 青云路167号",
        "lat": 26.5684,
        "lng": 106.7082,
        "tips": "甲秀楼浮玉桥观水色极美，青云市集霓虹灯牌下吃尽贵阳地道小吃。"
    },
    {
        "id": "poi-rev-08",
        "plan_id": "plan-reverse",
        "day_number": 5,
        "city": "安顺",
        "name": "花江峡谷大桥 (世界第一高桥奇观)",
        "category": "attraction",
        "tag": "垂直落差625米·横跨地球大裂缝",
        "rating": 5.0,
        "must_try": "花江大峡谷绝壁落差、花江剪粉",
        "open_hours": "全天公路通行",
        "ticket_info": "公路免费通行",
        "address": "贵州省贞丰县与关岭布依族苗族自治县交界北盘江花江大峡谷",
        "lat": 25.6892,
        "lng": 105.5891,
        "tips": "桥面垂直距水面625米，超越北盘江第一桥成为世界第一高桥，震撼绝伦！"
    },
    {
        "id": "poi-rev-09",
        "plan_id": "plan-reverse",
        "day_number": 5,
        "city": "黔西南",
        "name": "兴义万峰林布依族村落",
        "category": "attraction",
        "tag": "天下第一奇观·八卦田与峰丛",
        "rating": 4.9,
        "must_try": "万峰林蛋炒饭、布依八大碗、刷把头",
        "open_hours": "08:00 - 18:00 (村落全天可住)",
        "ticket_info": "村落免费漫步",
        "address": "黔西南布依族苗族自治州兴义市万峰林街道",
        "lat": 25.0888,
        "lng": 104.8979,
        "tips": "徐霞客赞誉‘天下山峰何其多，唯有此处峰成林’，看金色夕阳落入喀斯特峰丛。"
    },
    {
        "id": "poi-rev-10",
        "plan_id": "plan-reverse",
        "day_number": 6,
        "city": "南宁",
        "name": "平西夜市美食街",
        "category": "night_market",
        "tag": "八桂绿城顶流夜市",
        "rating": 4.9,
        "must_try": "复记老友粉、生榨米粉、五色糯米饭、阿婆酸野",
        "open_hours": "17:30 - 次日02:30",
        "ticket_info": "免费",
        "address": "南宁市江南区平西路",
        "lat": 22.8025,
        "lng": 108.3182,
        "tips": "老友粉酸笋豆豉烈火爆炒锅气冲天，酸辣醒神开胃无比。"
    },
    {
        "id": "poi-rev-11",
        "plan_id": "plan-reverse",
        "day_number": 7,
        "city": "珠海",
        "name": "珠海情侣路与日月贝大剧院",
        "category": "attraction",
        "tag": "浪漫海滨与中国唯一海岛剧院",
        "rating": 4.8,
        "must_try": "白藤头鲜活海鲜大排档、横琴蚝",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "珠海市香洲区野狸岛渔湾路129号",
        "lat": 22.2819,
        "lng": 113.5851,
        "tips": "夜景璀璨，远眺港珠澳大桥人工岛灯火，直接住口岸附近免除次日折腾。"
    },
    {
        "id": "poi-rev-12",
        "plan_id": "plan-reverse",
        "day_number": 8,
        "city": "澳门",
        "name": "大三巴牌坊、官也街与金光大道",
        "category": "attraction",
        "tag": "世界文化遗产与巴洛克奢华建筑",
        "rating": 4.9,
        "must_try": "安德鲁葡挞、大利来记猪扒包、柠檬车露冰淇淋",
        "open_hours": "全天开放",
        "ticket_info": "免费 (车停珠海口岸地库P1/P2)",
        "address": "澳门半岛耶稣会纪念广场 / 氹仔官也街",
        "lat": 22.1977,
        "lng": 113.5409,
        "tips": "车停珠海口岸地下车库乘直梯通关，澳门市内乘免费发财车，轻装全天游玩。"
    },
    {
        "id": "poi-rev-13",
        "plan_id": "plan-reverse",
        "day_number": 8,
        "city": "深圳",
        "name": "深中跨海通道 (超级世纪工程)",
        "category": "attraction",
        "tag": "世界级超长跨海桥梁隧道集群",
        "rating": 4.9,
        "must_try": "伶仃洋跨海大桥与海底隧道跨越体验",
        "open_hours": "全天通行",
        "ticket_info": "国庆免收通行费 (省¥66)",
        "address": "连接珠海/中山至深圳南山区跨海通道",
        "lat": 22.5189,
        "lng": 113.8219,
        "tips": "世界最大跨径全离岸海中钢箱梁悬索桥，傍晚行车如行飞在浩瀚大海上。"
    },
    {
        "id": "poi-rev-14",
        "plan_id": "plan-reverse",
        "day_number": 9,
        "city": "香港",
        "name": "维多利亚港天星小轮与尖沙咀星光大道",
        "category": "attraction",
        "tag": "东方之珠传奇天际线",
        "rating": 4.9,
        "must_try": "百年天星小轮、兰芳园丝袜奶茶、九记牛腩",
        "open_hours": "天星小轮 06:30 - 23:30",
        "ticket_info": "小轮约HK$5",
        "address": "香港九龙尖沙咀梳士巴利道",
        "lat": 22.2938,
        "lng": 114.1722,
        "tips": "车放深圳酒店地库，口岸地铁直达尖沙咀，坐小轮渡海看中环摩天大楼。"
    },
    {
        "id": "poi-rev-15",
        "plan_id": "plan-reverse",
        "day_number": 9,
        "city": "汕头",
        "name": "八合里海记与小公园历史文化街区",
        "category": "night_market",
        "tag": "潮汕鲜切牛肉火锅世界天花板",
        "rating": 4.9,
        "must_try": "鲜切匙柄、五花趾、三花趾、手打牛筋丸、老妈宫粽球",
        "open_hours": "10:30 - 23:00",
        "ticket_info": "免费",
        "address": "汕头市金平区黄岗路坪西6座 / 国平路小公园",
        "lat": 23.3540,
        "lng": 116.6819,
        "tips": "屠宰后数小时内上桌，肉质鲜甜弹牙，小公园民国开埠骑楼夜景韵味悠长。"
    },
    {
        "id": "poi-rev-16",
        "plan_id": "plan-reverse",
        "day_number": 10,
        "city": "潮州",
        "name": "潮州广济桥与牌坊街",
        "category": "attraction",
        "tag": "中国四大古桥·十八梭船廿四洲",
        "rating": 4.9,
        "must_try": "鸭屎香单丛茶、潮州春饼、腐乳饼",
        "open_hours": "09:00 - 17:30",
        "ticket_info": "¥20",
        "address": "潮州市湘桥区环城东路广济门外",
        "lat": 23.6569,
        "lng": 116.6433,
        "tips": "世界最早启闭式浮桥，中间十八只梭船连成浮桥，山光水色两岸连通。"
    },
    {
        "id": "poi-rev-17",
        "plan_id": "plan-reverse",
        "day_number": 10,
        "city": "厦门",
        "name": "厦门第八市场（八市）与沙坡尾",
        "category": "night_market",
        "tag": "鹭岛市井海鲜地标",
        "rating": 4.8,
        "must_try": "阿杰五香、现挑鲜活海鲜爆炒、姜母鸭、沙茶面",
        "open_hours": "06:00 - 24:00",
        "ticket_info": "免费",
        "address": "厦门市思明区开元路",
        "lat": 24.4608,
        "lng": 118.0772,
        "tips": "选好海鲜楼上大排档现杀白灼或酱油水爆炒，原汁原味。"
    },
    {
        "id": "poi-rev-18",
        "plan_id": "plan-reverse",
        "day_number": 11,
        "city": "泉州",
        "name": "泉州开元寺与西街双塔",
        "category": "attraction",
        "tag": "宋元海丝世遗重地",
        "rating": 4.9,
        "must_try": "水门国仔面线糊、侯阿婆肉粽",
        "open_hours": "06:30 - 18:00",
        "ticket_info": "免费",
        "address": "泉州市鲤城区西街176号",
        "lat": 24.9163,
        "lng": 118.5832,
        "tips": "登西街游客中心三楼天台，拍红砖古骑楼与东西双塔绝美同框。"
    },
    {
        "id": "poi-rev-19",
        "plan_id": "plan-reverse",
        "day_number": 11,
        "city": "福州",
        "name": "三坊七巷与达明美食街",
        "category": "attraction",
        "tag": "明清建筑博物馆与闽味之源",
        "rating": 4.8,
        "must_try": "同利肉燕、达道牛肉捞化、鼎边糊",
        "open_hours": "全天开放",
        "ticket_info": "街区免费",
        "address": "福州市鼓楼区南后街",
        "lat": 26.0825,
        "lng": 119.2965,
        "tips": "“一片三坊七巷，半部中国近代史”，水榭戏台与严复故居明清风貌完整。"
    },
    {
        "id": "poi-rev-20",
        "plan_id": "plan-reverse",
        "day_number": 12,
        "city": "霞浦",
        "name": "霞浦东壁悬崖栈道与光影滩涂",
        "category": "attraction",
        "tag": "中国最美滩涂·金色落日海岸",
        "rating": 4.9,
        "must_try": "三沙现捞小海鲜、霞浦剑蛏、紫菜海蛎煎",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "宁德市霞浦县三沙镇东壁村",
        "lat": 26.9219,
        "lng": 120.2198,
        "tips": "悬崖步道直面东海浩瀚滩涂，傍晚金色夕阳穿透海面渔排，壮丽如画卷。"
    },
    {
        "id": "poi-rev-21",
        "plan_id": "plan-reverse",
        "day_number": 12,
        "city": "温州",
        "name": "乐清湾跨海特大桥与温州海鲜老街",
        "category": "night_market",
        "tag": "跨海长桥飞架与瓯味海鲜",
        "rating": 4.8,
        "must_try": "温州江蟹生、乐清湾鲜牡蛎、温州瘦肉丸、九山冰淇淋",
        "open_hours": "夜市至01:00",
        "ticket_info": "免费",
        "address": "温州市鹿城区五马街周边 / 乐清湾大桥",
        "lat": 28.0199,
        "lng": 120.6540,
        "tips": "乐清湾大桥飞架海面气势磅礴，温州江蟹生生腌酸甜鲜辣，风味独特。"
    },
    {
        "id": "poi-rev-22",
        "plan_id": "plan-reverse",
        "day_number": 13,
        "city": "宁波",
        "name": "天一阁·月湖景区与缸鸭狗老字号",
        "category": "attraction",
        "tag": "亚洲现存最古老私家藏书楼",
        "rating": 4.9,
        "must_try": "缸鸭狗黑芝麻水磨汤圆、正宗红膏炝蟹、雪菜大汤黄鱼",
        "open_hours": "08:30 - 17:30",
        "ticket_info": "天一阁¥30；月湖免费",
        "address": "宁波市海曙区天一街10号 / 老外滩中马路",
        "lat": 29.8735,
        "lng": 121.5381,
        "tips": "明代兵部右侍郎范钦私家藏书楼，‘天一生水，地六成之’，回杭前慢享宁波商埠风情。"
    }
]

# 3. Save JSON files
with open(os.path.join(BASE_DIR, 'reverseDays.json'), 'w', encoding='utf-8') as f:
    json.dump(reverse_days, f, ensure_ascii=False, indent=2)

with open(os.path.join(BASE_DIR, 'reversePois.json'), 'w', encoding='utf-8') as f:
    json.dump(reverse_pois, f, ensure_ascii=False, indent=2)

print("✓ reverseDays.json and reversePois.json saved.")

# 4. Update SQLite database
db_path = os.path.join(SERVER_DIR, 'travel.db')
conn = sqlite3.connect(db_path)
cur = conn.cursor()

# Update plan-reverse info
total_km = sum(d['distance_km'] for d in reverse_days)
cur.execute("""
    UPDATE plans
    SET name = '十一黄金周错峰反向环线 (13天·高桥海岸慢游版)',
        subtitle = '杭州→宜春(温汤)→长沙→镇远→贵阳→花江峡谷→兴义→南宁→珠海/澳门→深圳/香港→潮汕→厦门→福州→霞浦/温州→宁波→杭州',
        description = '高桥走廊+大湾区直通港澳+闽浙海岸线慢游！南昌不过夜直奔温汤；花江大峡谷世界第一高桥；珠海直通过关澳门；霞浦滩涂落日；宁波进退自如从容归杭！',
        total_distance_km = ?,
        est_toll_cost = 1060,
        toll_saved = 1680,
        poi_count = ?,
        is_default = 1
    WHERE id = 'plan-reverse'
""", (total_km, len(reverse_pois)))

# Delete old reverse days & pois
cur.execute("DELETE FROM days WHERE plan_id = 'plan-reverse'")
cur.execute("DELETE FROM pois WHERE plan_id = 'plan-reverse'")

# Insert new reverse days
for d in reverse_days:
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

# Insert new reverse pois
for p in reverse_pois:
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
print("✓ SQLite database travel.db updated.")

# 5. Update client/src/data/fallbackData.js
cur.execute("SELECT * FROM plans ORDER BY is_default DESC, id ASC")
cols = [description[0] for description in cur.description]
plans_list = [dict(zip(cols, row)) for row in cur.fetchall()]

cur.execute("SELECT * FROM days ORDER BY plan_id ASC, day_number ASC")
d_cols = [description[0] for description in cur.description]
all_days = [dict(zip(d_cols, row)) for row in cur.fetchall()]
days_by_plan = {}
for d in all_days:
    days_by_plan.setdefault(d['plan_id'], []).append(d)

cur.execute("SELECT * FROM pois ORDER BY plan_id ASC, day_number ASC")
p_cols = [description[0] for description in cur.description]
all_pois = [dict(zip(p_cols, row)) for row in cur.fetchall()]
pois_by_plan = {}
for p in all_pois:
    pois_by_plan.setdefault(p['plan_id'], []).append(p)

conn.close()

fallback_js_content = f"""// Client-side instant fallback and offline dataset
export const FALLBACK_PLANS = {json.dumps(plans_list, ensure_ascii=False, indent=2)};

export const FALLBACK_DAYS = {json.dumps(days_by_plan, ensure_ascii=False, indent=2)};

export const FALLBACK_POIS = {json.dumps(pois_by_plan, ensure_ascii=False, indent=2)};
"""

with open(os.path.join(CLIENT_DATA_DIR, 'fallbackData.js'), 'w', encoding='utf-8') as f:
    f.write(fallback_js_content)

print("✓ client/src/data/fallbackData.js generated successfully.")
