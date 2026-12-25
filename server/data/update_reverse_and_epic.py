import json
import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_DIR = os.path.dirname(BASE_DIR)
CLIENT_DATA_DIR = os.path.join(os.path.dirname(SERVER_DIR), 'client', 'src', 'data')

# 1. New 13 Days for Reverse Plan (No Nanchang, No Jingdezhen, Ningbo Retained)
reverse_days = [
    {
        "id": "rev-d01",
        "plan_id": "plan-reverse",
        "day_number": 1,
        "date_str": "09.25",
        "start_city": "杭州",
        "end_city": "宜春/温汤",
        "title": "逆流破局·绕过南昌直奔富硒温汤",
        "distance_km": 630,
        "drive_hours": 6.8,
        "highway_codes": "杭长高速 / 昌栗高速 (避堵黄金走廊)",
        "is_toll_free": 0,
        "toll_amount": 290,
        "lodging_city": "宜春温汤镇/明月山下",
        "phase": "节前内陆错峰篇",
        "from_coords": "120.1551,30.2741",
        "to_coords": "114.2882,27.7667",
        "energy_tips": "走昌栗高速双向四车道极度通畅，在宜丰或万载服务区休整补能。",
        "ticket_tips": "温汤古井地热免费参观；温泉酒店泡汤提前预订。",
        "morning_plan": "避开出城大军，清晨自杭州沿杭长高速西进，穿行浙西青山绿水与赣东北丘陵，一路通畅飞驰。",
        "afternoon_plan": "果断经昌栗高速从南昌市域以北高速掠过，完全不进南昌市区堵车，下午直达‘中国温泉之乡’宜春温汤镇。",
        "evening_plan": "夜宿温汤天然富硒温泉酒店，泡汤消除自驾疲劳，晚餐大口品尝正宗江西小炒肉、富硒土鸡汤与温汤发糕。",
        "highlights": "昌栗高速黄金避堵通道、温汤天下独步天然富硒温泉、地道江西香辣小炒",
        "driving_tips": "首日行车630km虽长，但节前高速一马平川，昌栗高速车流极少，驾驶轻松惬意。"
    },
    {
        "id": "rev-d02",
        "plan_id": "plan-reverse",
        "day_number": 2,
        "date_str": "09.26",
        "start_city": "宜春",
        "end_city": "长沙",
        "title": "直驱湘中·岳麓书香与星城漫步",
        "distance_km": 160,
        "drive_hours": 1.8,
        "highway_codes": "沪昆高速 / 长浏高速",
        "is_toll_free": 0,
        "toll_amount": 80,
        "lodging_city": "长沙五一广场/湘江中路",
        "phase": "节前内陆错峰篇",
        "from_coords": "114.2882,27.7667",
        "to_coords": "112.9388,28.2282",
        "energy_tips": "仅160km车程，车辆可直接开入长沙五一广场周边酒店地下车库慢充保养。",
        "ticket_tips": "岳麓书院门票¥40；爱晚亭免费；坡子街免费。",
        "morning_plan": "在宜春吃一碗热腾腾的土扎粉，上午沿高速仅需1.8小时即可轻松抵达湖南省会长沙！",
        "afternoon_plan": "下午游览【岳麓山风景名胜区】，探寻中国四大书院之首【岳麓书院】感受湖湘理学文脉，瞻仰爱晚亭红枫。",
        "evening_plan": "漫步太平历史文化老街、坡子街与超级文和友，打卡茶颜悦色幽兰拿铁，品尝笨萝卜浏阳小炒与黑色经典臭豆腐。",
        "highlights": "超短车程无压力转场、岳麓书院千年理学圣地、长沙不夜城火辣烟火",
        "driving_tips": "长沙核心商圈停车紧张，建议车停酒店，市内出行使用地铁2号线/4号线极为便利。"
    },
    {
        "id": "rev-d03",
        "plan_id": "plan-reverse",
        "day_number": 3,
        "date_str": "09.27",
        "start_city": "长沙",
        "end_city": "长沙",
        "title": "橘洲问天·汉墓国宝与扬帆夜沸",
        "distance_km": 30,
        "drive_hours": 0.8,
        "highway_codes": "长沙市内快速路 / 湘江路",
        "is_toll_free": 0,
        "toll_amount": 0,
        "lodging_city": "长沙五一广场周边",
        "phase": "节前内陆错峰篇",
        "from_coords": "112.9388,28.2282",
        "to_coords": "112.9388,28.2282",
        "energy_tips": "全天市内休整，爱车地库充满电备战明日湘西山路。",
        "ticket_tips": "橘子洲头免费（小程序提前约观光小火车）；湖南博物院免费需提前抢预约票。",
        "morning_plan": "清晨搭乘观光小火车登临【橘子洲头】，仰望32米青年毛泽东壮丽艺术雕像，感受‘问苍茫大地谁主沉浮’之气魄。",
        "afternoon_plan": "探访【湖南博物院】亲睹世界考古奇迹马王堆汉墓辛追夫人素纱襌衣与彩绘帛画国宝。",
        "evening_plan": "夜战全国顶流【扬帆夜市】或【四方坪商贸城夜市】，万人同街狂欢，品尝口味小龙虾、糖油粑粑与紫苏桃子姜。",
        "highlights": "橘子洲伟人雕塑震撼气魄、湖南博物院马王堆汉墓奇迹、扬帆夜市万人狂欢",
        "driving_tips": "节前游玩体验极佳，完全避开了国庆期间万人排队噩梦。"
    },
    {
        "id": "rev-d04",
        "plan_id": "plan-reverse",
        "day_number": 4,
        "date_str": "09.28",
        "start_city": "长沙",
        "end_city": "怀化/芷江",
        "title": "雪峰天堑·穿越天路与侗乡风雨长桥",
        "distance_km": 400,
        "drive_hours": 4.5,
        "highway_codes": "G60沪昆高速 (湘西雪峰山走廊)",
        "is_toll_free": 0,
        "toll_amount": 190,
        "lodging_city": "怀化芷江侗族自治县/㵲水河畔",
        "phase": "节前内陆错峰篇",
        "from_coords": "112.9388,28.2282",
        "to_coords": "109.6849,27.4437",
        "energy_tips": "雪峰山服务区定点补能，翻山路段电耗上升20%。",
        "ticket_tips": "龙津风雨桥免费；芷江受降旧址免费（需预约）。",
        "morning_plan": "早起沿G60沪昆高速向西深入湘西武陵山脉，穿越壮阔的雪峰山超长隧道群天路。",
        "afternoon_plan": "抵达芷江侗族自治县，参观【芷江中国人民抗日战争胜利受降纪念馆】与飞虎队纪念馆。",
        "evening_plan": "夜游【龙津风雨桥】（世界第一大风雨桥），观赏㵲水河两岸吊脚楼红灯笼夜色，晚餐品尝酸辣醇厚的芷江鸭与血粑鸭。",
        "highlights": "穿越雪峰山天堑隧道群、芷江受降名城底蕴、龙津桥侗族风雨廊桥夜景",
        "driving_tips": "雪峰山隧道群特长限速80km/h，保持车距，严禁随意变道。"
    },
    {
        "id": "rev-d05",
        "plan_id": "plan-reverse",
        "day_number": 5,
        "date_str": "09.29",
        "start_city": "怀化",
        "end_city": "贵阳",
        "title": "跨越省界·苗岭喀斯特与甲秀楼夜色",
        "distance_km": 380,
        "drive_hours": 4.2,
        "highway_codes": "G60沪昆高速 (怀新段 / 贵新段)",
        "is_toll_free": 0,
        "toll_amount": 195,
        "lodging_city": "贵阳南明区甲秀楼/青云路周边",
        "phase": "西南喀斯特篇",
        "from_coords": "109.6849,27.4437",
        "to_coords": "106.6302,26.6470",
        "energy_tips": "贵阳市内充电设施完备，今晚充满迎接明日喀斯特天梯。",
        "ticket_tips": "甲秀楼免费（需公众号预约实名门票）。",
        "morning_plan": "清晨告别湘西，沿沪昆高速跨越省界进入多彩贵州，沿途喀斯特峰丛如竹笋拔地而起。",
        "afternoon_plan": "下午抵达“爽爽的贵阳”，漫步南明河畔，参观始建于明代万历年间的城市地标【甲秀楼】。",
        "evening_plan": "夜战贵阳最潮文旅地标【青云市集】，大口享用非遗老凯俚酸汤牛肉/酸汤鱼，搭配恋爱豆腐果、丝娃娃与肠旺面。",
        "highlights": "横穿湘黔交界喀斯特奇峰、甲秀楼水光夜色、青云市集赛博夜市",
        "driving_tips": "贵州境内山区高速长坡多，阴雨天注意防滑，严格按限速行驶。"
    },
    {
        "id": "rev-d06",
        "plan_id": "plan-reverse",
        "day_number": 6,
        "date_str": "09.30",
        "start_city": "贵阳",
        "end_city": "都安/南宁",
        "title": "喀斯特天桥·云贵高原俯冲八桂门户 (免通前夜)",
        "distance_km": 540,
        "drive_hours": 6.0,
        "highway_codes": "G75兰海高速 (贵南走廊)",
        "is_toll_free": 0,
        "toll_amount": 260,
        "lodging_city": "南宁青秀区/朝阳广场周边",
        "phase": "西南喀斯特篇",
        "from_coords": "106.6302,26.6470",
        "to_coords": "108.3665,22.8170",
        "energy_tips": "今晚24点起全国高速免通！今晚在南宁市内充满电备战国庆自驾。",
        "ticket_tips": "黔灵山公园免费；平西夜市免费。",
        "morning_plan": "清晨漫步【黔灵山公园】与野生猕猴友好互动，随后沿G75兰海高速一路向南俯冲云贵高原天梯。",
        "afternoon_plan": "穿越红水河大峡谷与世界级喀斯特桥梁群，经都安、河池于傍晚顺利进入绿城南宁。",
        "evening_plan": "夜游【平西夜市】与【三街两巷】，万人同街狂欢嗦粉，品尝复记老友粉、生榨米粉与酸野水果。",
        "highlights": "兰海高速喀斯特天桥群壮观落差、黔灵山灵猴、平西夜市嗦粉盛宴",
        "driving_tips": "今晚24点起全国高速免收过路费！今日为节前最后一段收费，路况总体畅通。"
    },
    {
        "id": "rev-d07",
        "plan_id": "plan-reverse",
        "day_number": 7,
        "date_str": "10.01",
        "start_city": "南宁",
        "end_city": "广州",
        "title": "国庆免通·逆流对冲避堵直插羊城腹地 (首日大捷)",
        "distance_km": 560,
        "drive_hours": 6.5,
        "highway_codes": "G80广昆高速 (东行畅行走廊)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "广州珠江新城或越秀区",
        "phase": "逆流大湾区篇",
        "from_coords": "108.3665,22.8170",
        "to_coords": "113.2644,23.1291",
        "energy_tips": "国庆首日免通路桥费立省¥270！梧州或肇庆服务区补能一次。",
        "ticket_tips": "青秀山门票¥20；广州塔花城广场免费。",
        "morning_plan": "国庆免通首日！逆向行车绝妙避堵：大众堵在出城沿海，我们沿广昆高速从广西通畅东进两广平原！",
        "afternoon_plan": "途经西江门户梧州与肇庆，傍晚从容开进花城广州，避开了沿海进城的全部大拥堵。",
        "evening_plan": "漫步花城广场仰望【广州塔（小蛮腰）】与海心沙，夜宵前往【西华路】品尝芳记生滚牛肉拉肠与沙湾甜品。",
        "highlights": "逆向行车畅行无阻避开大塞车、广昆高速西江沿途秀美风光、广州塔璀璨江夜",
        "driving_tips": "今日高速全免立省¥270！两广交界长下坡注意控速，保持安全车距。"
    },
    {
        "id": "rev-d08",
        "plan_id": "plan-reverse",
        "day_number": 8,
        "date_str": "10.02",
        "start_city": "广州",
        "end_city": "珠海/港澳/深圳",
        "title": "港珠澳大桥·大三巴牌坊与深中跨海通道",
        "distance_km": 150,
        "drive_hours": 2.0,
        "highway_codes": "广澳高速 / 深中通道 (超级工程)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "深圳南山区/后海湾周边",
        "phase": "逆流大湾区篇",
        "from_coords": "113.2644,23.1291",
        "to_coords": "114.0579,22.5431",
        "energy_tips": "车停珠海口岸慢充，轻装坐金巴穿梭大桥。",
        "ticket_tips": "澳门大三巴免费；金巴穿梭车票约¥65。",
        "morning_plan": "广州陶陶居正宗早茶（金牌虾饺皇、明虾红米肠），上午轻松驾车前往珠海港珠澳大桥口岸。",
        "afternoon_plan": "车停口岸停车场，过关漫步【澳门】大三巴牌坊、官也街，品尝安德鲁葡挞与大利来记猪扒包。",
        "evening_plan": "傍晚经世纪超级工程【深中通道】跨越伶仃洋直抵深圳，夜宿深圳湾，看春笋大厦与深圳湾灯火辉煌。",
        "highlights": "广式早茶生活美学、港珠澳大桥人工岛、澳门世界遗产城区、深中通道震撼跨海",
        "driving_tips": "私家车不可直接开进港澳市区，统一停放在珠海口岸P1/P2停车场。"
    },
    {
        "id": "rev-d09",
        "plan_id": "plan-reverse",
        "day_number": 9,
        "date_str": "10.03",
        "start_city": "深圳",
        "end_city": "潮汕",
        "title": "鹏城科技·奔赴世界潮汕美食之都",
        "distance_km": 350,
        "drive_hours": 4.0,
        "highway_codes": "G15沈海高速 / 深汕西高速",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "汕头金平区小公园附近或潮州",
        "phase": "东南沿海慢享篇",
        "from_coords": "114.0579,22.5431",
        "to_coords": "116.6819,23.3540",
        "energy_tips": "深汕西高速扩建后路况开阔，陆丰服务区补能一次。",
        "ticket_tips": "深圳湾公园免费；汕头小公园免费。",
        "morning_plan": "清晨自驾【深圳湾公园】对望香港元朗湿地，随后沿全新拓宽的深汕高速驶向美食圣地潮汕。",
        "afternoon_plan": "抵达汕头，直奔【八合里海记】牛肉火锅总店享用鲜切匙柄、五花趾与手打牛筋丸。",
        "evening_plan": "漫步【汕头小公园】民国骑楼老街，打卡老妈宫粽球与广场老牌豆花，夜游海滨长廊吹海风。",
        "highlights": "深圳湾超级总部天际线、潮汕鲜切牛肉火锅世界天花板、小公园民国开埠建筑群",
        "driving_tips": "深汕高速黄金周车流略增，保持安全跟车距离。"
    },
    {
        "id": "rev-d10",
        "plan_id": "plan-reverse",
        "day_number": 10,
        "date_str": "10.04",
        "start_city": "潮汕",
        "end_city": "厦门",
        "title": "古桥潮韵·海上花园鹭岛漫游",
        "distance_km": 260,
        "drive_hours": 3.0,
        "highway_codes": "G15沈海高速",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "厦门思明区/曾厝垵海景客栈",
        "phase": "东南沿海慢享篇",
        "from_coords": "116.6226,23.6569",
        "to_coords": "118.0894,24.4798",
        "energy_tips": "厦门岛内快充站密集，今晚充满迎接后半程。",
        "ticket_tips": "潮州广济桥上桥¥20；演武大桥观海平台免费；八市免费。",
        "morning_plan": "上午游览潮州【广济桥】与牌坊街，领略十八梭船廿四洲奇观，随后跨省驶入福建厦门。",
        "afternoon_plan": "自驾【厦门环岛路】打卡白城沙滩，漫步【演武大桥观景平台】感受海平面近在咫尺的震撼。",
        "evening_plan": "夜战【厦门第八市场（八市）】品尝姜母鸭、沙茶面与现挑鲜活海鲜大排档，夜游沙坡尾艺术西区。",
        "highlights": "广济桥浮桥奇观、环岛路海滨绝美公路、八市原生态海鲜夜市",
        "driving_tips": "厦门岛内晚高峰鹭江道与中山路易堵，建议错峰入城。"
    },
    {
        "id": "rev-d11",
        "plan_id": "plan-reverse",
        "day_number": 11,
        "date_str": "10.05",
        "start_city": "厦门",
        "end_city": "福州",
        "title": "海丝世遗·双塔古厝与三坊七巷",
        "distance_km": 260,
        "drive_hours": 3.0,
        "highway_codes": "G15沈海高速 / 泉厦跨海快速通道",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "福州鼓楼区三坊七巷周边",
        "phase": "东南沿海慢享篇",
        "from_coords": "118.0894,24.4798",
        "to_coords": "119.2965,26.0745",
        "energy_tips": "福州服务区补能一次，全天免过路费省¥130。",
        "ticket_tips": "泉州开元寺免费；三坊七巷主街免费。",
        "morning_plan": "从厦门出发，中途停靠宋元海丝名城泉州，探访【开元寺】东西双塔与西街品尝面线糊。",
        "afternoon_plan": "下午沿沈海高速北上抵达福州，游览【三坊七巷】明清古建筑街区与林则徐纪念馆。",
        "evening_plan": "夜游【达明美食街】，大口享用同利肉燕、达道牛肉捞化与鼎边糊，夜登烟台山俯瞰闽江夜色。",
        "highlights": "泉州开元寺石塔古木、三坊七巷南后街夜景、达明路百味争艳",
        "driving_tips": "今日路程适中，沈海高速福建段隧道多，注意测速限速。"
    },
    {
        "id": "rev-d12",
        "plan_id": "plan-reverse",
        "day_number": 12,
        "date_str": "10.06",
        "start_city": "福州",
        "end_city": "宁波",
        "title": "闽东沿海·穿越雁荡北上宿老外滩",
        "distance_km": 550,
        "drive_hours": 6.0,
        "highway_codes": "G15沈海高速 (避开内陆大返程)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "宁波老外滩/天一广场周边",
        "phase": "东南沿海慢享篇",
        "from_coords": "119.2965,26.0745",
        "to_coords": "121.5440,29.8683",
        "energy_tips": "温州苍南服务区补能一次，沿海高速有效避开10月6日内陆沪昆返程大塞车。",
        "ticket_tips": "宁波老外滩免费开放。",
        "morning_plan": "早起自福州沿沈海高速北上，跨越闽浙省界，穿行雁荡山脉与温台平原，一路山海相映。",
        "afternoon_plan": "下午从容驶入东海名邑宁波，将明日返杭里程彻底压缩至仅160公里，瓦解10月7日长途返程大堵车风险！",
        "evening_plan": "夜宿宁波，夜游【宁波老外滩】三江口，在老字号【缸鸭狗】品尝经典黑芝麻水磨汤圆与雪菜黄鱼羹，大嚼红膏炝蟹。",
        "highlights": "闽东海岸线山海风光、宁波老外滩开埠风貌、返程绝妙减压缓冲点",
        "driving_tips": "今日行车550公里作为大后方缓冲，极大减轻明日终章压力。"
    },
    {
        "id": "rev-d13",
        "plan_id": "plan-reverse",
        "day_number": 13,
        "date_str": "10.07",
        "start_city": "宁波",
        "end_city": "杭州",
        "title": "钱塘终章·天一书香与从容凯旋 (圆满闭环)",
        "distance_km": 160,
        "drive_hours": 1.8,
        "highway_codes": "G92杭州湾环线高速",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "杭州温馨的家",
        "phase": "东南沿海慢享篇",
        "from_coords": "121.5440,29.8683",
        "to_coords": "120.1551,30.2741",
        "energy_tips": "全天仅160km极度从容，24点前压哨出站全免通行费。",
        "ticket_tips": "天一阁门票¥30；免收过路费省¥75！",
        "morning_plan": "早晨在宁波从容参观【天一阁】，品读四百年藏书文化，逛月湖公园享受假期最后一份悠闲。",
        "afternoon_plan": "午后沿杭州湾环线高速轻松自驾160公里，1.8小时即可优雅从容回到杭州温馨的家！",
        "evening_plan": "在10月7日24点高速免通截止前大获全胜归家，4440公里逆时针反向错峰大环线圆满大功告成！",
        "highlights": "天一阁金石书卷、160km零压力返家、逆时针避堵奇迹大圆满",
        "driving_tips": "由于将最后一天留在宁波，彻底告别长途狂奔，是国庆返程最聪明的收尾方案。"
    }
]

