import React from "react";

const ChannelList = ({
  channels = [],
  selectedChannel,
  onSelectChannel
}) => {
  return (
    <div className="channel-list">
      <h3>Chats</h3>

      {channels.length === 0 ? (
        <p>No channels available</p>
      ) : (
        channels.map((channel) => (
          <div
            key={channel._id}
            className={`channel-item ${
              selectedChannel?._id === channel._id
                ? "selected"
                : ""
            }`}
            onClick={() => onSelectChannel(channel)}
          >
            <div className="channel-avatar">
              {channel.name?.charAt(0)?.toUpperCase() || "C"}
            </div>

            <div className="channel-info">
              <h4>{channel.name || "Direct Chat"}</h4>
              <p>{channel.description || "Open conversation"}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default ChannelList;