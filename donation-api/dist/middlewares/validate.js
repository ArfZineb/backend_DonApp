"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const response_1 = require("../utils/response");
function validate(schema) {
    return (req, res, next) => {
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            (0, response_1.sendError)(res, 400, "Validation failed", parsed.error.flatten());
            return;
        }
        req.body = parsed.data;
        next();
    };
}
//# sourceMappingURL=validate.js.map