import React, { useState } from "react";
import "./MessageInput.css";

const MessageInput = ({ onSendMessage, disabled = false }) => {
  const [message, setMessage] = useState("");

  const handleSend = (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || disabled) return;

    onSendMessage(trimmedMessage);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  return (
    <form className="message-input-container" onSubmit={handleSend}>
      <textarea
        className="message-input"
        placeholder="Type your message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={1}
      />

      <button
        type="submit"
        className="message-send-btn"
        disabled={!message.trim() || disabled}
      >
        Send
      </button>
    </form>
  );
};

export default MessageInput;