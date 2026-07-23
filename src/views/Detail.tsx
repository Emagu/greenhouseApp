import * as schema from "../../DTO/schema";

interface DetailViewProps {
  onClick: () => void;
  selectedBatchDetail: schema.BatchDetail;
}

export default function BedView({ selectedBatchDetail, onClick }: DetailViewProps) {
  return (
    <div className="bg-gray-900 p-4 rounded-2xl border border-gray-700">
      <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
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
    </div>
  );
}
