
import API from "../api/axios";

export const getProjects = (params = {}) =>
  API.get("/projects", { params });

export const getProjectById = (id) =>
  API.get(`/projects/${id}`);

export const createProject = (data) =>
  API.post("/projects", data);

export const updateProject = (id, data) =>
  API.put(`/projects/${id}`, data);

export const deleteProject = (id) =>
  API.delete(`/projects/${id}`);

export const getProjectMembers = (id) =>
  API.get(`/projects/${id}/members`);

export const addProjectMember = (id, data) =>
  API.post(`/projects/${id}/members`, data);

export const removeProjectMember = (projectId, memberId) =>
  API.delete(`/projects/${projectId}/members/${memberId}`);
