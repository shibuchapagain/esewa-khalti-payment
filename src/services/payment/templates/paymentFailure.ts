export const paymentFailureHtml = () => {
  return `
      <!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Payment Failed</title><style>body {font-family: Arial, sans-serif; background-color: #f0f8ff; color: #333; text-align: center; padding-top: 100px;}.container {max-width: 400px; margin: auto; background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);}h1 {color: #dc3545;}.btn {display: inline-block; margin-top: 20px; padding: 10px 20px; font-size: 16px; color: #fff; background-color: #007bff; text-decoration: none; border-radius: 5px;}.btn:hover {background-color: #0056b3;}</style></head><body><div class="container"><h1>Payment Failed!</h1><p>Your payment has failed. Please try again.</p><a href="http://localhost:5173" class="btn">Go to Homepage</a></div></body></html>
    `;
};
