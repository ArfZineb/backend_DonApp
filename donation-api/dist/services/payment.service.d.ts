import type { Request } from "express";
export declare function assertPaymentOwner(userId: number, paymentId: number): Promise<void>;
export declare function createStripePaymentIntent(userId: number, paymentId: number): Promise<{
    clientSecret: string;
}>;
export declare function handleStripeWebhook(req: Request): Promise<void>;
export declare function createPayPalOrder(userId: number, paymentId: number): Promise<{
    orderId: string;
}>;
export declare function capturePayPalOrder(userId: number, orderId: string): Promise<void>;
export declare function finalizeSuccessfulPayment(paymentId: number, transactionId: string, receiptUrl: string | undefined): Promise<void>;
