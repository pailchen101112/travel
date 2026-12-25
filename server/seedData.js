const db = require('./db');
const fs = require('fs');
const path = require('path');

function loadJson(filename) {
  const filePath = path.join(__dirname, 'data', filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function seedDatabase() {
  console.log('[Seed] Seeding multi-plan database (4 Yunnan modes + preserved South China history)...');

  db.exec('DROP TABLE IF EXISTS plans');
  db.exec('DROP TABLE IF EXISTS days');
  db.exec('DROP TABLE IF EXISTS pois');
  db.exec('DROP TABLE IF EXISTS checklists');

  db.exec(`
    CREATE TABLE plans (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      project_name TEXT,
      sub_name TEXT,
      name TEXT NOT NULL,
      short_name TEXT,
      transport_mode TEXT,
      date_range TEXT,
      weather_brief TEXT,
      est_total_budget REAL,
      subtitle TEXT,
      description TEXT,
      total_days INTEGER,
      total_distance_km INTEGER,
      est_toll_cost INTEGER,
      toll_saved INTEGER,
      est_fuel_cost INTEGER,
      poi_count INTEGER,
      corridor_type TEXT,
      is_default INTEGER DEFAULT 0
    );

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
      toll_amount REAL DEFAULT 0,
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
    );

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
    );

    CREATE TABLE checklists (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      item_name TEXT NOT NULL,
      is_essential INTEGER DEFAULT 1,
      note TEXT
    );
  `);

  const plans = loadJson('allPlans.json');
  const allDays = loadJson('allDays.json');
  const allPois = loadJson('allPois.json');
  const checklists = loadJson('checklists.json');

  const insertPlan = db.prepare(`
    INSERT INTO plans (
      id, project_id, project_name, sub_name, name, short_name, transport_mode, date_range, weather_brief, est_total_budget,
      subtitle, description, total_days, total_distance_km, est_toll_cost, toll_saved,
      est_fuel_cost, poi_count, corridor_type, is_default
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of plans) {
    insertPlan.run(
      p.id, p.project_id || 'proj-yunnan', p.project_name || p.name, p.sub_name || p.short_name || p.name,
      p.name, p.short_name || p.name, p.transport_mode || '', p.date_range || '',
      p.weather_brief || '', p.est_total_budget || 0, p.subtitle || '', p.description || '',
      p.total_days || 7, p.total_distance_km || 0, p.est_toll_cost || 0, p.toll_saved || 0,
      p.est_fuel_cost || 0, p.poi_count || 0, p.corridor_type || '', p.is_default || 0
    );
  }

  const insertDay = db.prepare(`
    INSERT INTO days (
      id, plan_id, day_number, date_str, start_city, end_city, title, distance_km, drive_hours,
      highway_codes, is_toll_free, toll_amount, lodging_city, phase, from_coords, to_coords,
      energy_tips, ticket_tips, morning_plan, afternoon_plan, evening_plan, highlights, driving_tips,
      start_weather, start_temp, start_rain_prob, end_weather, end_temp, end_rain_prob, weather_summary, weather_tips
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let totalDaysCount = 0;
  for (const [planId, daysList] of Object.entries(allDays)) {
    for (const d of daysList) {
      insertDay.run(
        d.id, planId, d.day_number, d.date_str, d.start_city, d.end_city,
        d.title, d.distance_km || 0, d.drive_hours || 0, d.highway_codes || '', d.is_toll_free || 0,
        d.toll_amount || 0, d.lodging_city || '', d.phase || '', d.from_coords || '', d.to_coords || '',
        d.energy_tips || '', d.ticket_tips || '', d.morning_plan || '', d.afternoon_plan || '', d.evening_plan || '',
        d.highlights || '', d.driving_tips || '',
        d.start_weather || '', d.start_temp || '', d.start_rain_prob || 0,
        d.end_weather || '', d.end_temp || '', d.end_rain_prob || 0,
        d.weather_summary || '', d.weather_tips || ''
      );
      totalDaysCount++;
    }
  }

  const insertPoi = db.prepare(`
    INSERT INTO pois (
      id, plan_id, day_number, city, name, category, tag, rating, must_try, open_hours, ticket_info, address, lat, lng, tips
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let totalPoisCount = 0;
  for (const [planId, poisList] of Object.entries(allPois)) {
    for (const p of poisList) {
      insertPoi.run(
        p.id, planId, p.day_number || 1, p.city || '', p.name || '', p.category || 'attraction', p.tag || '',
        p.rating || 4.8, p.must_try || '', p.open_hours || '', p.ticket_info || '', p.address || '',
        p.lat, p.lng, p.tips || ''
      );
      totalPoisCount++;
    }
  }

  const insertChecklist = db.prepare(`
    INSERT INTO checklists (id, category, item_name, is_essential, note)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const item of checklists) {
    insertChecklist.run(item.id, item.category, item.item_name, item.is_essential, item.note);
  }

  console.log(`[Seed Complete] Seeded ${plans.length} plans, ${totalDaysCount} days, ${totalPoisCount} POIs, ${checklists.length} checklists.`);
}

module.exports = seedDatabase;

if (require.main === module) {
  seedDatabase();
}
