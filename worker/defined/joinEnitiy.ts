import * as schema from "./schema";

export type tBatchWithVarietyName = {
    id: typeof schema.plantBatches.$inferSelect.id;
    size: typeof schema.plantBatches.$inferSelect.size;
    varietyName: typeof schema.varieties.$inferSelect.name;
    qty: typeof schema.plantBatches.$inferSelect.currentQuantity;
};
export const BatchListFields = {
    id: schema.plantBatches.id,
    varietyName: schema.varieties.name,
    size: schema.plantBatches.size,
    qty: schema.plantBatches.currentQuantity
};

export type tBatchDetail = {
    id: typeof schema.plantBatches.$inferSelect.id;
    size: typeof schema.plantBatches.$inferSelect.size;
    varietyName: typeof schema.varieties.$inferSelect.name;
    qty: typeof schema.plantBatches.$inferSelect.currentQuantity;
    lastInventoryTime: typeof schema.plantBatches.$inferSelect.lastInventoryTime;
    flaskExitDate: typeof schema.plantBatches.$inferSelect.flaskExitDate;
    flaskExitQuantity: typeof schema.plantBatches.$inferSelect.flaskExitQuantity;
    replant1Date: typeof schema.plantBatches.$inferSelect.replant1Date;
    replant1Quantity: typeof schema.plantBatches.$inferSelect.replant1Quantity;
    replant2Date: typeof schema.plantBatches.$inferSelect.replant2Date;
    replant2Quantity: typeof schema.plantBatches.$inferSelect.replant2Quantity;   
};

export const BatchDetailFields = {
    id: schema.plantBatches.id,
    varietyName: schema.varieties.name,
    size: schema.plantBatches.size,
    qty: schema.plantBatches.currentQuantity,
    lastInventoryTime: schema.plantBatches.lastInventoryTime,
    flaskExitDate: schema.plantBatches.flaskExitDate,
    flaskExitQuantity: schema.plantBatches.flaskExitQuantity,
    replant1Date: schema.plantBatches.replant1Date,
    replant1Quantity: schema.plantBatches.replant1Quantity,
    replant2Date: schema.plantBatches.replant2Date,
    replant2Quantity: schema.plantBatches.replant2Quantity
};