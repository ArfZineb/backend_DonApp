"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachBullBoard = attachBullBoard;
const api_1 = require("@bull-board/api");
const bullAdapter_1 = require("@bull-board/api/bullAdapter");
const express_1 = require("@bull-board/express");
const recurringDonation_queue_1 = require("../jobs/recurringDonation.queue");
function attachBullBoard(router) {
    const serverAdapter = new express_1.ExpressAdapter();
    serverAdapter.setBasePath("/api/admin/queues");
    (0, api_1.createBullBoard)({
        queues: [new bullAdapter_1.BullAdapter((0, recurringDonation_queue_1.getRecurringDonationQueue)())],
        serverAdapter,
    });
    router.use("/queues", serverAdapter.getRouter());
}
//# sourceMappingURL=bullBoard.js.map