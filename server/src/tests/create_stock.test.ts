import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { stocksTable } from '../db/schema';
import { type CreateStockInput } from '../schema';
import { createStock } from '../handlers/create_stock';
import { eq } from 'drizzle-orm';

// Test input for creating a new stock
const testInput: CreateStockInput = {
  symbol: 'AAPL',
  quantity: 100.5
};

// Test input for different stock symbol
const anotherTestInput: CreateStockInput = {
  symbol: 'GOOGL',
  quantity: 50.25
};

describe('createStock', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a new stock', async () => {
    const result = await createStock(testInput);

    // Basic field validation
    expect(result.symbol).toEqual('AAPL');
    expect(result.quantity).toEqual(100.5);
    expect(typeof result.quantity).toBe('number');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save stock to database', async () => {
    const result = await createStock(testInput);

    // Query using proper drizzle syntax
    const stocks = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.id, result.id))
      .execute();

    expect(stocks).toHaveLength(1);
    expect(stocks[0].symbol).toEqual('AAPL');
    expect(parseFloat(stocks[0].quantity)).toEqual(100.5);
    expect(stocks[0].created_at).toBeInstanceOf(Date);
    expect(stocks[0].updated_at).toBeInstanceOf(Date);
  });

  it('should update existing stock quantity when symbol already exists', async () => {
    // Create initial stock
    const initialResult = await createStock(testInput);

    // Update the same stock with new quantity
    const updateInput: CreateStockInput = {
      symbol: 'AAPL',
      quantity: 200.75
    };

    const updatedResult = await createStock(updateInput);

    // Should have same ID as initial stock
    expect(updatedResult.id).toEqual(initialResult.id);
    expect(updatedResult.symbol).toEqual('AAPL');
    expect(updatedResult.quantity).toEqual(200.75);
    expect(typeof updatedResult.quantity).toBe('number');
    expect(updatedResult.created_at).toEqual(initialResult.created_at);
    expect(updatedResult.updated_at.getTime()).toBeGreaterThan(initialResult.updated_at.getTime());

    // Verify only one record exists for this symbol
    const stocks = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.symbol, 'AAPL'))
      .execute();

    expect(stocks).toHaveLength(1);
    expect(parseFloat(stocks[0].quantity)).toEqual(200.75);
  });

  it('should handle multiple different stock symbols', async () => {
    // Create first stock
    const firstStock = await createStock(testInput);
    
    // Create second stock with different symbol
    const secondStock = await createStock(anotherTestInput);

    expect(firstStock.symbol).toEqual('AAPL');
    expect(firstStock.quantity).toEqual(100.5);
    expect(secondStock.symbol).toEqual('GOOGL');
    expect(secondStock.quantity).toEqual(50.25);

    // Verify both stocks exist in database
    const allStocks = await db.select()
      .from(stocksTable)
      .execute();

    expect(allStocks).toHaveLength(2);

    const aaplStock = allStocks.find(s => s.symbol === 'AAPL');
    const googlStock = allStocks.find(s => s.symbol === 'GOOGL');

    expect(aaplStock).toBeDefined();
    expect(googlStock).toBeDefined();
    expect(parseFloat(aaplStock!.quantity)).toEqual(100.5);
    expect(parseFloat(googlStock!.quantity)).toEqual(50.25);
  });

  it('should store symbol exactly as provided in input', async () => {
    // Test that handler stores symbol exactly as received in input
    const lowercaseInput: CreateStockInput = {
      symbol: 'msft',
      quantity: 75.0
    };

    const result = await createStock(lowercaseInput);

    // Should store exactly as provided (the handler receives post-Zod input)
    expect(result.symbol).toEqual('msft');
    expect(result.quantity).toEqual(75.0);

    // Verify in database
    const stocks = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.symbol, 'msft'))
      .execute();

    expect(stocks).toHaveLength(1);
    expect(stocks[0].symbol).toEqual('msft');
  });

  it('should handle decimal quantities correctly', async () => {
    const decimalInput: CreateStockInput = {
      symbol: 'TSLA',
      quantity: 123.4567
    };

    const result = await createStock(decimalInput);

    expect(result.quantity).toEqual(123.4567);
    expect(typeof result.quantity).toBe('number');

    // Verify precision is maintained in database
    const stocks = await db.select()
      .from(stocksTable)
      .where(eq(stocksTable.symbol, 'TSLA'))
      .execute();

    expect(stocks).toHaveLength(1);
    expect(parseFloat(stocks[0].quantity)).toEqual(123.4567);
  });
});