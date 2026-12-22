export const askWeatherAI = async (question, weather, history = []) => {
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question,
        weather,
        history,
      }),
    });

    // Read raw response first.
    const responseText = await response.text();

    let data;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      console.error("Backend returned invalid JSON:", responseText);

      throw new Error(`Server returned an invalid response (HTTP ${response.status}). Check whether Vercel dev is running.`);
    }

    if (!data) {
      throw new Error(`Server returned an empty response (HTTP ${response.status}).`);
    }

    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}.`);
    }

    if (!data.reply) {
      throw new Error("AI response is empty. Please try again.");
    }

    return data.reply;
  } catch (error) {
    console.error("AI service error:", error);

    throw error;
  }
};
