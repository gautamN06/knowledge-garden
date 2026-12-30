const SUGGESTED_QUESTIONS = [
  "Which book is about distraction instead of fear?",
  "What have I said about Orwell?",
  "Who wrote the first computer program?",
  "Which movies have I saved?",
];

function ChatPage({
  chatInput, setChatInput, chatMessages,
  chatLoading, chatError, handleSendMessage,
}) {
  return (
      <section className="chat-page">
            <header className="page-header">
              <div>
                <p className="eyebrow">YOUR PERSONAL KNOWLEDGE ASSISTANT</p>
                <h1>Ask Your Garden</h1>
                <p className="page-subtitle">
                  Ask questions about the knowledge you've saved.
                </p>
              </div>
            </header>

            <div className="chat-panel">
              <div className="chat-messages">
                {chatMessages.map((message, index) => (
                  <div
                    className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}
                    key={`${message.role}-${index}`}
                  >
                    <div className="message-role">
                      {message.role === "user" ? "You" : "Garden Assistant"}
                    </div>
                    <p>{message.content}</p>

                    {message.usedEntries?.length > 0 && (
                      <div className="used-entries">
                        <span>Notes checked:</span>
                        {message.usedEntries.map((entry) => (
                          <span className="used-entry-tag" key={entry.id}>
                            {entry.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {chatLoading && (
                  <div className="chat-message assistant-message">
                    <p>Thinking about your garden...</p>
                  </div>
                )}
              </div>

              {chatError && <p className="error-message">{chatError}</p>}

              {chatMessages.length === 1 && (
                <div className="suggestions">
                  <span>Try asking:</span>
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      className="suggestion-chip"
                      onClick={() => setChatInput(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}

              <form className="chat-form" onSubmit={handleSendMessage}>
                <input
                  value={chatInput}
                  onChange={(event) => setChatInput(event.target.value)}
                  placeholder="Ask about something you've saved..."
                  aria-label="Message"
                  disabled={chatLoading}
                />
                <button
                  className="primary-button"
                  disabled={chatLoading || !chatInput.trim()}
                >
                  {chatLoading ? "Thinking..." : "Send"}
                </button>
              </form>

              <p className="chat-disclaimer">
                The assistant uses matching entries from your garden as context.
              </p>
            </div>
          </section>
  );
}

export default ChatPage;