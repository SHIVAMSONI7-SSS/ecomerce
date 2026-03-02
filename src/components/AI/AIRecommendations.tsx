"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { addItemToCart } from "@/redux/features/cart-slice";
import { updateproductDetails } from "@/redux/features/product-details";

interface AIProduct {
    id: number;
    title: string;
    price: number;
    discountedPrice: number;
    category?: string;
    reviews?: number;
    aiReason: string;
}

const PRODUCT_IMAGES: Record<number, { preview: string; thumb: string }> = {
    1: { preview: "/images/products/product-1-bg-1.png", thumb: "/images/products/product-1-sm-1.png" },
    2: { preview: "/images/products/product-2-bg-1.png", thumb: "/images/products/product-2-sm-1.png" },
    3: { preview: "/images/products/product-3-bg-1.png", thumb: "/images/products/product-3-sm-1.png" },
    4: { preview: "/images/products/product-4-bg-1.png", thumb: "/images/products/product-4-sm-1.png" },
    5: { preview: "/images/products/product-5-bg-1.png", thumb: "/images/products/product-5-sm-1.png" },
    6: { preview: "/images/products/product-6-bg-1.png", thumb: "/images/products/product-6-sm-1.png" },
    7: { preview: "/images/products/product-7-bg-1.png", thumb: "/images/products/product-7-sm-1.png" },
    8: { preview: "/images/products/product-8-bg-1.png", thumb: "/images/products/product-8-sm-1.png" },
};

export default function AIRecommendations() {
    const [products, setProducts] = useState<AIProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
    const dispatch = useDispatch<AppDispatch>();

    const fetchRecommendations = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const res = await fetch("/api/recommendations");
            const data = await res.json();
            setProducts(data.recommendations || []);
        } catch {
            console.error("Failed to fetch AI recommendations");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRecommendations();
    }, [fetchRecommendations]);

    const handleAddToCart = (product: AIProduct) => {
        const imgs = PRODUCT_IMAGES[product.id];
        dispatch(
            addItemToCart({
                id: product.id,
                title: product.title,
                price: product.price,
                discountedPrice: product.discountedPrice,
                quantity: 1,
                imgs: {
                    thumbnails: [imgs?.thumb || ""],
                    previews: [imgs?.preview || ""],
                },
            })
        );
        setAddedIds((prev) => new Set(Array.from(prev).concat(product.id)));
        setTimeout(() => {
            setAddedIds((prev) => {
                const next = new Set(Array.from(prev));
                next.delete(product.id);
                return next;
            });
        }, 2000);
    };

    const handleProductDetails = (product: AIProduct) => {
        const imgs = PRODUCT_IMAGES[product.id];
        dispatch(
            updateproductDetails({
                id: product.id,
                title: product.title,
                price: product.price,
                discountedPrice: product.discountedPrice,
                reviews: product.reviews || 0,
                imgs: {
                    thumbnails: [imgs?.thumb || ""],
                    previews: [imgs?.preview || ""],
                },
            })
        );
    };

    const SkeletonCard = () => (
        <div className="rounded-2xl overflow-hidden animate-pulse" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="h-48 bg-gray-200/20 rounded-t-2xl" />
            <div className="p-5 space-y-3">
                <div className="h-4 bg-gray-200/20 rounded w-3/4" />
                <div className="h-3 bg-gray-200/15 rounded w-full" />
                <div className="h-3 bg-gray-200/15 rounded w-2/3" />
                <div className="flex justify-between items-center pt-2">
                    <div className="h-5 bg-gray-200/20 rounded w-16" />
                    <div className="h-8 bg-gray-200/20 rounded-lg w-24" />
                </div>
            </div>
        </div>
    );

    return (
        <section className="py-17.5 overflow-hidden" style={{ background: "linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)" }}>
            <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
                {/* Section Header */}
                <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <span className="flex items-center gap-2.5 font-medium text-dark mb-1.5">
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
                                    <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinejoin="round" />
                                    <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinejoin="round" />
                                </svg>
                            </span>
                            AI Curated
                        </span>
                        <h2 className="font-semibold text-xl xl:text-heading-5 text-dark">
                            AI Picks For You
                        </h2>
                        <p className="text-sm text-dark-4 mt-1">Personalized recommendations powered by Groq AI</p>
                    </div>

                    <button
                        onClick={() => fetchRecommendations(true)}
                        disabled={loading || refreshing}
                        className="inline-flex items-center gap-2 font-medium text-custom-sm py-2.5 px-5 rounded-lg transition-all duration-200 disabled:opacity-60 hover:opacity-90 text-white"
                        style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                    >
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            className={refreshing ? "animate-spin" : ""}
                        >
                            <path d="M21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12C3 7.03 7.03 3 12 3C14.39 3 16.57 3.89 18.22 5.4L21 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M21 3V8H16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {refreshing ? "Refreshing..." : "Refresh Picks"}
                    </button>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {loading
                        ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
                        : products.map((product) => {
                            const imgs = PRODUCT_IMAGES[product.id];
                            const isAdded = addedIds.has(product.id);
                            return (
                                <div
                                    key={product.id}
                                    className="group rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                    style={{ background: "#fff", border: "1px solid #f0f0f5" }}
                                >
                                    {/* Product Image */}
                                    <div className="relative h-48 flex items-center justify-center overflow-hidden bg-[#F6F7FB]">
                                        {imgs?.preview && (
                                            <Image
                                                src={imgs.preview}
                                                alt={product.title}
                                                width={180}
                                                height={180}
                                                className="object-contain transition-transform duration-500 group-hover:scale-105"
                                            />
                                        )}
                                        {/* AI badge */}
                                        <div
                                            className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full text-white text-[10px] font-semibold"
                                            style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                                        >
                                            <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
                                                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
                                            </svg>
                                            AI Pick
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-4">
                                        {/* AI Reason */}
                                        <p className="text-xs text-purple-600 mb-2 flex items-start gap-1">
                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" className="mt-0.5 flex-shrink-0">
                                                <circle cx="12" cy="12" r="10" stroke="#667eea" strokeWidth="2" />
                                                <path d="M12 8V12L14 14" stroke="#667eea" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                            {product.aiReason}
                                        </p>

                                        {/* Title */}
                                        <h3 className="font-medium text-dark text-sm mb-2 line-clamp-2 hover:text-blue transition-colors cursor-pointer" onClick={() => handleProductDetails(product)}>
                                            <Link href="/shop-details">{product.title}</Link>
                                        </h3>

                                        {/* Stars */}
                                        <div className="flex items-center gap-1 mb-3">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill="#FBBF24">
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                                </svg>
                                            ))}
                                            <span className="text-xs text-gray-400 ml-1">({product.reviews})</span>
                                        </div>

                                        {/* Price + Cart */}
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <span className="font-semibold text-dark">${product.discountedPrice}</span>
                                                <span className="text-xs text-dark-4 line-through ml-1.5">${product.price}</span>
                                            </div>
                                            <button
                                                onClick={() => handleAddToCart(product)}
                                                className={`text-xs font-medium px-3 py-2 rounded-lg transition-all duration-200 ${isAdded
                                                    ? "bg-green-500 text-white"
                                                    : "text-white hover:opacity-90"
                                                    }`}
                                                style={isAdded ? {} : { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                                            >
                                                {isAdded ? "✓ Added!" : "+ Cart"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>
        </section>
    );
}
