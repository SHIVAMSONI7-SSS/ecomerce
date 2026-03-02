"use client";
import React, { useEffect, useState } from "react";
import {
  getOrders,
  Order,
  ALL_STATUSES,
  OrderStatus,
  updateOrderStatus,
} from "@/lib/orderStorage";
import Link from "next/link";

const STATUS_ICONS: Record<OrderStatus, string> = {
  "Order Placed": "🛒",
  Confirmed: "✅",
  Processing: "⚙️",
  Shipped: "📦",
  "Out for Delivery": "🚚",
  Delivered: "🎉",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  "Order Placed": "bg-blue-100 text-blue-700",
  Confirmed: "bg-indigo-100 text-indigo-700",
  Processing: "bg-yellow-100 text-yellow-700",
  Shipped: "bg-purple-100 text-purple-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
};

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    setOrders(getOrders());
  }, []);

  const handleSimulateNext = (orderId: string, currentStatus: OrderStatus) => {
    const idx = ALL_STATUSES.indexOf(currentStatus);
    if (idx < ALL_STATUSES.length - 1) {
      const nextStatus = ALL_STATUSES[idx + 1];
      updateOrderStatus(orderId, nextStatus);
      setOrders(getOrders());
    }
  };

  if (orders.length === 0) {
    return (
      <div className="py-16 px-4 sm:px-7.5 xl:px-10 text-center">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="font-medium text-dark text-xl mb-2">No orders yet</h3>
        <p className="text-dark-4 mb-6">
          Your order history will appear here after you make a purchase.
        </p>
        <Link
          href="/shop-with-sidebar"
          className="inline-flex items-center gap-2 font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark"
        >
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="py-4 px-4 sm:px-7.5 xl:px-10">
      <h2 className="font-medium text-dark text-2xl mb-6">My Orders</h2>

      <div className="flex flex-col gap-5">
        {orders.map((order) => {
          const isExpanded = expandedOrder === order.orderId;
          const statusIdx = ALL_STATUSES.indexOf(order.status);
          const isDelivered = order.status === "Delivered";

          return (
            <div
              key={order.orderId}
              className="border border-gray-3 rounded-xl overflow-hidden shadow-sm"
            >
              {/* Order Header Row */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gray-1 cursor-pointer"
                onClick={() =>
                  setExpandedOrder(isExpanded ? null : order.orderId)
                }
              >
                <div>
                  <p className="font-semibold text-dark text-base">
                    Order{" "}
                    <span className="text-blue">{order.orderId}</span>
                  </p>
                  <p className="text-xs text-dark-4 mt-0.5">{order.date}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${STATUS_COLORS[order.status]}`}
                  >
                    {STATUS_ICONS[order.status]} {order.status}
                  </span>

                  <span className="font-semibold text-dark">
                    ${order.total.toFixed(2)}
                  </span>

                  <svg
                    className={`fill-current transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M2.41469 5.03569L7.76749 10.2635L8.0015 10.492L8.23442 10.2623L13.5844 4.98735C13.9147 4.98569 14.0092 5.08024 14.0092 5.08024L8.16469 10.9643C8.06838 11.0606 8.00039 11.0667 8.00039 11.0667C7.94147 11.0667 7.89042 11.0522 7.82064 10.9991L2.08526 5.36345C1.99127 5.26865 2.08609 5.03569 2.41469 5.03569Z"
                      fill=""
                    />
                  </svg>
                </div>
              </div>

              {/* Expanded Detail */}
              {isExpanded && (
                <div className="p-5 border-t border-gray-3 bg-white">
                  {/* Order Items */}
                  <div className="mb-6">
                    <h4 className="font-medium text-dark mb-3 text-sm uppercase tracking-wider">
                      Items Ordered
                    </h4>
                    <div className="divide-y divide-gray-3">
                      {order.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center py-2.5"
                        >
                          <div>
                            <p className="text-sm text-dark">{item.title}</p>
                            <p className="text-xs text-dark-4">
                              Qty: {item.quantity} × $
                              {item.discountedPrice.toFixed(2)}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-dark">
                            ${(item.discountedPrice * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-3 mt-2 pt-3 flex flex-col gap-1.5 text-sm">
                      <div className="flex justify-between text-dark-4">
                        <span>Subtotal</span>
                        <span>${order.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-dark-4">
                        <span>Shipping</span>
                        <span>${order.shipping.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-dark text-base mt-1">
                        <span>Total</span>
                        <span>${order.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info */}
                  {order.customerName && (
                    <div className="mb-6 bg-gray-1 rounded-lg p-4 text-sm">
                      <h4 className="font-medium text-dark mb-2 text-sm uppercase tracking-wider">
                        Delivery Details
                      </h4>
                      <p className="text-dark">
                        <span className="text-dark-4">Name: </span>
                        {order.customerName}
                      </p>
                      {order.customerEmail && (
                        <p className="text-dark">
                          <span className="text-dark-4">Email: </span>
                          {order.customerEmail}
                        </p>
                      )}
                      {order.customerPhone && (
                        <p className="text-dark">
                          <span className="text-dark-4">Phone: </span>
                          {order.customerPhone}
                        </p>
                      )}
                      {order.customerAddress && (
                        <p className="text-dark">
                          <span className="text-dark-4">Address: </span>
                          {order.customerAddress}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Tracking Timeline */}
                  <div>
                    <h4 className="font-medium text-dark mb-4 text-sm uppercase tracking-wider">
                      Order Tracking
                    </h4>

                    <div className="relative">
                      {order.timeline.map((step, i) => {
                        const isLast = i === order.timeline.length - 1;
                        return (
                          <div key={i} className="flex items-start gap-4">
                            {/* Step circle + line */}
                            <div className="flex flex-col items-center">
                              <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${step.completed
                                    ? "bg-blue border-blue text-white"
                                    : "bg-white border-gray-3 text-gray-3"
                                  }`}
                              >
                                {step.completed ? (
                                  <span>✓</span>
                                ) : (
                                  <span className="w-2 h-2 rounded-full bg-gray-3 block"></span>
                                )}
                              </div>
                              {!isLast && (
                                <div
                                  className={`w-0.5 h-10 ${step.completed && order.timeline[i + 1]?.completed ? "bg-blue" : "bg-gray-3"}`}
                                ></div>
                              )}
                            </div>

                            {/* Step label */}
                            <div className="pb-6 pt-1.5">
                              <p
                                className={`font-medium text-sm ${step.completed ? "text-dark" : "text-dark-4"}`}
                              >
                                {STATUS_ICONS[step.status]} {step.status}
                              </p>
                              {step.timestamp && (
                                <p className="text-xs text-dark-4 mt-0.5">
                                  {step.timestamp}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Simulate next step button (demo only) */}
                    {!isDelivered && (
                      <button
                        onClick={() =>
                          handleSimulateNext(order.orderId, order.status)
                        }
                        className="mt-2 text-xs font-medium text-blue border border-blue rounded-md px-4 py-2 ease-out duration-200 hover:bg-blue hover:text-white"
                      >
                        ▶ Simulate Next Status Update
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;
