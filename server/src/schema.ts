import { z } from 'zod';

// Expense schema
export const expenseSchema = z.object({
  id: z.number(),
  category: z.string(),
  amount: z.number(),
  description: z.string().nullable(),
  created_at: z.coerce.date()
});

export type Expense = z.infer<typeof expenseSchema>;

// Input schema for creating expenses
export const createExpenseInputSchema = z.object({
  category: z.string(),
  amount: z.number().positive(),
  description: z.string().nullable()
});

export type CreateExpenseInput = z.infer<typeof createExpenseInputSchema>;

// Balance schema
export const balanceSchema = z.object({
  id: z.number(),
  amount: z.number(),
  updated_at: z.coerce.date()
});

export type Balance = z.infer<typeof balanceSchema>;

// Input schema for updating balance
export const updateBalanceInputSchema = z.object({
  amount: z.number()
});

export type UpdateBalanceInput = z.infer<typeof updateBalanceInputSchema>;

// Stock schema
export const stockSchema = z.object({
  id: z.number(),
  symbol: z.string(),
  quantity: z.number(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Stock = z.infer<typeof stockSchema>;

// Input schema for creating/updating stocks
export const createStockInputSchema = z.object({
  symbol: z.string().toUpperCase(),
  quantity: z.number().positive()
});

export type CreateStockInput = z.infer<typeof createStockInputSchema>;

export const updateStockInputSchema = z.object({
  id: z.number(),
  quantity: z.number().positive()
});

export type UpdateStockInput = z.infer<typeof updateStockInputSchema>;

// Note schema
export const noteSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Note = z.infer<typeof noteSchema>;

// Input schema for creating notes
export const createNoteInputSchema = z.object({
  title: z.string(),
  content: z.string()
});

export type CreateNoteInput = z.infer<typeof createNoteInputSchema>;

// Input schema for updating notes
export const updateNoteInputSchema = z.object({
  id: z.number(),
  title: z.string().optional(),
  content: z.string().optional()
});

export type UpdateNoteInput = z.infer<typeof updateNoteInputSchema>;

// Expense summary schema for category aggregation
export const expenseSummarySchema = z.object({
  category: z.string(),
  total_amount: z.number(),
  expense_count: z.number()
});

export type ExpenseSummary = z.infer<typeof expenseSummarySchema>;