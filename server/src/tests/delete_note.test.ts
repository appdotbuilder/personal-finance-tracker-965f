import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { notesTable } from '../db/schema';
import { type CreateNoteInput } from '../schema';
import { deleteNote } from '../handlers/delete_note';
import { eq } from 'drizzle-orm';

// Test input for creating notes
const testInput: CreateNoteInput = {
  title: 'Test Note',
  content: 'This is a test note for deletion testing'
};

describe('deleteNote', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should successfully delete an existing note', async () => {
    // Create a note to delete
    const createdNotes = await db.insert(notesTable)
      .values({
        title: testInput.title,
        content: testInput.content
      })
      .returning()
      .execute();

    const noteId = createdNotes[0].id;

    // Delete the note
    const result = await deleteNote(noteId);

    // Verify deletion was successful
    expect(result.success).toBe(true);

    // Verify note no longer exists in database
    const remainingNotes = await db.select()
      .from(notesTable)
      .where(eq(notesTable.id, noteId))
      .execute();

    expect(remainingNotes).toHaveLength(0);
  });

  it('should return false when trying to delete non-existent note', async () => {
    // Try to delete a note that doesn't exist
    const nonExistentId = 99999;
    const result = await deleteNote(nonExistentId);

    // Should return success: false
    expect(result.success).toBe(false);
  });

  it('should not affect other notes when deleting specific note', async () => {
    // Create multiple notes
    const note1 = await db.insert(notesTable)
      .values({
        title: 'Note 1',
        content: 'Content 1'
      })
      .returning()
      .execute();

    const note2 = await db.insert(notesTable)
      .values({
        title: 'Note 2', 
        content: 'Content 2'
      })
      .returning()
      .execute();

    const note3 = await db.insert(notesTable)
      .values({
        title: 'Note 3',
        content: 'Content 3'
      })
      .returning()
      .execute();

    // Delete only the middle note
    const result = await deleteNote(note2[0].id);

    expect(result.success).toBe(true);

    // Verify only the correct note was deleted
    const remainingNotes = await db.select()
      .from(notesTable)
      .execute();

    expect(remainingNotes).toHaveLength(2);
    
    const remainingIds = remainingNotes.map(note => note.id);
    expect(remainingIds).toContain(note1[0].id);
    expect(remainingIds).toContain(note3[0].id);
    expect(remainingIds).not.toContain(note2[0].id);
  });

  it('should handle deletion with zero ID', async () => {
    // Try to delete with ID 0
    const result = await deleteNote(0);

    // Should return success: false since no note has ID 0
    expect(result.success).toBe(false);
  });

  it('should handle deletion with negative ID', async () => {
    // Try to delete with negative ID
    const result = await deleteNote(-1);

    // Should return success: false since no note has negative ID
    expect(result.success).toBe(false);
  });
});