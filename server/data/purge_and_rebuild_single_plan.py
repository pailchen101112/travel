import json
import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_DIR = os.path.dirname(BASE_DIR)
CLIENT_DATA_DIR = os.path.join(os.path.dirname(SERVER_DIR), 'client', 'src', 'data')

# 1. Load days, pois, checklists
with open(os.path.join(BASE_DIR, 'reverseDays.json'), 'r', encoding='utf-8') as f:
    days = json.load(f)

with open(os.path.join(BASE_DIR, 'reversePois.json'), 'r', encoding='utf-8') as f:
    pois = json.load(f)

with open(os.path.join(BASE_DIR, 'checklists.json'), 'r', encoding='utf-8') as f:
    checklists = json.load(f)

# Update plan_id to 'plan-main'
for d in days:
    d['plan_id'] = 'plan-main'
    d['id'] = d['id'].replace('rev-', 'main-')

for p in pois:
    p['plan_id'] = 'plan-main'
    p['id'] = p['id'].replace('poi-rev-', 'poi-main-')

total_km = sum(d['distance_km'] for d in days)
total_tolls = sum(d['toll_amount'] for d in days if not d['is_toll_free'])

single_plan = {
    "id": "plan-main",
    "name": "华南山海大环线 (13天·高桥海岸慢游版)",
    "subtitle": "杭州→宜春(温汤)→长沙→镇远→贵阳→花江峡谷→兴义→南宁→珠海/澳门→深圳/香港→潮汕→厦门→福州→霞浦/温州→宁波→杭州",
    "description": "专为单人自驾量身定制！掠过南昌直奔富硒温汤；雪峰山、清水河、花江峡谷世界第一高桥奇迹；大湾区直通珠海口岸过关澳门；深圳过关香港；闽浙最美海岸线霞浦滩涂；最后一天宁波深度慢享与进退自如走国道省道/高速从容归杭。",
    "total_days": 13,
    "total_distance_km": total_km,
    "est_toll_cost": total_tolls,
    "toll_saved": 1680,
    "est_fuel_cost": 2760,
    "poi_count": len(pois),
    "corridor_type": "高桥山海与闽浙海岸全域走廊",
    "is_default": 1
}

# Save updated reverseDays.json and reversePois.json with clean IDs
with open(os.path.join(BASE_DIR, 'reverseDays.json'), 'w', encoding='utf-8') as f:
    json.dump(days, f, ensure_ascii=False, indent=2)

with open(os.path.join(BASE_DIR, 'reversePois.json'), 'w', encoding='utf-8') as f:
    json.dump(pois, f, ensure_ascii=False, indent=2)

# 2. Reset and Rebuild SQLite DB with ONLY this single plan
db_path = os.path.join(SERVER_DIR, 'travel.db')
conn = sqlite3.connect(db_path)
cur = conn.cursor()

cur.execute("DROP TABLE IF EXISTS plans")
cur.execute("DROP TABLE IF EXISTS days")
cur.execute("DROP TABLE IF EXISTS pois")
cur.execute("DROP TABLE IF EXISTS checklists")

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
      driving_tips TEXT,
      start_weather TEXT,
      start_temp TEXT,
      start_rain_prob INTEGER,
      end_weather TEXT,
      end_temp TEXT,
      end_rain_prob INTEGER,
      weather_summary TEXT,
      weather_tips TEXT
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
    CREATE TABLE checklists (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      item_name TEXT NOT NULL,
      is_essential INTEGER DEFAULT 1,
      note TEXT
    )
""")

# Insert single plan
cur.execute("""
    INSERT INTO plans (id, name, subtitle, description, total_days, total_distance_km, est_toll_cost, toll_saved, est_fuel_cost, poi_count, corridor_type, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
""", (
    single_plan['id'], single_plan['name'], single_plan['subtitle'], single_plan['description'],
    single_plan['total_days'], single_plan['total_distance_km'], single_plan['est_toll_cost'],
    single_plan['toll_saved'], single_plan['est_fuel_cost'], single_plan['poi_count'],
    single_plan['corridor_type'], single_plan['is_default']
))

# Insert 13 days
for d in days:
    cur.execute("""
        INSERT INTO days (
            id, plan_id, day_number, date_str, start_city, end_city, title,
            distance_km, drive_hours, highway_codes, is_toll_free, toll_amount,
            lodging_city, phase, from_coords, to_coords, energy_tips, ticket_tips,
            morning_plan, afternoon_plan, evening_plan, highlights, driving_tips,
            start_weather, start_temp, start_rain_prob, end_weather, end_temp, end_rain_prob,
            weather_summary, weather_tips
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        d['id'], d['plan_id'], d['day_number'], d['date_str'], d['start_city'], d['end_city'], d['title'],
        d['distance_km'], d['drive_hours'], d['highway_codes'], d['is_toll_free'], d['toll_amount'],
        d['lodging_city'], d['phase'], d['from_coords'], d['to_coords'], d['energy_tips'], d['ticket_tips'],
        d['morning_plan'], d['afternoon_plan'], d['evening_plan'], d['highlights'], d['driving_tips'],
        d.get('start_weather', ''), d.get('start_temp', ''), d.get('start_rain_prob', 0),
        d.get('end_weather', ''), d.get('end_temp', ''), d.get('end_rain_prob', 0),
        d.get('weather_summary', ''), d.get('weather_tips', '')
    ))

# Insert 22 pois
for p in pois:
    cur.execute("""
        INSERT INTO pois (
            id, plan_id, day_number, city, name, category, tag, rating,
            must_try, open_hours, ticket_info, address, lat, lng, tips
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        p['id'], p['plan_id'], p['day_number'], p['city'], p['name'], p['category'], p['tag'], p['rating'],
        p['must_try'], p['open_hours'], p['ticket_info'], p['address'], p['lat'], p['lng'], p['tips']
    ))

# Insert checklists
for c in checklists:
    cur.execute("""
        INSERT INTO checklists (id, category, item_name, is_essential, note)
        VALUES (?, ?, ?, ?, ?)
    """, (c['id'], c['category'], c['item_name'], c['is_essential'], c['note']))

conn.commit()
conn.close()
print("✓ SQLite database travel.db rebuilt with ONLY single plan 'plan-main'.")

# 3. Generate clean fallbackData.js for client
fallback_js_content = f"""// Client-side instant fallback and offline dataset (Single Dedicated Plan)
export const FALLBACK_PLANS = [
  {json.dumps(single_plan, ensure_ascii=False, indent=2)}
];

export const FALLBACK_DAYS = {{
  'plan-main': {json.dumps(days, ensure_ascii=False, indent=2)}
}};

export const FALLBACK_POIS = {{
  'plan-main': {json.dumps(pois, ensure_ascii=False, indent=2)}
}};
"""

with open(os.path.join(CLIENT_DATA_DIR, 'fallbackData.js'), 'w', encoding='utf-8') as f:
    f.write(fallback_js_content)

print("✓ client/src/data/fallbackData.js generated with single plan.")
