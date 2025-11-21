import { NextRequest, NextResponse } from 'next/server';
import { importEVModels, getAllEVModelsWithVariants } from '@/actions/evModelActions';

/**
 * GET /api/ev-models
 * Get all EV models with their variants
 */
export async function GET() {
  try {
    const result = await getAllEVModelsWithVariants();
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        models: result.models,
        count: result.models?.length || 0,
      });
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/ev-models
 * Import EV models from JSON
 * 
 * Body: Array of EV model objects with variants
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    if (!Array.isArray(data)) {
      return NextResponse.json(
        { error: 'Request body must be an array of EV models' },
        { status: 400 }
      );
    }

    const result = await importEVModels(data);
    
    return NextResponse.json({
      success: true,
      message: 'EV models imported successfully',
      stats: result.stats,
      errors: result.errors,
    });
  } catch (error) {
    console.error('Import Error:', error);
    return NextResponse.json(
      { error: 'Failed to import EV models' },
      { status: 500 }
    );
  }
}
