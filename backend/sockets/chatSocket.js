
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../models/User");
const Channel = require("../models/Channel");
const Message = require("../models/Message");

// Track multiple socket connections per user
const onlineUsers = new Map();

const setupChatSocket = (io) => {

  // SOCKET AUTHENTICATION
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error("Server authentication configuration error"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findById(decoded.id);

      if (
        !user ||
        !user.isActive ||
        (user.tokenVersion || 0) !== (decoded.tokenVersion || 0)
      ) {
        return next(new Error("Invalid session"));
      }

      socket.user = user;
      next();

    } catch (error) {
      next(new Error("Socket authentication failed"));
    }
  });

  // SOCKET CONNECTION
  io.on("connection", async (socket) => {

    const userId = String(socket.user._id);

    try {

      // Track user sockets
      const userSockets = onlineUsers.get(userId) || new Set();

      userSockets.add(socket.id);
      onlineUsers.set(userId, userSockets);

      // Private user room
      socket.join(`user:${userId}`);

      io.emit("user_presence", {
        userId,
        status: "online"
      });

      // Join only channels where user is a member
      const channels = await Channel.find({
        members: socket.user._id
      }).select("_id");

      channels.forEach((channel) => {
        socket.join(String(channel._id));
      });

    } catch (error) {
      console.error("Socket connection error:", error.message);
      socket.disconnect(true);
      return;
    }

    // JOIN CHANNEL
    socket.on("join_channel", async (channelId, callback) => {
      try {

        if (!mongoose.isValidObjectId(channelId)) {
          throw new Error("Invalid channel ID");
        }

        const channel = await Channel.findOne({
          _id: channelId,
          members: socket.user._id
        });

        if (!channel) {
          throw new Error("Access denied");
        }

        socket.join(String(channel._id));

        if (typeof callback === "function") {
          callback({ success: true });
        }

      } catch (error) {
        if (typeof callback === "function") {
          callback({
            success: false,
            message: error.message
          });
        }
      }
    });

    // SEND MESSAGE
    socket.on("send_message", async (data, callback) => {
      try {

        if (!data || typeof data !== "object") {
          throw new Error("Invalid message data");
        }

        const {
          channelId,
          message = "",
          messageType = "text",
          codeLanguage = "",
          attachments = [],
          mentions = []
        } = data;

        if (!mongoose.isValidObjectId(channelId)) {
          throw new Error("Invalid channel ID");
        }

        const channel = await Channel.findOne({
          _id: channelId,
          members: socket.user._id
        });

        if (!channel) {
          throw new Error("Channel access denied");
        }

        // Announcement permission
        if (
          channel.type === "announcement" &&
          !["admin", "hr_manager"].includes(socket.user.role)
        ) {
          throw new Error("Announcement posting not allowed");
        }

        // Validate message
        if (typeof message !== "string") {
          throw new Error("Invalid message content");
        }

        if (
          !message.trim() &&
          (!Array.isArray(attachments) || attachments.length === 0)
        ) {
          throw new Error("Message cannot be empty");
        }

        if (!Array.isArray(attachments)) {
          throw new Error("Invalid attachments");
        }

        if (!Array.isArray(mentions)) {
          throw new Error("Invalid mentions");
        }

        // Validate mentioned users
        const validMemberIds = channel.members.map((member) =>
          String(member)
        );

        for (const mentionId of mentions) {
          if (
            !mongoose.isValidObjectId(mentionId) ||
            !validMemberIds.includes(String(mentionId))
          ) {
            throw new Error("Invalid mentioned user");
          }
        }

        // Create message
        const newMessage = await Message.create({
          channel: channel._id,
          sender: socket.user._id,
          message: message.trim(),
          messageType,
          codeLanguage:
            typeof codeLanguage === "string" ? codeLanguage : "",
          attachments,
          mentions
        });

        // Populate message
        const populated = await Message.findById(newMessage._id)
          .populate("sender", "name profileImage")
          .populate("mentions", "name");

        // Send message to channel members
        io.to(String(channel._id)).emit(
          "receive_message",
          populated
        );

        if (typeof callback === "function") {
          callback({
            success: true,
            message: populated
          });
        }

      } catch (error) {
        if (typeof callback === "function") {
          callback({
            success: false,
            message: error.message
          });
        }
      }
    });

    // TYPING
    socket.on("typing", async (payload = {}) => {
      try {

        const { channelId } = payload;

        if (!mongoose.isValidObjectId(channelId)) {
          return;
        }

        const allowed = await Channel.exists({
          _id: channelId,
          members: socket.user._id
        });

        if (allowed) {
          socket.to(String(channelId)).emit("user_typing", {
            userId,
            name: socket.user.name
          });
        }

      } catch (error) {
        console.error("Typing error:", error.message);
      }
    });

    // STOP TYPING
    socket.on("stop_typing", async (payload = {}) => {
      try {

        const { channelId } = payload;

        if (!mongoose.isValidObjectId(channelId)) {
          return;
        }

        const allowed = await Channel.exists({
          _id: channelId,
          members: socket.user._id
        });

        if (allowed) {
          socket.to(String(channelId)).emit("user_stop_typing", {
            userId
          });
        }

      } catch (error) {
        console.error("Stop typing error:", error.message);
      }
    });

    // SET AWAY
    socket.on("set_away", () => {
      io.emit("user_presence", {
        userId,
        status: "away"
      });
    });

    // DISCONNECT
    socket.on("disconnect", () => {

      const sockets = onlineUsers.get(userId);

      if (sockets) {

        sockets.delete(socket.id);

        // Offline only when all devices disconnect
        if (sockets.size === 0) {

          onlineUsers.delete(userId);

          io.emit("user_presence", {
            userId,
            status: "offline"
          });
        }
      }
    });

  });
};

module.exports = setupChatSocket;
