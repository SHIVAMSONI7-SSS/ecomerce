import React from "react";

interface OrderItem {
    id: number;
    title: string;
    discountedPrice: number;
    quantity: number;
}

interface OrderListProps {
    cartItems: OrderItem[];
    totalPrice: number;
}

const OrderList = ({ cartItems, totalPrice }: OrderListProps) => {
    const shipping = cartItems.length > 0 ? 15 : 0;

    return (
        <div className="bg-white shadow-1 rounded-[10px]">
            <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
                <h3 className="font-medium text-xl text-dark">Your Order</h3>
            </div>

            <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">
                {/* Title */}
                <div className="flex items-center justify-between py-5 border-b border-gray-3">
                    <h4 className="font-medium text-dark">Product</h4>
                    <h4 className="font-medium text-dark text-right">Subtotal</h4>
                </div>

                {/* Cart Items */}
                {cartItems.length > 0 ? (
                    cartItems.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between py-3.5 border-b border-gray-3"
                        >
                            <div className="max-w-[250px]">
                                <p className="text-dark text-sm">
                                    {item.title}{" "}
                                    <span className="text-dark-4">× {item.quantity}</span>
                                </p>
                            </div>
                            <div>
                                <p className="text-dark text-right">
                                    ${(item.discountedPrice * item.quantity).toFixed(2)}
                                </p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="py-5 text-center text-dark-4">
                        No items in cart
                    </div>
                )}

                {/* Shipping */}
                <div className="flex items-center justify-between py-5 border-b border-gray-3">
                    <p className="text-dark">Shipping Fee</p>
                    <p className="text-dark text-right">
                        {cartItems.length > 0 ? `$${shipping}.00` : "–"}
                    </p>
                </div>

                {/* Total */}
                <div className="flex items-center justify-between pt-5">
                    <p className="font-medium text-lg text-dark">Total</p>
                    <p className="font-medium text-lg text-dark text-right">
                        ${(totalPrice + shipping).toFixed(2)}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OrderList;
