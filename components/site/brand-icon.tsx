import type { SVGProps } from "react";
import {
  siFacebook,
  siInstagram,
  siTelegram,
  siViber,
  siWhatsapp,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";

const icons = {
  instagram: siInstagram,
  facebook: siFacebook,
  youtube: siYoutube,
  telegram: siTelegram,
  viber: siViber,
  whatsapp: siWhatsapp,
} satisfies Record<string, SimpleIcon>;

export type BrandIconName = keyof typeof icons;

export function BrandIcon({
  name,
  ...props
}: { name: BrandIconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d={icons[name].path} />
    </svg>
  );
}
