import { db } from '../db';
import { notesTable } from '../db/schema';
import { type UpdateNoteInput, type Note } from '../schema';
import { eq } from 'drizzle-orm';

export async function updateNote(input: UpdateNoteInput): Promise<Note> {
  try {
    // First, check if the note exists
    const existingNote = await db.select()
      .from(notesTable)
      .where(eq(notesTable.id, input.id))
      .execute();

    if (existingNote.length === 0) {
      throw new Error(`Note with id ${input.id} not found`);
    }

    // Prepare update values - only include fields that were provided
    const updateValues: any = {
      updated_at: new Date()
    };

    if (input.title !== undefined) {
      updateValues.title = input.title;
    }

    if (input.content !== undefined) {
      updateValues.content = input.content;
    }

    // Perform the update
    const result = await db.update(notesTable)
      .set(updateValues)
      .where(eq(notesTable.id, input.id))
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Note update failed:', error);
    throw error;
  }
}