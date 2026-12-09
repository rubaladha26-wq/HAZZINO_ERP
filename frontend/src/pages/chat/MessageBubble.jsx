import React from "react";
import "./Chat.css";

const MessageBubble = ({ message, currentUserId }) => {
  const senderId =
    message.sender?._id || message.sender;

  const isOwnMessage =
    String(senderId) === String(currentUserId);

  return (
    <div
      className={`message-row ${
        isOwnMessage ? "own-message" : "other-message"
      }`}
    >
      <div className="message-bubble">
        {!isOwnMessage && (
          <strong>
            {message.sender?.name || "User"}
          </strong>
        )}

        <p>{message.content || message.message}</p>

        <div className="message-time">
          {message.createdAt
            ? new Date(message.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
              })
            : ""}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;