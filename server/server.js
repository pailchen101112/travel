const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3099;

app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 1. Get all plans
app.get('/api/plans', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM plans ORDER BY rowid ASC');
    const plans = stmt.all();
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Get single plan with days and pois
app.get('/api/plans/:id', (req, res) => {
  try {
    const planStmt = db.prepare('SELECT * FROM plans WHERE id = ?');
    const plan = planStmt.get(req.params.id);
    if (!plan) {
      return res.status(404).json({ error: 'Plan not found' });
    }

    const daysStmt = db.prepare('SELECT * FROM days WHERE plan_id = ? ORDER BY day_number ASC');
    const days = daysStmt.all(req.params.id);

    const poisStmt = db.prepare('SELECT * FROM pois WHERE plan_id = ? ORDER BY day_number ASC, rating DESC');
    const pois = poisStmt.all(req.params.id);

    res.json({
      ...plan,
      days,
      pois
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Get POIs with optional category & city filters
app.get('/api/pois', (req, res) => {
  try {
    const { category, city, plan_id = 'plan-yn-ev' } = req.query;
    let query = 'SELECT * FROM pois WHERE plan_id = ?';
    const params = [plan_id];

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }
    if (city && city !== 'all') {
      query += ' AND city = ?';
      params.push(city);
    }

    query += ' ORDER BY day_number ASC, rating DESC';
    const stmt = db.prepare(query);
    const pois = stmt.all(...params);
    res.json(pois);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Get checklists
app.get('/api/checklists', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM checklists ORDER BY is_essential DESC, category ASC');
    const checklists = stmt.all();
    res.json(checklists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4.1 Get highway trajectories
app.get('/api/highways', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const { plan_id = 'plan-yn-ev' } = req.query;
    const allTrajPath = path.join(__dirname, 'data', 'allTrajectories.json');
    if (fs.existsSync(allTrajPath)) {
      const allData = JSON.parse(fs.readFileSync(allTrajPath, 'utf-8'));
      return res.json(allData[plan_id] || allData['plan-yn-ev'] || []);
    }
    const highwaysPath = path.join(__dirname, 'data', 'highwayTrajectories.json');
    if (fs.existsSync(highwaysPath)) {
      const data = JSON.parse(fs.readFileSync(highwaysPath, 'utf-8'));
      res.json(data);
    } else {
      res.json([]);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4.2 Get user custom daily budgets (SQLite Persistent)
app.get('/api/budgets', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const backupPath = path.join(__dirname, 'data', 'user_budgets.json');

    const stmt = db.prepare('SELECT * FROM daily_budgets ORDER BY day_number ASC');
    let rows = stmt.all();

    // If empty in SQLite table, check backup file or auto-seed from days
    if (!rows || rows.length === 0) {
      if (fs.existsSync(backupPath)) {
        try {
          const fileData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
          if (Array.isArray(fileData) && fileData.length > 0) {
            const insertStmt = db.prepare(`
              INSERT OR REPLACE INTO daily_budgets (
                day_number, date_str, start_city, end_city, toll, fuel, lodging, food, other, extra_items, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            fileData.forEach((b) => {
              insertStmt.run(
                b.day_number,
                b.date_str || '',
                b.start_city || '',
                b.end_city || '',
                Number(b.toll) || 0,
                Number(b.fuel) || 0,
                Number(b.lodging) || 0,
                Number(b.food) || 0,
                Number(b.other) || 0,
                JSON.stringify(b.extraItems || []),
                new Date().toISOString()
              );
            });
            rows = stmt.all();
          }
        } catch (e) {
          console.warn('[API] Could not load user_budgets backup:', e);
        }
      }
    }

    // If still empty, seed defaults from days table
    if (!rows || rows.length === 0) {
      const daysStmt = db.prepare("SELECT * FROM days WHERE plan_id = 'plan-main' ORDER BY day_number ASC");
      const daysList = daysStmt.all();
      const insertStmt = db.prepare(`
        INSERT OR REPLACE INTO daily_budgets (
          day_number, date_str, start_city, end_city, toll, fuel, lodging, food, other, extra_items, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      daysList.forEach((d) => {
        insertStmt.run(
          d.day_number,
          d.date_str,
          d.start_city,
          d.end_city,
          d.is_toll_free === 1 ? 0 : (d.toll_amount || 0),
          0,
          d.day_number === 13 ? 0 : 380,
          180,
          d.day_number === 9 ? 65 : (d.day_number === 2 ? 40 : 0),
          '[]',
          new Date().toISOString()
        );
      });
      rows = stmt.all();
    }

    const budgets = rows.map((r) => ({
      day_number: r.day_number,
      date_str: r.date_str,
      start_city: r.start_city,
      end_city: r.end_city,
      toll: r.toll,
      fuel: r.fuel,
      lodging: r.lodging,
      food: r.food,
      other: r.other,
      extraItems: JSON.parse(r.extra_items || '[]'),
      updated_at: r.updated_at
    }));

    res.json(budgets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4.3 Save user custom daily budgets (SQLite Persistent + JSON Snapshot)
app.post('/api/budgets', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const { budgets } = req.body;

    if (!Array.isArray(budgets)) {
      return res.status(400).json({ error: 'budgets must be an array' });
    }

    const insertStmt = db.prepare(`
      INSERT OR REPLACE INTO daily_budgets (
        day_number, date_str, start_city, end_city, toll, fuel, lodging, food, other, extra_items, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = new Date().toISOString();
    budgets.forEach((b) => {
      insertStmt.run(
        b.day_number,
        b.date_str || '',
        b.start_city || '',
        b.end_city || '',
        Number(b.toll) || 0,
        Number(b.fuel) || 0,
        Number(b.lodging) || 0,
        Number(b.food) || 0,
        Number(b.other) || 0,
        JSON.stringify(b.extraItems || []),
        now
      );
    });

    // Also persist snapshot to file as double-safety redundancy
    const backupPath = path.join(__dirname, 'data', 'user_budgets.json');
    fs.writeFileSync(backupPath, JSON.stringify(budgets, null, 2), 'utf-8');

    res.json({ success: true, count: budgets.length, timestamp: now });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4.4 Reset budgets to default
app.post('/api/budgets/reset', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    db.exec('DELETE FROM daily_budgets;');
    const backupPath = path.join(__dirname, 'data', 'user_budgets.json');
    if (fs.existsSync(backupPath)) {
      fs.unlinkSync(backupPath);
    }
    res.json({ success: true, message: 'Budgets reset to default' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Dynamic route calculation when toggling cities/modules
app.post('/api/custom-route', (req, res) => {
  try {
    const { selectedCities = [], planId = 'plan-main', fuelPricePerLiter = 8.2, fuelConsumptionPer100Km = 7.5 } = req.body;
    
    // Fetch all days for the plan
    const daysStmt = db.prepare('SELECT * FROM days WHERE plan_id = ? ORDER BY day_number ASC');
    const allDays = daysStmt.all(planId);

    // Filter days that match selected cities or include all if empty
    const filteredDays = selectedCities.length > 0
      ? allDays.filter(d =>
          selectedCities.some(city =>
            d.start_city.includes(city) ||
            d.end_city.includes(city) ||
            d.title.includes(city) ||
            d.morning_plan.includes(city)
          )
        )
      : allDays;

    let totalKm = 0;
    let totalDriveHours = 0;
    let totalTolls = 0;
    let tollSaved = 0;

    filteredDays.forEach(d => {
      totalKm += d.distance_km;
      totalDriveHours += d.drive_hours;
      if (d.is_toll_free) {
        // Toll-free estimation during Golden Week: roughly 0.45 RMB / km
        tollSaved += Math.round(d.distance_km * 0.48);
      } else {
        totalTolls += d.toll_amount;
      }
    });

    const estFuelCost = Math.round((totalKm / 100) * fuelConsumptionPer100Km * fuelPricePerLiter);

    // Fetch POIs corresponding to these days
    const dayNumbers = filteredDays.map(d => d.day_number);
    let poiList = [];
    if (dayNumbers.length > 0) {
      const placeholders = dayNumbers.map(() => '?').join(',');
      const poisStmt = db.prepare(`SELECT * FROM pois WHERE plan_id = ? AND day_number IN (${placeholders})`);
      poiList = poisStmt.all(planId, ...dayNumbers);
    }

    res.json({
      daysCount: filteredDays.length,
      totalDistanceKm: totalKm,
      totalDriveHours: Math.round(totalDriveHours * 10) / 10,
      estTollCost: totalTolls,
      tollSaved: tollSaved,
      estFuelCost: estFuelCost,
      poiCount: poiList.length,
      days: filteredDays,
      pois: poiList
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper: WMO weather code -> Chinese icon & label
function mapWmoWeather(code, minTemp) {
  if (code === 0) return minTemp <= -2 ? '☀️ 晴冷霜冻' : '☀️ 晴空万里';
  if (code === 1 || code === 2) return '🌤️ 晴间多云';
  if (code === 3) return '☁️ 阴天';
  if (code === 45 || code === 48) return '🌫️ 雾/团雾';
  if (code >= 51 && code <= 57) return '🌦️ 毛毛细雨';
  if (code >= 61 && code <= 67) return '🌧️ 小到中雨';
  if (code >= 71 && code <= 77) return '❄️ 降雪/雨夹雪';
  if (code >= 80 && code <= 82) return '🌦️ 阵雨';
  if (code >= 85 && code <= 86) return '🌨️ 阵雪';
  if (code >= 95) return '⛈️ 雷阵雨';
  return '⛅ 多云';
}

function resolveTargetIsoDate(dateStr) {
  // e.g. "12.29" -> "2026-12-29", "01.01" -> "2027-01-01", "09.25" -> "2026-09-25"
  if (!dateStr || !dateStr.includes('.')) return null;
  const [mm, dd] = dateStr.split('.').map((s) => s.trim().padStart(2, '0'));
  const now = new Date();
  let year = now.getFullYear();
  if (Number(mm) === 1 && now.getMonth() === 11) {
    year += 1;
  }
  return `${year}-${mm}-${dd}`;
}

// 6. Save client-fetched live weather updates into SQLite
app.post('/api/plans/:id/save-weather', (req, res) => {
  try {
    const planId = req.params.id;
    const { updates = [] } = req.body;
    const updateStmt = db.prepare(`
      UPDATE days
      SET start_weather = ?, start_temp = ?, start_rain_prob = ?,
          end_weather = ?, end_temp = ?, end_rain_prob = ?,
          weather_summary = ?
      WHERE plan_id = ? AND day_number = ?
    `);
    const tx = db.transaction((items) => {
      for (const u of items) {
        updateStmt.run(
          u.start_weather,
          u.start_temp,
          u.start_rain_prob ?? 0,
          u.end_weather,
          u.end_temp,
          u.end_rain_prob ?? 0,
          u.weather_summary,
          planId,
          u.day_number
        );
      }
    });
    tx(updates);
    const days = db.prepare('SELECT * FROM days WHERE plan_id = ? ORDER BY day_number ASC').all(planId);
    res.json({ success: true, syncedCount: updates.length, days, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Backend direct Open-Meteo live sync endpoint
app.post('/api/plans/:id/sync-weather', async (req, res) => {
  try {
    const planId = req.params.id;
    const days = db.prepare('SELECT * FROM days WHERE plan_id = ? ORDER BY day_number ASC').all(planId);
    if (!days.length) return res.status(404).json({ error: 'Plan days not found' });

    const parseLngLat = (s) => {
      if (!s) return null;
      const [lng, lat] = s.split(',').map(Number);
      return !isNaN(lat) && !isNaN(lng) ? { lat, lng } : null;
    };

    const fetchPointForecast = async (lat, lng) => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days=16`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Open-Meteo HTTP ${resp.status}`);
      return resp.json();
    };

    const cache = {};
    const getForecast = async (pt) => {
      const key = `${pt.lat.toFixed(2)},${pt.lng.toFixed(2)}`;
      if (!cache[key]) cache[key] = await fetchPointForecast(pt.lat, pt.lng);
      return cache[key];
    };

    const updates = [];
    for (const d of days) {
      const isoDate = resolveTargetIsoDate(d.date_str);
      const fromPt = parseLngLat(d.from_coords);
      const toPt = parseLngLat(d.to_coords);
      if (!isoDate || !fromPt || !toPt) continue;

      const [fData, tData] = await Promise.all([getForecast(fromPt), getForecast(toPt)]);
      const fIdx = fData?.daily?.time?.indexOf(isoDate) ?? -1;
      const tIdx = tData?.daily?.time?.indexOf(isoDate) ?? -1;

      if (fIdx !== -1 && tIdx !== -1) {
        const fMin = Math.round(fData.daily.temperature_2m_min[fIdx]);
        const fMax = Math.round(fData.daily.temperature_2m_max[fIdx]);
        const fProb = Math.round(fData.daily.precipitation_probability_max?.[fIdx] ?? 10);
        const fDesc = mapWmoWeather(fData.daily.weathercode[fIdx], fMin);

        const tMin = Math.round(tData.daily.temperature_2m_min[tIdx]);
        const tMax = Math.round(tData.daily.temperature_2m_max[tIdx]);
        const tProb = Math.round(tData.daily.precipitation_probability_max?.[tIdx] ?? 10);
        const tDesc = mapWmoWeather(tData.daily.weathercode[tIdx], tMin);

        updates.push({
          day_number: d.day_number,
          start_weather: fDesc,
          start_temp: `${fMin}°C ~ ${fMax}°C`,
          start_rain_prob: fProb,
          end_weather: tDesc,
          end_temp: `${tMin}°C ~ ${tMax}°C`,
          end_rain_prob: tProb,
          weather_summary: `[实时气象API已核实 ${isoDate}] ${d.start_city} ${fDesc}(${fMin}~${fMax}°C) → ${d.end_city} ${tDesc}(${tMin}~${tMax}°C)。`,
        });
      }
    }

    if (updates.length > 0) {
      const updateStmt = db.prepare(`
        UPDATE days
        SET start_weather = ?, start_temp = ?, start_rain_prob = ?,
            end_weather = ?, end_temp = ?, end_rain_prob = ?,
            weather_summary = ?
        WHERE plan_id = ? AND day_number = ?
      `);
      for (const u of updates) {
        updateStmt.run(
          u.start_weather, u.start_temp, u.start_rain_prob,
          u.end_weather, u.end_temp, u.end_rain_prob,
          u.weather_summary, planId, u.day_number
        );
      }
    }

    const refreshedDays = db.prepare('SELECT * FROM days WHERE plan_id = ? ORDER BY day_number ASC').all(planId);
    res.json({
      success: true,
      syncedCount: updates.length,
      totalDays: days.length,
      days: refreshedDays,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[Multi-Plan Smart Travel Server] Listening on http://localhost:${PORT}`);
});
