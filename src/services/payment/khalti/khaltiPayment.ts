import axios from "axios";
import { v4 as uuid } from "uuid";
import { BasePaymentGateway } from "../basePayment";

import {
  PaymentInitiationRequest,
  PaymentInitiationResponse,
  PaymentStatus,
} from "../types";

import { KhaltiConfig, KhaltiPaymentInfo } from "./types";
import { PaymentError } from "../errors/paymentError";
import { paymentSuccessHtml } from "../templates/paymentSuccess";
import { paymentFailureHtml } from "../templates/paymentFailure";

/**
 * Khalti Payment Gateway
 */
export class KhaltiGateway extends BasePaymentGateway<KhaltiConfig> {
  constructor(config: KhaltiConfig) {
    super(config);
    this.validateConfig(config);
  }

  private validateConfig(config: KhaltiConfig): void {
    const requiredFields: Array<keyof KhaltiConfig> = [
      "livePublicKey",
      "liveSecretKey",
      "khaltiVerifyPaymentUrl",
      "khaltiPaymentUrl",
      "successUrl",
      "failureUrl",
    ];

    const missingFields = requiredFields.filter((field) => !config[field]);
    if (missingFields.length > 0) {
      throw new PaymentError(
        `Missing required Khalti config fields: ${missingFields.join(", ")}`,
        undefined,
        "CONFIG_ERROR"
      );
    }
  }

  async initiatePayment(
    request: PaymentInitiationRequest
  ): Promise<PaymentInitiationResponse> {
    try {
      const response = await this.callKhaltiInitAPI(request);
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

  private async callKhaltiInitAPI(
    request: PaymentInitiationRequest
  ): Promise<PaymentInitiationResponse> {
    const paymentData = {
      amount: request.amount * 100, // Convert to Rupees
      purchase_order_id: uuid(), // purchase_order_id because we need to verify it later
      purchase_order_name: "test data",
      return_url: `${this.config.successUrl}`, // it can be even managed from frontedn
      website_url: "http://localhost:3000",
    };

    const headersList = {
      Authorization: `Key ${this.config.liveSecretKey}`,
      "Content-Type": "application/json",
    };

    const bodyContent = JSON.stringify(paymentData);

    const reqOptions = {
      url: `${this.config.khaltiPaymentUrl}`,
      method: "POST",
      headers: headersList,
      data: bodyContent,
    };

    try {
      const response = await axios.request(reqOptions);
      console.log("response", response);
      return {
        success: true,
        paymentUrl: response?.data?.payment_url,
        gatewayTransactionId: response.data?.pidx,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new PaymentError(
          `Khalti API error: ${error}`,
          error,
          "API_ERROR"
        );
      }
      throw error;
    }
  }

  private async verifyKhaltiPayment(pidx: string) {
    const headersList = {
      Authorization: `Key ${this.config.liveSecretKey}`,
      "Content-Type": "application/json",
    };

    const bodyContent = JSON.stringify({ pidx });

    const reqOptions = {
      url: `${this.config.khaltiVerifyPaymentUrl}`,
      method: "POST",
      headers: headersList,
      data: bodyContent,
    };

    try {
      const response = await axios.request(reqOptions);
      console.log("response", response?.status, "status of response");
      if (response?.status !== 200) {
        throw new PaymentError(
          `Khalti API error: ${response?.data?.message}`,
          response?.data,
          "API_ERROR"
        );
      }
      return response.data?.data;
    } catch (error) {
      console.log("error", error);
      if (axios.isAxiosError(error)) {
        throw new PaymentError(
          `Khalti API error: ${error}`,
          error,
          "API_ERROR"
        );
      }
      throw error;
    }
  }

  async verifyPayment(data: KhaltiPaymentInfo): Promise<any> {
    try {
      const paymentInfo = await this.verifyKhaltiPayment(data.pidx);

      let updateStatus: PaymentStatus;
      let htmlResponse: string;

      // Check if payment is completed and details match
      if (
        paymentInfo?.status !== "Completed" ||
        paymentInfo.transaction_id !== data.transaction_id ||
        Number(paymentInfo.total_amount) !== Number(data.amount)
      ) {
        updateStatus = PaymentStatus.FAILURE;
        htmlResponse = paymentFailureHtml();
      }

      // Success
      updateStatus = PaymentStatus.SUCCESS;
      htmlResponse = paymentSuccessHtml({
        transactionId: data.transaction_id,
        amount: data.amount,
        paymentDate: new Date().toISOString(),
        status: updateStatus,
        paymentMethod: "Khalti",
        productCode: "",
      });
      return {
        status: updateStatus,
        html: htmlResponse,
        transactionCode: data?.transaction_id,
        transactionDetails: paymentInfo,
      };
    } catch (error) {
      throw new PaymentError(
        "Error in verifying payment",
        error,
        "PAYMENT_ERROR"
      );
    }
  }
}
