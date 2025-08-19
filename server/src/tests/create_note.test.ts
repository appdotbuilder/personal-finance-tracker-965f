import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { notesTable } from '../db/schema';
import { type CreateNoteInput } from '../schema';
import { createNote } from '../handlers/create_note';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: CreateNoteInput = {
  title: 'Test Note',
  content: 'This is a test note content'
};

describe('createNote', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a note', async () => {
    const result = await createNote(testInput);

    // Basic field validation
    expect(result.title).toEqual('Test Note');
    expect(result.content).toEqual('This is a test note content');
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save note to database', async () => {
    const result = await createNote(testInput);

    // Query using proper drizzle syntax
    const notes = await db.select()
      .from(notesTable)
      .where(eq(notesTable.id, result.id))
      .execute();

    expect(notes).toHaveLength(1);
    expect(notes[0].title).toEqual('Test Note');
    expect(notes[0].content).toEqual('This is a test note content');
    expect(notes[0].created_at).toBeInstanceOf(Date);
    expect(notes[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create note with empty content', async () => {
    const input: CreateNoteInput = {
      title: 'Empty Content Note',
      content: ''
    };

    const result = await createNote(input);

    expect(result.title).toEqual('Empty Content Note');
    expect(result.content).toEqual('');
    expect(result.id).toBeDefined();
  });

  it('should create note with long content', async () => {
    const longContent = 'Lorem ipsum '.repeat(100);
    const input: CreateNoteInput = {
      title: 'Long Content Note',
      content: longContent
    };

    const result = await createNote(input);

    expect(result.title).toEqual('Long Content Note');
    expect(result.content).toEqual(longContent);
    expect(result.id).toBeDefined();

    // Verify in database
    const notes = await db.select()
      .from(notesTable)
      .where(eq(notesTable.id, result.id))
      .execute();

    expect(notes[0].content).toEqual(longContent);
  });

  it('should set timestamps correctly', async () => {
    const beforeCreation = new Date();
    const result = await createNote(testInput);
    const afterCreation = new Date();

    // Timestamps should be between before and after creation
    expect(result.created_at >= beforeCreation).toBe(true);
    expect(result.created_at <= afterCreation).toBe(true);
    expect(result.updated_at >= beforeCreation).toBe(true);
    expect(result.updated_at <= afterCreation).toBe(true);

    // For new notes, created_at and updated_at should be very close or equal
    const timeDiff = Math.abs(result.updated_at.getTime() - result.created_at.getTime());
    expect(timeDiff).toBeLessThan(1000); // Less than 1 second difference
  });
});