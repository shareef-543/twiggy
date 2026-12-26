import { useEffect, useRef, useState } from "react";
import { getDishPhoto, handleImageFallback } from "../data/foodImages";
import { fetchAiChat } from "../utils/api";

function AiAssistant({ city, onAddDish, busy }) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Tell me your taste, budget, diet, or spice preference.",
      suggestions: [],
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || loading) return;

    setPrompt("");
    setError("");
    setLoading(true);
    setMessages((current) => [
      ...current,
      { role: "user", text: trimmedPrompt, suggestions: [] },
    ]);

    try {
      const result = await fetchAiChat(trimmedPrompt, city);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: result.reply,
          suggestions: result.suggestions || [],
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="ai-launcher"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="twiggy-ai-assistant"
      >
        <span aria-hidden="true">✦</span>
        Ask Genie
      </button>

      {open && (
        <section
          id="twiggy-ai-assistant"
          className="ai-assistant"
          aria-label="Twiggy Genie AI assistant"
        >
          <header>
            <div>
              <span className="eyebrow">AI food assistant</span>
              <h2>Ask Twiggy Genie</h2>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close AI assistant">
              ×
            </button>
          </header>

          <div className="ai-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`ai-message ${message.role}`}>
                <p>{message.text}</p>
                {message.suggestions?.length > 0 && (
                  <div className="ai-suggestions">
                    {message.suggestions.map((dish) => {
                      const photo = getDishPhoto(dish);
                      return (
                        <article key={dish.id} className="ai-suggestion">
                          <img
                            src={photo.src}
                            alt={dish.name}
                            onError={handleImageFallback(photo.fallback)}
                          />
                          <div>
                            <strong>{dish.name}</strong>
                            <span>{dish.restaurant?.name} · ₹{Number(dish.price).toFixed(0)}</span>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onAddDish(dish, 1)}
                          >
                            Add
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="ai-message assistant"><p>Thinking…</p></div>}
            {error && <div className="message error inline">{error}</div>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="ai-form">
            <input
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder={`Ask for food in ${city === "All cities" ? "any city" : city}…`}
              aria-label="Ask Twiggy Genie"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !prompt.trim()}>
              Send
            </button>
          </form>
        </section>
      )}
    </>
  );
}

export default AiAssistant;
