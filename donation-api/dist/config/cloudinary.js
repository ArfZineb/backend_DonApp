"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudinary = void 0;
exports.configureCloudinary = configureCloudinary;
exports.isCloudinaryConfigured = isCloudinaryConfigured;
const cloudinary_1 = require("cloudinary");
Object.defineProperty(exports, "cloudinary", { enumerable: true, get: function () { return cloudinary_1.v2; } });
const env_1 = require("./env");
let configured = false;
function configureCloudinary() {
    if (configured) {
        return;
    }
    const env = (0, env_1.getEnv)();
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
        throw new Error("Cloudinary is not configured");
    }
    cloudinary_1.v2.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
    });
    configured = true;
}
function isCloudinaryConfigured() {
    const env = (0, env_1.getEnv)();
    return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}
//# sourceMappingURL=cloudinary.js.map