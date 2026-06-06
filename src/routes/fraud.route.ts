import type {
  FastifyInstance
} from "fastify";

import {
  vectorize
} from "../vector/vectorizer.js";

import {
  fraudScore
} from "../services/fraud.service.js";

export async function fraudRoute(
  app: FastifyInstance
) {

  app.post(
    "/fraud-score",
    async (req) => {

      const vector =
        vectorize(
          req.body
        );

      return fraudScore(
        vector
      );
    }
  );

  app.get(
    "/ready",
    async () => ({
      status: "ok"
    })
  );
}