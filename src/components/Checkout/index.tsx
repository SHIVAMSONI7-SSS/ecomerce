"use client";
import React from "react";
import Breadcrumb from "../Common/Breadcrumb";
import Login from "./Login";
import Shipping from "./Shipping";
import ShippingMethod from "./ShippingMethod";
import PaymentMethod from "./PaymentMethod";
import Coupon from "./Coupon";
import Billing from "./Billing";
import OrderList from "./OrderList";
import { useAppSelector } from "@/redux/store";
import { selectTotalPrice, removeAllItemsFromCart } from "@/redux/features/cart-slice";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { saveOrder } from "@/lib/orderStorage";

const Checkout = () => {
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);
  const router = useRouter();
  const dispatch = useDispatch();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Collect customer info from form
    const form = e.target as HTMLFormElement;
    const firstName = (form.querySelector("#firstName") as HTMLInputElement)?.value || "";
    const lastName = (form.querySelector("#lastName") as HTMLInputElement)?.value || "";
    const email = (form.querySelector("#email") as HTMLInputElement)?.value || "";
    const phone = (form.querySelector("#phone") as HTMLInputElement)?.value || "";
    const address = (form.querySelector("#address") as HTMLInputElement)?.value || "";

    // Build order summary text for the email
    const shipping = 15;
    const grandTotal = (totalPrice + shipping).toFixed(2);

    const itemSummary = cartItems
      .map(
        (item) =>
          `• ${item.title} × ${item.quantity} = $${(item.discountedPrice * item.quantity).toFixed(2)}`
      )
      .join("\n");

    const orderMessage = `
🛒 NEW ORDER RECEIVED – NextCommerce

Customer: ${firstName} ${lastName}
Email: ${email}
Phone: ${phone}
Address: ${address}

──────────────────────
ORDER ITEMS:
${itemSummary}
──────────────────────
Shipping Fee: $${shipping}.00
GRAND TOTAL: $${grandTotal}
──────────────────────

Thank you for shopping at NextCommerce!
    `.trim();

    // Save order to localStorage for tracking
    saveOrder({
      items: cartItems,
      subtotal: totalPrice,
      customerName: `${firstName} ${lastName}`.trim(),
      customerEmail: email,
      customerPhone: phone,
      customerAddress: address,
    });

    // Clear cart after order
    dispatch(removeAllItemsFromCart());

    try {
      // Send email via Formspree (no credentials needed)
      await fetch("https://formspree.io/f/mykdjllo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          subject: `✅ New Order – ${firstName} ${lastName} – $${grandTotal}`,
          message: orderMessage,
          _replyto: email || "noreply@nextcommerce.com",
          customer_name: `${firstName} ${lastName}`,
          customer_email: email,
          customer_phone: phone,
          order_total: `$${grandTotal}`,
          items: itemSummary,
        }),
      });
    } catch {
      console.error("Order email notification failed, but order was placed.");
    }

    // Always navigate to success page
    router.push("/mail-success");
  };

  return (
    <>
      <Breadcrumb title={"Checkout"} pages={["checkout"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-11">
              {/* Checkout Left */}
              <div className="lg:max-w-[670px] w-full">
                {/* Login box */}
                <Login />

                {/* Billing details */}
                <Billing />

                {/* Shipping address */}
                <Shipping />

                {/* Notes */}
                <div className="bg-white shadow-1 rounded-[10px] p-4 sm:p-8.5 mt-7.5">
                  <div>
                    <label htmlFor="notes" className="block mb-2.5">
                      Other Notes (optional)
                    </label>
                    <textarea
                      name="notes"
                      id="notes"
                      rows={5}
                      placeholder="Notes about your order, e.g. special notes for delivery."
                      className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full p-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Checkout Right */}
              <div className="max-w-[455px] w-full">
                {/* Dynamic Order List from cart */}
                <OrderList cartItems={cartItems} totalPrice={totalPrice} />

                {/* Coupon box */}
                <Coupon />

                {/* Shipping method */}
                <ShippingMethod />

                {/* Payment method */}
                <PaymentMethod />

                {/* Checkout button */}
                <button
                  type="submit"
                  className="w-full flex justify-center font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5"
                >
                  Process to Checkout
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};

export default Checkout;
