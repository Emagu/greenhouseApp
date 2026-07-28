
import * as schema from "../DTO/schema";
export const API = {
  getGreenhouses: async (): Promise<schema.Greenhouse[]> => {
    return fetch("/api/greenhouses").then(res => res.json());
  },
  getBeds: async (greenhouseId: number): Promise<schema.Bed[]> => {
    return fetch(`/api/beds?greenhouseId=${greenhouseId}`).then(res => res.json());
  },
  getBatches: async (bedId: number): Promise<schema.Batch[]> => {
    return fetch(`/api/batches?bedId=${bedId}`).then(res => res.json());
  },
  getBatchDetail: async (batchId: number): Promise<schema.BatchDetail> => {
    return fetch(`/api/batchDetail?batchId=${batchId}`).then(res => res.json());
  },
  getVarieties: async (): Promise<schema.Variety[]> => {
    return fetch("/api/varieties").then(res => res.json());
  },
  getSameRootBatches: async (rootId: number, batchId: number): Promise<schema.BatchDetail[]> => {
    return fetch(`/api/sameRootBatches?rootId=${rootId}&batchId=${batchId}`).then(res => res.json());
  },
  getSameVarietyBatches: async (varietyId: number, sortByField: string, sortOrder: 'none' | 'asc' | 'desc'): Promise<schema.BatchDetail[]> => {
    return fetch(`/api/sameVarietyBatches?varietyId=${varietyId}&sortByField=${sortByField}&sortOrder=${sortOrder}`).then(res => res.json());
  }
}