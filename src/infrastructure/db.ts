import { Database } from "bun:sqlite";

const db = new Database("weather.db", { create: true });

db.run(`
  CREATE TABLE IF NOT EXISTS weather_reports (
    day INTEGER PRIMARY KEY,
    weather TEXT NOT NULL,
    perimeter REAL NOT NULL
  )
`);

export default db;
