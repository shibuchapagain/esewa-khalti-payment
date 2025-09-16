import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

import { esewaPaymentService } from "./services";
import { khaltiPaymentService } from "./services";

import { KhaltiPaymentInfo } from "./services/payment/khalti/types";
import { successLogger } from "./services/payment/utils/logger";
import { PaymentError } from "./services/payment/errors/paymentError";
import { handleError } from "./services/payment/utils/errorHandler";

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "api working",
  });
});

app.get("/esewa/initiate", async (req: Request, res: Response) => {
  try {
    const response = await esewaPaymentService.initiatePayment({
      amount: 100,
      transactionId: uuidv4(),
    });
    res.json(response);
  } catch (error) {
    handleError(error, res);
  }
});

app.get("/khalti/initiate", async (req: Request, res: Response) => {
  try {
    const response = await khaltiPaymentService.initiatePayment({
      amount: 100,
      transactionId: uuidv4(),
    });
    successLogger.info("Esewa payment success", {
      response,
    });
    res.json(response);
  } catch (error) {
    handleError(error, res);
  }
});

app.get("/khalti/success", async (req, res) => {
  try {
    const verifyPayment: KhaltiPaymentInfo = {
      pidx: req.query.pidx as string,
      txnId: req.query.tidx as string,
      amount: req.query.amount as string,
      transaction_id: req.query.transaction_id as string,
    };
    if (
      !verifyPayment.pidx ||
      !verifyPayment.txnId ||
      !verifyPayment.amount ||
      !verifyPayment.transaction_id
    ) {
      res.status(400).json({
        message: "sorry",
      });
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const response = await khaltiPaymentService.verifyPayment(verifyPayment);
    // res.json(response);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    res.send(response?.html);
  } catch (error) {
    handleError(error, res, { query: req.query });
  }
});

app.get("/esewa/success", async (req, res) => {
  try {
    const queryString = req.query.data as string;
    if (!queryString) {
      throw new PaymentError("Missing query parameter", null, "MISSING_QUERY");
    }

    successLogger.info("Esewa payment success", {
      query: queryString,
    });

    const response = await esewaPaymentService.verifyPayment(queryString);

    // Log success
    successLogger.info("Esewa payment success", {
      query: queryString,
      response,
    });

    // res.json(response);
    res.send(response?.html);
  } catch (error) {
    handleError(error, res, { query: req.query });
  }
});

// Start the server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on port ${port}`);
});
