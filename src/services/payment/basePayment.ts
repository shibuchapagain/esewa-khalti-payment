import { KhaltiPaymentInfo } from "./khalti/types";
import { PaymentInitiationRequest, PaymentInitiationResponse } from "./types";

/**
 * Payment Gateway Interface
 */
export abstract class BasePaymentGateway<ConfigType> {
  protected config: ConfigType;

  constructor(config: ConfigType) {
    this.config = config;
  }

  public abstract initiatePayment(
    request: PaymentInitiationRequest
  ): Promise<PaymentInitiationResponse>;

  public abstract verifyPayment(data: string | KhaltiPaymentInfo): object;
}
