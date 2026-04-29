"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSwaggerSpec = buildSwaggerSpec;
const path_1 = __importDefault(require("path"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
function buildSwaggerSpec() {
    return (0, swagger_jsdoc_1.default)({
        definition: {
            openapi: "3.0.0",
            info: {
                title: "Donation API",
                version: "1.0.0",
                description: "REST API for Android donation application",
            },
            tags: [
                { name: "Auth" },
                { name: "Users" },
                { name: "Campaigns" },
                { name: "Donations" },
                { name: "Payments" },
                { name: "Categories" },
                { name: "Admin" },
            ],
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: "http",
                        scheme: "bearer",
                        bearerFormat: "JWT",
                    },
                },
                responses: {
                    BadRequest: { description: "Bad request" },
                    Unauthorized: { description: "Unauthorized" },
                    Forbidden: { description: "Forbidden" },
                    NotFound: { description: "Not found" },
                    TooManyRequests: { description: "Too many requests" },
                    ServerError: { description: "Internal server error" },
                },
            },
        },
        apis: [path_1.default.join(process.cwd(), "src", "routes", "*.ts")],
    });
}
//# sourceMappingURL=swagger.js.map