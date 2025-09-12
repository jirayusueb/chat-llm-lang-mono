import type { Experimental_GeneratedImage } from "ai";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type ImageProps = Experimental_GeneratedImage & {
  className?: string;
  alt?: string;
};

export const GeneratedImage = ({
  base64,
  uint8Array,
  mediaType,
  ...props
}: ImageProps) => (
  <Image
    {...props}
    alt={props.alt || "Generated image"}
    className={cn(
      "h-auto max-w-full overflow-hidden rounded-md",
      props.className
    )}
    height={600}
    src={`data:${mediaType};base64,${base64}`}
    width={800}
  />
);
