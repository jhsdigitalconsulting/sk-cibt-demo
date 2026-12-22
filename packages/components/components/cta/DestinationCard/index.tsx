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
    <div className="relative isolate overflow-hidden rounded-2xl text-text-inverse aspect-[4/5] w-full h-full flex flex-col justify-between bg-surface-inverse">
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={country}
          fill
          className="object-cover -z-20"
          sizes="(max-width: 768px) 100vw, 360px"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-neutral-900/70 via-neutral-900/10 to-transparent" aria-hidden="true" />
      <div className="flex items-start justify-between gap-2 p-3">
        {pillLeft ? (
          <span className="whitespace-nowrap rounded-full bg-surface-page px-3 py-1 text-xs font-semibold text-text-primary">{pillLeft}</span>
        ) : (
          <span />
        )}
        {pillRight && (
          <span className="whitespace-nowrap rounded-full bg-neutral-900 px-4 py-1 text-xs font-semibold text-text-inverse">{pillRight}</span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2">
        <h4 className="!my-0 text-3xl lg:text-4xl font-bold leading-tight text-text-inverse">{country}</h4>
        <div className="flex items-center justify-between gap-2">
          <p className="!my-0 text-xs">
            from <span className="font-bold text-base">{fromPrice}</span>
          </p>
          <a
            href={href}
            {...newTab}
            className="inline-flex items-center gap-2 rounded-md bg-surface-page text-text-primary px-4 py-2 text-xs font-semibold hover:opacity-90"
          >
            {label}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export { DestinationCard };
export default DestinationCard;
