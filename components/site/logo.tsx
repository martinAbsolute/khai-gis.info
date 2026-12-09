import Image from "next/image";
import { cn } from "@/lib/utils";

/** The KhAI GIS wordmark. `inverted` is the white version for dark backgrounds. */
export function Logo({
  inverted = false,
  className,
  eager = false,
  alt,
}: {
  inverted?: boolean;
  className?: string;
  eager?: boolean;
  alt: string;
}) {
  return (
    <Image
      src={inverted ? "/images/brand/logo-white.png" : "/images/brand/logo.png"}
      alt={alt}
      width={1000}
      height={721}
      loading={eager ? "eager" : "lazy"}
      sizes="120px"
      className={cn("h-10 w-auto", className)}
    />
  );
}
