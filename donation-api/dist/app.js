"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const bullBoard_1 = require("./config/bullBoard");
const env_1 = require("./config/env");
const swagger_1 = require("./config/swagger");
const paymentController = __importStar(require("./controllers/payment.controller"));
const rateLimiter_1 = require("./middlewares/rateLimiter");
const rawBody_1 = require("./middlewares/rawBody");
const errorHandler_1 = require("./middlewares/errorHandler");
const notFound_1 = require("./middlewares/notFound");
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const campaign_routes_1 = __importDefault(require("./routes/campaign.routes"));
const category_routes_1 = __importDefault(require("./routes/category.routes"));
const donation_routes_1 = __importDefault(require("./routes/donation.routes"));
const payment_routes_1 = __importDefault(require("./routes/payment.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
function createApp() {
    const env = (0, env_1.getEnv)();
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({
        origin: env.NODE_ENV === "production" ? env.FRONTEND_URL : true,
        credentials: true,
    }));
    app.use((0, morgan_1.default)(env.NODE_ENV === "production" ? "combined" : "dev"));
    app.use((req, res, next) => {
        if (req.originalUrl.startsWith("/api/payments/stripe/webhook")) {
            next();
            return;
        }
        if (req.originalUrl.startsWith("/api/auth")) {
            next();
            return;
        }
        (0, rateLimiter_1.globalRateLimiter)(req, res, next);
    });
    app.post("/api/payments/stripe/webhook", express_1.default.raw({ type: "application/json", verify: rawBody_1.captureRawBody }), paymentController.stripeWebhook);
    app.use(express_1.default.json());
    app.use("/api/auth", rateLimiter_1.authRateLimiter, auth_routes_1.default);
    app.use("/api/users", user_routes_1.default);
    app.use("/api/campaigns", campaign_routes_1.default);
    app.use("/api/donations", donation_routes_1.default);
    app.use("/api/payments", payment_routes_1.default);
    app.use("/api/categories", category_routes_1.default);
    app.use("/api/admin", admin_routes_1.default);
    (0, bullBoard_1.attachBullBoard)(admin_routes_1.default);
    const swaggerSpec = (0, swagger_1.buildSwaggerSpec)();
    app.use("/api/docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swaggerSpec));
    app.use(notFound_1.notFound);
    app.use(errorHandler_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map