type PayPalHttpClientInstance = {
    execute: (request: unknown) => Promise<{
        result: PayPalCaptureResult;
    }>;
};
type PayPalMutableRequest = {
    prefer: (value: string) => void;
    requestBody: (body: unknown) => void;
};
type PayPalCaptureResult = {
    id?: string;
    purchase_units?: Array<{
        reference_id?: string;
        payments?: {
            captures?: Array<{
                id?: string;
            }>;
        };
    }>;
};
export declare function getPayPalClient(): PayPalHttpClientInstance;
export declare function isPayPalConfigured(): boolean;
export declare function newPayPalOrdersCreateRequest(): PayPalMutableRequest;
export declare function newPayPalOrdersCaptureRequest(orderId: string): PayPalMutableRequest;
export {};
