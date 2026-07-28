import * as schema from "../../DTO/schema";
import * as Enum from "../../DTO/Enums";
interface VarietyDetailViewProps {
  onSearch: (batch: schema.Batch, isFromVariety: boolean) => void;
  selectedVarietyDetail: schema.Variety;
  Batches: schema.BatchDetail[];
}

export default function DetailView({ selectedVarietyDetail, onSearch, Batches }: VarietyDetailViewProps) {
  const handleSearch = (searchRow: schema.BatchDetail) => {
    onSearch({
      id: searchRow.id,
      varietyName: searchRow.varietyName,
      size: searchRow.size,
      qty: 0
    }, true);
  }

  const formatBatchSourceQty = (batch: schema.BatchDetail) => {
    if(batch.size == Enum.BatchSize.Size0)
    {
      return batch.receivingQuantity;
    }
    else if(batch.size == Enum.BatchSize.Size17)
    {
      return batch.flaskExitQuantity;
    }
    else if(batch.size == Enum.BatchSize.Size25)
    {
      return batch.replant1Quantity;
    }
    else if(batch.size == Enum.BatchSize.Size30 || batch.size == Enum.BatchSize.Size35)
    {
      return batch.replant2Quantity;
    }
  }

  const formatBatchProgressDate = (batch: schema.BatchDetail) => {
    let progressDate: string | null = "";
    if(batch.size == Enum.BatchSize.Size0)
    {
      progressDate = batch.receivingDate;
    }
    else if(batch.size == Enum.BatchSize.Size17)
    {
      progressDate = batch.flaskExitDate;
    }
    else if(batch.size == Enum.BatchSize.Size25)
    {
      progressDate = batch.replant1Date;
    }
    else if(batch.size == Enum.BatchSize.Size30 || batch.size == Enum.BatchSize.Size35)
    {
      progressDate = batch.replant2Date;
    }
    return progressDate?.split(" ")[0] || "N/A"
  }
  
  return (
    <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700">
      <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
        <div className="text-gray-400">品種</div>
        <div>{selectedVarietyDetail.name}</div>
      </div>
      <div className="pt-4 text-gray-400 text-sm">
        <div className="mb-2 font-medium">批次</div>
        {Batches.length === 0 ? ( <div className="text-gray-500 italic py-2">無批次</div>) : 
          (<div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-700 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="py-2 pr-4 font-normal">尺寸</th>
                  <th className="py-2 px-4 font-normal">現有數量</th>
                  <th className="py-2 px-4 font-normal">來源數量</th>
                  <th className="py-2 px-4 font-normal">放置位置</th>
                  <th className="py-2 pl-4 font-normal">處置日期</th>
                  <th className="py-2 pl-4 font-normal"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {Batches.map((batch) => (
                  <tr key={batch.id} className="text-green-400 hover:bg-gray-800/30 transition-colors">
                    <td className="py-2.5 pr-4 align-middle">{batch.size}</td>
                    <td className="py-2.5 px-4 align-middle font-mono">{batch.qty}</td>
                    <td className="py-2.5 px-4 align-middle font-mono">{formatBatchSourceQty(batch)}</td>
                    <td className="py-2.5 px-4 align-middle font-mono">{batch.greenhouseName}-{batch.bedName}</td>
                    <td className="py-2.5 pl-4 align-middle text-gray-400">{formatBatchProgressDate(batch)}</td>
                    <td className="py-2.5 pl-4 align-middle">
                      <button type="button" className="w-full bg-green-500 hover:bg-green-600 text-gray-950 font-semibold text-sm py-2 px-4 rounded-xl transition duration-200 shadow-md shadow-green-500/10"
                        onClick={() => handleSearch(batch)}>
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
