import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const productCatalog = [
    { id: 1, title: "Havit HV-G69 USB Gamepad", price: 59.0, discountedPrice: 29.0, category: "gaming", reviews: 15 },
    { id: 2, title: "iPhone 14 Plus, 6/128GB", price: 899.0, discountedPrice: 99.0, category: "smartphones", reviews: 5 },
    { id: 3, title: "Apple iMac M1 24-inch 2021", price: 59.0, discountedPrice: 29.0, category: "computers", reviews: 5 },
    { id: 4, title: "MacBook Air M1 chip, 8/256GB", price: 59.0, discountedPrice: 29.0, category: "laptops", reviews: 6 },
    { id: 5, title: "Apple Watch Ultra", price: 99.0, discountedPrice: 29.0, category: "wearables", reviews: 3 },
    { id: 6, title: "Logitech MX Master 3 Mouse", price: 59.0, discountedPrice: 29.0, category: "accessories", reviews: 15 },
    { id: 7, title: "Apple iPad Air 5th Gen - 64GB", price: 59.0, discountedPrice: 29.0, category: "tablets", reviews: 15 },
    { id: 8, title: "Asus RT Dual Band Router", price: 59.0, discountedPrice: 29.0, category: "networking", reviews: 15 },
];

export async function GET() {
    try {
        const prompt = `You are an AI product recommendation engine for an electronics store. 
    
Here is the full product catalog:
${JSON.stringify(productCatalog, null, 2)}

Pick exactly 4 products to recommend as "AI Picks of the Day". Choose a diverse mix of products.
For each product, provide a single short reason (under 12 words) why someone should buy it.

Respond ONLY with a valid JSON array in this exact format (no extra text):
[
  {"id": 1, "reason": "Short compelling reason here"},
  {"id": 2, "reason": "Short compelling reason here"},
  {"id": 3, "reason": "Short compelling reason here"},
  {"id": 4, "reason": "Short compelling reason here"}
]`;

        // Add some randomness to get different recommendations each time
        const randomSeed = Math.random() > 0.5 ? "Focus on budget-friendly picks." : "Focus on premium high-value picks.";

        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [
                { role: "user", content: prompt + "\n\n" + randomSeed },
            ],
            max_tokens: 400,
            temperature: 0.9,
        });

        const content = response.choices[0]?.message?.content || "[]";

        // Parse JSON from response
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error("No valid JSON array found in response");
        }

        const picks: { id: number; reason: string }[] = JSON.parse(jsonMatch[0]);

        // Map picks to full product data
        const recommendations = picks
            .map((pick) => {
                const product = productCatalog.find((p) => p.id === pick.id);
                if (!product) return null;
                return {
                    ...product,
                    aiReason: pick.reason,
                };
            })
            .filter(Boolean);

        return NextResponse.json({ recommendations });
    } catch (error: unknown) {
        console.error("Recommendations API error:", error);
        // Fallback: return first 4 products with default reasons
        const fallback = productCatalog.slice(0, 4).map((p) => ({
            ...p,
            aiReason: "Top-rated product our customers love",
        }));
        return NextResponse.json({ recommendations: fallback });
    }
}
