import { pool } from '../db/pool.js';

const ALLOWED_TABLES = ['users', 'categories', 'products', 'orders', 'order_items'];
const HIDDEN_COLUMNS = ['password_hash'];
let cached;

async function loadSchema() {
  const [columns, keys, enums] = await Promise.all([
    pool.query(
      `SELECT table_name, column_name, data_type, udt_name
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = ANY($1)
       ORDER BY table_name, ordinal_position`,
      [ALLOWED_TABLES],
    ),
    pool.query(
      `SELECT c.relname AS table_name, pg_get_constraintdef(k.oid) AS definition
       FROM pg_constraint k
       JOIN pg_class c ON c.oid = k.conrelid
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' AND c.relname = ANY($1) AND k.contype IN ('p', 'f')
       ORDER BY 1, 2`,
      [ALLOWED_TABLES],
    ),
    pool.query(
      `SELECT t.typname, e.enumlabel
       FROM pg_type t JOIN pg_enum e ON e.enumtypid = t.oid
       ORDER BY t.typname, e.enumsortorder`,
    ),
  ]);

  const typeOf = (col) => {
    if (col.data_type !== 'USER-DEFINED') return col.data_type;
    const values = enums.rows
      .filter((e) => e.typname === col.udt_name)
      .map((e) => `'${e.enumlabel}'`);
    return values.length ? `enum(${values.join(', ')})` : col.udt_name;
  };

  return ALLOWED_TABLES.map((table) => {
    const cols = columns.rows
      .filter((c) => c.table_name === table && !HIDDEN_COLUMNS.includes(c.column_name))
      .map((c) => `${c.column_name} ${typeOf(c)}`);
    const rules = keys.rows
      .filter((k) => k.table_name === table)
      .map((k) => `  ${k.definition}`);
    return [`${table}(${cols.join(', ')})`, ...rules].join('\n');
  }).join('\n');
}

export function getSchemaText() {
  cached ??= loadSchema().catch((error) => {
    cached = undefined;
    throw error;
  });
  return cached;
}





