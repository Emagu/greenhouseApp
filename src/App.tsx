import { useState } from "react";
import * as schema from "../DTO/schema";
import HomeView from "./views/Home";
import GreenhouseView from "./views/Greenhouse";
import BedView from "./views/Bed";
import BatchView from "./views/Batch";
import CreateView from "./views/Create";
import SpliteView from "./views/Splite";
import DetailView from "./views/Detail";
import VarietiesView from "./views/Variety";
import AddVarietyView from "./views/AddVariety";
import VarietyView from "./views/VarietyDetail";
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
  getVarieties: async (): Promise<schema.Variety[]> => {
    return fetch("/api/varieties").then(res => res.json());
  },
  getSameRootBatches: async (rootId: number, batchId: number): Promise<schema.BatchDetail[]> => {
    return fetch(`/api/sameRootBatches?rootId=${rootId}&batchId=${batchId}`).then(res => res.json());
  },
  getSameVarietyBatches: async (varietyId: number): Promise<schema.BatchDetail[]> => {
    return fetch(`/api/sameVarietyBatches?varietyId=${varietyId}`).then(res => res.json());
  }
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
  const [varieties, setVarieties] = useState<schema.Variety[]>([]);

  const [selectedGreenhouse, setSelectedGreenhouse] = useState<schema.Greenhouse | null>(null);
  const [selectedBed, setSelectedBed] = useState<schema.Bed | null>(null);
  const [selectedBatchDetail, setSelectedBatchDetail] = useState<schema.BatchDetail | null>(null);
  const [selectedBatchs, setSelectedBatchs] = useState<schema.BatchDetail[]>([]);
  const [selectedVarity, setSelectedVarity] = useState<schema.Variety | null>(null);
  const [selectedDetailFromVariety, setselectedDetailFromVariety] = useState<boolean>(false);

  const [loading, setLoading] = useState(false);

  const goHome = () => {
    setView("home");
    setBreadcrumbs([]);
  };

  const goBack = () => {
    const last = breadcrumbs[breadcrumbs.length - 2];
    if (last) last.onClick();
    else goHome();
  };

  const loadGreenhouses = async () => {
    setLoading(true);
    const data = await api.getGreenhouses();
    setGreenhouses(data);
    setView("greenhouses");
    setBreadcrumbs([{ label: "溫室", onClick: loadGreenhouses }]);
    setLoading(false);
  };

  const loadVarieties = async () => {
    setLoading(true);

    const varieties = await api.getVarieties();
    setVarieties(varieties);

    setView("varieties");
    setBreadcrumbs([{ label: "品種列表", onClick: loadVarieties }]);
    setLoading(false);
  };

  const loadAddVariety = async () => {
    setLoading(true);

    setView("addVariety");
    setBreadcrumbs([{ label: "品種列表", onClick: loadVarieties },
                    { label: "新增品種", onClick: loadAddVariety }]);
    setLoading(false);
  };

  const loadVariety = async (variety: schema.Variety) => {
    setLoading(true);
    
    setSelectedVarity(variety);
    setSelectedBatchs(await api.getSameVarietyBatches(variety.id));

    setBreadcrumbs([{ label: "品種列表", onClick: loadVarieties },
                    { label: selectedVarity?.name ?? "", onClick: () => selectedVarity ? loadVariety(selectedVarity): goHome() }]);
    
    setView("varietyDetail");
    setLoading(false);
  };

  const loadCreate = async () => {
    setLoading(true);

    const varieties = await api.getVarieties();
    setVarieties(varieties);

    const greenhouses = await api.getGreenhouses();
    setGreenhouses(greenhouses);

    setView("create");
    setBreadcrumbs([{ label: "進貨", onClick: loadCreate }]);
    setLoading(false);
  };

  const loadSplit = async () => {
    setLoading(true);

    const greenhouses = await api.getGreenhouses();
    setGreenhouses(greenhouses);

    setView("split");
    setBreadcrumbs([
      { label: "溫室", onClick: loadGreenhouses },
      { label: selectedGreenhouse?.name ?? "", onClick: () => selectedGreenhouse ? loadBeds(selectedGreenhouse): goHome() },
      { label: selectedBed?.name ?? "", onClick: () => selectedBed ? loadBatches(selectedBed): goHome() },
      { label: selectedBatchDetail?.varietyName ?? "", onClick: () => selectedBatchDetail ? openBatch(selectedBatchDetail, false): goHome() },]);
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
    setSelectedBed(bed);
    setBatches(data);
    setView("batches");
    setBreadcrumbs([
      { label: "溫室", onClick: loadGreenhouses },
      { label: selectedGreenhouse?.name ?? "", onClick: () => selectedGreenhouse ? loadBeds(selectedGreenhouse): goHome() },
      { label: bed.name, onClick: () => loadBatches(bed) },
    ]);
    setLoading(false);
  };

  const openBatch = async (batch: schema.Batch, isFromVariety: boolean) => {
    setLoading(true);
    const batchDetail = await api.getBatchDetail(batch.id);
    setSelectedBatchDetail(batchDetail);
    setSelectedBatchs(await api.getSameRootBatches(batchDetail.rootId, batchDetail.id));
    setselectedDetailFromVariety(isFromVariety);
    if(isFromVariety)
    {
      setBreadcrumbs([{ label: "品種列表", onClick: loadVarieties },
                      { label: selectedVarity?.name ?? "", onClick: () => selectedVarity ? loadVariety(selectedVarity): goHome() },
                      { label: "相關批次", onClick: () => selectedBatchDetail ? openBatch(selectedBatchDetail, true): goHome()}
                  ]);
    }
    else
    {
      setBreadcrumbs([
      { label: "溫室", onClick: loadGreenhouses },
      { label: selectedGreenhouse?.name ?? batchDetail.greenhouseName, onClick: () => selectedGreenhouse ? loadBeds(selectedGreenhouse): goHome() },
      { label: selectedBed?.name ?? batchDetail.bedName, onClick: () => selectedBed ? loadBatches(selectedBed): goHome() },
      { label: batch?.varietyName ?? "", onClick: () => selectedBatchDetail ? openBatch(selectedBatchDetail, false): goHome() }]);
    }
    setView("batchDetail");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white p-3 w-full pb-20">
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
        <HomeView onPositionClick={loadGreenhouses} onCreateClick={loadCreate} onVarietiesClick={loadVarieties} />  
      )}

      {/* Greenhouses */}
      {view === "greenhouses" && !loading && (
        <GreenhouseView greenhouses={greenhouses} onClick={loadBeds} />
      )}

      {/* varieties */}
      {view === "varieties" && !loading && (
        <VarietiesView varieties={varieties} onClick={loadVariety} onCreate={loadAddVariety} />
      )}

      {/* addVariety */}
      {view === "addVariety" && !loading && (
        <AddVarietyView isLoading={loading} setLoading={setLoading} />
      )}
      
      {/* VarietyDetail */}
      {view === "varietyDetail" && !loading && selectedVarity && (
        <VarietyView onSearch={openBatch} selectedVarietyDetail={selectedVarity} Batches={selectedBatchs} />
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
        <DetailView 
          onClick={loadSplit} 
          onSearch={openBatch} 
          selectedBatchDetail={selectedBatchDetail} 
          sameRootBatches={selectedBatchs} 
          isFromVariety={selectedDetailFromVariety} />
      )}

      {/* Create */}
      {view === "create" && (
        <CreateView varietyOptions={varieties} greenhouseOptions={greenhouses} isLoading={loading} setLoading={setLoading} />
      )}

      {/* Split */}
      {view === "split" && selectedBatchDetail && (
        <SpliteView data={selectedBatchDetail} greenhouseOptions={greenhouses} isLoading={loading} setLoading={setLoading} goBack={goBack} />
      )}

      {/* 底部返回 */}
      {view !== "home" && !loading && (
        <div className="fixed bottom-0 left-0 right-0 p-3 bg-black border-t border-gray-800">
          <button
            className="w-full p-4 bg-gray-800 text-white rounded-xl text-lg active:scale-95 cursor-pointer"
            onClick={goBack}
          >
            ← 返回
          </button>
        </div>
      )}
    </div>
  );
}
