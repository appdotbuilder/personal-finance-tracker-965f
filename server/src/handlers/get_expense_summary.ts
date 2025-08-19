import { db } from '../db';
import { expensesTable } from '../db/schema';
import { type ExpenseSummary } from '../schema';
import { sql, count, sum } from 'drizzle-orm';

export const getExpenseSummary = async (): Promise<ExpenseSummary[]> => {
  try {
    // Query to aggregate expenses by category
    const results = await db
      .select({
        category: expensesTable.category,
        total_amount: sum(expensesTable.amount),
        expense_count: count(expensesTable.id)
      })
      .from(expensesTable)
      .groupBy(expensesTable.category)
      .orderBy(expensesTable.category)
      .execute();

    // Convert numeric fields back to numbers for return
    return results.map(result => ({
      category: result.category,
      total_amount: parseFloat(result.total_amount || '0'),
      expense_count: Number(result.expense_count)
    }));
  } catch (error) {
    console.error('Expense summary retrieval failed:', error);
    throw error;
  }
};