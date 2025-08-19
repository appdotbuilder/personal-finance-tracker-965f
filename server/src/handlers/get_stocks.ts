import { db } from '../db';
import { stocksTable } from '../db/schema';
import { type Stock } from '../schema';

export async function getStocks(): Promise<Stock[]> {
  try {
    const results = await db.select()
      .from(stocksTable)
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(stock => ({
      ...stock,
      quantity: parseFloat(stock.quantity) // Convert string back to number
    }));
  } catch (error) {
    console.error('Fetching stocks failed:', error);
    throw error;
  }
}