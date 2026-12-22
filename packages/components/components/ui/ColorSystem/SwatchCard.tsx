import { FC } from "react";
import { contrast, level } from "./contrast";
import { primitiveHex, Swatch } from "./tokens";

// Label text on a swatch: white or near-black, whichever reads better.
const labelClass = (hex: string) =>
  contrast(hex, primitiveHex["neutral-white"]) >=
  contrast(hex, primitiveHex["neutral-900"])
    ? "text-text-inverse"
    : "text-text-primary";

interface SwatchCardProps {
  swatch: Swatch;
}

export const SwatchCard: FC<SwatchCardProps> = ({ swatch }) => {
  const vsWhite = contrast(swatch.hex, primitiveHex["neutral-white"]);
  return (
    <div>
      <div
        className="mb-2 flex h-16 items-end rounded-md border border-border-subtle p-2"
        style={{ backgroundColor: `var(${swatch.cssVar})` }}
      >
        <span className={`text-caption font-semibold ${labelClass(swatch.hex)}`}>
          {vsWhite.toFixed(2)}:1 · {level(vsWhite)}
        </span>
      </div>
      <div className="text-label-md text-theme-text">{swatch.name}</div>
      <div className="font-mono text-mono-meta text-theme-text-muted">
        {swatch.alias ? `→ ${swatch.alias.replace("-", "/")}` : swatch.hex}
      </div>
    </div>
  );
};

export default SwatchCard;
