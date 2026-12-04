import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const accounts = sqliteTable(
  'accounts',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    name: text().notNull(),
    description: text().notNull().default(''),
  },
  // Nome único sem diferenciar maiúsculas: "AdOps" e "adops" são a mesma conta.
  (table) => [uniqueIndex('accounts_name_unique').on(sql`${table.name} COLLATE NOCASE`)],
);
