import { serial, text, pgTable, timestamp, numeric, integer } from 'drizzle-orm/pg-core';

export const expensesTable = pgTable('expenses', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  description: text('description'), // Nullable by default
  created_at: timestamp('created_at').defaultNow().notNull(),
});

export const balancesTable = pgTable('balances', {
  id: serial('id').primaryKey(),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const stocksTable = pgTable('stocks', {
  id: serial('id').primaryKey(),
  symbol: text('symbol').notNull(),
  quantity: numeric('quantity', { precision: 10, scale: 4 }).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const notesTable = pgTable('notes', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// TypeScript types for the table schemas
export type Expense = typeof expensesTable.$inferSelect;
export type NewExpense = typeof expensesTable.$inferInsert;
export type Balance = typeof balancesTable.$inferSelect;
export type NewBalance = typeof balancesTable.$inferInsert;
export type Stock = typeof stocksTable.$inferSelect;
export type NewStock = typeof stocksTable.$inferInsert;
export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;

// Important: Export all tables for proper query building
export const tables = {
  expenses: expensesTable,
  balances: balancesTable,
  stocks: stocksTable,
  notes: notesTable
};