import { db } from '../db';
import { balancesTable } from '../db/schema';
import { type Balance } from '../schema';
import { desc } from 'drizzle-orm';

export async function getBalance(): Promise<Balance | null> {
  try {
    // Get the most recent balance record
    const results = await db.select()
      .from(balancesTable)
      .orderBy(desc(balancesTable.updated_at))
      .limit(1)
      .execute();

    if (results.length === 0) {
      return null;
    }

    // Convert numeric field back to number
    const balance = results[0];
    return {
      ...balance,
      amount: parseFloat(balance.amount)
    };
  } catch (error) {
    console.error('Balance retrieval failed:', error);
    throw error;
  }
}