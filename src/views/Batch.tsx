import Card from "../components/card";
import * as schema from "../../DTO/schema";

interface BatchViewProps {
  batches: schema.Batch[];
  onSelectBatch: (batch: schema.Batch, isFromVariety: boolean) => void;
}

export default function BatchView({ batches, onSelectBatch }: BatchViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {batches.map((b) => (
        <Card key={b.id} onClick={() => onSelectBatch(b, false)}>
          <div className="text-lg font-bold">{b.varietyName}</div>
          <div className="text-green-400">尺寸: {b.size}</div>
          <div className="text-green-400">數量: {b.qty}</div>
        </Card>
      ))}
    </div>
  );
}
