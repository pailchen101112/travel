import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 1. Accurate 13 days for Plan Epic
accurate_epic_days = [
    {
        "id": "epic-d01",
        "plan_id": "plan-epic",
        "day_number": 1,
        "date_str": "09.25",
        "start_city": "杭州",
        "end_city": "宁波",
        "title": "钱塘启程·天一书香与甬江秋风",
        "distance_km": 160,
        "drive_hours": 2.0,
        "highway_codes": "G92杭州湾环线高速",
        "is_toll_free": 0,
        "toll_amount": 75,
        "lodging_city": "宁波海曙区/老外滩周边",
        "phase": "去程 · 浙闽海丝",
        "from_coords": "120.1551,30.2741",
        "to_coords": "121.5440,29.8683",
        "energy_tips": "早晨杭州加满第一箱油/电；今日里程仅160km最轻松，宁波老外滩及天一广场周边快充站密集。",
        "ticket_tips": "天一阁门票¥30；月湖公园与老外滩街区免费漫步。",
        "morning_plan": "早晨7:30杭州从容启程避开早高峰，经G92杭州湾环线高速一路向东驶向宁波（约160km/2h），打卡中国现存最古老私家藏书楼【天一阁·月湖景区】。",
        "afternoon_plan": "午后在老字号【缸鸭狗】品尝经典黑芝麻水磨汤圆与蟹粉小笼包，漫步慈城古县城或月湖十洲胜景，领略浙东名邑儒商底蕴。",
        "evening_plan": "夜宿宁波，漫步【宁波老外滩】，三江口交汇处酒吧街吹江风，晚餐享用正宗甬帮菜红膏炝蟹、雪菜大汤黄鱼与苔菜江白虾。",
        "highlights": "天一阁四百年藏书史韵、月湖十洲胜景、老外滩近代欧式建筑群与甬江夜色、缸鸭狗非遗汤圆",
        "driving_tips": "自驾首日行程仅160公里，路况绝佳，适合调整心态与车况，开启华南壮游大序幕。"
    },
    {
        "id": "epic-d02",
        "plan_id": "plan-epic",
        "day_number": 2,
        "date_str": "09.26",
        "start_city": "宁波",
        "end_city": "福州",
        "title": "浙闽山海·越过温台进发闽都榕城",
        "distance_km": 550,
        "drive_hours": 5.5,
        "highway_codes": "G15沈海高速 (浙闽海岸走廊)",
        "is_toll_free": 0,
        "toll_amount": 260,
        "lodging_city": "福州鼓楼区/三坊七巷周边",
        "phase": "去程 · 浙闽海丝",
        "from_coords": "121.5440,29.8683",
        "to_coords": "119.2965,26.0745",
        "energy_tips": "在台州或温州乐清/苍南服务区补能一次（快充约35分钟）；福建段山势起伏大，电耗略有上升。",
        "ticket_tips": "三坊七巷主街免票，林则徐纪念馆免费开放，名人故居联票¥90。",
        "morning_plan": "清晨自宁波启程，沿G15沈海高速一路向南穿行浙南丘陵，沿途饱览东海海岸山水风光，途径雁荡山余脉。",
        "afternoon_plan": "在乐清或温州苍南服务区进行午餐与补电换人，下午跨越浙闽省界进入福建，顺利抵达榕城福州。",
        "evening_plan": "傍晚漫步【三坊七巷】明清古建筑街区，打卡【达明美食街】，品尝同利肉燕、达道牛肉捞化、鼎边糊与正宗佛跳墙。",
        "highlights": "沈海高速海天一色壮美沿海路段、三坊七巷南后街夜景、达明美食街百味争艳",
        "driving_tips": "今日里程550公里，建议在温州服务区轮换驾驶，注意福建境内隧道群密集限速（80-100km/h）。"
    },
    {
        "id": "epic-d03",
        "plan_id": "plan-epic",
        "day_number": 3,
        "date_str": "09.27",
        "start_city": "福州",
        "end_city": "厦门",
        "title": "海丝世遗·双塔古厝与鹭岛琴海",
        "distance_km": 260,
        "drive_hours": 3.0,
        "highway_codes": "G15沈海高速 / 泉厦跨海快速段",
        "is_toll_free": 0,
        "toll_amount": 125,
        "lodging_city": "厦门思明区/曾厝垵或环岛路客栈",
        "phase": "去程 · 浙闽海丝",
        "from_coords": "119.2965,26.0745",
        "to_coords": "118.0894,24.4798",
        "energy_tips": "今日里程仅260km，到厦门酒店后在地下车库慢充或就近快充充满。",
        "ticket_tips": "泉州开元寺免费（公众号预约）；演武大桥观景台免费；厦门八市免费市井。",
        "morning_plan": "清晨漫步福州【烟台山历史风貌区】领略民国万国领事馆风貌与闽江江景。上午沿沈海高速前往泉州。",
        "afternoon_plan": "中途在宋元中国海丝起点泉州稍作停靠，探访【开元寺双塔】，漫步西街品尝面线糊与石花膏；下午驱车抵达厦门。",
        "evening_plan": "傍晚自驾驶上【演武大桥观海平台】欣赏海上落日，夜战【厦门第八市场（八市）】品尝姜母鸭、沙茶面与鲜活海鲜大排档。",
        "highlights": "烟台山万国建筑、泉州世遗红砖古厝、演武大桥海上悬空视角、八市市井烟火",
        "driving_tips": "今日行车轻松，注意厦门岛内环岛干道与演武大桥限速抓拍，鹭江道晚高峰容易拥堵。"
    },
    {
        "id": "epic-d04",
        "plan_id": "plan-epic",
        "day_number": 4,
        "date_str": "09.28",
        "start_city": "厦门",
        "end_city": "广州",
        "title": "潮风汕韵·奔赴岭南羊城都会天际线",
        "distance_km": 620,
        "drive_hours": 6.5,
        "highway_codes": "G15沈海高速 / 广惠高速 / 济广高速",
        "is_toll_free": 0,
        "toll_amount": 290,
        "lodging_city": "广州珠江新城或越秀区",
        "phase": "去程 · 浙闽海丝",
        "from_coords": "118.0894,24.4798",
        "to_coords": "113.2644,23.1291",
        "energy_tips": "中午下高速在潮州或汕头市区快充站补能，顺便吃现切牛肉火锅，避开高速服务区充电排队。",
        "ticket_tips": "潮州广济桥上桥¥20；花城广场广州塔外景免费。",
        "morning_plan": "清晨自驾【厦门环岛路】白城沙滩远眺海天，随后告别闽南，沿高速向西南驶入广东潮汕平原。",
        "afternoon_plan": "中午驶入潮州，打卡【广济桥】十八梭船与牌坊街，大快朵颐刚宰杀现切的牛肉火锅（匙柄、吊龙、手打牛丸），随后沿广惠高速穿越珠三角平原。",
        "evening_plan": "傍晚驶入广州，登上珠江新城花城广场仰望【广州塔（小蛮腰）】与海心沙璀璨夜景；夜宵打卡【西华路】芳记生滚牛肉肠粉与百花甜品。",
        "highlights": "环岛路海滨海岸线、潮汕鲜切牛肉火锅世界天花板、珠江新城CBD小蛮腰、广式镬气宵夜",
        "driving_tips": "沈海高速潮汕至深汕段大货车较多，保持安全车距；广州市区法定节假日不限行外地牌。"
    },
    {
        "id": "epic-d05",
        "plan_id": "plan-epic",
        "day_number": 5,
        "date_str": "09.29",
        "start_city": "广州",
        "end_city": "香港/深圳",
        "title": "双城竞辉·粤港澳大湾区跨海通关",
        "distance_km": 150,
        "drive_hours": 2.0,
        "highway_codes": "广澳高速 / 港珠澳大桥人工岛口岸",
        "is_toll_free": 0,
        "toll_amount": 70,
        "lodging_city": "深圳南山区后海或福田口岸周边",
        "phase": "湾区 · 跨境通关",
        "from_coords": "113.2644,23.1291",
        "to_coords": "114.0579,22.5431",
        "energy_tips": "自驾车辆停在珠海公路口岸停车场（约¥80/天封顶），插慢充桩锁桩充电；轻装乘坐金巴穿梭巴士过桥。",
        "ticket_tips": "持港澳通行证自助通关；澳门大三巴/官也街免费；港珠澳大桥穿梭金巴约¥65/人；天星小轮¥5。",
        "morning_plan": "在广州老字号【点都德】或【陶陶居】享用正宗广式早茶（虾饺皇、红米肠、凤爪）。餐后经广澳高速驱车前往珠海港珠澳大桥口岸。",
        "afternoon_plan": "车辆妥善停在珠海公路口岸停车场，轻装过关进入【澳门】，游览大三巴牌坊、官也街品尝安德鲁葡挞与大利来猪扒包。",
        "evening_plan": "傍晚搭乘穿梭金巴过桥或经深中通道抵达【深圳】，夜游维多利亚港天际线或深圳湾公园，对望香港元朗夜色。",
        "highlights": "一盅两件正宗粤式茶点、港珠澳大桥伶仃洋奇迹、澳门巴洛克与大三巴、维多利亚港天际线",
        "driving_tips": "内地私家车无法直接开进港澳市区，务必驻车在口岸；持有效往来港澳通行证与签注。"
    },
    {
        "id": "epic-d06",
        "plan_id": "plan-epic",
        "day_number": 6,
        "date_str": "09.30",
        "start_city": "香港/深圳",
        "end_city": "梧州",
        "title": "鹏城掠影·西出岭南进发西江门户 (免通前夜)",
        "distance_km": 460,
        "drive_hours": 5.0,
        "highway_codes": "G0422武深高速 / G80广昆高速",
        "is_toll_free": 0,
        "toll_amount": 210,
        "lodging_city": "广西梧州万秀区/西江沿岸",
        "phase": "湾区 · 跨境通关",
        "from_coords": "114.0579,22.5431",
        "to_coords": "111.2791,23.4769",
        "energy_tips": "深圳出发前充满电；途经肇庆或云浮服务区补能一次；梧州老城区充电桩少，建议选带充电设施酒店。",
        "ticket_tips": "深圳湾公园免费；梧州百年骑楼城免费开放。",
        "morning_plan": "晨间车览深圳湾大桥与【深圳湾公园】对望香港元朗湿地，短暂停留华强北中国电子第一街感受鹏城脉搏。",
        "afternoon_plan": "中午出发沿G80广昆高速西进，穿越佛山、肇庆进入八桂大地门户——广西梧州，西江两岸喀斯特丘陵地貌初显。",
        "evening_plan": "傍晚漫步梧州【骑楼城】，探访百年骑楼街风情，晚餐品尝中华名小吃【大东酒家纸包鸡】、【冰泉豆浆馆】与正宗双钱龟苓膏。",
        "highlights": "深圳湾超级总部天际线、广昆高速西江沿途秀美风光、梧州骑楼城民国风华、非遗纸包鸡",
        "driving_tips": "今晚24:00起全国高速免收7座以下小型客车通行费！今日为节前最后一段收费，路况通畅。"
    },
    {
        "id": "epic-d07",
        "plan_id": "plan-epic",
        "day_number": 7,
        "date_str": "10.01",
        "start_city": "梧州",
        "end_city": "南宁",
        "title": "八桂壮乡·绿城夜市饕餮盛宴 (国庆免通首日)",
        "distance_km": 280,
        "drive_hours": 3.2,
        "highway_codes": "G80广昆高速 / 柳南高速",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "南宁青秀区/朝阳广场周边",
        "phase": "西南 · 黔桂天路",
        "from_coords": "111.2791,23.4769",
        "to_coords": "108.3665,22.8170",
        "energy_tips": "国庆首日立省通行费¥130！今晚务必在南宁市区充满电/加满油，明日翻山进入贵州高原爬升1000米能耗翻倍。",
        "ticket_tips": "青秀山门票¥20，小火车单程¥5；平西夜市、三街两巷全免费。",
        "morning_plan": "国庆免通首日！享用梧州冰泉滴珠豆浆配油条，上午沿广昆高速驶向首府南宁，沿途蔗林成片，喀斯特峰丛如画卷展开。",
        "afternoon_plan": "午后抵达绿城南宁，游览国家5A级【青秀山风景区】（天池、观音禅寺、荫生植物大观），登高俯瞰邕江两岸繁华。",
        "evening_plan": "傍晚漫步【三街两巷】历史文化街区，随后开启南宁夜市巡礼：打卡【平西夜市】与【建政路美食街】，狂吃复记老友粉、生榨米粉与酸野。",
        "highlights": "青秀山亚热带生态景观、南宁三街两巷岭南古风、平西夜市万人嗦粉狂欢",
        "driving_tips": "今日起高速全免费！避开南宁东收费站常规入城拥堵，建议走五塘或安吉出口顺畅进城。"
    },
    {
        "id": "epic-d08",
        "plan_id": "plan-epic",
        "day_number": 8,
        "date_str": "10.02",
        "start_city": "南宁",
        "end_city": "贵阳",
        "title": "迎风北上·跨越云贵高原喀斯特天梯",
        "distance_km": 540,
        "drive_hours": 6.5,
        "highway_codes": "G75兰海高速 / 贵南走廊",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "贵阳南明区/甲秀楼附近",
        "phase": "西南 · 黔桂天路",
        "from_coords": "108.3665,22.8170",
        "to_coords": "106.6302,26.6470",
        "energy_tips": "高原爬坡能耗极大（电车续航按7折计算）！在河池或都安服务区务必补电；今日高速免费立省过路费¥280！",
        "ticket_tips": "甲秀楼免费（需提前在公众号预约实名门票）；黔灵山免费。",
        "morning_plan": "早起出发驶入G75兰海高速一路北上，告别八桂大地，连续穿过都安、河池进入贵州黔南高原。",
        "afternoon_plan": "沿途穿越壮丽的红水河大峡谷与世界级高山桥梁群，下午抵达“爽爽的贵阳”，直奔南明河畔打卡明代古建【甲秀楼】与翠微园。",
        "evening_plan": "夜战贵阳最潮文旅地标【青云市集】，大口享用非遗老凯俚酸汤牛肉/酸汤鱼，搭配恋爱豆腐果、丝娃娃与折耳根特调蘸水。",
        "highlights": "黔桂大通道世界级喀斯特超级桥梁群、甲秀楼水光夜色、青云市集赛博国潮夜市",
        "driving_tips": "黔南至贵阳海拔爬升超过1000米，弯道隧道密集，阴雨天务必减速慢行。"
    },
    {
        "id": "epic-d09",
        "plan_id": "plan-epic",
        "day_number": 9,
        "date_str": "10.03",
        "start_city": "贵阳",
        "end_city": "贵阳",
        "title": "黔中秘境·灵猴奇峰与明清石头城堡 (整备休整日)",
        "distance_km": 80,
        "drive_hours": 1.5,
        "highway_codes": "贵阳环城高速 / 甲秀南路",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "贵阳观山湖区/市中心",
        "phase": "西南 · 黔桂天路",
        "from_coords": "106.6302,26.6470",
        "to_coords": "106.6302,26.6470",
        "energy_tips": "市内行驶电耗正常，傍晚返程时在市区特来电/国网桩把车充满，明日要跑800公里跨省大穿越！",
        "ticket_tips": "青岩古镇首道门票¥10；黔灵山公园免门票。",
        "morning_plan": "清晨探访【黔灵山公园】（门票免费），沿九曲径漫步弘福寺，与国家级保护野生猕猴群友好互动，眺望黔灵湖。",
        "afternoon_plan": "午后驱车前往贵阳南郊【青岩古镇】，漫步明代军事屯堡石头城墙、背街青石板巷，打卡周恩来父亲曾居住的旧居。",
        "evening_plan": "晚餐在青岩品尝金黄软糯的【状元蹄（卤猪脚）】与甜香糕粑稀饭；返程车览花果园网红“白宫”与双子塔璀璨夜景。",
        "highlights": "黔灵山野生猕猴生态趣野、青岩古镇600年军事石头要塞、花果园白宫魔幻夜景",
        "driving_tips": "今日为黄金周中期市内休整日，避开景区正大门拥堵，全面检查车辆机油与轮胎气压。"
    },
    {
        "id": "epic-d10",
        "plan_id": "plan-epic",
        "day_number": 10,
        "date_str": "10.04",
        "start_city": "贵阳",
        "end_city": "长沙",
        "title": "横贯武陵·跨越湘黔奔向不夜星城",
        "distance_km": 800,
        "drive_hours": 9.0,
        "highway_codes": "G60沪昆高速 (贵新段 / 怀新段 / 潭邵段)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "长沙五一广场/芙蓉区",
        "phase": "归途 · 湘赣人文",
        "from_coords": "106.6302,26.6470",
        "to_coords": "112.9388,28.2282",
        "energy_tips": "全行程最艰巨的800公里！雪峰山服务区、邵阳服务区两次定点补能；电量到35%即寻找桩位；今日免通路费立省¥410！",
        "ticket_tips": "扬帆夜市免费；四方坪夜市免费；茶颜悦色小程序提前点单免排长队。",
        "morning_plan": "早晨6:30出发迎着晨曦踏上G60沪昆高速，穿越苗岭与武陵山余脉，经铜仁、新晃跨越省界进入湖南怀化。",
        "afternoon_plan": "沿雪峰山隧道群一路向东，途经邵阳、娄底、湘潭，在雪峰山服务区进行双人轮换驾驶与午餐补给，傍晚进入省会长沙。",
        "evening_plan": "直奔长沙【扬帆夜市】或【四方坪商贸城夜市】，手捧茶颜悦色幽兰拿铁，大嚼黑色经典灌汤臭豆腐、糖油粑粑与口味小龙虾。",
        "highlights": "横穿雪峰山脉壮美天路、跨越湘黔千峰万壑、长沙扬帆夜市万人沸腾宵夜",
        "driving_tips": "全程800km为全行程最长自驾日，强烈要求双人每2小时轮换驾驶，服务区逢三必进。免收过路费达¥410！"
    },
    {
        "id": "epic-d11",
        "plan_id": "plan-epic",
        "day_number": 11,
        "date_str": "10.05",
        "start_city": "长沙",
        "end_city": "长沙",
        "title": "惟楚有材·岳麓枫香与橘洲问天",
        "distance_km": 40,
        "drive_hours": 1.0,
        "highway_codes": "长沙湘江中路 / 麓山南路",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "长沙五一广场附近",
        "phase": "归途 · 湘赣人文",
        "from_coords": "112.9388,28.2282",
        "to_coords": "112.9388,28.2282",
        "energy_tips": "全天车停酒店地下车库慢充保养；市内出行坐地铁2号线/4号线，避开五一广场大拥堵。",
        "ticket_tips": "岳麓山免费；岳麓书院门票¥40；橘子洲头免费（提前3天在小程序抢约小火车）。",
        "morning_plan": "清晨漫步【岳麓山风景名胜区】，探寻中国古代四大书院之首【岳麓书院】感受宋代理学文脉，瞻仰爱晚亭。",
        "afternoon_plan": "乘景区观光小火车登临【橘子洲头】，仰望高达32米的青年毛泽东艺术雕塑，对视湘江北去万山红遍的宏伟意境。",
        "evening_plan": "逛IFS国金中心打卡Kaws天台雕塑与坡子街；晚餐打卡【笨萝卜浏阳菜馆】或【炊烟小炒黄牛肉】，辣得酣畅淋漓。",
        "highlights": "岳麓书院千年文脉、橘子洲青年毛泽东壮美雕塑、五一商圈超级顶流烟火气",
        "driving_tips": "长沙五一商圈节假日交通管制极多，今日建议车停酒店，乘地铁2号线低碳游玩。"
    },
    {
        "id": "epic-d12",
        "plan_id": "plan-epic",
        "day_number": 12,
        "date_str": "10.06",
        "start_city": "长沙",
        "end_city": "南昌",
        "title": "吴头楚尾·滕王高阁对望赣江秋风",
        "distance_km": 340,
        "drive_hours": 4.0,
        "highway_codes": "昌栗高速 (避开沪昆返程拥堵走廊)",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "南昌红谷滩新区/赣江畔",
        "phase": "归途 · 湘赣人文",
        "from_coords": "112.9388,28.2282",
        "to_coords": "115.8582,28.6829",
        "energy_tips": "昌栗高速路况极佳车流平稳，在萍乡或宜春服务区补能一次；到南昌后充满迎接明日终章。",
        "ticket_tips": "滕王阁门票¥50（背诵《滕王阁序》全篇6分钟内免票）；秋水广场音乐喷泉免费。",
        "morning_plan": "早餐在长沙老店嗦一碗肉丝米粉，上午沿昌栗高速穿行罗霄山脉北麓，道路平缓车流适中，中午顺利抵达英雄城南昌。",
        "afternoon_plan": "直奔江南三大名楼之首【滕王阁】（挑战背诵《滕王阁序》免50元门票！），登阁远眺落霞与孤鹜齐飞之赣江秋景。",
        "evening_plan": "傍晚漫步秋水广场观赏亚洲最大音乐喷泉群；晚餐打卡【珠宝街】与万寿宫，品尝绳金塔瓦罐煨汤、正宗南昌拌粉与白糖糕。",
        "highlights": "滕王阁千古名篇实景、赣江一江两岸灯光秀、南昌珠宝街非遗瓦罐煨汤",
        "driving_tips": "进入南昌务必走昌栗高速，避开沪昆高速湖南江西交界常规大拥堵。"
    },
    {
        "id": "epic-d13",
        "plan_id": "plan-epic",
        "day_number": 13,
        "date_str": "10.07",
        "start_city": "南昌",
        "end_city": "杭州",
        "title": "瓷都古韵·富春山水画廊与凯旋归杭 (大闭环终章)",
        "distance_km": 590,
        "drive_hours": 6.8,
        "highway_codes": "昌景高速 / G56杭瑞高速 / 杭新景高速",
        "is_toll_free": 1,
        "toll_amount": 0,
        "lodging_city": "杭州温馨的家",
        "phase": "归途 · 湘赣人文",
        "from_coords": "115.8582,28.6829",
        "to_coords": "120.1551,30.2741",
        "energy_tips": "在景德镇、千岛湖或富阳服务区休整补能；10.7晚24:00前下高速全免通行费（立省¥295）。",
        "ticket_tips": "中国陶瓷博物馆免费需预约；富春江沿线观景免费；西湖漫步免费。",
        "morning_plan": "早晨自南昌经昌景高速驱车前往世界瓷都【景德镇】（约2h），打卡【中国陶瓷博物馆】“无语菩萨（沉思罗汉）”与陶溪川文创街区。",
        "afternoon_plan": "午后驶上G56杭瑞高速、杭新景高速，穿越新安江山水画廊与富春江，青山如黛，如在《富春山居图》中畅游。",
        "evening_plan": "傍晚在富阳服务区做最后休整，在10月7日24:00高速免费截止前从容压哨驶入杭州绕城，总里程超4870公里大环线荣耀凯旋礼成！",
        "highlights": "中国陶瓷博物馆无语菩萨、新安江富春江水墨长卷、全程4870公里大闭环荣耀达成",
        "driving_tips": "重要提示：10月7日24:00高速免费截止！若遇突发拥堵可能超时，切记在23:30提前从最近匝道出站一次再进，仅缴最后几十公里！"
    }
]

