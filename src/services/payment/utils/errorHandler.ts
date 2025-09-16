import { Response } from "express";
import { errorLogger } from "./logger";
import { isPaymentError } from "../errors/paymentError";

interface ErrorResponse {
  success: false;
  message: string;
  errorCode?: string;
  originalError?: unknown;
  stack?: string;
}

export function handleError(
  error: unknown,
  res: Response,
  meta: Record<string, unknown> = {}
) {
  let errorResponse: ErrorResponse;
  let statusCode = 500;

  if (isPaymentError(error)) {
    // PaymentError specific
    errorResponse = {
      success: false,
      message: error.message,
      errorCode: error.errorCode,
      originalError: error.originalError,
      stack: error.stack,
    };
    statusCode = error.statusCode;
  } else if (error instanceof Error) {
    // Generic error
    errorResponse = {
      success: false,
      message: error.message,
      stack: error.stack,
    };
  } else {
    // Unknown error
    errorResponse = {
      success: false,
      message: "Unknown error occurred",
    };
  }

  // Log the error
  errorLogger.error("Error occurred", { error: errorResponse, ...meta });

  // Send response
  console.log("ok");
  res.status(statusCode).json(errorResponse);
}
