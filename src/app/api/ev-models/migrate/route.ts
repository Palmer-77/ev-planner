import { NextResponse } from 'next/server';
import { migrateStaticEVModels } from '@/actions/evModelActions';

/**
 * POST /api/ev-models/migrate
 * Migrate static EV models data to database
 */
export async function POST() {
  try {
    const result = await migrateStaticEVModels();
    
    return NextResponse.json({
      success: true,
      message: 'EV models migrated successfully',
      stats: {
        inserted: result.inserted,
        skipped: result.skipped,
        total: result.total,
      },
    });
  } catch (error) {
    console.error('Migration Error:', error);
    return NextResponse.json(
      { error: 'Failed to migrate EV models' },
      { status: 500 }
    );
  }
}
