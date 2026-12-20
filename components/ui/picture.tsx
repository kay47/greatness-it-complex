import Image from "next/image";

/** Fills its parent, which must be positioned and have a size. */
export function Picture(props: { src: string; alt: string; sizes: string; className?: string; eager?: boolean }) {
  const { src, alt, sizes, className = "object-cover", eager } = props;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={85}
      unoptimized={/\.svg(\?|$)/.test(src)}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={className}
    />
  );
}
