import { NextResponse } from 'next/server';
import { db } from '@/db';
import { sql } from 'drizzle-orm';

/**
 * GET /api/test-db
 * Test database connection
 */
export async function GET() {
  try {
    // Test basic query
    const result = await db.execute(sql`SELECT 1 as test`);
    
    // Test ev_models table
    const modelsCount = await db.execute(sql`SELECT COUNT(*) as count FROM ev_models`);
    
    // Test ev_variants table
    const variantsCount = await db.execute(sql`SELECT COUNT(*) as count FROM ev_variants`);
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      tables: {
        ev_models: modelsCount[0] || { count: 0 },
        ev_variants: variantsCount[0] || { count: 0 },
      },
      test: result[0] || { test: 1 },
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        details: error
      },
      { status: 500 }
    );
  }
}
