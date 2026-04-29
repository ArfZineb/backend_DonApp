import type { Frequency, PaymentProvider } from "@prisma/client";
import { Prisma } from "@prisma/client";
export declare function createDonation(input: {
    donorId: number;
    campaignId: number;
    amount: number;
    is_anonymous: boolean;
    is_recurring: boolean;
    message?: string;
    provider: PaymentProvider;
    frequency?: Frequency;
}): Promise<{
    donation: {
        id: number;
        donor_id: number;
        campaign_id: number;
        payment_id: number;
        amount: Prisma.Decimal;
        is_anonymous: boolean;
        is_recurring: boolean;
        message: string | null;
        donated_at: Date;
    };
    payment: {
        id: number;
        status: import("@prisma/client").$Enums.PaymentStatus;
        amount: Prisma.Decimal;
        user_id: number;
        provider: import("@prisma/client").$Enums.PaymentProvider;
        transaction_id: string;
        currency: string;
        receipt_url: string | null;
        processed_at: Date;
    };
    recurringId: number | undefined;
}>;
export declare function getDonationForDonor(donationId: number, donorId: number): Promise<{
    campaign: {
        id: number;
        is_verified: boolean;
        created_at: Date;
        updated_at: Date;
        creator_id: number;
        category_id: number;
        title: string;
        description: string;
        goal_amount: Prisma.Decimal;
        raised_amount: Prisma.Decimal;
        cover_image_url: string | null;
        status: import("@prisma/client").$Enums.CampaignStatus;
        deadline: Date;
    };
    payment: {
        id: number;
        status: import("@prisma/client").$Enums.PaymentStatus;
        amount: Prisma.Decimal;
        user_id: number;
        provider: import("@prisma/client").$Enums.PaymentProvider;
        transaction_id: string;
        currency: string;
        receipt_url: string | null;
        processed_at: Date;
    };
    recurring_donation: {
        id: number;
        created_at: Date;
        status: import("@prisma/client").$Enums.RecurringStatus;
        donation_id: number;
        frequency: import("@prisma/client").$Enums.Frequency;
        next_billing_date: Date;
    } | null;
} & {
    id: number;
    donor_id: number;
    campaign_id: number;
    payment_id: number;
    amount: Prisma.Decimal;
    is_anonymous: boolean;
    is_recurring: boolean;
    message: string | null;
    donated_at: Date;
}>;
