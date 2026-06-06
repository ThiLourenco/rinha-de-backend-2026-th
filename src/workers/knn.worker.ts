import { parentPort, workerData } from "node:worker_threads";

const D = 14;
const TOP_K = 5;
const N_PROBE = 6;

const vectors =
  new Int8Array(workerData.vectors);

const labels =
  new Uint8Array(workerData.labels);

const K =
  workerData.index.k;

const centroids =
  new Float32Array(
    workerData.index.centroids
  );

const offsets =
  new Uint32Array(
    workerData.index.offsets
  );

const counts =
  new Uint32Array(
    workerData.index.counts
  );

const query =
  new Int8Array(D);

const centroidDistances =
  new Float32Array(K);

const probes =
  new Int32Array(N_PROBE);

const topDist =
  new Float32Array(TOP_K);

const topLabel =
  new Uint8Array(TOP_K);

function distance14(
  data: Int8Array | Float32Array,
  base: number,
  query: Int8Array
): number {

  let sum = 0;

  let d =
    data[base] -
    query[0];
  sum += d * d;

  d =
    data[base + 1] -
    query[1];
  sum += d * d;

  d =
    data[base + 2] -
    query[2];
  sum += d * d;

  d =
    data[base + 3] -
    query[3];
  sum += d * d;

  d =
    data[base + 4] -
    query[4];
  sum += d * d;

  d =
    data[base + 5] -
    query[5];
  sum += d * d;

  d =
    data[base + 6] -
    query[6];
  sum += d * d;

  d =
    data[base + 7] -
    query[7];
  sum += d * d;

  d =
    data[base + 8] -
    query[8];
  sum += d * d;

  d =
    data[base + 9] -
    query[9];
  sum += d * d;

  d =
    data[base + 10] -
    query[10];
  sum += d * d;

  d =
    data[base + 11] -
    query[11];
  sum += d * d;

  d =
    data[base + 12] -
    query[12];
  sum += d * d;

  d =
    data[base + 13] -
    query[13];
  sum += d * d;

  return sum;
}

function predict(
  input: number[]
): number {

  for (
    let i = 0;
    i < D;
    i++
  ) {

    query[i] =
      input[i] === -1
        ? -128
        : (input[i] * 127) | 0;
  }

  for (
    let k = 0;
    k < K;
    k++
  ) {

    centroidDistances[k] =
      distance14(
        centroids,
        k * D,
        query
      );
  }

  for (
    let p = 0;
    p < N_PROBE;
    p++
  ) {

    let best =
      Infinity;

    let bestIdx =
      0;

    for (
      let k = 0;
      k < K;
      k++
    ) {

      const d =
        centroidDistances[k];

      if (
        d < best
      ) {

        best = d;
        bestIdx = k;
      }
    }

    centroidDistances[
      bestIdx
    ] = Infinity;

    probes[p] =
      bestIdx;
  }

  topDist[0] =
    Infinity;
  topDist[1] =
    Infinity;
  topDist[2] =
    Infinity;
  topDist[3] =
    Infinity;
  topDist[4] =
    Infinity;

  let maxDist =
    Infinity;

  let maxPos =
    0;

  for (
    let p = 0;
    p < N_PROBE;
    p++
  ) {

    const cluster =
      probes[p];

    const start =
      offsets[cluster];

    const end =
      start +
      counts[cluster];

    for (
      let i = start;
      i < end;
      i++
    ) {

      const dist =
        distance14(
          vectors,
          i * D,
          query
        );

      if (
        dist >= maxDist
      ) {
        continue;
      }

      topDist[maxPos] =
        dist;

      topLabel[maxPos] =
        labels[i];

      maxDist =
        topDist[0];

      maxPos =
        0;

      if (
        topDist[1] >
        maxDist
      ) {
        maxDist =
          topDist[1];
        maxPos = 1;
      }

      if (
        topDist[2] >
        maxDist
      ) {
        maxDist =
          topDist[2];
        maxPos = 2;
      }

      if (
        topDist[3] >
        maxDist
      ) {
        maxDist =
          topDist[3];
        maxPos = 3;
      }

      if (
        topDist[4] >
        maxDist
      ) {
        maxDist =
          topDist[4];
        maxPos = 4;
      }
    }
  }

  return (
    topLabel[0] +
    topLabel[1] +
    topLabel[2] +
    topLabel[3] +
    topLabel[4]
  );
}

parentPort!.on(
  "message",
  ({ id, vector }) => {

    const frauds =
      predict(vector);

    parentPort!.postMessage({
      id,
      frauds
    });
  }
);