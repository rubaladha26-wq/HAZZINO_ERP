
import API from "../api/axios";

// GET ALL TASKS
export const getTasks = (params = {}) =>
  API.get("/tasks", { params });

// GET TASK BY ID
export const getTaskById = (id) =>
  API.get(`/tasks/${id}`);

// CREATE TASK
export const createTask = (data) =>
  API.post("/tasks", data);

// UPDATE TASK
export const updateTask = (id, data) =>
  API.put(`/tasks/${id}`, data);

// DELETE TASK
export const deleteTask = (id) =>
  API.delete(`/tasks/${id}`);

// UPDATE TASK STATUS
export const updateTaskStatus = (id, status) =>
  API.put(`/tasks/${id}/status`, { status });

// ASSIGN TASK
export const assignTask = (id, data) =>
  API.put(`/tasks/${id}/assign`, data);

// ADD TASK COMMENT
export const addTaskComment = (id, data) =>
  API.post(`/tasks/${id}/comments`, data);

// GET TASK COMMENTS
export const getTaskComments = (id) =>
  API.get(`/tasks/${id}/comments`);
