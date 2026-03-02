// Types for the order system
export interface OrderItem {
    id: number;
    title: string;
    price: number;
    discountedPrice: number;
    quantity: number;
}

export type OrderStatus =
    | "Order Placed"
    | "Confirmed"
    | "Processing"
    | "Shipped"
    | "Out for Delivery"
    | "Delivered";

export interface Order {
    orderId: string;
    date: string;
    items: OrderItem[];
    subtotal: number;
    shipping: number;
    total: number;
    status: OrderStatus;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
    // Simulated tracking timeline
    timeline: {
        status: OrderStatus;
        timestamp: string;
        completed: boolean;
    }[];
}

const STORAGE_KEY = "nextcommerce_orders";

// All possible statuses in order
export const ALL_STATUSES: OrderStatus[] = [
    "Order Placed",
    "Confirmed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
];

// Generate a random order ID
function generateOrderId(): string {
    return "#" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Build a simulated tracking timeline (first 2 steps auto-completed for new orders)
function buildTimeline(
    currentStatus: OrderStatus
): Order["timeline"] {
    const now = new Date();
    const statusIndex = ALL_STATUSES.indexOf(currentStatus);

    return ALL_STATUSES.map((s, i) => ({
        status: s,
        completed: i <= statusIndex,
        timestamp:
            i <= statusIndex
                ? new Date(now.getTime() - (statusIndex - i) * 3600000)
                    .toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                    })
                : "",
    }));
}

// Save a new order to localStorage
export function saveOrder(params: {
    items: OrderItem[];
    subtotal: number;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
}): Order {
    const shipping = 15;
    const initialStatus: OrderStatus = "Confirmed";

    const newOrder: Order = {
        orderId: generateOrderId(),
        date: new Date().toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }),
        items: params.items,
        subtotal: params.subtotal,
        shipping,
        total: params.subtotal + shipping,
        status: initialStatus,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        customerAddress: params.customerAddress,
        timeline: buildTimeline(initialStatus),
    };

    const existing = getOrders();
    const updated = [newOrder, ...existing];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newOrder;
}

// Get all orders from localStorage
export function getOrders(): Order[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

// Get a single order by ID
export function getOrderById(orderId: string): Order | null {
    return getOrders().find((o) => o.orderId === orderId) || null;
}

// Update order status (for demo simuation)
export function updateOrderStatus(orderId: string, status: OrderStatus): void {
    const orders = getOrders();
    const updated = orders.map((o) =>
        o.orderId === orderId
            ? { ...o, status, timeline: buildTimeline(status) }
            : o
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
