import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { balancesTable } from '../db/schema';
import { type UpdateBalanceInput } from '../schema';
import { updateBalance } from '../handlers/update_balance';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: UpdateBalanceInput = {
  amount: 1500.50
};

describe('updateBalance', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create initial balance when none exists', async () => {
    const result = await updateBalance(testInput);

    // Basic field validation
    expect(result.amount).toEqual(1500.50);
    expect(typeof result.amount).toBe('number');
    expect(result.id).toBeDefined();
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save initial balance to database', async () => {
    const result = await updateBalance(testInput);

    // Query using proper drizzle syntax
    const balances = await db.select()
      .from(balancesTable)
      .where(eq(balancesTable.id, result.id))
      .execute();

    expect(balances).toHaveLength(1);
    expect(parseFloat(balances[0].amount)).toEqual(1500.50);
    expect(balances[0].updated_at).toBeInstanceOf(Date);
  });

  it('should update existing balance instead of creating new one', async () => {
    // Create initial balance
    const firstResult = await updateBalance({ amount: 1000.00 });
    
    // Update the balance
    const secondResult = await updateBalance({ amount: 2000.75 });

    // Should have the same ID (updated, not created new)
    expect(secondResult.id).toEqual(firstResult.id);
    expect(secondResult.amount).toEqual(2000.75);
    expect(typeof secondResult.amount).toBe('number');

    // Verify only one balance record exists in database
    const allBalances = await db.select()
      .from(balancesTable)
      .execute();

    expect(allBalances).toHaveLength(1);
    expect(parseFloat(allBalances[0].amount)).toEqual(2000.75);
    expect(allBalances[0].id).toEqual(firstResult.id);
  });

  it('should handle multiple updates correctly', async () => {
    // Series of balance updates
    const amounts = [100.00, 250.50, 500.75, 1000.25];
    let lastResult;

    for (const amount of amounts) {
      lastResult = await updateBalance({ amount });
      expect(lastResult.amount).toEqual(amount);
      expect(typeof lastResult.amount).toBe('number');
    }

    // Verify final state
    expect(lastResult!.amount).toEqual(1000.25);

    // Confirm only one balance record exists
    const allBalances = await db.select()
      .from(balancesTable)
      .execute();

    expect(allBalances).toHaveLength(1);
    expect(parseFloat(allBalances[0].amount)).toEqual(1000.25);
  });

  it('should handle zero and negative amounts', async () => {
    // Test zero amount
    const zeroResult = await updateBalance({ amount: 0 });
    expect(zeroResult.amount).toEqual(0);
    expect(typeof zeroResult.amount).toBe('number');

    // Test negative amount
    const negativeResult = await updateBalance({ amount: -500.25 });
    expect(negativeResult.amount).toEqual(-500.25);
    expect(typeof negativeResult.amount).toBe('number');
    expect(negativeResult.id).toEqual(zeroResult.id); // Same record updated
  });

  it('should handle decimal precision correctly', async () => {
    const preciseAmount = 123.45; // Use 2 decimal places to match numeric(10, 2) schema
    const result = await updateBalance({ amount: preciseAmount });

    expect(result.amount).toEqual(preciseAmount);
    expect(typeof result.amount).toBe('number');

    // Verify database storage maintains precision
    const balances = await db.select()
      .from(balancesTable)
      .where(eq(balancesTable.id, result.id))
      .execute();

    expect(parseFloat(balances[0].amount)).toEqual(preciseAmount);
  });

  it('should update timestamp on each update', async () => {
    // Create initial balance
    const firstResult = await updateBalance({ amount: 1000 });
    const firstTimestamp = firstResult.updated_at;

    // Wait a bit to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    // Update balance
    const secondResult = await updateBalance({ amount: 2000 });
    const secondTimestamp = secondResult.updated_at;

    // Timestamps should be different
    expect(secondTimestamp.getTime()).toBeGreaterThan(firstTimestamp.getTime());
    expect(secondResult.id).toEqual(firstResult.id);
  });
});