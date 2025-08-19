import { db } from '../db';
import { notesTable } from '../db/schema';
import { type Note } from '../schema';
import { desc } from 'drizzle-orm';

export const getNotes = async (): Promise<Note[]> => {
  try {
    // Fetch all notes ordered by updated_at descending (most recent first)
    const results = await db.select()
      .from(notesTable)
      .orderBy(desc(notesTable.updated_at))
      .execute();

    // Return notes with proper type structure
    return results.map(note => ({
      ...note,
      // Dates are already Date objects from timestamp columns
      created_at: note.created_at,
      updated_at: note.updated_at
    }));
  } catch (error) {
    console.error('Failed to fetch notes:', error);
    throw error;
  }
};