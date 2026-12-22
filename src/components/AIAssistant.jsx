import { useState, useEffect, useRef } from "react";
import { Bot, Send, Sparkles, User, LoaderCircle } from "lucide-react";

import { askWeatherAI } from "../services/aiServices";
import "./AIAssistant.css";

function AIAssistant({ weather }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  const suggestions = ["Should I carry an umbrella?", "What should I wear today?", "Is it good for outdoor activities?", "Explain today's weather."];

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  // Send question to Gemini
  const handleSubmit = async (event) => {
    event.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion || isLoading) return;

    if (!weather) {
      setError("Weather information is not available.");
      return;
    }

    setQuestion("");
    setError("");
    setIsLoading(true);

    const history = messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      text: message.text,
    }));

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: userQuestion,
      },
    ]);

    try {
      const answer = await askWeatherAI(userQuestion, weather, history);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: answer,
        },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="ai-section">
      <div className="ai-heading">
        <div className="ai-icon">
          <Bot size={25} />
        </div>

        <div>
          <h2>AI Weather Assistant</h2>
          <p>Ask anything about the weather in {weather?.name || "your city"}</p>
        </div>

        <Sparkles className="sparkle-icon" />
      </div>

      <div className="ai-chat-container">
        {messages.length === 0 ? (
          <div className="ai-welcome">
            <Bot size={30} />

            <div>
              <h3>Hello! I'm your WeatherAI assistant.</h3>

              <p>I can help you understand weather conditions, plan outdoor activities, choose suitable clothes, and make smarter daily decisions.</p>
            </div>
          </div>
        ) : (
          <div className="ai-messages">
            {messages.map((message, index) => (
              <div key={index} className={`ai-message ${message.role === "user" ? "user-message" : "assistant-message"}`}>
                <div className="message-avatar">{message.role === "user" ? <User size={18} /> : <Bot size={18} />}</div>

                <div className="message-content">
                  <span className="message-sender">{message.role === "user" ? "You" : "WeatherAI"}</span>

                  <p>{message.text}</p>
                </div>
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>
        )}

        {isLoading && (
          <div className="ai-message assistant-message">
            <div className="message-avatar">
              <Bot size={18} />
            </div>

            <div className="message-content">
              <span className="message-sender">WeatherAI</span>

              <div className="ai-loading">
                <LoaderCircle size={17} className="loading-spinner" />
                Thinking...
              </div>
            </div>
          </div>
        )}

        {error && <div className="ai-error">{error}</div>}
      </div>

      {messages.length === 0 && (
        <div className="suggestions">
          {suggestions.map((item) => (
            <button type="button" key={item} onClick={() => setQuestion(item)}>
              {item}
            </button>
          ))}
        </div>
      )}

      <form className="ai-input" onSubmit={handleSubmit}>
        <input type="text" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about today's weather..." disabled={isLoading} maxLength={1000} />

        <button type="submit" disabled={isLoading || !question.trim()}>
          {isLoading ? <LoaderCircle size={18} className="loading-spinner" /> : <Send size={18} />}
        </button>
      </form>

      <p className="ai-note">
        <Sparkles size={13} />
        Powered by Google Gemini AI
      </p>
    </section>
  );
}

export default AIAssistant;
