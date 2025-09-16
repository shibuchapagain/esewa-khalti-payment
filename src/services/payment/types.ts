export interface PaymentInitiationRequest {
  amount: number;
  transactionId: string;
}

export interface PaymentVerificationRequest {
  transactionId: string;
  gatewayToken: string;
}

export interface PaymentInitiationResponse {
  success: boolean;
  paymentUrl?: string;
  gatewayTransactionId?: string;
  error?: string;
}

export interface PaymentVerificationResponse {
  success: boolean;
  verified: boolean;
  transactionDetails?: Record<string, unknown>;
  error?: string;
}

export enum PaymentStatus {
  SUCCESS = "success",
  FAILURE = "failure",
  PENDING = "pending",
}
