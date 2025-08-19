import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { notesTable } from '../db/schema';
import { type CreateNoteInput } from '../schema';
import { getNotes } from '../handlers/get_notes';
import { eq } from 'drizzle-orm';

// Test note inputs
const testNote1: CreateNoteInput = {
  title: 'First Note',
  content: 'This is the first test note'
};

const testNote2: CreateNoteInput = {
  title: 'Second Note',
  content: 'This is the second test note with more detailed content'
};

const testNote3: CreateNoteInput = {
  title: 'Third Note',
  content: 'This is the third test note'
};

describe('getNotes', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no notes exist', async () => {
    const result = await getNotes();

    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  it('should return all notes', async () => {
    // Create test notes
    await db.insert(notesTable)
      .values([
        {
          title: testNote1.title,
          content: testNote1.content
        },
        {
          title: testNote2.title,
          content: testNote2.content
        }
      ])
      .execute();

    const result = await getNotes();

    expect(result).toHaveLength(2);
    
    // Verify all required fields are present
    result.forEach(note => {
      expect(note.id).toBeDefined();
      expect(typeof note.id).toBe('number');
      expect(note.title).toBeDefined();
      expect(typeof note.title).toBe('string');
      expect(note.content).toBeDefined();
      expect(typeof note.content).toBe('string');
      expect(note.created_at).toBeInstanceOf(Date);
      expect(note.updated_at).toBeInstanceOf(Date);
    });

    // Check specific note content
    const titles = result.map(note => note.title);
    expect(titles).toContain(testNote1.title);
    expect(titles).toContain(testNote2.title);
  });

  it('should return notes ordered by updated_at descending', async () => {
    // Create first note
    const firstNote = await db.insert(notesTable)
      .values({
        title: testNote1.title,
        content: testNote1.content
      })
      .returning()
      .execute();

    // Wait to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 50));

    // Create second note (should have later updated_at)
    const secondNote = await db.insert(notesTable)
      .values({
        title: testNote2.title,
        content: testNote2.content
      })
      .returning()
      .execute();

    const result = await getNotes();

    expect(result).toHaveLength(2);
    
    // Verify ordering - most recent updated_at should come first
    expect(result[0].updated_at >= result[1].updated_at).toBe(true);
    
    // The second note should come first since it was created later
    expect(result[0].id).toBe(secondNote[0].id);
    expect(result[0].title).toBe(testNote2.title);
    expect(result[1].id).toBe(firstNote[0].id);
    expect(result[1].title).toBe(testNote1.title);
  });

  it('should handle notes with various content lengths', async () => {
    const shortNote = {
      title: 'Short',
      content: 'Hi'
    };

    const longNote = {
      title: 'Long Note',
      content: 'This is a very long note with lots of content that spans multiple lines and contains various types of information including special characters !@#$%^&*()_+ and numbers 123456789'
    };

    await db.insert(notesTable)
      .values([shortNote, longNote])
      .execute();

    const result = await getNotes();

    expect(result).toHaveLength(2);
    
    const shortResult = result.find(note => note.title === 'Short');
    const longResult = result.find(note => note.title === 'Long Note');

    expect(shortResult?.content).toBe('Hi');
    expect(longResult?.content).toBe(longNote.content);
  });

  it('should handle empty title and content strings', async () => {
    const emptyNote = {
      title: '',
      content: ''
    };

    await db.insert(notesTable)
      .values(emptyNote)
      .execute();

    const result = await getNotes();

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('');
    expect(result[0].content).toBe('');
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);
  });

  it('should return many notes efficiently', async () => {
    // Create multiple notes to test performance
    const manyNotes = Array.from({ length: 50 }, (_, i) => ({
      title: `Note ${i + 1}`,
      content: `Content for note number ${i + 1}`
    }));

    await db.insert(notesTable)
      .values(manyNotes)
      .execute();

    const result = await getNotes();

    expect(result).toHaveLength(50);
    
    // Verify all notes have proper structure
    result.forEach((note, index) => {
      expect(note.id).toBeDefined();
      expect(note.title).toMatch(/^Note \d+$/);
      expect(note.content).toMatch(/^Content for note number \d+$/);
      expect(note.created_at).toBeInstanceOf(Date);
      expect(note.updated_at).toBeInstanceOf(Date);
    });

    // Verify ordering (most recent updated_at first)
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].updated_at >= result[i + 1].updated_at).toBe(true);
    }
  });
});