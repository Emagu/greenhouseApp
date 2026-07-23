import * as schema from "./schema";
import type {  BuildQueryResult, ExtractTablesWithRelations } from 'drizzle-orm';

// 1. 靜態提取出包含 Relations 的完整 Schema 型別
type TSchema = ExtractTablesWithRelations<typeof schema>;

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

export const BatchDetalRelationConfig = {
  with: {
    variety: true,
    plantBed: {
        with: {
            greenhouse: true
        }
    }
  },
} as const; // 必須加上 as const，型別推導才會精準


export type BatchDetalRelationsEntity = BuildQueryResult<
  TSchema, 
  TSchema['plantBatches'], // 指定是哪張表
  typeof BatchDetalRelationConfig
>;
