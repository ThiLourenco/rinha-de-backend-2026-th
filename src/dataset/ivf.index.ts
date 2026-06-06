const D = 14;

export function loadIndex(
  buffer: Buffer
) {

  let ptr = 0;

  const k =
    buffer.readUInt32LE(
      ptr
    );

  ptr += 4;

  const centroids =
    new Float32Array(
      k * D
    );

  for (
    let i = 0;
    i < k * D;
    i++
  ) {

    centroids[i] =
      buffer.readFloatLE(
        ptr
      );

    ptr += 4;
  }

  const offsets =
    new Uint32Array(k);

  for (
    let i = 0;
    i < k;
    i++
  ) {

    offsets[i] =
      buffer.readUInt32LE(
        ptr
      );

    ptr += 4;
  }

  const counts =
    new Uint32Array(k);

  for (
    let i = 0;
    i < k;
    i++
  ) {

    counts[i] =
      buffer.readUInt32LE(
        ptr
      );

    ptr += 4;
  }

  return {
    k,
    centroids,
    offsets,
    counts
  };
}