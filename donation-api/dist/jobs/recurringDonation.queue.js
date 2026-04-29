"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecurringDonationQueue = getRecurringDonationQueue;
exports.scheduleRecurringDonationJob = scheduleRecurringDonationJob;
const bull_1 = __importDefault(require("bull"));
const database_1 = require("../config/database");
const env_1 = require("../config/env");
const recurringDonation_job_1 = require("../services/recurringDonation.job");
const QUEUE_NAME = "recurring-donations";
let queue;
function getRecurringDonationQueue() {
    if (!queue) {
        const { REDIS_URL } = (0, env_1.getEnv)();
        queue = new bull_1.default(QUEUE_NAME, REDIS_URL);
        void queue.process("process-recurring-donation", async (job) => {
            const recurringId = job.data.recurringDonationId;
            await (0, recurringDonation_job_1.processRecurringDonationJob)(recurringId);
            const rec = await database_1.prisma.recurringDonation.findUnique({ where: { id: recurringId } });
            if (rec?.status === "active") {
                const q = getRecurringDonationQueue();
                const delay = Math.max(0, rec.next_billing_date.getTime() - Date.now());
                await q.add("process-recurring-donation", { recurringDonationId: rec.id }, {
                    delay,
                    jobId: `recurring-${rec.id}-${rec.next_billing_date.getTime()}`,
                    removeOnComplete: true,
                });
            }
        });
    }
    return queue;
}
async function scheduleRecurringDonationJob(recurringDonationId, runAt) {
    const q = getRecurringDonationQueue();
    const delay = Math.max(0, runAt.getTime() - Date.now());
    await q.add("process-recurring-donation", { recurringDonationId }, {
        delay,
        jobId: `recurring-${recurringDonationId}-${runAt.getTime()}`,
        removeOnComplete: true,
    });
}
//# sourceMappingURL=recurringDonation.queue.js.map