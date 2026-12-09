import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import { useSocket } from "../../context/SocketContext";
import MessageBubble from "./MessageBubble";
import "./Chat.css";

const ChatWindow = ({ channel, currentUser }) => {
  const socket = useSocket();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!channel?._id) {
      setMessages([]);
      return;
    }

    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(
          `/chat/channels/${channel._id}/messages`
        );

        setMessages(
          response.data.messages || response.data
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load messages"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [channel?._id]);

  useEffect(() => {
    if (!socket || !channel?._id) return;

    socket.emit("join_channel", channel._id);

    const handleReceiveMessage = (message) => {
      const messageChannelId =
        message.channel?._id ||
        message.channelId ||
        message.channel;

      if (
        String(messageChannelId) !== String(channel._id)
      ) {
        return;
      }

      setMessages((prev) => {
        if (prev.some((item) => item._id === message._id)) {
          return prev;
        }

        return [...prev, message];
      });
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
    };
  }, [socket, channel?._id]);

  const sendMessage = (e) => {
    e.preventDefault();

    const content = text.trim();

    if (!content || !socket || !channel?._id) return;

    setError("");

    socket.emit(
      "send_message",
      {
        channelId: channel._id,
        content
      },
      (response) => {
        if (response?.error) {
          setError(response.error);
          return;
        }

        if (response?.message) {
          setMessages((prev) => {
            const exists = prev.some(
              (item) => item._id === response.message._id
            );

            return exists
              ? prev
              : [...prev, response.message];
          });
        }
      }
    );

    setText("");
  };

  if (!channel) {
    return (
      <div className="chat-empty">
        Select a channel to start chatting.
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-window-header">
        <h3>{channel.name || "Direct Message"}</h3>
      </div>

      <div className="chat-messages">
        {loading && <p>Loading messages...</p>}

        {error && <p className="chat-error">{error}</p>}

        {!loading &&
          messages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              currentUserId={currentUser?._id}
            />
          ))}
      </div>

      <form
        className="chat-message-form"
        onSubmit={sendMessage}
      >
        <input
          type="text"
          placeholder="Type your message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!socket?.connected}
        />

        <button
          type="submit"
          disabled={!text.trim() || !socket?.connected}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;