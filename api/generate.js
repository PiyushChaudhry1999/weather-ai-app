const GEMINI_MODEL = "gemini-3.5-flash-lite";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is missing. Check your .env file.",
      });
    }

    const { question, weather, history = [] } = req.body || {};

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Please enter a question.",
      });
    }

    if (!weather || typeof weather !== "object") {
      return res.status(400).json({
        error: "Weather information is missing.",
      });
    }

    const weatherContext = {
      city: weather.name,
      country: weather.country,
      temperature: weather.temperature,
      feelsLike: weather.feelsLike,
      condition: weather.condition,
      description: weather.description,
      humidity: weather.humidity,
      windSpeed: weather.windSpeed,
      pressure: weather.pressure,
      visibility: weather.visibility,
      sunrise: weather.sunrise,
      sunset: weather.sunset,
      forecast: weather.forecast,
    };

    const conversationHistory = Array.isArray(history) ? history.slice(-8).filter((message) => ["user", "model"].includes(message.role) && typeof message.text === "string") : [];

    const contents = [
      ...conversationHistory.map((message) => ({
        role: message.role,
        parts: [{ text: message.text.slice(0, 2000) }],
      })),
      {
        role: "user",
        parts: [
          {
            text: `Current weather information:
${JSON.stringify(weatherContext, null, 2)}

User question:
${question.trim()}`,
          },
        ],
      },
    ];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: `You are WeatherAI, a helpful and friendly weather assistant.

Your responsibilities:
1. Answer questions about weather using the supplied weather information.
2. Give practical suggestions about clothing, umbrellas, travel and outdoor activities.
3. Explain temperature, humidity, wind, pressure and forecasts simply.
4. Keep answers conversational and reasonably short.
5. Use Celsius and km/h where appropriate.
6. Never invent weather conditions or forecast information.
7. If information is insufficient, clearly say so.
8. You can answer general questions too, but focus on weather.
9. Do not claim live weather information beyond the supplied data.`,
            },
          ],
        },
        contents,
        generationConfig: {
          maxOutputTokens: 600,
        },
      }),
    });

    // Read response safely instead of assuming it is valid JSON.
    const responseText = await response.text();

    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      console.error("Invalid Gemini response:", responseText);

      return res.status(502).json({
        error: "Gemini returned an invalid response. Please try again.",
      });
    }

    if (!response.ok) {
      console.error("Gemini API error:", data);

      return res.status(502).json({
        error: data.error?.message || `Gemini API request failed with status ${response.status}.`,
      });
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      console.error("Gemini returned no answer:", data);

      return res.status(502).json({
        error: "Gemini returned an empty response. Please try again.",
      });
    }

    return res.status(200).json({
      reply: answer,
    });
  } catch (error) {
    console.error("AI backend error:", error);

    return res.status(500).json({
      error: error.message || "Unable to connect to the AI assistant.",
    });
  }
}
