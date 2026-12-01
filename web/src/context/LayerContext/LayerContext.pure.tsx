/* eslint-disable @repo/component-file-structure */
import * as React from "react";

import { type LayerName } from "./layers.pure";
import { PopoverLayerContext } from "./PopoverLayerProvider.pure";

export const LayerContext = React.createContext<ReadonlyMap<
  LayerName,
  HTMLElement | null
> | null>(null);

/** Keeps nested overlays within the accessibility subtree of their parent. */
export function LayerContainerProvider({
  name,
  container,
  children,
}: {
  name: LayerName;
  container: HTMLElement | null;
  children: React.ReactNode;
}) {
  const inheritedLayers = React.useContext(LayerContext);
  const layers = new Map(inheritedLayers);
  layers.set(name, container);
  return (
    <LayerContext.Provider value={layers}>{children}</LayerContext.Provider>
  );
}

/** Returns the scoped layer container used by Radix/Vaul portals. */
export function useLayerContainer(name: LayerName) {
  const layers = React.useContext(LayerContext);
  const popoverContainer = React.useContext(PopoverLayerContext);
  if (name === "popover" && popoverContainer !== undefined) {
    return popoverContainer;
  }
  const container = layers?.get(name);
  return container?.isConnected ? container : null;
}
