"use client";

import { useEffect, useRef, useState } from "react";
import { SCENES, sceneSrcSet, sceneUrl, type Light, type SceneName } from "@/app/lib/scenes";

export function SceneImage({
  name,
  tall,
  light,
  alt,
  sizes,
  priority,
}: {
  name: SceneName;
  tall?: SceneName;
  light: Light;
  alt: string;
  sizes: string;
  priority: boolean;
}) {
  const image = useRef<HTMLImageElement>(null);
  const [waiting, setWaiting] = useState(false);
  const { widths, size, preview } = SCENES[name];
  const show = () => setWaiting(false);

  useEffect(() => {
    if (image.current && !image.current.complete) setWaiting(true);
  }, []);

  return (
    <picture
      className={`scene scene-${light}`}
      style={{ backgroundImage: `url(data:image/webp;base64,${preview[light]})` }}
    >
      {tall && (
        <source media="(max-aspect-ratio: 1/1)" srcSet={sceneSrcSet(tall, light)} sizes="100vw" />
      )}
      <img
        ref={image}
        srcSet={sceneSrcSet(name, light)}
        src={sceneUrl(name, light, widths[1])}
        sizes={sizes}
        width={size[0]}
        height={size[1]}
        alt={alt}
        loading="lazy"
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        data-waiting={waiting}
        onLoad={(event) => event.currentTarget.decode().then(show, show)}
        onError={show}
      />
    </picture>
  );
}
