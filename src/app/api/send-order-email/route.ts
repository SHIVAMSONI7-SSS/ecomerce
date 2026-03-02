import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface OrderItem {
    id: number;
    title: string;
    price: number;
    discountedPrice: number;
    quantity: number;
}

export async function POST(req: NextRequest) {
    try {
        const { cartItems, totalPrice, customerName, customerEmail } = await req.json();

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_APP_PASSWORD,
            },
        });

        const shipping = cartItems.length > 0 ? 15 : 0;
        const grandTotal = (totalPrice + shipping).toFixed(2);

        const itemRows = cartItems
            .map(
                (item: OrderItem) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;font-size:14px;color:#333;">${item.title}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;font-size:14px;color:#333;text-align:center;">${item.quantity}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;font-size:14px;color:#333;text-align:right;">$${(item.discountedPrice * item.quantity).toFixed(2)}</td>
        </tr>`
            )
            .join("");

        const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Order Confirmation</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#3C50E0 0%,#6366f1 100%);padding:40px 40px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700;letter-spacing:-0.5px;">NextCommerce</h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:15px;">Premium Electronics Store</p>
            </td>
          </tr>

          <!-- Success Badge -->
          <tr>
            <td style="padding:32px 40px 0;text-align:center;">
              <div style="display:inline-block;background:#f0fdf4;border:2px solid #22c55e;border-radius:50px;padding:10px 24px;">
                <span style="color:#16a34a;font-weight:600;font-size:15px;">✓ &nbsp;Order Confirmed!</span>
              </div>
            </td>
          </tr>

          <!-- Greeting -->
          <tr>
            <td style="padding:24px 40px 8px;">
              <h2 style="margin:0;color:#1a1a2e;font-size:22px;font-weight:600;">
                Thank you${customerName ? `, ${customerName}` : ""}! 🎉
              </h2>
              <p style="margin:10px 0 0;color:#6b7280;font-size:15px;line-height:1.6;">
                Your order has been placed successfully. We're preparing your items and will notify you when they ship.
              </p>
            </td>
          </tr>

          <!-- Order Summary -->
          <tr>
            <td style="padding:24px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fa;border-radius:12px;overflow:hidden;">
                <tr>
                  <th style="padding:12px 12px;background:#eef2ff;text-align:left;font-size:13px;font-weight:600;color:#3C50E0;text-transform:uppercase;letter-spacing:0.5px;">Product</th>
                  <th style="padding:12px 12px;background:#eef2ff;text-align:center;font-size:13px;font-weight:600;color:#3C50E0;text-transform:uppercase;letter-spacing:0.5px;">Qty</th>
                  <th style="padding:12px 12px;background:#eef2ff;text-align:right;font-size:13px;font-weight:600;color:#3C50E0;text-transform:uppercase;letter-spacing:0.5px;">Total</th>
                </tr>
                ${itemRows}
                <tr>
                  <td colspan="2" style="padding:10px 12px;font-size:14px;color:#6b7280;">Shipping Fee</td>
                  <td style="padding:10px 12px;font-size:14px;color:#333;text-align:right;">$${shipping}.00</td>
                </tr>
                <tr style="background:#eef2ff;">
                  <td colspan="2" style="padding:12px 12px;font-size:15px;font-weight:700;color:#1a1a2e;">Grand Total</td>
                  <td style="padding:12px 12px;font-size:15px;font-weight:700;color:#3C50E0;text-align:right;">$${grandTotal}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td style="padding:8px 40px 32px;text-align:center;">
              <a href="http://localhost:3000/shop-with-sidebar"
                 style="display:inline-block;background:linear-gradient(135deg,#3C50E0,#6366f1);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-size:15px;font-weight:600;letter-spacing:0.3px;">
                Continue Shopping →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8f9fa;padding:24px 40px;text-align:center;border-top:1px solid #e5e7eb;">
              <p style="margin:0;color:#9ca3af;font-size:13px;">
                Questions? Contact us at <a href="mailto:support@nextcommerce.com" style="color:#3C50E0;text-decoration:none;">support@nextcommerce.com</a>
              </p>
              <p style="margin:8px 0 0;color:#d1d5db;font-size:12px;">
                © 2026 NextCommerce · All rights reserved
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

        await transporter.sendMail({
            from: `"NextCommerce" <${process.env.GMAIL_USER}>`,
            to: "shivamsoni20079835@gmail.com",
            subject: "✅ Your Order is Confirmed – NextCommerce",
            html,
        });

        // Also send a copy to customer if they provided an email
        if (customerEmail && customerEmail !== "shivamsoni20079835@gmail.com") {
            await transporter.sendMail({
                from: `"NextCommerce" <${process.env.GMAIL_USER}>`,
                to: customerEmail,
                subject: "✅ Your Order is Confirmed – NextCommerce",
                html,
            });
        }

        return NextResponse.json({ success: true, message: "Order confirmation email sent!" });
    } catch (error: unknown) {
        console.error("Email sending error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: "Failed to send email", details: errorMessage },
            { status: 500 }
        );
    }
}