# 2. Reverse POIs matching the new itinerary
reverse_pois = [
    {
        "id": "poi-rev-01",
        "plan_id": "plan-reverse",
        "day_number": 1,
        "city": "宜春",
        "name": "温汤镇古井地热温泉",
        "category": "attraction",
        "tag": "世界级天然富硒温泉",
        "rating": 4.9,
        "must_try": "温汤发糕、富硒土鸡汤、明月山小炒黄牛肉",
        "open_hours": "全天开放 (温泉中心 09:00 - 23:00)",
        "ticket_info": "古井免费，温泉体验约¥120",
        "address": "宜春市袁州区温汤镇温泉路",
        "lat": 27.7667,
        "lng": 114.2882,
        "tips": "温汤温泉可饮可浴，出水温度常年68℃，首日长途自驾泡汤解乏极佳。"
    },
    {
        "id": "poi-rev-02",
        "plan_id": "plan-reverse",
        "day_number": 2,
        "city": "长沙",
        "name": "岳麓书院与爱晚亭",
        "category": "attraction",
        "tag": "千年学府·湖湘文脉之源",
        "rating": 4.9,
        "must_try": "茶颜悦色幽兰拿铁、笨萝卜浏阳小炒",
        "open_hours": "07:30 - 18:00",
        "ticket_info": "¥40",
        "address": "长沙市岳麓区麓山南路岳麓山国家风景名胜区内",
        "lat": 28.1832,
        "lng": 112.9351,
        "tips": "“惟楚有材，于斯为盛”，宋代理学讲学胜地，古树参天庭院深邃。"
    },
    {
        "id": "poi-rev-03",
        "plan_id": "plan-reverse",
        "day_number": 2,
        "city": "长沙",
        "name": "太平老街与超级文和友",
        "category": "night_market",
        "tag": "星城不夜城烟火核心",
        "rating": 4.8,
        "must_try": "黑色经典灌汤臭豆腐、糖油粑粑、大香肠",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "长沙市天心区太平老街 / 海信广场文和友",
        "lat": 28.1932,
        "lng": 112.9712,
        "tips": "超级文和友复刻80年代老长沙市井风貌，适合打卡拍照与品尝地道宵夜。"
    },
    {
        "id": "poi-rev-04",
        "plan_id": "plan-reverse",
        "day_number": 3,
        "city": "长沙",
        "name": "橘子洲头毛泽东艺术雕塑",
        "category": "attraction",
        "tag": "独立寒秋·湘江北去",
        "rating": 4.9,
        "must_try": "橘子洲观光小火车",
        "open_hours": "07:00 - 22:00",
        "ticket_info": "免门票 (观光车¥40)",
        "address": "长沙市岳麓区橘子洲头2号",
        "lat": 28.1692,
        "lng": 112.9610,
        "tips": "建议早晨或傍晚前往，雕塑高达32米，气势恢宏壮观。"
    },
    {
        "id": "poi-rev-05",
        "plan_id": "plan-reverse",
        "day_number": 3,
        "city": "长沙",
        "name": "扬帆夜市 / 四方坪商贸城夜市",
        "category": "night_market",
        "tag": "长沙夜市顶流天花板",
        "rating": 4.9,
        "must_try": "口味小龙虾、紫苏桃子姜、烤脑花、捆鸡",
        "open_hours": "18:00 - 02:00",
        "ticket_info": "免费",
        "address": "长沙市芙蓉区扬帆小区 / 开福区四方坪",
        "lat": 28.1989,
        "lng": 113.0234,
        "tips": "十字街区数百家摊位，万人空巷，是体验长沙宵夜文化的终极圣地。"
    },
    {
        "id": "poi-rev-06",
        "plan_id": "plan-reverse",
        "day_number": 4,
        "city": "怀化",
        "name": "芷江龙津风雨桥",
        "category": "attraction",
        "tag": "世界第一大风雨桥",
        "rating": 4.8,
        "must_try": "芷江鸭、侗乡甜酒汤圆",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "怀化市芷江侗族自治县龙津路",
        "lat": 27.4437,
        "lng": 109.6849,
        "tips": "明代全木榫卯结构跨越㵲水河，桥上亭台楼阁鳞次栉比，夜景如长龙卧波。"
    },
    {
        "id": "poi-rev-07",
        "plan_id": "plan-reverse",
        "day_number": 5,
        "city": "贵阳",
        "name": "甲秀楼与南明河水色",
        "category": "attraction",
        "tag": "黔南第一名胜古楼",
        "rating": 4.9,
        "must_try": "老凯俚酸汤牛肉/酸汤鱼、豆腐圆子",
        "open_hours": "09:00 - 21:30",
        "ticket_info": "免费需预约",
        "address": "贵阳市南明区翠微巷8号",
        "lat": 26.5741,
        "lng": 106.7169,
        "tips": "始建于明万历二十六年，鳌矶石上三层三檐攒尖顶，夜倒影水色极美。"
    },
    {
        "id": "poi-rev-08",
        "plan_id": "plan-reverse",
        "day_number": 5,
        "city": "贵阳",
        "name": "青云市集美食街区",
        "category": "night_market",
        "tag": "老针织厂改建赛博国潮夜市",
        "rating": 4.9,
        "must_try": "恋爱豆腐果、丝娃娃、但家香酥鸭、洋芋粑",
        "open_hours": "全天 (夜市 18:00 - 02:00)",
        "ticket_info": "免费",
        "address": "贵阳市南明区青云路167号",
        "lat": 26.5684,
        "lng": 106.7082,
        "tips": "充满赛博朋克霓虹灯牌与怀旧市井风情，折耳根辣椒蘸水是贵阳美食之魂。"
    },
    {
        "id": "poi-rev-09",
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
        "tips": "老友粉锅气冲天，酸笋、豆豉、牛肉烈火爆炒，酸辣醒神开胃无比。"
    },
    {
        "id": "poi-rev-10",
        "plan_id": "plan-reverse",
        "day_number": 7,
        "city": "广州",
        "name": "花城广场与广州塔小蛮腰",
        "category": "attraction",
        "tag": "羊城新中轴线",
        "rating": 4.9,
        "must_try": "西华路芳记生滚牛肉拉肠、百花甜品",
        "open_hours": "全天开放",
        "ticket_info": "广场免费",
        "address": "广州市天河区珠江新城花城广场",
        "lat": 23.1189,
        "lng": 113.3228,
        "tips": "国庆首日逆向顺利入穗，远眺广州塔灯光秀璀璨闪耀。"
    },
    {
        "id": "poi-rev-11",
        "plan_id": "plan-reverse",
        "day_number": 8,
        "city": "澳门",
        "name": "大三巴牌坊与官也街",
        "category": "attraction",
        "tag": "巴洛克世界文化遗产",
        "rating": 4.9,
        "must_try": "安德鲁葡挞、大利来记猪扒包、柠檬车露",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "澳门半岛耶稣会纪念广场",
        "lat": 22.1977,
        "lng": 113.5409,
        "tips": "车辆停珠海口岸，搭乘穿梭金巴轻装过关，体验极佳。"
    },
    {
        "id": "poi-rev-12",
        "plan_id": "plan-reverse",
        "day_number": 9,
        "city": "汕头",
        "name": "八合里海记与小公园历史文化街区",
        "category": "night_market",
        "tag": "潮汕鲜切牛肉火锅世界天花板",
        "rating": 4.9,
        "must_try": "匙柄、五花趾、吊龙、手打牛筋丸、老妈宫粽球",
        "open_hours": "10:30 - 22:30",
        "ticket_info": "免费",
        "address": "汕头市金平区黄岗路坪西6座 / 国平路小公园",
        "lat": 23.3540,
        "lng": 116.6819,
        "tips": "牛肉屠宰后数小时内上桌，肉质鲜甜颤动，三吊水八秒熟口感绝佳。"
    },
    {
        "id": "poi-rev-13",
        "plan_id": "plan-reverse",
        "day_number": 10,
        "city": "潮州",
        "name": "潮州广济桥与牌坊街",
        "category": "attraction",
        "tag": "中国四大古桥·十八梭船廿四洲",
        "rating": 4.9,
        "must_try": "鸭屎香单丛柠檬茶、潮州春饼、腐乳饼",
        "open_hours": "09:00 - 17:30",
        "ticket_info": "¥20",
        "address": "潮州市湘桥区环城东路广济门外",
        "lat": 23.6569,
        "lng": 116.6433,
        "tips": "世界上最早的启闭式浮桥，夜间浮桥拆解通航时有壮观灯光秀。"
    },
    {
        "id": "poi-rev-14",
        "plan_id": "plan-reverse",
        "day_number": 10,
        "city": "厦门",
        "name": "厦门第八市场（八市）",
        "category": "night_market",
        "tag": "鹭岛第一市井海鲜地标",
        "rating": 4.8,
        "must_try": "阿杰五香、惠源面包、朱记手撕鸡、沙茶面",
        "open_hours": "06:00 - 24:00",
        "ticket_info": "免费",
        "address": "厦门市思明区开元路",
        "lat": 24.4608,
        "lng": 118.0772,
        "tips": "选好海鲜到楼上大排档现杀白灼或酱油水爆炒，原汁原味。"
    },
    {
        "id": "poi-rev-15",
        "plan_id": "plan-reverse",
        "day_number": 11,
        "city": "泉州",
        "name": "泉州开元寺与西街双塔",
        "category": "attraction",
        "tag": "宋元海丝世遗重地",
        "rating": 4.9,
        "must_try": "侯阿婆肉粽、水门国仔面线糊",
        "open_hours": "06:30 - 18:00",
        "ticket_info": "免费",
        "address": "泉州市鲤城区西街176号",
        "lat": 24.9163,
        "lng": 118.5832,
        "tips": "登西街游客中心三楼天台，可拍到镇国塔、仁寿塔与红砖骑楼同框。"
    },
    {
        "id": "poi-rev-16",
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
        "tips": "“一片三坊七巷，半部中国近现代史”，夜游古建筑水榭戏台氛围极佳。"
    },
    {
        "id": "poi-rev-17",
        "plan_id": "plan-reverse",
        "day_number": 12,
        "city": "宁波",
        "name": "宁波老外滩与缸鸭狗老字号",
        "category": "night_market",
        "tag": "三江口交汇·百年开埠风貌",
        "rating": 4.9,
        "must_try": "缸鸭狗黑芝麻水磨汤圆、红膏炝蟹、雪菜大汤黄鱼",
        "open_hours": "全天开放",
        "ticket_info": "免费",
        "address": "宁波市江北区中马路老外滩",
        "lat": 29.8789,
        "lng": 121.5612,
        "tips": "比上海外滩还早20年的百年商埠，欧式红砖建筑与甬江晚风交融，返程前夜在此大快朵颐甬帮海鲜。"
    },
    {
        "id": "poi-rev-18",
        "plan_id": "plan-reverse",
        "day_number": 13,
        "city": "宁波",
        "name": "天一阁·月湖景区",
        "category": "attraction",
        "tag": "亚洲现存最古老的私家藏书楼",
        "rating": 4.9,
        "must_try": "天一阁文创盖章、月湖十洲十景",
        "open_hours": "08:30 - 17:30 (17:00停止入园)",
        "ticket_info": "¥30",
        "address": "宁波市海曙区天一街10号",
        "lat": 29.8735,
        "lng": 121.5381,
        "tips": "明代兵部右侍郎范钦私家藏书楼，‘天一生水，地六成之’，江南园林假山与水池布局精妙絕伦。"
    }
]

