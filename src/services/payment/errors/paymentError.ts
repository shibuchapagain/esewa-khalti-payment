// errors/PaymentError.ts
export class PaymentError extends Error {
  public statusCode: number;
  public errorCode: string;
  public originalError?: unknown;

  constructor(
    message: string,
    originalError: unknown = null,
    errorCode: string = "PAYMENT_ERROR",
    statusCode: number = 400
  ) {
    super(message);
    this.name = "PaymentError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.originalError = originalError;

    if (typeof Error.captureStackTrace === "function") {
      Error.captureStackTrace(this, this.constructor);
    } else {
      this.stack = new Error(message).stack;
    }
  }
}

export function isPaymentError(error: unknown): error is PaymentError {
  return error instanceof PaymentError;
}