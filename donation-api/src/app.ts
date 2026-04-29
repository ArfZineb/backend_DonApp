import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { attachBullBoard } from "./config/bullBoard";
import { getEnv } from "./config/env";
import { buildSwaggerSpec } from "./config/swagger";
import * as paymentController from "./controllers/payment.controller";
import { authRateLimiter, globalRateLimiter } from "./middlewares/rateLimiter";
import { captureRawBody } from "./middlewares/rawBody";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import adminRoutes from "./routes/admin.routes";
import authRoutes from "./routes/auth.routes";
import campaignRoutes from "./routes/campaign.routes";
import categoryRoutes from "./routes/category.routes";
import donationRoutes from "./routes/donation.routes";
import paymentRoutes from "./routes/payment.routes";
import userRoutes from "./routes/user.routes";

export function createApp(): express.Application {
  const env = getEnv();
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.NODE_ENV === "production" ? env.FRONTEND_URL : true,
      credentials: true,
    }),
  );
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

  app.use((req, res, next) => {
    if (req.originalUrl.startsWith("/api/payments/stripe/webhook")) {
      next();
      return;
    }
    if (req.originalUrl.startsWith("/api/auth")) {
      next();
      return;
    }
    globalRateLimiter(req, res, next);
  });

  app.post(
    "/api/payments/stripe/webhook",
    express.raw({ type: "application/json", verify: captureRawBody }),
    paymentController.stripeWebhook,
  );

  app.use(express.json());

  app.use("/api/auth", authRateLimiter, authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/campaigns", campaignRoutes);
  app.use("/api/donations", donationRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/admin", adminRoutes);
  attachBullBoard(adminRoutes);

  const swaggerSpec = buildSwaggerSpec();
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