# 2. Update POIs to align exact day numbers
with open(os.path.join(BASE_DIR, 'epicPois.json'), 'r', encoding='utf-8') as f:
    epic_pois = json.load(f)

# Update day_number for POIs to match:
# Ningbo POIs -> day_number = 1
# Fuzhou POIs -> day_number = 2
# Quanzhou/Xiamen POIs -> day_number = 3
# Chaozhou/Guangzhou POIs -> day_number = 4
# Zhuhai/Macao/Shenzhen POIs -> day_number = 5
# Wuzhou POIs -> day_number = 6
# Nanning POIs -> day_number = 7
# Guiyang POIs (Jiaxiu/Qingyun) -> day_number = 8
# Guiyang POIs (Qianlingshan/Qingyan) -> day_number = 9
# Changsha POIs (Yangfan/Tea) -> day_number = 10
# Changsha POIs (Yuelu/Juzizhou) -> day_number = 11
# Nanchang POIs (Tengwanggeli/Jewelry) -> day_number = 12
# Jingdezhen POIs (Ceramic/Taoxichuan) & Hangzhou return -> day_number = 13

for p in epic_pois:
    city = p.get('city', '')
    name = p.get('name', '')
    pid = p.get('id', '')

    if '杭州' in city and '出发' in p.get('tag', ''):
        p['day_number'] = 1
    elif '宁波' in city:
        p['day_number'] = 1
    elif '福州' in city:
        p['day_number'] = 2
    elif '泉州' in city:
        p['day_number'] = 3
    elif '厦门' in city:
        p['day_number'] = 3
    elif '潮州' in city or '汕头' in city:
        p['day_number'] = 4
    elif '广州' in city:
        p['day_number'] = 4
    elif '珠海' in city or '澳门' in city or '香港' in city or '深圳' in city:
        p['day_number'] = 5
    elif '梧州' in city:
        p['day_number'] = 6
    elif '南宁' in city:
        p['day_number'] = 7
    elif '贵阳' in city:
        if '甲秀' in name or '青云' in name:
            p['day_number'] = 8
        else:
            p['day_number'] = 9
    elif '长沙' in city:
        if '扬帆' in name or '茶颜' in name or '黑色经典' in name or '四方坪' in name:
            p['day_number'] = 10
        else:
            p['day_number'] = 11
    elif '南昌' in city:
        p['day_number'] = 12
    elif '景德镇' in city:
        p['day_number'] = 13
    elif '杭州' in city and '终点' in name:
        p['day_number'] = 13

# Save epicDays.json and epicPois.json
with open(os.path.join(BASE_DIR, 'epicDays.json'), 'w', encoding='utf-8') as f:
    json.dump(accurate_epic_days, f, ensure_ascii=False, indent=2)

with open(os.path.join(BASE_DIR, 'epicPois.json'), 'w', encoding='utf-8') as f:
    json.dump(epic_pois, f, ensure_ascii=False, indent=2)

print("Accurate 13-day itinerary updated successfully for Plan Epic!")
print(f"Days: {len(accurate_epic_days)}, POIs: {len(epic_pois)}")
