import { db } from '../db';
import { stocksTable } from '../db/schema';
import { type UpdateStockInput, type Stock } from '../schema';
import { eq } from 'drizzle-orm';

export const updateStock = async (input: UpdateStockInput): Promise<Stock> => {
  try {
    // Update the stock record with new quantity and current timestamp
    const result = await db.update(stocksTable)
      .set({
        quantity: input.quantity.toString(), // Convert number to string for numeric column
        updated_at: new Date()
      })
      .where(eq(stocksTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Stock with id ${input.id} not found`);
    }

    // Convert numeric fields back to numbers before returning
    const stock = result[0];
    return {
      ...stock,
      quantity: parseFloat(stock.quantity) // Convert string back to number
    };
  } catch (error) {
    console.error('Stock update failed:', error);
    throw error;
  }
};