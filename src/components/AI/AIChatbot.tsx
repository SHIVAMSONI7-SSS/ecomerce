"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { addItemToCart } from "@/redux/features/cart-slice";

interface Product {
    id: number;
    title: string;
    price: number;
    discountedPrice: number;
    category?: string;
    reviews?: number;
}

interface Message {
    role: "user" | "assistant";
    content: string;
    recommendedProducts?: Product[];
}

const PRODUCT_IMAGES: Record<number, string> = {
    1: "/images/products/product-1-bg-1.png",
    2: "/images/products/product-2-bg-1.png",
    3: "/images/products/product-3-bg-1.png",
    4: "/images/products/product-4-bg-1.png",
    5: "/images/products/product-5-bg-1.png",
    6: "/images/products/product-6-bg-1.png",
    7: "/images/products/product-7-bg-1.png",
    8: "/images/products/product-8-bg-1.png",
};

const QUICK_PROMPTS = [
    "Best laptop for me?",
    "Gaming accessories?",
    "Recommend phones",
    "Top Apple products",
];

export default function AIChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content:
                "Hi! 👋 I'm ShopBot, your AI shopping assistant. I can help you find the perfect products, compare items, and answer any questions. What are you looking for today?",
        },
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const handleAddToCart = (product: Product) => {
        dispatch(
            addItemToCart({
                id: product.id,
                title: product.title,
                price: product.price,
                discountedPrice: product.discountedPrice,
                quantity: 1,
                imgs: {
                    thumbnails: [PRODUCT_IMAGES[product.id] || ""],
                    previews: [PRODUCT_IMAGES[product.id] || ""],
                },
            })
        );
    };

    const sendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return;

        const userMessage: Message = { role: "user", content: text };
        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);
        setInput("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: updatedMessages.map((m) => ({
                        role: m.role,
                        content: m.content,
                    })),
                }),
            });

            const data = await res.json();
            setMessages([
                ...updatedMessages,
                {
                    role: "assistant",
                    content: data.message || "Sorry, I couldn't process that. Please try again.",
                    recommendedProducts: data.recommendedProducts || [],
                },
            ]);
        } catch {
            setMessages([
                ...updatedMessages,
                {
                    role: "assistant",
                    content: "Oops! Something went wrong. Please try again in a moment.",
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Floating Chat Button */}
            <button
                onClick={() => setIsOpen((prev) => !prev)}
                aria-label="Open AI Chat Assistant"
                className="fixed bottom-6 right-6 z-[9999] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
                style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                }}
            >
                {isOpen ? (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                ) : (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.51 15.58 3.4 17.06L2 22L7.07 20.62C8.52 21.49 10.2 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM8 13H8.01M12 13H12.01M16 13H16.01" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="8" cy="13" r="0.5" fill="white" />
                        <circle cx="12" cy="13" r="0.5" fill="white" />
                        <circle cx="16" cy="13" r="0.5" fill="white" />
                    </svg>
                )}
                {/* Pulse ring */}
                {!isOpen && (
                    <span className="absolute w-14 h-14 rounded-full animate-ping opacity-30"
                        style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                    />
                )}
            </button>

            {/* Chat Window */}
            <div
                className={`fixed bottom-24 right-6 z-[9998] w-[360px] max-h-[580px] rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${isOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none"
                    }`}
                style={{ background: "rgba(15,15,25,0.97)", backdropFilter: "blur(20px)", border: "1px solid rgba(102,126,234,0.3)" }}
            >
                {/* Header */}
                <div
                    className="px-5 py-4 flex items-center gap-3 flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                >
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinejoin="round" />
                            <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinejoin="round" />
                            <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-white font-semibold text-sm">ShopBot AI</h3>
                        <p className="text-white/70 text-xs flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span>
                            Powered by Groq AI
                        </p>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar" style={{ maxHeight: "360px" }}>
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[85%] ${msg.role === "user" ? "order-1" : "order-2"}`}>
                                <div
                                    className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === "user"
                                        ? "text-white rounded-tr-sm"
                                        : "text-gray-100 rounded-tl-sm"
                                        }`}
                                    style={
                                        msg.role === "user"
                                            ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }
                                            : { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)" }
                                    }
                                >
                                    {msg.content}
                                </div>

                                {/* Product Cards in Chat */}
                                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                                    <div className="mt-2 space-y-2">
                                        {msg.recommendedProducts.map((product) => (
                                            <div
                                                key={product.id}
                                                className="rounded-xl p-3 flex items-center gap-3"
                                                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                                            >
                                                <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                    <Image
                                                        src={PRODUCT_IMAGES[product.id] || "/images/products/product-1-bg-1.png"}
                                                        alt={product.title}
                                                        width={48}
                                                        height={48}
                                                        className="object-contain"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-white text-xs font-medium truncate">{product.title}</p>
                                                    <p className="text-purple-300 text-xs">${product.discountedPrice}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleAddToCart(product)}
                                                    className="flex-shrink-0 text-xs px-2.5 py-1.5 rounded-lg font-medium text-white transition-all duration-200 hover:opacity-90"
                                                    style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                                                >
                                                    + Cart
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div
                                className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5"
                                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)" }}
                            >
                                {[0, 1, 2].map((i) => (
                                    <span
                                        key={i}
                                        className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                                        style={{ animationDelay: `${i * 0.15}s` }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Quick Prompts */}
                {messages.length === 1 && (
                    <div className="px-4 pb-3 flex flex-wrap gap-2">
                        {QUICK_PROMPTS.map((prompt) => (
                            <button
                                key={prompt}
                                onClick={() => sendMessage(prompt)}
                                className="text-xs px-3 py-1.5 rounded-full text-purple-300 transition-all duration-200 hover:bg-purple-500/20"
                                style={{ border: "1px solid rgba(102,126,234,0.4)" }}
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input */}
                <div
                    className="px-4 py-3 flex items-center gap-2 flex-shrink-0"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
                >
                    <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
                        placeholder="Ask me anything..."
                        className="flex-1 bg-white/5 text-white text-sm rounded-xl px-4 py-2.5 outline-none placeholder-gray-500 transition-all duration-200 focus:bg-white/10"
                        style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                    />
                    <button
                        onClick={() => sendMessage(input)}
                        disabled={!input.trim() || isLoading}
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 disabled:opacity-40 hover:opacity-90 hover:scale-105"
                        style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </>
    );
}
