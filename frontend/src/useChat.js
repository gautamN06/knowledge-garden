import { useState } from "react";
import { findRelevant } from "./search";
import { getSavedEntries, saveEntries } from "./storage";

export function useChat() {

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content: "Hey! Ask me about anything in your knowledge garden!",
      usedEntries: [],
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");


    async function handleSendMessage(event) {
    event.preventDefault();

    const message = chatInput.trim();
    if (!message || chatLoading) return;

    const history = chatMessages
      .filter((item) => item.role === "user" || item.role === "assistant")
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));

    setChatMessages((current) => [
      ...current,
      { role: "user", content: message, usedEntries: [] },
    ]);
    setChatInput("");
    setChatError("");
    setChatLoading(true);

    try {
      const relevantEntries = await findRelevant(
        message,
        getSavedEntries(),
        saveEntries,
      );

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history,
          entries: relevantEntries,
        }),
      });

      if (!response.ok) {
        let message =
          "Something went wrong getting an answer. Please try again.";

        if (response.status == 404) {
          message =
            "The chat API is not set up yet. Your saved entries still work.";
        } else if (response.status == 429) {
          message =
            "You're asking a lot of questions. Give it a minute and try again.";
        }

        throw new Error(message);
      }

      const data = await response.json();

      setChatMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply,
          usedEntries: data.used_entries ?? relevantEntries,
        },
      ]);
    } catch (err) {
      setChatError(err.message || "Something went wrong.");
    } finally {
      setChatLoading(false);
    }
  }


  return {
    chatInput, setChatInput, chatMessages,
    chatLoading, chatError, handleSendMessage,
  };
}