import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, "../../data");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "uptime-monitor.db");

export async function getDatabase() {
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS monitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      status TEXT DEFAULT 'unknown',
      statusCode INTEGER,
      responseTime INTEGER,
      lastChecked TEXT,
      error TEXT,
      createdAt TEXT NOT NULL
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS check_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      monitorId INTEGER NOT NULL,
      status TEXT NOT NULL,
      statusCode INTEGER,
      responseTime INTEGER,
      error TEXT,
      checkedAt TEXT NOT NULL,
      FOREIGN KEY (monitorId) REFERENCES monitors(id) ON DELETE CASCADE
    )
  `);

  return db;
}