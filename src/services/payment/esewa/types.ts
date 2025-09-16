import { PaymentStatus } from "../types";

export enum ESEWAPaymentStatus {
  PENDING = "PENDING",
  COMPLETE = "COMPLETE",
  "FULL_REFUND" = "FULL_REFUND",
  "PARTIAL_REFUND" = "PARTIAL_REFUND",
  AMBIGUOUS = "AMBIGUOUS",
  NOT_FOUND = "NOT_FOUND",
  CANCELED = "CANCELED",
}

export interface EsewaConfig {
  merchantId: string;
  successUrl: string;
  failureUrl: string;
  esewaPaymentUrl: string;
  secret: string;
}

export interface IVerifyEsewaPayment {
  status: PaymentStatus;
  html: string;
  transactionCode: string;
  transactionDetails: string;
}
