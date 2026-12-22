import { FC } from "react";
import { SwatchCard } from "./SwatchCard";
import { Swatch } from "./tokens";

interface SwatchGridProps {
  title: string;
  swatches: Swatch[];
}

export const SwatchGrid: FC<SwatchGridProps> = ({ title, swatches }) => (
  <div className="mb-8">
    <h3 className="mb-4 text-theme-heading">{title}</h3>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
      {swatches.map((swatch) => (
        <SwatchCard key={swatch.name} swatch={swatch} />
      ))}
    </div>
  </div>
);

export default SwatchGrid;
