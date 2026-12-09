
"use client";

import { useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { KTX2Loader } from "three-stdlib";
import type { WebGLRenderer } from "three";

const ktxLoaders = new WeakMap<WebGLRenderer, KTX2Loader>();

function getKTX2Loader(renderer: WebGLRenderer) {
  let loader = ktxLoaders.get(renderer);

  if (!loader) {
    loader = new KTX2Loader();
    loader.setTranscoderPath("/basis/");
    loader.detectSupport(renderer);

    ktxLoaders.set(renderer, loader);
  }

  return loader;
}

export function useHotelGLTF(url: string) {
  const gl = useThree((state) => state.gl);
  const ktx2Loader = getKTX2Loader(gl as WebGLRenderer);

  return useGLTF(url, true, true, (loader) => {
    loader.setKTX2Loader(ktx2Loader);
  });
}