# 3. Update Epic Days (Also remove Nanchang & Jingdezhen as user doesn't want them)
# Load existing epic days
with open(os.path.join(BASE_DIR, 'epicDays.json'), 'r', encoding='utf-8') as f:
    epic_days = json.load(f)

# Update Day 11, 12, 13 of Epic Plan
# Day 11 is Changsha, Day 12 is Changsha in-depth, Day 13 is Changsha -> Hangzhou direct via Changli Highway
epic_days[10] = {
    "id": "epic-d11",
    "plan_id": "plan-epic",
    "day_number": 11,
    "date_str": "10.05",
    "start_city": "贵阳",
    "end_city": "长沙",
    "title": "苗岭横飞·穿越雪峰山直入星城",
    "distance_km": 800,
    "drive_hours": 9.0,
    "highway_codes": "G60沪昆高速 (湘西天路走廊)",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "长沙五一广场周边",
    "phase": "归途 · 湘赣人文",
    "from_coords": "106.6302,26.6470",
    "to_coords": "112.9388,28.2282",
    "energy_tips": "雪峰山服务区、邵阳服务区两次定点补能；电量到35%即寻找桩位；今日免通路费立省¥410！",
    "ticket_tips": "扬帆夜市免费；茶颜悦色小程序提前点单免排长队。",
    "morning_plan": "早晨6:30出发迎着晨曦踏上G60沪昆高速，穿越苗岭与武陵山余脉，经新晃跨越省界进入湖南怀化。",
    "afternoon_plan": "沿雪峰山隧道群一路向东，途经邵阳、娄底、湘潭，在服务区双人轮换驾驶，傍晚进入星城长沙。",
    "evening_plan": "直奔长沙【扬帆夜市】，手捧茶颜悦色幽兰拿铁，大嚼黑色经典灌汤臭豆腐、糖油粑粑与口味小龙虾。",
    "highlights": "横穿雪峰山脉壮美天路、跨越湘黔千峰万壑、长沙扬帆夜市万人沸腾宵夜",
    "driving_tips": "全程800km为全行程较长自驾日，要求双人每2小时轮换驾驶，服务区逢三必进。免收过路费达¥410！"
}

