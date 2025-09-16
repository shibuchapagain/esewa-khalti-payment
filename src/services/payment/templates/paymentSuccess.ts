interface PaymentSuccessHtmlData {
  transactionId: string;
  amount: string;
  paymentDate: string;
  status: string;
  paymentMethod: string;
  productCode: string;
}

export const paymentSuccessHtml = (data: PaymentSuccessHtmlData) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Success</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #f0f8ff;
          color: #333;
          text-align: center;
          padding-top: 50px;
        }
        .container {
          max-width: 600px;
          margin: auto;
          background: #fff;
          padding: 30px;
          border-radius: 10px;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        }
        h1 {
          color: #28a745;
          margin-bottom: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 10px;
          text-align: left;
        }
        th {
          background-color: #f2f2f2;
        }
        .btn {
          display: inline-block;
          margin-top: 20px;
          padding: 12px 25px;
          font-size: 16px;
          color: #fff;
          background-color: #007bff;
          text-decoration: none;
          border-radius: 5px;
        }
        .btn:hover {
          background-color: #0056b3;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Payment Success!</h1>
        <p>Your payment has been processed successfully. Here are the details:</p>
        <table>
          <tr>
            <th>Transaction ID</th>
            <td>${data.transactionId}</td>
          </tr>
          <tr>
            <th>Amount</th>
            <td>${data.amount}</td>
          </tr>
          <tr>
            <th>Payment Date</th>
            <td>${data.paymentDate}</td>
          </tr>
          <tr>
            <th>Status</th>
            <td>${data.status}</td>
          </tr>

          <tr>
              <th>Payment Method</th>
              <td>${data.paymentMethod}</td>
          </tr>

          <tr>
              <th>Product Code</th>
              <td>${data.productCode}</td>
          </tr>

        </table>
        <a href="http://localhost:5173" class="btn">Go to Homepage</a>
      </div>
    </body>
    </html>
    `;
};
