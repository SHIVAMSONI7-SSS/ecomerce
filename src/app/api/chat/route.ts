import { NextRequest, NextResponse } from "next/server";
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

const SYSTEM_PROMPT = `You are ShopBot, an intelligent AI shopping assistant for NextCommerce — a premium electronics e-commerce store.

You have access to the following product catalog:
${JSON.stringify(productCatalog, null, 2)}

Your capabilities:
- Help customers find products that match their needs
- Answer questions about products, pricing, categories
- Make personalized recommendations based on customer preferences
- Help compare products
- Provide shopping advice

When recommending products, format them like this at the END of your message:
[PRODUCTS: 1,3,4] (comma-separated IDs from the catalog above)

Rules:
- Be friendly, concise, and helpful
- Always recommend from the catalog above only
- If recommending products, include the [PRODUCTS: ...] tag at the very end
- Keep responses under 150 words unless user asks for detailed info`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
      max_tokens: 512,
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content || "";

    // Extract product IDs if present
    const productMatch = content.match(/\[PRODUCTS:\s*([\d,\s]+)\]/);
    let recommendedProductIds: number[] = [];
    if (productMatch) {
      recommendedProductIds = productMatch[1]
        .split(",")
        .map((id) => parseInt(id.trim(), 10))
        .filter((id) => !isNaN(id));
    }

    // Clean the message of the [PRODUCTS:...] tag
    const cleanContent = content.replace(/\[PRODUCTS:\s*[\d,\s]+\]/g, "").trim();

    const recommendedProducts = productCatalog.filter((p) =>
      recommendedProductIds.includes(p.id)
    );

    return NextResponse.json({
      message: cleanContent,
      recommendedProducts,
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to get AI response", details: errorMessage },
      { status: 500 }
    );
  }
}
