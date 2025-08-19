import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { expensesTable } from '../db/schema';
import { type CreateExpenseInput } from '../schema';
import { createExpense } from '../handlers/create_expense';
import { eq, gte, between, and } from 'drizzle-orm';

// Test inputs for different scenarios
const testInput: CreateExpenseInput = {
  category: 'Food',
  amount: 25.99,
  description: 'Lunch at restaurant'
};

const testInputNoDescription: CreateExpenseInput = {
  category: 'Transportation',
  amount: 15.50,
  description: null
};

const testInputLargeAmount: CreateExpenseInput = {
  category: 'Electronics',
  amount: 1299.99,
  description: 'New laptop purchase'
};

describe('createExpense', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create an expense with description', async () => {
    const result = await createExpense(testInput);

    // Basic field validation
    expect(result.category).toEqual('Food');
    expect(result.amount).toEqual(25.99);
    expect(typeof result.amount).toEqual('number');
    expect(result.description).toEqual('Lunch at restaurant');
    expect(result.id).toBeDefined();
    expect(typeof result.id).toEqual('number');
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should create an expense without description', async () => {
    const result = await createExpense(testInputNoDescription);

    // Validate fields including null description
    expect(result.category).toEqual('Transportation');
    expect(result.amount).toEqual(15.50);
    expect(typeof result.amount).toEqual('number');
    expect(result.description).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should handle large monetary amounts correctly', async () => {
    const result = await createExpense(testInputLargeAmount);

    // Test precision handling
    expect(result.amount).toEqual(1299.99);
    expect(typeof result.amount).toEqual('number');
    expect(result.category).toEqual('Electronics');
    expect(result.description).toEqual('New laptop purchase');
  });

  it('should save expense to database', async () => {
    const result = await createExpense(testInput);

    // Query using proper drizzle syntax
    const expenses = await db.select()
      .from(expensesTable)
      .where(eq(expensesTable.id, result.id))
      .execute();

    expect(expenses).toHaveLength(1);
    expect(expenses[0].category).toEqual('Food');
    expect(parseFloat(expenses[0].amount)).toEqual(25.99);
    expect(expenses[0].description).toEqual('Lunch at restaurant');
    expect(expenses[0].created_at).toBeInstanceOf(Date);
  });

  it('should create multiple expenses with different categories', async () => {
    const expense1 = await createExpense(testInput);
    const expense2 = await createExpense(testInputNoDescription);

    // Verify both expenses were created with different IDs
    expect(expense1.id).not.toEqual(expense2.id);
    expect(expense1.category).toEqual('Food');
    expect(expense2.category).toEqual('Transportation');

    // Query all expenses
    const allExpenses = await db.select()
      .from(expensesTable)
      .execute();

    expect(allExpenses).toHaveLength(2);
  });

  it('should query expenses by date range correctly', async () => {
    // Create test expense
    await createExpense(testInput);

    // Test date filtering - demonstration of correct date handling
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Proper query building - step by step
    const expenses = await db.select()
      .from(expensesTable)
      .where(
        and(
          gte(expensesTable.created_at, yesterday),
          between(expensesTable.created_at, yesterday, tomorrow)
        )
      )
      .execute();

    expect(expenses.length).toBeGreaterThan(0);
    expenses.forEach(expense => {
      expect(expense.created_at).toBeInstanceOf(Date);
      expect(expense.created_at >= yesterday).toBe(true);
      expect(expense.created_at <= tomorrow).toBe(true);
    });
  });

  it('should preserve precision for decimal amounts', async () => {
    const precisionTest: CreateExpenseInput = {
      category: 'Test',
      amount: 123.45,
      description: 'Precision test'
    };

    const result = await createExpense(precisionTest);

    // Verify exact decimal precision
    expect(result.amount).toEqual(123.45);
    expect(result.amount.toString()).toEqual('123.45');

    // Verify stored in database with correct precision
    const stored = await db.select()
      .from(expensesTable)
      .where(eq(expensesTable.id, result.id))
      .execute();

    expect(parseFloat(stored[0].amount)).toEqual(123.45);
  });
});