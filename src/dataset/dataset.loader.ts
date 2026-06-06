import fs from "node:fs";
import path from "node:path";

import {
  loadIndex
} from "./ivf.index.js";

import {
  createWorkers
} from "../workers/worker.pool.js";

export async function loadDataset() {

  const vectorsPath =
    path.join(
      import.meta.dirname,
      "../resources/vectors.bin"
    );

  const labelsPath =
    path.join(
      import.meta.dirname,
      "../resources/labels.bin"
    );

  const ivfPath =
    path.join(
      import.meta.dirname,
      "../resources/ivf.bin"
    );

  const vectors =
    fs.readFileSync(
      vectorsPath
    );

  const labels =
    fs.readFileSync(
      labelsPath
    );

  const ivf =
    fs.readFileSync(
      ivfPath
    );

  console.log(
    `vectors.bin: ${(vectors.length / 1024 / 1024).toFixed(1)} MB`
  );

  console.log(
    `labels.bin: ${(labels.length / 1024 / 1024).toFixed(1)} MB`
  );

  const index =
    loadIndex(ivf);

  const vectorsSAB =
    new SharedArrayBuffer(
      vectors.length
    );

  new Uint8Array(
    vectorsSAB
  ).set(vectors);

  const labelsSAB =
    new SharedArrayBuffer(
      labels.length
    );

  new Uint8Array(
    labelsSAB
  ).set(labels);

  createWorkers({
    vectors: vectorsSAB,
    labels: labelsSAB,
    index
  });

  console.log(
    "Dataset carregado."
  );
}