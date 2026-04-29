import Card from "../components/card";
import * as schema from "../../DTO/schema";

interface BedViewProps {
  beds: schema.Bed[];
  onClick: (bed: schema.Bed) => void;
}

export default function BedView({ beds, onClick }: BedViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {beds.map((b) => (
        <Card key={b.id} onClick={() => onClick(b)}>
          {b.name}
        </Card>
      ))}
    </div>
  );
}
