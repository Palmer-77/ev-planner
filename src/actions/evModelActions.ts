'use server';

import { db } from '@/db';
import { evModels, evVariants, NewEVModel, NewEVVariant } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

interface EVModelInput {
  make: string;
  model: string;
  market?: string;
  model_year: number;
  variants: {
    variant_name: string;
    battery_capacity_gross_kwh?: number;
    battery_capacity_usable_kwh: number;
    wltp_range_km?: number;
    nedc_range_km?: number;
    cltc_range_km?: number;
    consumption_wh_per_km: number;
    max_ac_charge_kw: number;
    max_dc_charge_kw: number;
    charger_port_type: string;
  }[];
}

/**
 * Import EV models from JSON with duplicate prevention
 */
export async function importEVModels(data: EVModelInput[]) {
  let modelsInserted = 0;
  let modelsUpdated = 0;
  let variantsInserted = 0;
  let variantsUpdated = 0;
  let errors: string[] = [];

  for (const item of data) {
    try {
      // Check if model exists
      const existingModel = await db
        .select()
        .from(evModels)
        .where(
          and(
            eq(evModels.make, item.make),
            eq(evModels.model, item.model),
            eq(evModels.modelYear, item.model_year.toString())
          )
        )
        .limit(1);

      let modelId: number;

      if (existingModel.length > 0) {
        // Update existing model
        const updated = await db
          .update(evModels)
          .set({
            market: item.market || 'Thailand',
            updatedAt: new Date(),
          })
          .where(eq(evModels.id, existingModel[0].id))
          .returning();
        
        modelId = updated[0].id;
        modelsUpdated++;
      } else {
        // Insert new model
        const newModel: Omit<NewEVModel, 'id' | 'createdAt' | 'updatedAt'> = {
          make: item.make,
          model: item.model,
          market: item.market || 'Thailand',
          modelYear: item.model_year.toString(),
        };

        const inserted = await db.insert(evModels).values(newModel).returning();
        modelId = inserted[0].id;
        modelsInserted++;
      }

      // Process variants
      for (const variant of item.variants) {
        try {
          // Check if variant exists
          const existingVariant = await db
            .select()
            .from(evVariants)
            .where(
              and(
                eq(evVariants.modelId, modelId),
                eq(evVariants.variantName, variant.variant_name)
              )
            )
            .limit(1);

          const variantData: Omit<NewEVVariant, 'id' | 'createdAt' | 'updatedAt'> = {
            modelId: modelId,
            variantName: variant.variant_name,
            batteryCapacityGross: variant.battery_capacity_gross_kwh?.toString() || null,
            batteryCapacityUsable: variant.battery_capacity_usable_kwh.toString(),
            wltpRangeKm: variant.wltp_range_km?.toString() || null,
            nedcRangeKm: variant.nedc_range_km?.toString() || null,
            cltcRangeKm: variant.cltc_range_km?.toString() || null,
            consumptionWhPerKm: variant.consumption_wh_per_km.toString(),
            maxAcChargeKw: variant.max_ac_charge_kw.toString(),
            maxDcChargeKw: variant.max_dc_charge_kw.toString(),
            chargerPortType: variant.charger_port_type,
            imageUrl: null,
            isActive: '1',
          };

          if (existingVariant.length > 0) {
            // Update existing variant
            await db
              .update(evVariants)
              .set({ ...variantData, updatedAt: new Date() })
              .where(eq(evVariants.id, existingVariant[0].id));
            variantsUpdated++;
          } else {
            // Insert new variant
            await db.insert(evVariants).values(variantData);
            variantsInserted++;
          }
        } catch (error) {
          errors.push(`Failed to process variant ${variant.variant_name}: ${error}`);
        }
      }
    } catch (error) {
      errors.push(`Failed to process ${item.make} ${item.model}: ${error}`);
    }
  }

  return {
    success: true,
    stats: {
      modelsInserted,
      modelsUpdated,
      variantsInserted,
      variantsUpdated,
      errors: errors.length,
    },
    errors: errors.length > 0 ? errors : undefined,
  };
}

/**
 * Get all EV models with their variants
 */
export async function getAllEVModelsWithVariants() {
  try {
    const models = await db.select().from(evModels).orderBy(evModels.make, evModels.model);
    
    const modelsWithVariants = await Promise.all(
      models.map(async (model) => {
        const variants = await db
          .select()
          .from(evVariants)
          .where(and(
            eq(evVariants.modelId, model.id),
            eq(evVariants.isActive, '1')
          ))
          .orderBy(evVariants.variantName);
        
        return { ...model, variants };
      })
    );

    return { success: true, models: modelsWithVariants };
  } catch (error) {
    console.error('Failed to get EV models:', error);
    return { success: false, error: 'Failed to fetch EV models' };
  }
}

/**
 * Get single variant by ID
 */
export async function getVariantById(variantId: number) {
  try {
    const variant = await db
      .select()
      .from(evVariants)
      .where(eq(evVariants.id, variantId.toString()))
      .limit(1);
    
    if (variant.length === 0) {
      return { success: false, error: 'Variant not found' };
    }

    const model = await db
      .select()
      .from(evModels)
      .where(eq(evModels.id, variant[0].modelId))
      .limit(1);

    return { 
      success: true, 
      variant: variant[0],
      model: model[0] 
    };
  } catch (error) {
    console.error('Failed to get variant:', error);
    return { success: false, error: 'Failed to fetch variant' };
  }
}
