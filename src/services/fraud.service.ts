import {
  execute
} from "../workers/worker.pool.js";

export async function fraudScore(
  vector: number[]
) {

  const frauds =
    await execute(
      vector
    );

  const score =
    frauds / 5;

  return {
    approved:
      score < 0.6,

    fraud_score:
      score
  };
}