import { FC } from "react";
import Image from "next/image";
import { LinkValue } from "@repo/types";
import { resolveLinkHref, shouldOpenInNewTab } from "../../../utils/links";

export interface DestinationCardProps {
  country: string;
  fromPrice: string;
  image: string;
  pillLeft?: string;
  pillRight?: string;
  buttonLabel?: string;
  link?: LinkValue;
}

const getImageUrl = (file: unknown): string => {
  if (!file) return "";
  if (typeof file === "string") return file;
  const f = file as { url?: string };
  return f.url || "";
};

const DestinationCard: FC<DestinationCardProps> = ({
  country,
  fromPrice,
  image,
  pillLeft,
  pillRight,
  buttonLabel,
  link,
}) => {
  const label = buttonLabel || "Get Started";
  const imageUrl = getImageUrl(image);
  const href = resolveLinkHref(link);
  const newTab = shouldOpenInNewTab(link) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <div className="bg-white text-cibt-navy rounded-xl overflow-hidden flex flex-col h-full">
      <div className="relative aspect-[4/3] w-full">
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={country}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 360px"
          />
        )}
      </div>
      <div className="p-5 flex flex-col gap-3 flex-grow">
        <h4 className="!my-0 text-xl font-semibold">{country}</h4>
        <p className="!my-0 text-sm">
          from <span className="font-bold text-lg">{fromPrice}</span>
        </p>
        {(pillLeft || pillRight) && (
          <div className="flex flex-wrap gap-2">
            {pillLeft && (
              <span className="whitespace-nowrap rounded-full bg-cibt-cream px-3 py-1 text-xs">{pillLeft}</span>
            )}
            {pillRight && (
              <span className="whitespace-nowrap rounded-full bg-cibt-cream px-3 py-1 text-xs">{pillRight}</span>
            )}
          </div>
        )}
        <a
          href={href}
          {...newTab}
          className="mt-auto inline-block text-center rounded-lg bg-cibt-crimson text-white px-4 py-2 text-sm font-medium hover:opacity-90"
        >
          {label}
        </a>
      </div>
    </div>
  );
};

export { DestinationCard };
export default DestinationCard;
