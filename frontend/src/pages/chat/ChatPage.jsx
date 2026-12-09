import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import { useSocket } from "../../context/SocketContext";

import ChannelList from "./ChannelList";
import ChatWindow from "./ChatWindow";
import DirectMessage from "./DirectMessage";
import "./Chat.css";

const ChatPage = ({ currentUser }) => {
  const socket = useSocket();

  const [channels, setChannels] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [channelRes, userRes] = await Promise.all([
          API.get("/chat/channels"),
          API.get("/users")
        ]);

        const channelData =
          channelRes.data.channels || channelRes.data;

        const userData =
          userRes.data.users || userRes.data;

        setChannels(channelData);
        setUsers(userData);
      } catch (error) {
        console.error("Chat loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChatCreated = (channel) => {
    setChannels((prev) => {
      const exists = prev.some(
        (item) => item._id === channel._id
      );

      return exists
        ? prev
        : [...prev, channel];
    });

    setSelectedChannel(channel);
  };

  if (loading) {
    return <p>Loading chats...</p>;
  }

  return (
    <div className="chat-page">
      <aside className="chat-sidebar">
        <h2>HAZZINO Chat</h2>

        <DirectMessage
          users={users.filter(
            (user) =>
              String(user._id) !== String(currentUser?._id)
          )}
          onChatCreated={handleChatCreated}
        />

        <ChannelList
          channels={channels}
          selectedChannel={selectedChannel}
          onSelectChannel={setSelectedChannel}
        />
      </aside>

      <main className="chat-main">
        {!socket ? (
          <p>Connecting to chat...</p>
        ) : (
          <ChatWindow
            channel={selectedChannel}
            currentUser={currentUser}
          />
        )}
      </main>
    </div>
  );
};

export default ChatPage;