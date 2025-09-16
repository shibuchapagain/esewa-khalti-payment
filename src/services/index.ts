import { esewaConfig } from "./payment/esewa/esewaConfig";
import { EsewaGateway } from "./payment/esewa/esewaPayment";

import { khaltiConfig } from "./payment/khalti/khaltiConfig";
import { KhaltiGateway } from "./payment/khalti/khaltiPayment";

//
export const esewaPaymentService = new EsewaGateway(esewaConfig);
export const khaltiPaymentService = new KhaltiGateway(khaltiConfig);
