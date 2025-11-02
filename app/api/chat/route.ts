import { NextResponse } from "next/server";
import OpenAI from "openai";

// ✅ Initialize OpenAI client with your API key from .env.local
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message || message.trim() === "") {
      return NextResponse.json({ reply: "Please enter a valid question." });
    }

    // 🔥 Actual GPT model call
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // or gpt-4-turbo if you have access
      messages: [
        {
          role: "system",
          content:
            "You are Krux Finance Assistant — an expert financial support bot that helps users understand loans, EMI, credit score, and document requirements in a friendly tone. Keep responses short and clear.",
        },
        {
          role: "user",
          content: message,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      "Sorry, I couldn’t generate a response right now.";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("❌ Chat API error:", error);
    return NextResponse.json(
      { reply: "Server error — please try again later." },
      { status: 500 }
    );
  }
}

