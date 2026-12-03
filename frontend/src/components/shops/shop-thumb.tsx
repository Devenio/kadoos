import { monogram } from "@/lib/shop-format";
import { cn } from "@/lib/utils";
import Image from "next/image";

export { monogram };

/**
 * A shop's photo, or its first letter in brass on a striped tile when it has none.
 */
export function ShopThumb({
  photoUrl,
  name,
  className,
  sizes,
  priority,
  alt = "",
}: {
  photoUrl: string;
  name: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  alt?: string;
}) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden font-extrabold text-primary",
        photoUrl ? "bg-muted" : "shop-stripes",
        className,
      )}
    >
      {photoUrl ? (
        <Image src={photoUrl} alt={alt} fill className="object-cover" sizes={sizes} priority={priority} />
      ) : (
        <span aria-hidden="true">{monogram(name)}</span>
      )}
    </span>
  );
}
