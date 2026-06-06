import fs from "node:fs";

export let vectors!: Int8Array;
export let labels!: Uint8Array;

export let centroids!: Float32Array;
export let offsets!: Uint32Array;
export let counts!: Uint32Array;

export let K = 0;

export function loadIndex() {
  vectors = new Int8Array(
    fs.readFileSync("dist/resources/vectors.bin")
  );

  labels = new Uint8Array(
    fs.readFileSync("dist/resources/labels.bin")
  );

  const ivf = fs.readFileSync(
    "dist/resources/ivf.bin"
  );

  let ptr = 0;

  K = ivf.readUInt32LE(ptr);
  ptr += 4;

  centroids = new Float32Array(K * 14);

  for (let i = 0; i < K * 14; i++) {
    centroids[i] = ivf.readFloatLE(ptr);
    ptr += 4;
  }

  offsets = new Uint32Array(K);

  for (let i = 0; i < K; i++) {
    offsets[i] = ivf.readUInt32LE(ptr);
    ptr += 4;
  }

  counts = new Uint32Array(K);

  for (let i = 0; i < K; i++) {
    counts[i] = ivf.readUInt32LE(ptr);
    ptr += 4;
  }

  console.log("IVF carregado");
}