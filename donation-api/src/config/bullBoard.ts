import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import type { Router } from "express";
import { getRecurringDonationQueue } from "../jobs/recurringDonation.queue";

export function attachBullBoard(router: Router): void {
  const serverAdapter = new ExpressAdapter();
  serverAdapter.setBasePath("/api/admin/queues");
  createBullBoard({
    queues: [new BullAdapter(getRecurringDonationQueue())],
    serverAdapter,
  });
  router.use("/queues", serverAdapter.getRouter());
}
