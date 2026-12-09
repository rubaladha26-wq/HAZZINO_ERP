import React, { useState } from "react";
import API from "../../api/axios";

const DirectMessage = ({ users = [], onChatCreated }) => {
  const [selectedUser, setSelectedUser] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const createDirectChat = async (e) => {
    e.preventDefault();

    if (!selectedUser) {
      setError("Please select an employee");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.post("/chat/direct", {
        userId: selectedUser
      });

      const channel =
        response.data.channel || response.data;

      onChatCreated?.(channel);
      setSelectedUser("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create direct chat"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="direct-message-form"
      onSubmit={createDirectChat}
    >
      <select
        value={selectedUser}
        onChange={(e) => setSelectedUser(e.target.value)}
      >
        <option value="">Select Employee</option>

        {users.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name}
          </option>
        ))}
      </select>

      <button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Start Chat"}
      </button>

      {error && <p className="chat-error">{error}</p>}
    </form>
  );
};

export default DirectMessage;