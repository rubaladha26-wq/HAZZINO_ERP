
import API from "../api/axios";

export const getChannels = () =>
  API.get("/chat/channels");

export const createChannel = (data) =>
  API.post("/chat/channels", data);

export const getMessages = (channelId) =>
  API.get(`/chat/channels/${channelId}/messages`);

export const sendMessage = (channelId, data) =>
  API.post(`/chat/channels/${channelId}/messages`, data);

export const deleteMessage = (messageId) =>
  API.delete(`/chat/messages/${messageId}`);

export const getDirectChats = () =>
  API.get("/chat/direct");

export const createDirectChat = (data) =>
  API.post("/chat/direct", data);
