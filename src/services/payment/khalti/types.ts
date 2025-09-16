export interface KhaltiPaymentInfo {
  pidx: string;
  txnId: string;
  amount: string;
  transaction_id: string;
}

export interface KhaltiConfig {
  livePublicKey: string;
  liveSecretKey: string;
  khaltiVerifyPaymentUrl: string;
  khaltiPaymentUrl: string;
  successUrl: string;
  failureUrl: string;
}