epic_days[11] = {
    "id": "epic-d12",
    "plan_id": "plan-epic",
    "day_number": 12,
    "date_str": "10.06",
    "start_city": "长沙",
    "end_city": "长沙",
    "title": "惟楚有材·岳麓书香与橘洲问天",
    "distance_km": 30,
    "drive_hours": 0.8,
    "highway_codes": "长沙市内快速路 / 麓山南路",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "长沙五一广场附近",
    "phase": "归途 · 湘赣人文",
    "from_coords": "112.9388,28.2282",
    "to_coords": "112.9388,28.2282",
    "energy_tips": "全天车停酒店地下车库慢充保养；市内出行坐地铁2号线，避开核心商圈大拥堵。",
    "ticket_tips": "岳麓山免费；岳麓书院门票¥40；橘子洲头免费（提前小程序抢约观光车）。",
    "morning_plan": "清晨漫步【岳麓山风景名胜区】，探寻中国古代四大书院之首【岳麓书院】感受宋代理学文脉，瞻仰爱晚亭。",
    "afternoon_plan": "乘景区观光小火车登临【橘子洲头】，仰望高达32米的青年毛泽东艺术雕塑，对视湘江北去的宏伟意境。",
    "evening_plan": "逛IFS国金中心打卡Kaws天台雕塑与坡子街；晚餐打卡【笨萝卜浏阳菜馆】与超级文和友，享受星城狂欢夜。",
    "highlights": "岳麓书院千年文脉、橘子洲青年毛泽东壮美雕塑、五一商圈超级顶流烟火气",
    "driving_tips": "长沙核心商圈交通管制多，建议车停酒店，乘地铁2号线/4号线低碳游玩。"
}

