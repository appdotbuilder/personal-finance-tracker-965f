import { db } from '../db';
import { notesTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export const deleteNote = async (id: number): Promise<{ success: boolean }> => {
  try {
    // Delete the note by ID
    const result = await db.delete(notesTable)
      .where(eq(notesTable.id, id))
      .execute();

    // Check if any rows were affected (note was found and deleted)
    const success = (result.rowCount ?? 0) > 0;
    
    return { success };
  } catch (error) {
    console.error('Note deletion failed:', error);
    throw error;
  }
};