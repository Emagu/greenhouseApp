import * as schema from "./schema";
import * as DTO from "../../DTO/schema";
import { 
    type tBatchWithVarietyName, 
    type tBatchDetail, 
    type tInvoicesWithVarietyName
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
      size: "TODO",
      qty: entity.qty
    };
  }
}

class BatchMapper extends BaseMapper<tBatchDetail, DTO.BatchDetail> {
  toDto(entity: tBatchDetail): DTO.BatchDetail {
    return {
        id: entity.id,
        varietyName: entity.varietyName,
        size: "TODO",
        qty: entity.qty,
        orderId: entity.orderId,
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

class OrderMapper extends BaseMapper<tInvoicesWithVarietyName, DTO.Order> {
  toDto(entity: tInvoicesWithVarietyName): DTO.Order {
    return {    
        id: entity.id,
        customerName: entity.customerName,
        varietyName: entity.varietyName,
        quantity: entity.quantity,
        receivedDate: entity.receivedDate
    };
  }
}

export const Greenhouse = new GreenhouseMapper();
export const Bed = new BedMapper();
export const Batch = new BatchWithVarietyNameMapper();
export const BatchDetail = new BatchMapper();
export const Order = new OrderMapper();