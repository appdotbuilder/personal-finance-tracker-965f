import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { balancesTable } from '../db/schema';
import { getBalance } from '../handlers/get_balance';

describe('getBalance', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return null when no balance exists', async () => {
    const result = await getBalance();
    expect(result).toBeNull();
  });

  it('should return the balance when one exists', async () => {
    // Insert a test balance
    await db.insert(balancesTable)
      .values({
        amount: '1500.50' // Insert as string for numeric column
      })
      .execute();

    const result = await getBalance();

    expect(result).not.toBeNull();
    expect(result!.amount).toEqual(1500.50);
    expect(typeof result!.amount).toBe('number');
    expect(result!.id).toBeDefined();
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return the most recent balance when multiple exist', async () => {
    // Insert older balance
    await db.insert(balancesTable)
      .values({
        amount: '1000.00'
      })
      .execute();

    // Wait a moment to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    // Insert newer balance
    await db.insert(balancesTable)
      .values({
        amount: '2500.75'
      })
      .execute();

    const result = await getBalance();

    expect(result).not.toBeNull();
    expect(result!.amount).toEqual(2500.75);
    expect(typeof result!.amount).toBe('number');
  });

  it('should handle decimal amounts correctly', async () => {
    // Test with various decimal precision
    await db.insert(balancesTable)
      .values({
        amount: '99.99'
      })
      .execute();

    const result = await getBalance();

    expect(result).not.toBeNull();
    expect(result!.amount).toEqual(99.99);
    expect(typeof result!.amount).toBe('number');
  });

  it('should handle zero balance', async () => {
    await db.insert(balancesTable)
      .values({
        amount: '0.00'
      })
      .execute();

    const result = await getBalance();

    expect(result).not.toBeNull();
    expect(result!.amount).toEqual(0);
    expect(typeof result!.amount).toBe('number');
  });

  it('should handle large amounts', async () => {
    await db.insert(balancesTable)
      .values({
        amount: '999999.99'
      })
      .execute();

    const result = await getBalance();

    expect(result).not.toBeNull();
    expect(result!.amount).toEqual(999999.99);
    expect(typeof result!.amount).toBe('number');
  });
});