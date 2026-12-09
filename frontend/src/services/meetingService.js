
import API from "../api/axios";

export const getMeetings = (params = {}) =>
  API.get("/meetings", { params });

export const getMeetingById = (id) =>
  API.get(`/meetings/${id}`);

export const createMeeting = (data) =>
  API.post("/meetings", data);

export const updateMeeting = (id, data) =>
  API.put(`/meetings/${id}`, data);

export const deleteMeeting = (id) =>
  API.delete(`/meetings/${id}`);

export const getMyMeetings = () =>
  API.get("/meetings/my");
