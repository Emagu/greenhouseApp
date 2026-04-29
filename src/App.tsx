import { useState } from "react";
import * as schema from "../DTO/schema";
import HomeView from "./views/Home";
import GreenhouseView from "./views/Greenhouse";
import BedView from "./views/Bed";
import BatchView from "./views/Batch";
// Mock API
const api = {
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
  getOrderDetail: async (orderId: number): Promise<schema.Order> => {
    return fetch(`/api/orderDetail?orderId=${orderId}`).then(res => res.json());
  },
};

type Crumb = {
  label: string;
  onClick: () => void;
};

export default function App() {
  const [view, setView] = useState("home");
  const [breadcrumbs, setBreadcrumbs] = useState<Crumb[]>([]);

  const [greenhouses, setGreenhouses] = useState<schema.Greenhouse[]>([]);
  const [beds, setBeds] = useState<schema.Bed[]>([]);
  const [batches, setBatches] = useState<schema.Batch[]>([]);

  const [selectedGreenhouse, setSelectedGreenhouse] = useState<schema.Greenhouse | null>(null);
  const [selectedBatchDetail, setSelectedBatchDetail] = useState<schema.BatchDetail | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<schema.Order | null>(null);

  const [loading, setLoading] = useState(false);

  const goHome = () => {
    setView("home");
    setBreadcrumbs([]);
  };

  const loadGreenhouses = async () => {
    setLoading(true);
    const data = await api.getGreenhouses();
    setGreenhouses(data);
    setView("greenhouses");
    setBreadcrumbs([{ label: "溫室", onClick: loadGreenhouses }]);
    setLoading(false);
  };

  const loadBeds = async (greenhouse: schema.Greenhouse) => {
    setLoading(true);
    setSelectedGreenhouse(greenhouse);
    const data = await api.getBeds(greenhouse.id);
    setBeds(data);
    setView("beds");
    setBreadcrumbs([
      { label: "溫室", onClick: loadGreenhouses },
      { label: greenhouse.name, onClick: () => loadBeds(greenhouse) },
    ]);
    setLoading(false);
  };

  const loadBatches = async (bed: schema.Bed) => {
    setLoading(true);
    const data = await api.getBatches(bed.id);
    setBatches(data);
    setView("batches");
    setBreadcrumbs([
      { label: "溫室", onClick: loadGreenhouses },
      { label: selectedGreenhouse?.name ?? "", onClick: () => selectedGreenhouse ? loadBeds(selectedGreenhouse): goHome() },
      { label: bed.name, onClick: () => loadBatches(bed) },
    ]);
    setLoading(false);
  };

  const openBatch = async (batch: schema.Batch) => {
    setSelectedBatchDetail(await api.getBatchDetail(batch.id));
    setView("batchDetail");
  };

  const openOrderDetail = async (order_id: number) => {
    setSelectedOrder(await api.getOrderDetail(order_id));
    setView("orderDetail");
  };

  return (
    <div className="min-h-screen bg-black text-white p-3 max-w-md mx-auto pb-20">
      {/* Header */}
      <div className="text-xl font-bold mb-2 text-green-400">
        🌱 Orchid IoT Monitor
      </div>

      {/* Breadcrumb */}
      <div className="mb-3 text-sm flex flex-wrap gap-1 text-gray-400">
        <span className="text-green-400 cursor-pointer" onClick={goHome}>
          首頁
        </span>
        {breadcrumbs.map((b, i) => (
          <span key={i} className="flex items-center gap-1">
            <span>/</span>
            <span
              className="text-green-400 cursor-pointer hover:underline"
              onClick={b.onClick}
            >
              {b.label}
            </span>
          </span>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-6 text-green-400 animate-pulse">
          讀取中...
        </div>
      )}

      {/* Home */}
      {view === "home" && !loading && (
        <HomeView onPositionClick={loadGreenhouses} />  
      )}

      {/* Greenhouses */}
      {view === "greenhouses" && !loading && (
        <GreenhouseView greenhouses={greenhouses} onClick={loadBeds} />
      )}

      {/* Beds */}
      {view === "beds" && !loading && (
        <BedView beds={beds} onClick={loadBatches} />
      )}

      {/* Batches */}
      {view === "batches" && !loading && (
        <BatchView batches={batches} onSelectBatch={openBatch} />
      )}

      {/* Batch Detail */}
      {view === "batchDetail" && !loading && selectedBatchDetail && (
        <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700">
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
            <div className="text-gray-400">品種</div>
            <div>{selectedBatchDetail.varietyName}</div>
            <div className="text-gray-400">尺寸</div>
            <div className="text-green-400">{selectedBatchDetail.size}</div>
            <div className="text-gray-400">數量</div>
            <div className="text-green-400">{selectedBatchDetail.qty}</div>
          </div>
          <button
              className="mt-6 w-full p-4 bg-green-500 text-black rounded-xl text-lg font-bold active:scale-95 cursor-pointer"
              onClick={() => openOrderDetail(selectedBatchDetail.orderId)}
            >查看進貨單</button>
        </div>
      )}

      {/* order Detail */}
      {view === "orderDetail" && !loading && selectedOrder && (
        <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700">
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
            <div className="text-gray-400">客戶</div>
            <div>{selectedOrder.customerName}</div>
            <div className="text-gray-400">進貨日期</div>
            <div className="text-green-400">{selectedOrder.receivedDate}</div>
          </div>
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
            <div className="text-gray-400">品種</div>
            <div>{selectedOrder.varietyName}</div>
            <div className="text-gray-400">數量</div>
            <div className="text-green-400">{selectedOrder.quantity}</div>
          </div>
        </div>
      )}
      {/* 底部返回 */}
      {view !== "home" && !loading && (
        <div className="fixed bottom-0 left-0 right-0 p-3 bg-black border-t border-gray-800">
          <button
            className="w-full p-4 bg-gray-800 text-white rounded-xl text-lg active:scale-95 cursor-pointer"
            onClick={() => {
              const last = breadcrumbs[breadcrumbs.length - 2];
              if (last) last.onClick();
              else goHome();
            }}
          >
            ← 返回
          </button>
        </div>
      )}
    </div>
  );
}
