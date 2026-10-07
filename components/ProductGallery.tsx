"use client";

import Image from "next/image";
import { useState } from "react";

export type ProductGalleryImage = {
  src: string;
  alt: string;
  label: string;
};

type ProductGalleryProps = {
  images: ProductGalleryImage[];
  badge?: string;
};

export function ProductGallery({ images, badge }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const image = images[selected];

  if (!image) return null;

  return (
    <div className="pd-gallery" data-product-gallery>
      <div className="pd-gallery-main">
        <Image src={image.src} alt={image.alt} width={1254} height={1254} sizes="(max-width: 800px) 100vw, 55vw" loading="eager" fetchPriority="high" />
        {badge && <span className="pd-gallery-badge">{badge}</span>}
        <span className="pd-gallery-index" aria-hidden="true">{String(selected + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
      </div>
      <div className="pd-gallery-thumbs" role="group" aria-label="Product images">
        {images.map((item, index) => (
          <button key={item.src} type="button" className={index === selected ? "is-selected" : ""} aria-label={`Show ${item.label} image`} aria-pressed={index === selected} onClick={() => setSelected(index)} data-gallery-thumb={index}>
            <Image src={item.src} alt="" width={112} height={112} sizes="80px" loading="eager" />
          </button>
        ))}
        <span className="pd-gallery-hint">Every detail, considered.</span>
      </div>
    </div>
  );
}
