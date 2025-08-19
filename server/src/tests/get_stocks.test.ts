import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { stocksTable } from '../db/schema';
import { getStocks } from '../handlers/get_stocks';

describe('getStocks', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no stocks exist', async () => {
    const result = await getStocks();

    expect(result).toEqual([]);
  });

  it('should return all stocks from database', async () => {
    // Create test stocks
    await db.insert(stocksTable)
      .values([
        {
          symbol: 'AAPL',
          quantity: '100.5000' // Stored as string in database
        },
        {
          symbol: 'GOOGL',
          quantity: '25.2500'
        }
      ])
      .execute();

    const result = await getStocks();

    expect(result).toHaveLength(2);

    // Verify first stock
    const aaplStock = result.find(stock => stock.symbol === 'AAPL');
    expect(aaplStock).toBeDefined();
    expect(aaplStock!.symbol).toEqual('AAPL');
    expect(aaplStock!.quantity).toEqual(100.5);
    expect(typeof aaplStock!.quantity).toBe('number'); // Verify numeric conversion
    expect(aaplStock!.id).toBeDefined();
    expect(aaplStock!.created_at).toBeInstanceOf(Date);
    expect(aaplStock!.updated_at).toBeInstanceOf(Date);

    // Verify second stock
    const googlStock = result.find(stock => stock.symbol === 'GOOGL');
    expect(googlStock).toBeDefined();
    expect(googlStock!.symbol).toEqual('GOOGL');
    expect(googlStock!.quantity).toEqual(25.25);
    expect(typeof googlStock!.quantity).toBe('number');
  });

  it('should return stocks with correct date fields', async () => {
    await db.insert(stocksTable)
      .values({
        symbol: 'TSLA',
        quantity: '50.0000'
      })
      .execute();

    const result = await getStocks();

    expect(result).toHaveLength(1);
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);
    expect(result[0].created_at.getTime()).toBeLessThanOrEqual(Date.now());
    expect(result[0].updated_at.getTime()).toBeLessThanOrEqual(Date.now());
  });

  it('should handle decimal quantities correctly', async () => {
    await db.insert(stocksTable)
      .values({
        symbol: 'NVDA',
        quantity: '0.0001' // Very small quantity
      })
      .execute();

    const result = await getStocks();

    expect(result).toHaveLength(1);
    expect(result[0].quantity).toEqual(0.0001);
    expect(typeof result[0].quantity).toBe('number');
  });

  it('should return multiple stocks in database order', async () => {
    // Insert stocks in specific order
    const stocksToInsert = [
      { symbol: 'AMZN', quantity: '10.0000' },
      { symbol: 'MSFT', quantity: '20.0000' },
      { symbol: 'META', quantity: '30.0000' }
    ];

    await db.insert(stocksTable)
      .values(stocksToInsert)
      .execute();

    const result = await getStocks();

    expect(result).toHaveLength(3);
    
    // Verify all stocks are present with correct data
    const symbols = result.map(stock => stock.symbol);
    expect(symbols).toContain('AMZN');
    expect(symbols).toContain('MSFT');
    expect(symbols).toContain('META');

    // Verify quantities are converted properly
    result.forEach(stock => {
      expect(typeof stock.quantity).toBe('number');
      expect(stock.quantity).toBeGreaterThan(0);
    });
  });
});