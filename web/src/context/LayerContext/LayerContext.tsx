import * as React from "react";

import { LayerContext } from "./LayerContext.pure";
import { LAYER_ORDER, type LayerName } from "./layers.pure";

export { LayerContainerProvider, useLayerContainer } from "./LayerContext.pure";

function ensureLayerContainers(): Map<LayerName, HTMLElement> {
  let root = document.querySelector<HTMLElement>("[data-overlay-root]");
  if (!root) {
    root = document.createElement("div");
    root.setAttribute("data-overlay-root", "");
    document.body.appendChild(root);
  }

  const layerContainers = new Map<LayerName, HTMLElement>();
  for (const name of LAYER_ORDER) {
    let layer = root.querySelector<HTMLElement>(
      `:scope > [data-layer="${CSS.escape(name)}"]`,
    );
    if (!layer) {
      layer = document.createElement("div");
      layer.setAttribute("data-layer", name);
      root.appendChild(layer);
    }
    layerContainers.set(name, layer);
  }
  return layerContainers;
}

let overlayRootRetainCount = 0;

export function LayerProvider({ children }: { children: React.ReactNode }) {
  const retained = React.useRef(false);
  const [layers, setLayers] = React.useState<Map<
    LayerName,
    HTMLElement
  > | null>(null);

  // Resolve before rendering children: otherwise an open Radix/Vaul portal
  // can mount in document.body before its layer is available.
  if (typeof document !== "undefined") {
    if (!retained.current) {
      retained.current = true;
      overlayRootRetainCount += 1;
    }
    if (!layers || LAYER_ORDER.some((name) => !layers.get(name)?.isConnected)) {
      setLayers(ensureLayerContainers());
    }
  }

  React.useLayoutEffect(() => {
    // Strict Mode can replay this effect without another render.
    if (!retained.current) {
      retained.current = true;
      overlayRootRetainCount += 1;
      setLayers(ensureLayerContainers());
    }
    return () => {
      retained.current = false;
      overlayRootRetainCount -= 1;
      if (overlayRootRetainCount === 0) {
        document.querySelector("[data-overlay-root]")?.remove();
      }
    };
  }, []);

  return (
    <LayerContext.Provider value={layers}>{children}</LayerContext.Provider>
  );
}
