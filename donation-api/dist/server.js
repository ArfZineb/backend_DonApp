"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const http_1 = require("http");
const app_1 = require("./app");
const env_1 = require("./config/env");
(0, env_1.loadEnv)();
const env = (0, env_1.getEnv)();
const app = (0, app_1.createApp)();
const server = (0, http_1.createServer)(app);
server.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Donation API listening on port ${env.PORT} (${env.NODE_ENV})`);
});
//# sourceMappingURL=server.js.map