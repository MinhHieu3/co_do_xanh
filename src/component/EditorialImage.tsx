import { useState } from "react";
import type { EditorialArticle } from "../data/editorialArticles";

type Cover = Pick<EditorialArticle, "image" | "imageWidth" | "imageHeight" | "thumbnail">;

export default function EditorialImage({ cover, alt, sizes, lazy, priority, className }: {
  cover: Cover;
  alt: string;
  sizes: string;
  lazy?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const [fallback, setFallback] = useState<string>();
  return (
    <img
      src={fallback ?? cover.thumbnail.path}
      srcSet={fallback ? undefined : `${cover.thumbnail.path} ${cover.thumbnail.width}w, ${cover.image} ${cover.imageWidth}w`}
      sizes={sizes}
      width={cover.imageWidth}
      height={cover.imageHeight}
      alt={alt}
      className={className}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      onError={(event) => {
        if (fallback) return;
        const failedUrl = event.currentTarget.currentSrc;
        const thumbnailUrl = new URL(cover.thumbnail.path, document.baseURI).href;
        setFallback(failedUrl === thumbnailUrl ? cover.image : cover.thumbnail.path);
      }}
    />
  );
}