epic_days[12] = {
    "id": "epic-d13",
    "plan_id": "plan-epic",
    "day_number": 13,
    "date_str": "10.07",
    "start_city": "长沙",
    "end_city": "杭州",
    "title": "长驱归杭·避开南昌昌栗飞驰凯旋 (终章闭环)",
    "distance_km": 880,
    "drive_hours": 9.5,
    "highway_codes": "长浏高速 / 昌栗高速 (避开南昌市区) / 杭长高速",
    "is_toll_free": 1,
    "toll_amount": 0,
    "lodging_city": "杭州温馨的家",
    "phase": "归途 · 湘赣人文",
    "from_coords": "112.9388,28.2282",
    "to_coords": "120.1551,30.2741",
    "energy_tips": "走昌栗高速完全避开南昌进出城与沪昆返程车潮；逢服务区即进休整；24点前下高速立省¥430！",
    "ticket_tips": "高速全天免收通行费，立省¥430！",
    "morning_plan": "早晨在长沙嗦一碗地道肉丝米粉，早起出发经长浏高速、昌栗高速向东直插，果断绕开南昌市区。",
    "afternoon_plan": "沿昌栗高速穿行江西腹地，转杭长高速经上饶、开化进入浙江，在开化或衢州西服务区轮换补能。",
    "evening_plan": "在10月7日24:00高速免费截止前从容压哨驶入杭州绕城，总里程超4800公里华南全域大环线荣耀凯旋礼成！",
    "highlights": "昌栗高速黄金避堵通道、全天高速免费狂省¥430、4800公里华南全境征服大圆满",
    "driving_tips": "今日行车880km较长，双人轮换驾驶，切记遇拥堵提前在23:30从就近收费站下高速一次再上，锁定绝大部分免费里程！"
}

