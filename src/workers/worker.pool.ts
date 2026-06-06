import { Worker } from "node:worker_threads";

interface PendingRequest {
  resolve: (value: number) => void;
}

const workers: Worker[] = [];

const pending = new Map<number, PendingRequest>();

let roundRobin = 0;
let requestId = 0;

export function createWorkers(workerData: any) {
  const total = 2;

  for (let i = 0; i < total; i++) {
    const worker = new Worker(
      new URL("./knn.worker.js", import.meta.url),
      { workerData }
    );

    worker.on(
      "message",
      ({ id, frauds }) => {
        const req = pending.get(id);

        if (!req) return;

        pending.delete(id);

        req.resolve(frauds);
      }
    );

    workers.push(worker);
  }

  console.log(`Workers: ${total}`);
}

export function execute(
  vector: number[]
): Promise<number> {

  return new Promise<number>(
    (resolve) => {

      const id =
        requestId++;

      pending.set(
        id,
        { resolve }
      );

      const worker =
        workers[
          roundRobin++
          %
          workers.length
        ];

      worker.postMessage({
        id,
        vector
      });
    }
  );
}