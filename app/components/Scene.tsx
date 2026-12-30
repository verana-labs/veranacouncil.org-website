import { SceneImage } from "@/app/components/SceneImage";
import { sceneSrcSet, type SceneName } from "@/app/lib/scenes";

const preload = (name: SceneName, tall: SceneName | undefined, sizes: string) => `
(function () {
  var sets = ${JSON.stringify({
    day: [sceneSrcSet(name, "day"), tall && sceneSrcSet(tall, "day")],
    dusk: [sceneSrcSet(name, "dusk"), tall && sceneSrcSet(tall, "dusk")],
  })};
  var set = sets[document.documentElement.dataset.theme === "dark" ? "dusk" : "day"];
  var tall = set[1] && matchMedia("(max-aspect-ratio: 1/1)").matches;
  var link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  link.type = "image/avif";
  link.fetchPriority = "high";
  link.imageSizes = tall ? "100vw" : ${JSON.stringify(sizes)};
  link.imageSrcset = tall ? set[1] : set[0];
  document.head.append(link);
})();
`;

export function Scene({
  name,
  tall,
  alt,
  sizes = "(max-width: 78rem) 100vw, 78rem",
  priority = false,
}: {
  name: SceneName;
  tall?: SceneName;
  alt: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <>
      {priority && (
        <script dangerouslySetInnerHTML={{ __html: preload(name, tall, sizes) }} />
      )}
      <SceneImage light="day" {...{ name, tall, alt, sizes, priority }} />
      <SceneImage light="dusk" {...{ name, tall, alt, sizes, priority }} />
    </>
  );
}
