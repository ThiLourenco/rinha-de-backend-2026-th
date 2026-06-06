import Fastify from "fastify";

import {
  fraudRoute
} from "./routes/fraud.route.js";

import {
  loadDataset
} from "./dataset/dataset.loader.js";

const app =
  Fastify({
    logger: false
  });

await loadDataset();

await app.register(
  fraudRoute
);

await app.listen({
  port: 9999,
  host: "0.0.0.0"
});