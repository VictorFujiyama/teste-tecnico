import { asc, eq, sql } from 'drizzle-orm';
import type { Db } from '../db/client.ts';
import { accounts } from '../db/schema.ts';

export type Account = typeof accounts.$inferSelect;
export type AccountInput = Omit<Account, 'id'>;

export function createAccountRepository(db: Db) {
  return {
    list(): Account[] {
      return db.select().from(accounts).orderBy(asc(accounts.id)).all();
    },

    // Mesma regra do índice único: "AdOps" e "adops" são o mesmo nome.
    findByName(name: string): Account | undefined {
      return db
        .select()
        .from(accounts)
        .where(sql`${accounts.name} = ${name} COLLATE NOCASE`)
        .get();
    },

    findById(id: number): Account | undefined {
      return db.select().from(accounts).where(eq(accounts.id, id)).get();
    },

    create(data: AccountInput): Account {
      return db.insert(accounts).values(data).returning().get();
    },

    update(id: number, data: AccountInput): Account {
      return db.update(accounts).set(data).where(eq(accounts.id, id)).returning().get();
    },

    remove(id: number): void {
      db.delete(accounts).where(eq(accounts.id, id)).run();
    },
  };
}

export type AccountRepository = ReturnType<typeof createAccountRepository>;
