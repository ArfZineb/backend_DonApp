import Queue from "bull";
export declare function getRecurringDonationQueue(): Queue.Queue;
export declare function scheduleRecurringDonationJob(recurringDonationId: number, runAt: Date): Promise<void>;
