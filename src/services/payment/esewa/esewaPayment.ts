import axios from "axios";
import { BasePaymentGateway } from "../basePayment";

import {
  PaymentInitiationRequest,
  PaymentInitiationResponse,
  PaymentStatus,
} from "../types";

import {
  decodeEsewaPaymentInfo,
  generateHmacSha256Hash,
  safeStringify,
} from "./esewaHelper";

import { EsewaConfig, ESEWAPaymentStatus, IVerifyEsewaPayment } from "./types";
import { PaymentError } from "../errors/paymentError";
import { paymentFailureHtml } from "../templates/paymentFailure";
import { paymentSuccessHtml } from "../templates/paymentSuccess";

/**
 * Esewa Payment Gateway
 */
export class EsewaGateway extends BasePaymentGateway<EsewaConfig> {
  constructor(config: EsewaConfig) {
    super(config);
    this.validateConfig(config);
  }

  private validateConfig(config: EsewaConfig): void {
    const requiredFields: Array<keyof EsewaConfig> = [
      "merchantId",
      "successUrl",
      "failureUrl",
      "esewaPaymentUrl",
      "secret",
    ];

    const missingFields = requiredFields.filter((field) => !config[field]);
    if (missingFields.length > 0) {
      throw new PaymentError(
        `Missing required Esewa config fields: ${missingFields.join(", ")}`,
        undefined,
        "CONFIG_ERROR"
      );
    }
  }

  async initiatePayment(
    request: PaymentInitiationRequest
  ): Promise<PaymentInitiationResponse> {
    try {
      const response = await this.callEsewaInitAPI(request);
      return {
        success: true,
        paymentUrl: response.paymentUrl,
        gatewayTransactionId: response.gatewayTransactionId,
      };
    } catch (error) {
      throw new PaymentError(
        "Error in initiate payment",
        error,
        "PAYMENT_ERROR"
      );
    }
  }

  private async callEsewaInitAPI(
    request: PaymentInitiationRequest
  ): Promise<PaymentInitiationResponse> {
    const paymentData = {
      amount: request.amount,
      failure_url: this.config.failureUrl,
      product_delivery_charge: "0",
      product_service_charge: "0",
      product_code: this.config.merchantId,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      success_url: this.config.successUrl,
      tax_amount: "0",
      total_amount: request.amount,
      transaction_uuid: request.transactionId,
    };

    const data = `total_amount=${paymentData.total_amount},transaction_uuid=${paymentData.transaction_uuid},product_code=${paymentData.product_code}`;

    const signature = generateHmacSha256Hash(data, this.config.secret);

    // eslint-disable-next-line no-useless-catch
    try {
      const payment = await axios.post(this.config.esewaPaymentUrl, null, {
        params: { ...paymentData, signature },
      });
      const response = JSON.parse(safeStringify(payment));

      if (response.status !== 200) {
        throw new PaymentError(
          `Esewa API returned status ${response.status}`,
          undefined,
          "API_ERROR"
        );
      }

      return {
        success: true,
        paymentUrl: response?.request?.res?.responseUrl,
        gatewayTransactionId: response?.data?.transaction_id,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new PaymentError(`Esewa API error: ${error}`, error, "API_ERROR");
      }
      throw error;
    }
  }

  private async callEsewaVerifyAPI(encodedData: string) {
    try {
      let decodedData = decodeEsewaPaymentInfo(encodedData);
      let headersList = {
        Accept: "application/json",
        "Content-Type": "application/json",
      };
      const data = `transaction_code=${decodedData.transaction_code},status=${decodedData.status},total_amount=${decodedData?.total_amount},transaction_uuid=${decodedData.transaction_uuid},product_code=${this.config.merchantId},signed_field_names=${decodedData.signed_field_names}`;
      const hash = generateHmacSha256Hash(data, this.config.secret);

      let reqOptions = {
        url: `https://rc-epay.esewa.com.np/api/epay/transaction/status/?product_code=${this.config.merchantId}&total_amount=${decodedData?.total_amount}&transaction_uuid=${decodedData.transaction_uuid}`,
        method: "GET",
        headers: headersList,
      };

      if (hash !== decodedData.signature) {
        throw new PaymentError(
          "Error in verify esewa payment",
          "Invalid Signature",
          "SIGNATURE_ERROR"
        );
      }
      let response = await axios.request(reqOptions);

      if (
        response.data.status !== "COMPLETE" ||
        response.data.transaction_uuid !== decodedData.transaction_uuid ||
        Number(response.data.total_amount) !== Number(decodedData.total_amount)
      ) {
        throw new PaymentError("Invalid Payment", undefined, "PAYMENT_ERROR");
      }

      return { response: response.data, decodedData };
    } catch (error) {
      throw error;
    }
  }

  async verifyPayment(data: string): Promise<IVerifyEsewaPayment> {
    try {
      const response = await this.callEsewaVerifyAPI(data);
      const decodePaymentInfo = response?.decodedData;
      const paymentStatus = decodePaymentInfo?.status;
      const transactionCode = decodePaymentInfo?.transaction_code;
      const paymentInfo = JSON.stringify(decodePaymentInfo);

      let updateStatus: PaymentStatus;
      let htmlResponse: string;

      switch (paymentStatus) {
        case ESEWAPaymentStatus.PENDING:
          updateStatus = PaymentStatus.PENDING;
          htmlResponse = paymentFailureHtml();
          break;

        case ESEWAPaymentStatus.COMPLETE:
          updateStatus = PaymentStatus.SUCCESS;
          htmlResponse = paymentSuccessHtml({
            transactionId: transactionCode,
            amount: decodePaymentInfo?.total_amount,
            paymentDate: new Date().toISOString(),
            status: paymentStatus,
            paymentMethod: "Esewa",
            productCode: decodePaymentInfo?.product_code,
          });

          // DO SOME OPERATION AFTER PAYMENT SUCCESS
          break;

        default:
          updateStatus = PaymentStatus.FAILURE;
          htmlResponse = paymentFailureHtml();
          break;
      }

      // Return the status and HTML response
      return {
        status: updateStatus,
        html: htmlResponse,
        transactionCode,
        transactionDetails: paymentInfo,
      };
    } catch (error) {
      throw new PaymentError("Failed to verify payment", error);
    }
  }
}
