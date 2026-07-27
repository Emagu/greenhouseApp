import Card from "../components/card";
import * as schema from "../../DTO/schema";

interface VarietiesViewProps {
  varieties: schema.Variety[];
  onClick: (variety: schema.Variety) => void;
  onCreate: () => void;
}

export default function VarietiesView({ varieties, onClick, onCreate }: VarietiesViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3">
      <Card onClick={onCreate}>
        新增品種  
      </Card>
      {varieties.map((b) => (
        <Card key={b.id} onClick={() => onClick(b)}>
          {b.name}
        </Card>
      ))}
    </div>
  );
}
