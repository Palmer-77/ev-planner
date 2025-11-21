import { NextResponse } from 'next/server';
import { db } from '@/db';
import { sql } from 'drizzle-orm';

/**
 * POST /api/ev-models/recreate-schema
 * Drop and recreate EV models schema
 * WARNING: This will delete all existing EV model data!
 */
export async function POST() {
  try {
    // Drop old tables
    await db.execute(sql`DROP TABLE IF EXISTS ev_variants CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS ev_models CASCADE`);

    // Create ev_models table
    await db.execute(sql`
      CREATE TABLE ev_models (
        id SERIAL PRIMARY KEY,
        make TEXT NOT NULL,
        model TEXT NOT NULL,
        market TEXT DEFAULT 'Thailand',
        model_year NUMERIC NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);

    await db.execute(sql`
      CREATE UNIQUE INDEX make_model_year_idx ON ev_models(make, model, model_year)
    `);

    // Create ev_variants table
    await db.execute(sql`
      CREATE TABLE ev_variants (
        id SERIAL PRIMARY KEY,
        model_id NUMERIC NOT NULL REFERENCES ev_models(id) ON DELETE CASCADE,
        variant_name TEXT NOT NULL,
        battery_capacity_gross_kwh NUMERIC,
        battery_capacity_usable_kwh NUMERIC NOT NULL,
        wltp_range_km NUMERIC,
        nedc_range_km NUMERIC,
        cltc_range_km NUMERIC,
        consumption_wh_per_km NUMERIC NOT NULL,
        max_ac_charge_kw NUMERIC NOT NULL,
        max_dc_charge_kw NUMERIC NOT NULL,
        charger_port_type TEXT NOT NULL,
        image_url TEXT,
        is_active NUMERIC DEFAULT 1 NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);

    await db.execute(sql`
      CREATE UNIQUE INDEX model_variant_idx ON ev_variants(model_id, variant_name)
    `);

    return NextResponse.json({
      success: true,
      message: 'Schema recreated successfully',
    });
  } catch (error) {
    console.error('Schema recreation error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to recreate schema' 
      },
      { status: 500 }
    );
  }
}
