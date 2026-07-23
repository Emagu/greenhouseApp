import * as schema from "../../DTO/schema";

interface DetailViewProps {
  onClick: () => void;
  onSearch: (batch: schema.Batch) => void;
  selectedBatchDetail: schema.BatchDetail;
  sameRootBatches: schema.BatchDetail[];
}

export default function DetailView({ selectedBatchDetail, onClick, onSearch, sameRootBatches }: DetailViewProps) {
  const handleSearch = (batchId: number) => {
    selectedBatchDetail.id = batchId;
    onSearch(selectedBatchDetail);
  }
  return (
    <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700">
      <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
        <div className="text-gray-400">溫室</div>
        <div>{selectedBatchDetail.greenhouseName}</div>
        <div className="text-gray-400">床位</div>
        <div>{selectedBatchDetail.bedName}</div>
        <div className="text-gray-400">品種</div>
        <div>{selectedBatchDetail.varietyName}</div>
        <div className="text-gray-400">尺寸</div>
        <div className="text-green-400">{selectedBatchDetail.size}</div>
        <div className="text-gray-400">數量</div>
        <div className="text-green-400">{selectedBatchDetail.qty}</div>
      </div>

      <div className="pt-2">
          <button type="button"
            onClick={onClick}
            className="w-full bg-green-500 hover:bg-green-600 text-gray-950 font-semibold text-sm py-2 px-4 rounded-xl transition duration-200 shadow-md shadow-green-500/10">
              操作
          </button>
      </div>
      <div className="pt-4 text-gray-400 text-sm">
        <div className="mb-2 font-medium">同根批次:</div>
        {sameRootBatches.length === 0 ? ( <div className="text-gray-500 italic py-2">無同根批次</div>) : 
          (<div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-700 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="py-2 pr-4 font-normal">尺寸</th>
                  <th className="py-2 px-4 font-normal">數量</th>
                  <th className="py-2 px-4 font-normal">位置</th>
                  <th className="py-2 pl-4 font-normal">處置日期</th>
                  <th className="py-2 pl-4 font-normal"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {sameRootBatches.map((batch) => (
                  <tr key={batch.id} className="text-green-400 hover:bg-gray-800/30 transition-colors">
                    <td className="py-2.5 pr-4 align-middle">{batch.size}</td>
                    <td className="py-2.5 px-4 align-middle font-mono">{batch.qty}</td>
                    <td className="py-2.5 px-4 align-middle font-mono">{batch.greenhouseName}-{batch.bedName}</td>
                    <td className="py-2.5 pl-4 align-middle text-gray-400">
                      {batch.lastInventoryTime?.split(" ")[0] || "N/A"}
                    </td>
                    <td className="py-2.5 pl-4 align-middle">
                      <button type="button" className="text-green-400 hover:text-green-300" onClick={() => handleSearch(batch.id)}>
                        查看
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