# 4. Save JSON files
with open(os.path.join(BASE_DIR, 'reverseDays.json'), 'w', encoding='utf-8') as f:
    json.dump(reverse_days, f, ensure_ascii=False, indent=2)

with open(os.path.join(BASE_DIR, 'reversePois.json'), 'w', encoding='utf-8') as f:
    json.dump(reverse_pois, f, ensure_ascii=False, indent=2)

with open(os.path.join(BASE_DIR, 'epicDays.json'), 'w', encoding='utf-8') as f:
    json.dump(epic_days, f, ensure_ascii=False, indent=2)

print("✓ JSON files saved successfully.")

# 5. Update SQLite database
db_path = os.path.join(SERVER_DIR, 'travel.db')
conn = sqlite3.connect(db_path)
cur = conn.cursor()

# Update plans table
cur.execute("""
    UPDATE plans
    SET subtitle = '杭州→宜春(温汤)→长沙→怀化→贵阳→南宁→广州→港澳→深圳→潮汕→厦门→福州→宁波→杭州',
        description = '彻底跳过南昌景德镇！节前一路向西顺畅自驾，国庆首日逆流避堵进入广州，港澳错峰通关，返程由宁波压轴，最后一天仅160km从容归杭！',
        total_distance_km = 4440,
        est_toll_cost = 1015,
        toll_saved = 1650,
        poi_count = ?,
        is_default = 1
    WHERE id = 'plan-reverse'
""", (len(reverse_pois),))

