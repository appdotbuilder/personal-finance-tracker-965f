import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { expensesTable } from '../db/schema';
import { type CreateExpenseInput } from '../schema';
import { getExpenses } from '../handlers/get_expenses';

// Test data
const testExpense1: CreateExpenseInput = {
  category: 'Food',
  amount: 25.50,
  description: 'Lunch at restaurant'
};

const testExpense2: CreateExpenseInput = {
  category: 'Transport',
  amount: 12.75,
  description: 'Bus ticket'
};

const testExpense3: CreateExpenseInput = {
  category: 'Food',
  amount: 45.99,
  description: null // Test null description
};

describe('getExpenses', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no expenses exist', async () => {
    const result = await getExpenses();
    
    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return all expenses with correct data types', async () => {
    // Create test expenses
    await db.insert(expensesTable)
      .values([
        {
          category: testExpense1.category,
          amount: testExpense1.amount.toString(),
          description: testExpense1.description
        },
        {
          category: testExpense2.category,
          amount: testExpense2.amount.toString(),
          description: testExpense2.description
        }
      ])
      .execute();

    const result = await getExpenses();

    expect(result).toHaveLength(2);
    
    // Find expenses by category instead of assuming order
    const foodExpense = result.find(e => e.category === 'Food');
    const transportExpense = result.find(e => e.category === 'Transport');

    // Verify food expense
    expect(foodExpense).toBeDefined();
    expect(foodExpense!.amount).toEqual(25.50);
    expect(typeof foodExpense!.amount).toBe('number');
    expect(foodExpense!.description).toEqual(testExpense1.description);
    expect(foodExpense!.id).toBeDefined();
    expect(foodExpense!.created_at).toBeInstanceOf(Date);

    // Verify transport expense
    expect(transportExpense).toBeDefined();
    expect(transportExpense!.amount).toEqual(12.75);
    expect(typeof transportExpense!.amount).toBe('number');
    expect(transportExpense!.description).toEqual(testExpense2.description);
    expect(transportExpense!.id).toBeDefined();
    expect(transportExpense!.created_at).toBeInstanceOf(Date);
  });

  it('should handle null descriptions correctly', async () => {
    // Create expense with null description
    await db.insert(expensesTable)
      .values({
        category: testExpense3.category,
        amount: testExpense3.amount.toString(),
        description: testExpense3.description
      })
      .execute();

    const result = await getExpenses();

    expect(result).toHaveLength(1);
    expect(result[0].description).toBeNull();
    expect(result[0].category).toEqual('Food');
    expect(result[0].amount).toEqual(45.99);
    expect(typeof result[0].amount).toBe('number');
  });

  it('should return expenses ordered by most recent first', async () => {
    // Create expenses with slight delay to ensure different timestamps
    await db.insert(expensesTable)
      .values({
        category: 'First',
        amount: '10.00',
        description: 'First expense'
      })
      .execute();

    // Small delay to ensure different created_at timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(expensesTable)
      .values({
        category: 'Second',
        amount: '20.00',
        description: 'Second expense'
      })
      .execute();

    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(expensesTable)
      .values({
        category: 'Third',
        amount: '30.00',
        description: 'Third expense'
      })
      .execute();

    const result = await getExpenses();

    expect(result).toHaveLength(3);
    
    // Should be ordered by most recent first
    expect(result[0].category).toEqual('Third');
    expect(result[1].category).toEqual('Second');
    expect(result[2].category).toEqual('First');
    
    // Verify timestamps are in descending order
    expect(result[0].created_at >= result[1].created_at).toBe(true);
    expect(result[1].created_at >= result[2].created_at).toBe(true);
  });

  it('should handle decimal amounts correctly', async () => {
    const preciseAmounts = [
      { category: 'Test1', amount: '123.45' },
      { category: 'Test2', amount: '0.01' },
      { category: 'Test3', amount: '999.99' }
    ];

    // Insert expenses with precise decimal amounts
    await db.insert(expensesTable)
      .values(preciseAmounts.map(item => ({
        ...item,
        description: `Test for ${item.amount}`
      })))
      .execute();

    const result = await getExpenses();

    expect(result).toHaveLength(3);
    
    // Find each expense and check amount precision
    const test1 = result.find(e => e.category === 'Test1');
    const test2 = result.find(e => e.category === 'Test2');
    const test3 = result.find(e => e.category === 'Test3');

    expect(test1?.amount).toEqual(123.45);
    expect(test2?.amount).toEqual(0.01);
    expect(test3?.amount).toEqual(999.99);

    // Ensure all amounts are numbers
    result.forEach(expense => {
      expect(typeof expense.amount).toBe('number');
    });
  });

  it('should handle large dataset correctly', async () => {
    // Create a larger dataset to test performance and correctness
    const largeDataset = Array.from({ length: 50 }, (_, index) => ({
      category: `Category${index % 5}`, // 5 different categories
      amount: (Math.random() * 1000).toFixed(2), // Random amounts
      description: `Description for expense ${index}`
    }));

    await db.insert(expensesTable)
      .values(largeDataset)
      .execute();

    const result = await getExpenses();

    expect(result).toHaveLength(50);
    
    // Verify all expenses have required fields
    result.forEach(expense => {
      expect(expense.id).toBeDefined();
      expect(typeof expense.category).toBe('string');
      expect(typeof expense.amount).toBe('number');
      expect(expense.created_at).toBeInstanceOf(Date);
      expect(expense.description).toBeDefined(); // Can be string or null
    });

    // Verify ordering - should be descending by created_at
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].created_at >= result[i + 1].created_at).toBe(true);
    }
  });
});