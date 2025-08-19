import { db } from '../db';
import { stocksTable } from '../db/schema';
import { type CreateStockInput, type Stock } from '../schema';
import { eq, sql } from 'drizzle-orm';

export const createStock = async (input: CreateStockInput): Promise<Stock> => {
  try {
    // Check if stock with this symbol already exists
    const existingStock = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.symbol, input.symbol))
      .execute();

    if (existingStock.length > 0) {
      // Update existing stock quantity and updated_at
      const updatedStock = await db.update(stocksTable)
        .set({
          quantity: input.quantity.toString(), // Convert number to string for numeric column
          updated_at: sql`now()` // Use SQL function to set current timestamp
        })
        .where(eq(stocksTable.symbol, input.symbol))
        .returning()
        .execute();

      // Convert numeric fields back to numbers before returning
      const stock = updatedStock[0];
      return {
        ...stock,
        quantity: parseFloat(stock.quantity) // Convert string back to number
      };
    } else {
      // Create new stock entry
      const result = await db.insert(stocksTable)
        .values({
          symbol: input.symbol,
          quantity: input.quantity.toString() // Convert number to string for numeric column
        })
        .returning()
        .execute();

      // Convert numeric fields back to numbers before returning
      const stock = result[0];
      return {
        ...stock,
        quantity: parseFloat(stock.quantity) // Convert string back to number
      };
    }
  } catch (error) {
    console.error('Stock creation/update failed:', error);
    throw error;
  }
};