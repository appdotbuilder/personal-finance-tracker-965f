import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { notesTable } from '../db/schema';
import { type UpdateNoteInput, type CreateNoteInput } from '../schema';
import { updateNote } from '../handlers/update_note';
import { eq } from 'drizzle-orm';

// Helper function to create a test note
async function createTestNote(input: CreateNoteInput) {
  const result = await db.insert(notesTable)
    .values({
      title: input.title,
      content: input.content
    })
    .returning()
    .execute();
  
  return result[0];
}

describe('updateNote', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update note title only', async () => {
    // Create a test note
    const testNote = await createTestNote({
      title: 'Original Title',
      content: 'Original Content'
    });

    const updateInput: UpdateNoteInput = {
      id: testNote.id,
      title: 'Updated Title'
    };

    const result = await updateNote(updateInput);

    // Verify the updated fields
    expect(result.id).toEqual(testNote.id);
    expect(result.title).toEqual('Updated Title');
    expect(result.content).toEqual('Original Content'); // Should remain unchanged
    expect(result.created_at).toEqual(testNote.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(testNote.updated_at.getTime());
  });

  it('should update note content only', async () => {
    // Create a test note
    const testNote = await createTestNote({
      title: 'Original Title',
      content: 'Original Content'
    });

    const updateInput: UpdateNoteInput = {
      id: testNote.id,
      content: 'Updated Content'
    };

    const result = await updateNote(updateInput);

    // Verify the updated fields
    expect(result.id).toEqual(testNote.id);
    expect(result.title).toEqual('Original Title'); // Should remain unchanged
    expect(result.content).toEqual('Updated Content');
    expect(result.created_at).toEqual(testNote.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(testNote.updated_at.getTime());
  });

  it('should update both title and content', async () => {
    // Create a test note
    const testNote = await createTestNote({
      title: 'Original Title',
      content: 'Original Content'
    });

    const updateInput: UpdateNoteInput = {
      id: testNote.id,
      title: 'Updated Title',
      content: 'Updated Content'
    };

    const result = await updateNote(updateInput);

    // Verify the updated fields
    expect(result.id).toEqual(testNote.id);
    expect(result.title).toEqual('Updated Title');
    expect(result.content).toEqual('Updated Content');
    expect(result.created_at).toEqual(testNote.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(testNote.updated_at.getTime());
  });

  it('should save changes to database', async () => {
    // Create a test note
    const testNote = await createTestNote({
      title: 'Original Title',
      content: 'Original Content'
    });

    const updateInput: UpdateNoteInput = {
      id: testNote.id,
      title: 'Database Updated Title',
      content: 'Database Updated Content'
    };

    await updateNote(updateInput);

    // Query the database directly to verify changes
    const updatedNotes = await db.select()
      .from(notesTable)
      .where(eq(notesTable.id, testNote.id))
      .execute();

    expect(updatedNotes).toHaveLength(1);
    expect(updatedNotes[0].title).toEqual('Database Updated Title');
    expect(updatedNotes[0].content).toEqual('Database Updated Content');
    expect(updatedNotes[0].updated_at).toBeInstanceOf(Date);
    expect(updatedNotes[0].updated_at.getTime()).toBeGreaterThan(testNote.updated_at.getTime());
  });

  it('should handle empty string updates', async () => {
    // Create a test note
    const testNote = await createTestNote({
      title: 'Original Title',
      content: 'Original Content'
    });

    const updateInput: UpdateNoteInput = {
      id: testNote.id,
      title: '',
      content: ''
    };

    const result = await updateNote(updateInput);

    // Verify empty strings are allowed
    expect(result.title).toEqual('');
    expect(result.content).toEqual('');
    expect(result.id).toEqual(testNote.id);
  });

  it('should throw error for non-existent note', async () => {
    const updateInput: UpdateNoteInput = {
      id: 99999, // Non-existent ID
      title: 'Should Not Work'
    };

    await expect(updateNote(updateInput)).rejects.toThrow(/Note with id 99999 not found/i);
  });

  it('should update only updated_at when no title or content provided', async () => {
    // Create a test note
    const testNote = await createTestNote({
      title: 'Original Title',
      content: 'Original Content'
    });

    const updateInput: UpdateNoteInput = {
      id: testNote.id
      // No title or content provided
    };

    const result = await updateNote(updateInput);

    // Verify nothing changed except updated_at
    expect(result.id).toEqual(testNote.id);
    expect(result.title).toEqual('Original Title');
    expect(result.content).toEqual('Original Content');
    expect(result.created_at).toEqual(testNote.created_at);
    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(testNote.updated_at.getTime());
  });

  it('should handle multiple notes with different updates', async () => {
    // Create multiple test notes
    const note1 = await createTestNote({
      title: 'Note 1 Title',
      content: 'Note 1 Content'
    });

    const note2 = await createTestNote({
      title: 'Note 2 Title',
      content: 'Note 2 Content'
    });

    // Update first note
    await updateNote({
      id: note1.id,
      title: 'Updated Note 1 Title'
    });

    // Update second note
    await updateNote({
      id: note2.id,
      content: 'Updated Note 2 Content'
    });

    // Verify both notes were updated correctly
    const notes = await db.select()
      .from(notesTable)
      .execute();

    const updatedNote1 = notes.find(n => n.id === note1.id);
    const updatedNote2 = notes.find(n => n.id === note2.id);

    expect(updatedNote1?.title).toEqual('Updated Note 1 Title');
    expect(updatedNote1?.content).toEqual('Note 1 Content'); // Unchanged

    expect(updatedNote2?.title).toEqual('Note 2 Title'); // Unchanged
    expect(updatedNote2?.content).toEqual('Updated Note 2 Content');
  });
});