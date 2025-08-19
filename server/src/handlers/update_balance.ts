import { db } from '../db';
import { balancesTable } from '../db/schema';
import { type UpdateBalanceInput, type Balance } from '../schema';
import { eq } from 'drizzle-orm';

export const updateBalance = async (input: UpdateBalanceInput): Promise<Balance> => {
  try {
    // Check if a balance record exists
    const existingBalances = await db.select()
      .from(balancesTable)
      .execute();

    let result;

    if (existingBalances.length === 0) {
      // No balance exists, create the first one
      const insertResult = await db.insert(balancesTable)
        .values({
          amount: input.amount.toString() // Convert number to string for numeric column
        })
        .returning()
        .execute();

      result = insertResult[0];
    } else {
      // Update the existing balance record (assuming single balance tracking)
      const balanceId = existingBalances[0].id;
      
      const updateResult = await db.update(balancesTable)
        .set({
          amount: input.amount.toString(), // Convert number to string for numeric column
          updated_at: new Date()
        })
        .where(eq(balancesTable.id, balanceId))
        .returning()
        .execute();

      result = updateResult[0];
    }

    // Convert numeric field back to number before returning
    return {
      ...result,
      amount: parseFloat(result.amount) // Convert string back to number
    };
  } catch (error) {
    console.error('Balance update failed:', error);
    throw error;
  }
};