
import axios from "axios";

const API = "http://localhost:5000/api";

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

// TODO APIs
export const getTodos = () =>
  axios.get(`${API}/todos/my`, getConfig());

export const createTodo = (data) =>
  axios.post(`${API}/todos`, data, getConfig());

export const updateTodo = (id, data) =>
  axios.put(`${API}/todos/${id}`, data, getConfig());

export const completeTodo = (id) =>
  axios.put(`${API}/todos/${id}/complete`, {}, getConfig());

export const deleteTodo = (id) =>
  axios.delete(`${API}/todos/${id}`, getConfig());

export const promoteTodo = (id, data) =>
  axios.post(`${API}/todos/${id}/promote`, data, getConfig());

// NOTES APIs
export const getNotes = () =>
  axios.get(`${API}/notes/my`, getConfig());

export const createNote = (data) =>
  axios.post(`${API}/notes`, data, getConfig());

export const updateNote = (id, data) =>
  axios.put(`${API}/notes/${id}`, data, getConfig());

export const publishNote = (id, projectId) =>
  axios.post(
    `${API}/notes/${id}/publish`,
    { projectId },
    getConfig()
  );

export const deleteNote = (id) =>
  axios.delete(`${API}/notes/${id}`, getConfig());

export const getWorkspaceWiki = (projectId) =>
  axios.get(`${API}/notes/wiki/${projectId}`, getConfig());
