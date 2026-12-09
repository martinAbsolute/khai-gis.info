import { BrandIcon, type BrandIconName } from "@/components/site/brand-icon";
import { social } from "@/lib/site";
import { cn } from "@/lib/utils";

const items: Array<{ name: BrandIconName; label: string; href: string }> = [
  { name: "instagram", label: "Instagram", href: social.instagram.href },
  { name: "facebook", label: "Facebook", href: social.facebook.href },
  { name: "youtube", label: "YouTube", href: social.youtube.href },
];

export function SocialLinks({
  className,
  itemClassName,
}: {
  className?: string;
  itemClassName?: string;
}) {
  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {items.map((item) => (
        <li key={item.name}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full xl:size-9 transition-colors hover:bg-current/10",
              itemClassName,
            )}
          >
            <BrandIcon name={item.name} className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
