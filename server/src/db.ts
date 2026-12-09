import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

export type OrderRow = {
  out_trade_no: string; attempt_id: string; status: 'pending' | 'paid' | 'closed' | 'refunded';
  amount: string; provider: string; buyer_id: string; token: string | null;
  created_at: string; paid_at: string | null;
};
export type CardRow = {
  token: string; order_no: string; code: string; serial_no: string; share_code: string; created_at: string;
  email: string | null; email_status: 'pending' | 'accepted' | 'failed'; email_attempts: number; email_error: string | null;
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY, result_code TEXT NOT NULL, scores TEXT NOT NULL, answers TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  out_trade_no TEXT PRIMARY KEY, attempt_id TEXT NOT NULL, status TEXT NOT NULL,
  amount TEXT NOT NULL, provider TEXT NOT NULL, buyer_id TEXT NOT NULL, token TEXT,
  created_at TEXT NOT NULL, paid_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS orders_pending_attempt ON orders(attempt_id) WHERE status = 'pending';
CREATE TABLE IF NOT EXISTS cards (
  token TEXT PRIMARY KEY, order_no TEXT NOT NULL UNIQUE, code TEXT NOT NULL, serial_no TEXT NOT NULL,
  share_code TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL,
  email TEXT, email_status TEXT NOT NULL DEFAULT 'pending', email_attempts INTEGER NOT NULL DEFAULT 0, email_error TEXT
);
CREATE TABLE IF NOT EXISTS payment_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_no TEXT NOT NULL, source TEXT NOT NULL,
  outcome TEXT NOT NULL, detail TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS refunds (
  out_request_no TEXT PRIMARY KEY, order_no TEXT NOT NULL, amount TEXT NOT NULL,
  status TEXT NOT NULL, created_at TEXT NOT NULL
);
`;

export function openDb(dbPath: string) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  return db;
}
export type Db = ReturnType<typeof openDb>;
