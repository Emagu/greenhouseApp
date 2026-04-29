import Card from "../components/card";
import * as schema from "../../DTO/schema";

interface GreenhouseViewProps {
  greenhouses: schema.Greenhouse[];
  onClick: (greenhouse: schema.Greenhouse) => void;
}

export default function GreenhouseView({ greenhouses, onClick }: GreenhouseViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {greenhouses.map((g) => (
        <Card key={g.id} onClick={() => onClick(g)}>
          {g.name}
        </Card>
      ))}
    </div>
  );
}
