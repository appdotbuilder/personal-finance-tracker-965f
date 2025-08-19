import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  createExpenseInputSchema,
  updateBalanceInputSchema,
  createStockInputSchema,
  updateStockInputSchema,
  createNoteInputSchema,
  updateNoteInputSchema
} from './schema';

// Import handlers
import { createExpense } from './handlers/create_expense';
import { getExpenses } from './handlers/get_expenses';
import { getExpenseSummary } from './handlers/get_expense_summary';
import { updateBalance } from './handlers/update_balance';
import { getBalance } from './handlers/get_balance';
import { createStock } from './handlers/create_stock';
import { getStocks } from './handlers/get_stocks';
import { updateStock } from './handlers/update_stock';
import { createNote } from './handlers/create_note';
import { getNotes } from './handlers/get_notes';
import { updateNote } from './handlers/update_note';
import { deleteNote } from './handlers/delete_note';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Expense routes
  createExpense: publicProcedure
    .input(createExpenseInputSchema)
    .mutation(({ input }) => createExpense(input)),

  getExpenses: publicProcedure
    .query(() => getExpenses()),

  getExpenseSummary: publicProcedure
    .query(() => getExpenseSummary()),

  // Balance routes
  updateBalance: publicProcedure
    .input(updateBalanceInputSchema)
    .mutation(({ input }) => updateBalance(input)),

  getBalance: publicProcedure
    .query(() => getBalance()),

  // Stock routes
  createStock: publicProcedure
    .input(createStockInputSchema)
    .mutation(({ input }) => createStock(input)),

  getStocks: publicProcedure
    .query(() => getStocks()),

  updateStock: publicProcedure
    .input(updateStockInputSchema)
    .mutation(({ input }) => updateStock(input)),

  // Note routes
  createNote: publicProcedure
    .input(createNoteInputSchema)
    .mutation(({ input }) => createNote(input)),

  getNotes: publicProcedure
    .query(() => getNotes()),

  updateNote: publicProcedure
    .input(updateNoteInputSchema)
    .mutation(({ input }) => updateNote(input)),

  deleteNote: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ input }) => deleteNote(input.id)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();