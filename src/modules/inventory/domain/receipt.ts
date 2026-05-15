export interface Receipt {
    id: string;
    product: string;
    quantity: number;
    batch: string;
    expiresAt: string;
    createdAt: string;
}

export interface RegisterReceiptInput {
    product: string;
    quantity: number;
    batch: string;
    expiresAt: string;
}
