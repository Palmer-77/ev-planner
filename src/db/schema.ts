import { pgTable, serial, integer, text, numeric, timestamp, jsonb, uniqueIndex } from 'drizzle-orm/pg-core';

export const trips = pgTable('trips', {
  id: serial('id').primaryKey(),
  startLocation: text('start_location').notNull(),
  endLocation: text('end_location').notNull(),
  distanceKm: numeric('distance_km').notNull(),
  carModel: text('car_model').notNull(),
  energyUsedKwh: numeric('energy_used_kwh').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const chargingStations = pgTable('charging_stations', {
  id: serial('id').primaryKey(),
  stationId: text('station_id').notNull().unique(), // External API ID for duplicate prevention
  name: text('name').notNull(),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  zip: text('zip'),
  country: text('country'),
  latitude: numeric('latitude').notNull(),
  longitude: numeric('longitude').notNull(),
  accessType: text('access_type'), // public, private, etc.
  evNetwork: text('ev_network'), // Tesla, ChargePoint, etc.
  connectorTypes: jsonb('connector_types'), // Array of connector types
  ownerType: text('owner_type'),
  rawData: jsonb('raw_data'), // Store full API response for future reference
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    stationIdIdx: uniqueIndex('station_id_idx').on(table.stationId),
  };
});

export type Trip = typeof trips.$inferSelect;
export type NewTrip = typeof trips.$inferInsert;

export type ChargingStation = typeof chargingStations.$inferSelect;
export type NewChargingStation = typeof chargingStations.$inferInsert;

// EV Models with Variants Support
export const evModels = pgTable('ev_models', {
  id: serial('id').primaryKey(),
  make: text('make').notNull(), // BYD, Tesla, MG, etc.
  model: text('model').notNull(), // ATTO 3, Model 3, etc.
  market: text('market').default('Thailand'),
  modelYear: numeric('model_year').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    makeModelYearIdx: uniqueIndex('make_model_year_idx').on(table.make, table.model, table.modelYear),
  };
});

export const evVariants = pgTable('ev_variants', {
  id: serial('id').primaryKey(),
  modelId: integer('model_id').notNull().references(() => evModels.id, { onDelete: 'cascade' }),
  variantName: text('variant_name').notNull(), // "Dynamic / Standard Range MY24"
  batteryCapacityGross: numeric('battery_capacity_gross_kwh'),
  batteryCapacityUsable: numeric('battery_capacity_usable_kwh').notNull(),
  wltpRangeKm: numeric('wltp_range_km'),
  nedcRangeKm: numeric('nedc_range_km'),
  cltcRangeKm: numeric('cltc_range_km'),
  consumptionWhPerKm: numeric('consumption_wh_per_km').notNull(),
  maxAcChargeKw: numeric('max_ac_charge_kw').notNull(),
  maxDcChargeKw: numeric('max_dc_charge_kw').notNull(),
  chargerPortType: text('charger_port_type').notNull(), // CCS2, CHAdeMO
  imageUrl: text('image_url'),
  isActive: numeric('is_active').default('1').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    modelVariantIdx: uniqueIndex('model_variant_idx').on(table.modelId, table.variantName),
  };
});

export type EVModel = typeof evModels.$inferSelect;
export type NewEVModel = typeof evModels.$inferInsert;
export type EVVariant = typeof evVariants.$inferSelect;
export type NewEVVariant = typeof evVariants.$inferInsert;
