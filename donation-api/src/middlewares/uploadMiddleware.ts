import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { cloudinary, configureCloudinary } from "../config/cloudinary";

const allowedMime = new Set(["image/jpeg", "image/png", "image/webp"]);

function createStorage(folder: string): CloudinaryStorage {
  configureCloudinary();
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `donation-api/${folder}`,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      resource_type: "image",
    } as CloudinaryStorage["params"],
  });
}

export const avatarUpload = multer({
  storage: createStorage("avatars"),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedMime.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and WebP images are allowed"));
    }
  },
});

export const campaignCoverUpload = multer({
  storage: createStorage("campaign-covers"),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedMime.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and WebP images are allowed"));
    }
  },
});
