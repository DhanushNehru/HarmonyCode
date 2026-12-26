// Server-side route for AI recommendations.
// The Gemini API key stays on the server: it is read from GEMINI_API_KEY,
// never from a NEXT_PUBLIC_ variable, so it is not part of the client bundle.
import { GoogleGenerativeAI } from "@google/generative-ai";

const MODEL = "gemini-1.5-flash";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res
      .status(503)
      .json({ error: "AI recommendations are not configured." });
  }

  const { prompt = "", titles = [] } = req.body || {};
  if (!Array.isArray(titles) || titles.length === 0) {
    return res.status(400).json({ error: "No sound titles provided." });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: MODEL,
      generationConfig: {
        temperature: 1,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      },
    });

    const chatSession = model.startChat({
      history: [
        {
          role: "user",
          parts: [
            {
              text:
                "const data =" +
                JSON.stringify(titles) +
                " you have given data , recommend blend of these sound, according to prompt given in next output,  return a string contain titles separated by comma from data",
            },
          ],
        },
      ],
    });

    const result = await chatSession.sendMessage(String(prompt));
    const text = await result.response.text();
    const picked = text
      .split(",")
      .map((title) => title.trim())
      .filter(Boolean)
      .slice(0, 5);

    return res.status(200).json({ titles: picked });
  } catch (error) {
    console.error("Gemini request failed:", error);
    return res
      .status(502)
      .json({ error: "AI recommendations are unavailable right now." });
  }
}
