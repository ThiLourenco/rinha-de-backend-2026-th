import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const D = 14;

const K = 256;

const N_SAMPLE = 54100;

const N_ITER = 15;

console.log("Loading references.json.gz...");

const compressed =
  readFileSync(
    "src/resources/references.json.gz"
  );

console.log(
  `Compressed ${(compressed.length / 1024 / 1024).toFixed(1)} MB`
);

console.log("Decompressing...");

const json =
  gunzipSync(compressed)
    .toString("utf8");

console.log(
  `JSON ${(json.length / 1024 / 1024).toFixed(1)} MB`
);

console.log("Parsing...");

const refs = JSON.parse(json);

const N = refs.length;

console.log(`Entries ${N}`);

const vectors =
  new Int8Array(
    N * D
  );

const labels =
  new Uint8Array(
    N
  );

for (
  let i = 0;
  i < N;
  i++
) {

  const ref =
    refs[i];

  const base =
    i * D;

  labels[i] =
    ref.label === "fraud"
      ? 1
      : 0;

  for (
    let j = 0;
    j < D;
    j++
  ) {

    const v =
      ref.vector[j];

    vectors[
      base + j
    ] =
      v === -1
        ? -128
        : Math.round(
            v * 127
          );
  }
}

console.log(
  "Sampling..."
);

const sampleIdx =
  new Int32Array(
    N_SAMPLE
  );

for (
  let i = 0;
  i < N_SAMPLE;
  i++
) {

  sampleIdx[i] =
    Math.floor(
      Math.random() * N
    );
}

const sample =
  new Float32Array(
    N_SAMPLE * D
  );

for (
  let i = 0;
  i < N_SAMPLE;
  i++
) {

  const src =
    sampleIdx[i] * D;

  const dst =
    i * D;

  for (
    let j = 0;
    j < D;
    j++
  ) {

    sample[
      dst + j
    ] =
      vectors[
        src + j
      ];
  }
}

console.log(
  "Initializing centroids..."
);

const centroids =
  new Float32Array(
    K * D
  );

for (
  let k = 0;
  k < K;
  k++
) {

  const idx =
    Math.floor(
      Math.random() *
      N_SAMPLE
    ) * D;

  const base =
    k * D;

  for (
    let j = 0;
    j < D;
    j++
  ) {

    centroids[
      base + j
    ] =
      sample[
        idx + j
      ];
  }
}

const assign =
  new Int32Array(
    N_SAMPLE
  );

for (
  let iter = 0;
  iter < N_ITER;
  iter++
) {

  console.log(
    `Iteration ${
      iter + 1
    }/${N_ITER}`
  );

  for (
    let i = 0;
    i < N_SAMPLE;
    i++
  ) {

    const s =
      i * D;

    let best =
      Infinity;

    let bestK =
      0;

    for (
      let k = 0;
      k < K;
      k++
    ) {

      const c =
        k * D;

      let dist =
        0;

      for (
        let j = 0;
        j < D;
        j++
      ) {

        const d =
          sample[s + j] -
          centroids[c + j];

        dist +=
          d * d;
      }

      if (
        dist < best
      ) {

        best =
          dist;

        bestK =
          k;
      }
    }

    assign[i] =
      bestK;
  }

  const sums =
    new Float64Array(
      K * D
    );

  const counts =
    new Int32Array(
      K
    );

  for (
    let i = 0;
    i < N_SAMPLE;
    i++
  ) {

    const k =
      assign[i];

    counts[k]++;

    const s =
      i * D;

    const c =
      k * D;

    for (
      let j = 0;
      j < D;
      j++
    ) {

      sums[
        c + j
      ] +=
        sample[
          s + j
        ];
    }
  }

  for (
    let k = 0;
    k < K;
    k++
  ) {

    const c =
      k * D;

    if (
      counts[k] === 0
    ) {

      continue;
    }

    for (
      let j = 0;
      j < D;
      j++
    ) {

      centroids[
        c + j
      ] =
        sums[
          c + j
        ] /
        counts[k];
    }
  }
}

console.log(
  "Assigning clusters..."
);

const fullAssign =
  new Int32Array(
    N
  );

const clusterCounts =
  new Uint32Array(
    K
  );

for (
  let i = 0;
  i < N;
  i++
) {

  const v =
    i * D;

  let best =
    Infinity;

  let bestK =
    0;

  for (
    let k = 0;
    k < K;
    k++
  ) {

    const c =
      k * D;

    let dist =
      0;

    for (
      let j = 0;
      j < D;
      j++
    ) {

      const d =
        vectors[v + j] -
        centroids[c + j];

      dist +=
        d * d;
    }

    if (
      dist < best
    ) {

      best =
        dist;

      bestK =
        k;
    }
  }

  fullAssign[i] =
    bestK;

  clusterCounts[
    bestK
  ]++;
}

const offsets =
  new Uint32Array(
    K
  );

let offset = 0;

for (
  let k = 0;
  k < K;
  k++
) {

  offsets[k] =
    offset;

  offset +=
    clusterCounts[k];
}

const sortedVectors =
  new Int8Array(
    N * D
  );

const sortedLabels =
  new Uint8Array(
    N
  );

const ptrs =
  offsets.slice();

for (
  let i = 0;
  i < N;
  i++
) {

  const cluster =
    fullAssign[i];

  const dest =
    ptrs[cluster]++;

  sortedLabels[
    dest
  ] =
    labels[i];

  const src =
    i * D;

  const dst =
    dest * D;

  for (
    let j = 0;
    j < D;
    j++
  ) {

    sortedVectors[
      dst + j
    ] =
      vectors[
        src + j
      ];
  }
}

console.log(
  "Writing vectors.bin"
);

writeFileSync(
  "src/resources/vectors.bin",
  Buffer.from(
    sortedVectors.buffer
  )
);

console.log(
  "Writing labels.bin"
);

writeFileSync(
  "src/resources/labels.bin",
  Buffer.from(
    sortedLabels.buffer
  )
);

const ivfSize =
  4 +
  K * D * 4 +
  K * 4 +
  K * 4;

const ivf =
  Buffer.alloc(
    ivfSize
  );

let p = 0;

ivf.writeUInt32LE(
  K,
  p
);

p += 4;

for (
  let i = 0;
  i < K * D;
  i++
) {

  ivf.writeFloatLE(
    centroids[i],
    p
  );

  p += 4;
}

for (
  let k = 0;
  k < K;
  k++
) {

  ivf.writeUInt32LE(
    offsets[k],
    p
  );

  p += 4;
}

for (
  let k = 0;
  k < K;
  k++
) {

  ivf.writeUInt32LE(
    clusterCounts[k],
    p
  );

  p += 4;
}

console.log(
  "Writing ivf.bin"
);

writeFileSync(
  "src/resources/ivf.bin",
  ivf
);

console.log(
  "Preprocess complete"
);