'use server';

import { db } from '@/db';
import { trips, NewTrip } from '@/db/schema';

export async function saveTrip(data: Omit<NewTrip, 'id' | 'createdAt'>) {
  try {
    await db.insert(trips).values(data);
    return { success: true };
  } catch (error) {
    console.error('Failed to save trip:', error);
    return { success: false, error: 'Failed to save trip' };
  }
}
