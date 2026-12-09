
const Channel = require("../models/Channel");
const ProjectMember = require("../models/ProjectMember");

const isChannelMember = async (channelId, userId) => {
  const channel = await Channel.findOne({
    _id: channelId,
    members: userId
  });

  return !!channel;
};

const canAccessWorkspace = async (projectId, user) => {
  if (["admin", "hr_manager"].includes(user.role)) {
    return true;
  }

  const membership = await ProjectMember.findOne({
    project: projectId,
    user: user._id
  });

  return !!membership;
};

module.exports = {
  isChannelMember,
  canAccessWorkspace
};
