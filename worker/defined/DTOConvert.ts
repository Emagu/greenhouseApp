import * as schema from "./schema";
import * as DTO from "../../DTO/schema";
import { 
    type tBatchWithVarietyName, 
    type BatchDetalRelationsEntity
} from "./joinEnitiy";
abstract class BaseMapper<E, D> {
  // 強制子類別必須實作單一轉換邏輯
  abstract toDto(entity: E): D;

  // 在基底直接提供「列表轉換」的通用功能
  toDtoList(entities: E[]): D[] {
    return entities.map(entity => this.toDto(entity));
  }
}

class GreenhouseMapper extends BaseMapper<typeof schema.greenhouses.$inferSelect, DTO.Greenhouse> {
  toDto(entity: typeof schema.greenhouses.$inferSelect): DTO.Greenhouse {
    return {
      id: entity.id,
      name: entity.name,
    };
  }
}

class BedMapper extends BaseMapper<typeof schema.plantBeds.$inferSelect, DTO.Bed> {
  toDto(entity: typeof schema.plantBeds.$inferSelect): DTO.Bed {
    return {
      id: entity.id,
      name: entity.name,
    };
  }
}

class BatchWithVarietyNameMapper extends BaseMapper<tBatchWithVarietyName, DTO.Batch> {
  toDto(entity: tBatchWithVarietyName): DTO.Batch {
    return {
      id: entity.id,
      varietyName: entity.varietyName,
      size: entity.size ?? "",
      qty: entity.qty
    };
  }
}

class BatchDetailMapper extends BaseMapper<BatchDetalRelationsEntity, DTO.BatchDetail> {
  toDto(entity: BatchDetalRelationsEntity): DTO.BatchDetail {
    return {
        id: entity.id,
        isNode: entity.isNode,
        rootId: entity.rootId,
        varietyName: entity.variety.name,
        greenhouseName: entity.plantBed.greenhouse.name,
        bedName: entity.plantBed.name,
        size: entity.size ?? "",
        qty: entity.currentQuantity,
        receivingDate: entity.receivingDate,
        receivingQuantity: entity.receivingCount,
        lastInventoryTime: entity.lastInventoryTime,
        flaskExitDate: entity.flaskExitDate,
        flaskExitQuantity: entity.flaskExitQuantity,
        replant1Date: entity.replant1Date,
        replant1Quantity: entity.replant1Quantity,
        replant2Date: entity.replant2Date,
        replant2Quantity: entity.replant2Quantity 
    };
  }
}

class VarietyMapper extends BaseMapper<typeof schema.varieties.$inferSelect, DTO.Variety> {
  toDto(entity: typeof schema.varieties.$inferSelect): DTO.Variety {
    return {
      id: entity.id,
      name: entity.name,
    };
  } 
}

export const Greenhouse = new GreenhouseMapper();
export const Bed = new BedMapper();
export const Batch = new BatchWithVarietyNameMapper();
export const BatchDetail = new BatchDetailMapper();
export const Variety = new VarietyMapper(); 