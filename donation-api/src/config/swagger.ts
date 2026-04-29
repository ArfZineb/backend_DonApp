import path from "path";
import swaggerJSDoc from "swagger-jsdoc";

export function buildSwaggerSpec(): Record<string, unknown> {
  return swaggerJSDoc({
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
    apis: [path.join(process.cwd(), "src", "routes", "*.ts")],
  }) as Record<string, unknown>;
}
