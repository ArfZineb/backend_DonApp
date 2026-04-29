import "dotenv/config";
import { createServer } from "http";
import { createApp } from "./app";
import { getEnv, loadEnv } from "./config/env";

loadEnv();
const env = getEnv();
const app = createApp();
const server = createServer(app);

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Donation API listening on port ${env.PORT} (${env.NODE_ENV})`);
});
