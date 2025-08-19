import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { stocksTable } from '../db/schema';
import { type UpdateStockInput, type CreateStockInput } from '../schema';
import { updateStock } from '../handlers/update_stock';
import { eq } from 'drizzle-orm';

// Helper function to create a test stock
const createTestStock = async (stockData: CreateStockInput) => {
  const result = await db.insert(stocksTable)
    .values({
      symbol: stockData.symbol,
      quantity: stockData.quantity.toString()
    })
    .returning()
    .execute();

  return {
    ...result[0],
    quantity: parseFloat(result[0].quantity)
  };
};

describe('updateStock', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update stock quantity', async () => {
    // Create a test stock first
    const testStock = await createTestStock({
      symbol: 'AAPL',
      quantity: 10
    });

    const updateInput: UpdateStockInput = {
      id: testStock.id,
      quantity: 25
    };

    const result = await updateStock(updateInput);

    // Verify the returned stock has updated values
    expect(result.id).toEqual(testStock.id);
    expect(result.symbol).toEqual('AAPL');
    expect(result.quantity).toEqual(25);
    expect(result.created_at).toEqual(testStock.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(testStock.updated_at.getTime());

    // Verify numeric conversion
    expect(typeof result.quantity).toBe('number');
  });

  it('should save updated stock to database', async () => {
    // Create a test stock first
    const testStock = await createTestStock({
      symbol: 'GOOGL',
      quantity: 5
    });

    const updateInput: UpdateStockInput = {
      id: testStock.id,
      quantity: 15.5
    };

    await updateStock(updateInput);

    // Query the database to verify the update was saved
    const stocks = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.id, testStock.id))
      .execute();

    expect(stocks).toHaveLength(1);
    expect(stocks[0].symbol).toEqual('GOOGL');
    expect(parseFloat(stocks[0].quantity)).toEqual(15.5);
    expect(stocks[0].updated_at).toBeInstanceOf(Date);
    expect(stocks[0].updated_at.getTime()).toBeGreaterThan(testStock.updated_at.getTime());
  });

  it('should handle decimal quantities correctly', async () => {
    // Create a test stock first
    const testStock = await createTestStock({
      symbol: 'TSLA',
      quantity: 100
    });

    const updateInput: UpdateStockInput = {
      id: testStock.id,
      quantity: 123.4567
    };

    const result = await updateStock(updateInput);

    expect(result.quantity).toEqual(123.4567);
    expect(typeof result.quantity).toBe('number');

    // Verify precision is maintained in database
    const dbStock = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.id, testStock.id))
      .execute();

    expect(parseFloat(dbStock[0].quantity)).toEqual(123.4567);
  });

  it('should throw error for non-existent stock', async () => {
    const updateInput: UpdateStockInput = {
      id: 999999, // Non-existent ID
      quantity: 50
    };

    await expect(updateStock(updateInput)).rejects.toThrow(/Stock with id 999999 not found/i);
  });

  it('should preserve original created_at timestamp', async () => {
    // Create a test stock first
    const testStock = await createTestStock({
      symbol: 'MSFT',
      quantity: 20
    });

    const originalCreatedAt = testStock.created_at;

    const updateInput: UpdateStockInput = {
      id: testStock.id,
      quantity: 30
    };

    const result = await updateStock(updateInput);

    // created_at should remain unchanged
    expect(result.created_at).toEqual(originalCreatedAt);
    // updated_at should be newer
    expect(result.updated_at.getTime()).toBeGreaterThan(originalCreatedAt.getTime());
  });

  it('should handle multiple updates correctly', async () => {
    // Create a test stock first
    const testStock = await createTestStock({
      symbol: 'AMZN',
      quantity: 8
    });

    // First update
    const firstUpdate: UpdateStockInput = {
      id: testStock.id,
      quantity: 12
    };

    const firstResult = await updateStock(firstUpdate);
    expect(firstResult.quantity).toEqual(12);

    // Second update
    const secondUpdate: UpdateStockInput = {
      id: testStock.id,
      quantity: 18
    };

    const secondResult = await updateStock(secondUpdate);
    expect(secondResult.quantity).toEqual(18);
    expect(secondResult.updated_at.getTime()).toBeGreaterThan(firstResult.updated_at.getTime());

    // Verify final state in database
    const dbStock = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.id, testStock.id))
      .execute();

    expect(parseFloat(dbStock[0].quantity)).toEqual(18);
  });
});