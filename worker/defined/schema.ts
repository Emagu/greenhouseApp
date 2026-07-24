import { sql } from "drizzle-orm";
import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// 2. 溫室 (Greenhouses)
export const greenhouses = sqliteTable("Greenhouses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
});

// 1. 品種表 (Varieties)
export const varieties = sqliteTable("Varieties", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

// 3. 植床 (PlantBeds)
export const plantBeds = sqliteTable("PlantBeds", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  greenhouseId: integer("greenhouse_id")
    .notNull()
    .references(() => greenhouses.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
});

// 5. 植株批次 (PlantBatches)
export const plantBatches = sqliteTable("PlantBatches", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  plantBedId: integer("plant_bed_id")
    .notNull()
    .references(() => plantBeds.id),
  bedOrder: integer("bed_order"),
  rootId: integer("root_id").notNull(),
  isNode: integer("is_node", { mode: "boolean" }).notNull().default(true),
  varietyId: integer("variety_id")
    .notNull()
    .references(() => varieties.id),
  currentQuantity: integer("current_quantity").notNull().default(0),
  flaskExitDate: text("flask_exit_date"), // SQLite 通常用 text 儲存 ISO 日期字串
  flaskExitQuantity: integer("flask_exit_quantity").default(0),
  replant1Date: text("replant_1_date"),
  replant1Quantity: integer("replant_1_quantity").default(0),
  replant2Date: text("replant_2_date"),
  replant2Quantity: integer("replant_2_quantity").default(0),
  lastInventoryTime: text("last_inventory_time").default(sql`(CURRENT_TIMESTAMP)`),
  receivingDate: text("receivingDate"),
  receivingCount: integer("receiving_count").notNull().default(0),
  size: text("size"),
  progressType: text("progress_type").notNull().default(""),
});

// ==========================================
// Relations 關聯宣告
// ==========================================

// 溫室關聯：一個溫室有多個植床
export const greenhousesRelations = relations(greenhouses, ({ many }) => ({
  plantBeds: many(plantBeds),
}));

// 品種關聯：一個品種可以對應多個植株批次
export const varietiesRelations = relations(varieties, ({ many }) => ({
  plantBatches: many(plantBatches),
}));

// 植床關聯
export const plantBedsRelations = relations(plantBeds, ({ one, many }) => ({
  // 屬於一個溫室
  greenhouse: one(greenhouses, {
    fields: [plantBeds.greenhouseId],
    references: [greenhouses.id],
  }),
  // 擁有多個植株批次
  plantBatches: many(plantBatches),
}));

// 植株批次關聯
export const plantBatchesRelations = relations(plantBatches, ({ one }) => ({
  // 屬於一個植床
  plantBed: one(plantBeds, {
    fields: [plantBatches.plantBedId],
    references: [plantBeds.id],
  }),
  // 屬於一個品種
  variety: one(varieties, {
    fields: [plantBatches.varietyId],
    references: [varieties.id],
  }),
}));
