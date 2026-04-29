"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRedis = getRedis;
exports.closeRedis = closeRedis;
const ioredis_1 = __importDefault(require("ioredis"));
const env_1 = require("./env");
let client;
function getRedis() {
    if (!client) {
        const { REDIS_URL } = (0, env_1.getEnv)();
        client = new ioredis_1.default(REDIS_URL, {
            maxRetriesPerRequest: null,
            enableReadyCheck: false,
        });
    }
    return client;
}
async function closeRedis() {
    if (client) {
        await client.quit();
        client = undefined;
    }
}
//# sourceMappingURL=redis.js.map