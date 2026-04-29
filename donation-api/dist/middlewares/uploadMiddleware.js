"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.campaignCoverUpload = exports.avatarUpload = void 0;
const multer_1 = __importDefault(require("multer"));
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const cloudinary_1 = require("../config/cloudinary");
const allowedMime = new Set(["image/jpeg", "image/png", "image/webp"]);
function createStorage(folder) {
    (0, cloudinary_1.configureCloudinary)();
    return new multer_storage_cloudinary_1.CloudinaryStorage({
        cloudinary: cloudinary_1.cloudinary,
        params: {
            folder: `donation-api/${folder}`,
            allowed_formats: ["jpg", "jpeg", "png", "webp"],
            resource_type: "image",
        },
    });
}
exports.avatarUpload = (0, multer_1.default)({
    storage: createStorage("avatars"),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (allowedMime.has(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error("Only JPEG, PNG, and WebP images are allowed"));
        }
    },
});
exports.campaignCoverUpload = (0, multer_1.default)({
    storage: createStorage("campaign-covers"),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (allowedMime.has(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error("Only JPEG, PNG, and WebP images are allowed"));
        }
    },
});
//# sourceMappingURL=uploadMiddleware.js.map