# Make epic not default
cur.execute("UPDATE plans SET is_default = 0 WHERE id = 'plan-epic'")
cur.execute("""
    UPDATE plans
    SET subtitle = '杭州→宁波→福州→厦门→广州→港澳→深圳→南宁→贵阳→长沙→杭州',
        description = '已移除南昌与景德镇。覆盖华南核心枢纽，穿行华东沿海、粤港澳大湾区、西南喀斯特与湘江名城。'
    WHERE id = 'plan-epic'
""")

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

# Update epic days 11, 12, 13 in DB
for d in epic_days[10:]:
    cur.execute("""
        UPDATE days
        SET title = ?, start_city = ?, end_city = ?, distance_km = ?, drive_hours = ?,
            highway_codes = ?, lodging_city = ?, from_coords = ?, to_coords = ?,
            energy_tips = ?, ticket_tips = ?, morning_plan = ?, afternoon_plan = ?,
            evening_plan = ?, highlights = ?, driving_tips = ?
        WHERE id = ?
    """, (
        d['title'], d['start_city'], d['end_city'], d['distance_km'], d['drive_hours'],
        d['highway_codes'], d['lodging_city'], d['from_coords'], d['to_coords'],
        d['energy_tips'], d['ticket_tips'], d['morning_plan'], d['afternoon_plan'],
        d['evening_plan'], d['highlights'], d['driving_tips'], d['id']
    ))

conn.commit()
conn.close()
print("✓ SQLite database updated successfully.")

# 6. Update fallbackData.js for client instant 0ms offline rendering
# Read all plans from DB
conn = sqlite3.connect(db_path)
cur = conn.cursor()
cur.execute("SELECT * FROM plans ORDER BY is_default DESC, id ASC")
cols = [description[0] for description in cur.description]
plans_list = [dict(zip(cols, row)) for row in cur.fetchall()]

# Read all days grouped by plan_id
cur.execute("SELECT * FROM days ORDER BY plan_id ASC, day_number ASC")
d_cols = [description[0] for description in cur.description]
all_days = [dict(zip(d_cols, row)) for row in cur.fetchall()]
days_by_plan = {}
for d in all_days:
    days_by_plan.setdefault(d['plan_id'], []).append(d)

# Read all pois grouped by plan_id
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

print("✓ client/src/data/fallbackData.js updated successfully.")
