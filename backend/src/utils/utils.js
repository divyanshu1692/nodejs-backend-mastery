export function genrateOtp () {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getOtpHtml(otp) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>OTP Verification</title>
        <style>
            body {
                margin: 0;
                padding: 0;
                font-family: Arial, Helvetica, sans-serif;
                background-color: #f4f6f9;
                color: #333;
            }

            .container {
                max-width: 500px;
                margin: 40px auto;
                padding: 20px;
            }

            .card {
                background: #ffffff;
                border-radius: 12px;
                padding: 35px 30px;
                text-align: center;
                box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
            }

            .header {
                font-size: 24px;
                font-weight: bold;
                color: #2563eb;
                margin-bottom: 15px;
            }

            .message {
                font-size: 15px;
                line-height: 1.6;
                color: #666;
            }

            .otp-box {
                background: #eff6ff;
                border: 1px dashed #2563eb;
                border-radius: 8px;
                padding: 18px;
                margin: 25px 0;
            }

            .otp {
                font-size: 32px;
                font-weight: bold;
                letter-spacing: 10px;
                color: #2563eb;
                margin: 0;
            }

            .expiry {
                font-size: 13px;
                color: #e11d48;
                margin-top: 15px;
            }

            .footer {
                font-size: 12px;
                color: #999;
                margin-top: 30px;
                line-height: 1.6;
            }
        </style>
    </head>

    <body>
        <div class="container">
            <div class="card">

                <div class="header">
                    OTP Verification
                </div>

                <p class="message">
                    Hello,
                    <br />
                    We received a request to verify your email address.
                    Please use the OTP below to complete your verification.
                </p>

                <div class="otp-box">
                    <p class="otp">${otp}</p>
                </div>

                <p class="expiry">
                    This OTP is valid for 15 minutes.
                </p>

                <p class="message">
                    For security reasons, please do not share this OTP
                    with anyone.
                </p>

                <div class="footer">
                    If you did not request this verification, please ignore this email.
                    <br /><br />
                    &copy; ${new Date().getFullYear()} Your Company. All rights reserved.
                </div>

            </div>
        </div>
    </body>
    </html>
    `;
}