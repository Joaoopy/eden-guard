const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");
const logger = require("./utils/logger");

const DB_PATH = path.join(__dirname, "../data/guard.db");
let db;

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    db = new SQL.Database();
  }

  db.run(`CREATE TABLE IF NOT EXISTS guild_config (
      guild_id TEXT PRIMARY KEY, log_channel TEXT,
      raid_enabled INTEGER DEFAULT 1, raid_threshold INTEGER DEFAULT 10,
      raid_interval INTEGER DEFAULT 10, raid_action TEXT DEFAULT 'kick',
      spam_enabled INTEGER DEFAULT 1, spam_limit INTEGER DEFAULT 5,
      spam_interval INTEGER DEFAULT 5, spam_action TEXT DEFAULT 'mute',
      newaccount_enabled INTEGER DEFAULT 1, newaccount_min_age INTEGER DEFAULT 7,
      newaccount_action TEXT DEFAULT 'kick', lockdown_active INTEGER DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now'))
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS whitelist (
      id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL,
      type TEXT NOT NULL, target_id TEXT NOT NULL,
      UNIQUE(guild_id, type, target_id)
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS action_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL,
      action TEXT NOT NULL, target_id TEXT, reason TEXT,
      created_at TEXT DEFAULT (datetime('now'))
  );`);

  logger.info("Banco de dados inicializado.");
  saveDatabase();
}

function saveDatabase() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

setInterval(saveDatabase, 30000);

function query(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function run(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
}

function getGuildConfig(guildId) {
  let rows = query("SELECT * FROM guild_config WHERE guild_id = ?", [guildId]);
  if (!rows.length) {
    run("INSERT INTO guild_config (guild_id) VALUES (?)", [guildId]);
    rows = query("SELECT * FROM guild_config WHERE guild_id = ?", [guildId]);
  }
  return rows[0];
}

function updateGuildConfig(guildId, updates) {
  const fields = Object.keys(updates).map((k) => `${k} = ?`).join(", ");
  const values = [...Object.values(updates), guildId];
  run(`UPDATE guild_config SET ${fields}, updated_at = datetime('now') WHERE guild_id = ?`, values);
}

function isWhitelisted(guildId, userId, roleIds = []) {
  const userCheck = query(
    "SELECT 1 FROM whitelist WHERE guild_id = ? AND type = 'user' AND target_id = ?",
    [guildId, userId]
  );
  if (userCheck.length) return true;
  for (const roleId of roleIds) {
    const roleCheck = query(
      "SELECT 1 FROM whitelist WHERE guild_id = ? AND type = 'role' AND target_id = ?",
      [guildId, roleId]
    );
    if (roleCheck.length) return true;
  }
  return false;
}

function logAction(guildId, action, targetId, reason) {
  run("INSERT INTO action_log (guild_id, action, target_id, reason) VALUES (?, ?, ?, ?)",
    [guildId, action, targetId, reason]);
}

module.exports = { initDatabase, getDb: () => db, getGuildConfig, updateGuildConfig, isWhitelisted, logAction, query, run };
