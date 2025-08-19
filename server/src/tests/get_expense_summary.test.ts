import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { expensesTable } from '../db/schema';
import { getExpenseSummary } from '../handlers/get_expense_summary';

describe('getExpenseSummary', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no expenses exist', async () => {
    const result = await getExpenseSummary();
    expect(result).toEqual([]);
  });

  it('should aggregate single category expenses correctly', async () => {
    // Create test expenses in same category
    await db.insert(expensesTable).values([
      { category: 'Food', amount: '25.50', description: 'Lunch' },
      { category: 'Food', amount: '15.75', description: 'Coffee' },
      { category: 'Food', amount: '30.00', description: null }
    ]).execute();

    const result = await getExpenseSummary();

    expect(result).toHaveLength(1);
    expect(result[0].category).toEqual('Food');
    expect(result[0].total_amount).toEqual(71.25);
    expect(result[0].expense_count).toEqual(3);
    expect(typeof result[0].total_amount).toEqual('number');
    expect(typeof result[0].expense_count).toEqual('number');
  });

  it('should aggregate multiple categories correctly', async () => {
    // Create test expenses across multiple categories
    await db.insert(expensesTable).values([
      { category: 'Food', amount: '25.50', description: 'Lunch' },
      { category: 'Food', amount: '15.75', description: 'Coffee' },
      { category: 'Transport', amount: '12.00', description: 'Bus ticket' },
      { category: 'Transport', amount: '45.25', description: 'Gas' },
      { category: 'Entertainment', amount: '20.00', description: 'Movie' }
    ]).execute();

    const result = await getExpenseSummary();

    expect(result).toHaveLength(3);
    
    // Results should be ordered by category name
    expect(result[0].category).toEqual('Entertainment');
    expect(result[0].total_amount).toEqual(20.00);
    expect(result[0].expense_count).toEqual(1);

    expect(result[1].category).toEqual('Food');
    expect(result[1].total_amount).toEqual(41.25);
    expect(result[1].expense_count).toEqual(2);

    expect(result[2].category).toEqual('Transport');
    expect(result[2].total_amount).toEqual(57.25);
    expect(result[2].expense_count).toEqual(2);
  });

  it('should handle decimal amounts precisely', async () => {
    // Test with precise decimal calculations
    await db.insert(expensesTable).values([
      { category: 'Shopping', amount: '12.99', description: 'Item 1' },
      { category: 'Shopping', amount: '5.01', description: 'Item 2' },
      { category: 'Shopping', amount: '0.50', description: 'Tax' }
    ]).execute();

    const result = await getExpenseSummary();

    expect(result).toHaveLength(1);
    expect(result[0].category).toEqual('Shopping');
    expect(result[0].total_amount).toEqual(18.50);
    expect(result[0].expense_count).toEqual(3);
  });

  it('should return results sorted by category name', async () => {
    // Create expenses with categories in random order
    await db.insert(expensesTable).values([
      { category: 'Zebra', amount: '10.00', description: 'Last' },
      { category: 'Apple', amount: '20.00', description: 'First' },
      { category: 'Mountain', amount: '30.00', description: 'Middle' }
    ]).execute();

    const result = await getExpenseSummary();

    expect(result).toHaveLength(3);
    expect(result[0].category).toEqual('Apple');
    expect(result[1].category).toEqual('Mountain');
    expect(result[2].category).toEqual('Zebra');
  });

  it('should handle large amounts correctly', async () => {
    // Test with larger monetary amounts
    await db.insert(expensesTable).values([
      { category: 'House', amount: '1250.75', description: 'Rent' },
      { category: 'House', amount: '500.25', description: 'Utilities' },
      { category: 'House', amount: '249.99', description: 'Repairs' }
    ]).execute();

    const result = await getExpenseSummary();

    expect(result).toHaveLength(1);
    expect(result[0].category).toEqual('House');
    expect(result[0].total_amount).toEqual(2000.99);
    expect(result[0].expense_count).toEqual(3);
  });
});