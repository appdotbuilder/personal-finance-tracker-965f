import { db } from '../db';
import { expensesTable } from '../db/schema';
import { type Expense } from '../schema';
import { desc } from 'drizzle-orm';

export async function getExpenses(): Promise<Expense[]> {
  try {
    // Fetch all expenses from the database, ordered by most recent first
    const results = await db.select()
      .from(expensesTable)
      .orderBy(desc(expensesTable.created_at))
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(expense => ({
      ...expense,
      amount: parseFloat(expense.amount) // Convert string back to number
    }));
  } catch (error) {
    console.error('Failed to fetch expenses:', error);
    throw error;
  }
}