import Queue from "bull";
import { prisma } from "../config/database";
import { getEnv } from "../config/env";
import { processRecurringDonationJob } from "../services/recurringDonation.job";

const QUEUE_NAME = "recurring-donations";

let queue: Queue.Queue | undefined;

export function getRecurringDonationQueue(): Queue.Queue {
  if (!queue) {
    const { REDIS_URL } = getEnv();
    queue = new Queue(QUEUE_NAME, REDIS_URL);
    void queue.process("process-recurring-donation", async (job) => {
      const recurringId = job.data.recurringDonationId as number;
      await processRecurringDonationJob(recurringId);
      const rec = await prisma.recurringDonation.findUnique({ where: { id: recurringId } });
      if (rec?.status === "active") {
        const q = getRecurringDonationQueue();
        const delay = Math.max(0, rec.next_billing_date.getTime() - Date.now());
        await q.add(
          "process-recurring-donation",
          { recurringDonationId: rec.id },
          {
            delay,
            jobId: `recurring-${rec.id}-${rec.next_billing_date.getTime()}`,
            removeOnComplete: true,
          },
        );
      }
    });
  }
  return queue;
}

export async function scheduleRecurringDonationJob(
  recurringDonationId: number,
  runAt: Date,
): Promise<void> {
  const q = getRecurringDonationQueue();
  const delay = Math.max(0, runAt.getTime() - Date.now());
  await q.add(
    "process-recurring-donation",
    { recurringDonationId },
    {
      delay,
      jobId: `recurring-${recurringDonationId}-${runAt.getTime()}`,
      removeOnComplete: true,
    },
  );
}
