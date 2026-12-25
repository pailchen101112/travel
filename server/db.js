const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const dbPath = path.resolve(__dirname, 'travel.db');
const db = new DatabaseSync(dbPath);

// Initialize Tables
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS plans (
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
      is_default INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS days (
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
    );

    CREATE TABLE IF NOT EXISTS pois (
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

    CREATE TABLE IF NOT EXISTS checklists (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      item_name TEXT NOT NULL,
      is_essential INTEGER DEFAULT 1,
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS daily_budgets (
      day_number INTEGER PRIMARY KEY,
      date_str TEXT,
      start_city TEXT,
      end_city TEXT,
      toll REAL DEFAULT 0,
      fuel REAL DEFAULT 0,
      lodging REAL DEFAULT 0,
      food REAL DEFAULT 0,
      other REAL DEFAULT 0,
      extra_items TEXT DEFAULT '[]',
      updated_at TEXT
    );
  `);
}

initDb();

module.exports = db;
