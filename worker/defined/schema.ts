import { sqliteTable, integer, text, index } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// 1. 品種表 (Varieties)
export const varieties = sqliteTable('Varieties', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
});

// 2. 溫室 (Greenhouses)
export const greenhouses = sqliteTable('Greenhouses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
});

// 3. 植床 (PlantBeds)
export const plantBeds = sqliteTable('PlantBeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  greenhouseId: integer('greenhouse_id')
    .notNull()
    .references(() => greenhouses.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
});

// 4. 進貨單 (Invoices)
export const invoices = sqliteTable('Invoices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerName: text('customer_name').notNull(),
  varietyId: integer('variety_id')
    .notNull()
    .references(() => varieties.id),
  quantity: integer('quantity').notNull().default(0),
  receivedDate: text('received_date').notNull(),
}, (table) => ({
  varietyIdx: index('idx_invoices_variety_id').on(table.varietyId),
}));

// 5. 植株批次 (PlantBatches)
export const plantBatches = sqliteTable('PlantBatches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  plantBedId: integer('plant_bed_id')
    .notNull()
    .references(() => plantBeds.id),
  bedOrder: integer('bed_order'),
  invoiceId: integer('invoice_id')
    .notNull()
    .references(() => invoices.id),
  varietyId: integer('variety_id')
    .notNull()
    .references(() => varieties.id),
  
  currentQuantity: integer('current_quantity').notNull().default(0),
  
  flaskExitDate: text('flask_exit_date'),
  flaskExitQuantity: integer('flask_exit_quantity').default(0),
  
  replant1Date: text('replant_1_date'),
  replant1Quantity: integer('replant_1_quantity').default(0),
  
  replant2Date: text('replant_2_date'),
  replant2Quantity: integer('replant_2_quantity').default(0),
  
  lastInventoryTime: text('last_inventory_time').default('CURRENT_TIMESTAMP'),
}, (table) => ({
  varietyIdx: index('idx_plantbatches_variety_id').on(table.varietyId),
}));

// --- 定義 Drizzle 關聯 (Relations) ---
// 這讓你在 query 時可以使用 .with 語法

export const plantBatchesRelations = relations(plantBatches, ({ one }) => ({
  variety: one(varieties, {
    fields: [plantBatches.varietyId],
    references: [varieties.id],
  }),
  bed: one(plantBeds, {
    fields: [plantBatches.plantBedId],
    references: [plantBeds.id],
  }),
  invoice: one(invoices, {
    fields: [plantBatches.invoiceId],
    references: [invoices.id],
  }),
}));

export const plantBedsRelations = relations(plantBeds, ({ one }) => ({
  greenhouse: one(greenhouses, {
    fields: [plantBeds.greenhouseId],
    references: [greenhouses.id],
  }),
}));
