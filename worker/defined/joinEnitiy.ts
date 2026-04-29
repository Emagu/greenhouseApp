import * as schema from "./schema";

export type tBatchWithVarietyName = {
    id: typeof schema.plantBatches.$inferSelect.id;
    varietyName: typeof schema.varieties.$inferSelect.name;
    qty: typeof schema.plantBatches.$inferSelect.currentQuantity;
};
export const BatchListFields = {
    id: schema.plantBatches.id,
    varietyName: schema.varieties.name,
    qty: schema.plantBatches.currentQuantity
};

export type tBatchDetail = {
    id: typeof schema.plantBatches.$inferSelect.id;
    varietyName: typeof schema.varieties.$inferSelect.name;
    qty: typeof schema.plantBatches.$inferSelect.currentQuantity;
    orderId: typeof schema.plantBatches.$inferSelect.invoiceId;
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
    qty: schema.plantBatches.currentQuantity,
    orderId: schema.plantBatches.invoiceId,
    lastInventoryTime: schema.plantBatches.lastInventoryTime,
    flaskExitDate: schema.plantBatches.flaskExitDate,
    flaskExitQuantity: schema.plantBatches.flaskExitQuantity,
    replant1Date: schema.plantBatches.replant1Date,
    replant1Quantity: schema.plantBatches.replant1Quantity,
    replant2Date: schema.plantBatches.replant2Date,
    replant2Quantity: schema.plantBatches.replant2Quantity
};

export type tInvoicesWithVarietyName = {
    id: typeof schema.invoices.$inferSelect.id;
    varietyName: typeof schema.varieties.$inferSelect.name;
    customerName: typeof schema.invoices.$inferSelect.customerName;
    quantity: typeof schema.invoices.$inferSelect.quantity;
    receivedDate: typeof schema.invoices.$inferSelect.receivedDate;
};
export const InvoicesWithVarietyNameFields = {
    id: schema.invoices.id,
    varietyName: schema.varieties.name,
    customerName: schema.invoices.customerName,
    quantity: schema.invoices.quantity,
    receivedDate: schema.invoices.receivedDate
};