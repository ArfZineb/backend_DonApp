"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.captureRawBody = captureRawBody;
function captureRawBody(req, _res, buf, _encoding) {
    if (buf?.length) {
        req.rawBody = Buffer.from(buf);
    }
}
//# sourceMappingURL=rawBody.js.map