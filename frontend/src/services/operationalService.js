
import axios from "axios";

const API = "http://localhost:5000/api";

const config = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

// STANDUP
export const submitStandup = (data) =>
  axios.post(`${API}/standups`, data, config());

export const getMyStandups = () =>
  axios.get(`${API}/standups/my`, config());

export const getStandupSummary = (projectId, date) =>
  axios.get(`${API}/standups/summary`, {
    ...config(),
    params: { projectId, date }
  });

// WORKLOAD
export const getWorkload = () =>
  axios.get(`${API}/workload`, config());

export const calculateWorkload = () =>
  axios.post(`${API}/workload/calculate`, {}, config());

// CLIENT LINKS
export const createClientLink = (data) =>
  axios.post(`${API}/client-shares`, data, config());

export const revokeClientLink = (id) =>
  axios.delete(`${API}/client-shares/${id}`, config());

// ASSETS
export const getAssets = () =>
  axios.get(`${API}/assets`, config());

export const createAsset = (data) =>
  axios.post(`${API}/assets`, data, config());

export const assignAsset = (id, employeeId) =>
  axios.put(
    `${API}/assets/${id}/assign`,
    { employeeId },
    config()
  );

export const returnAsset = (id) =>
  axios.put(`${API}/assets/${id}/return`, {}, config());

// DOCUMENT UPLOAD
export const uploadEmployeeDocument = (formData) =>
  axios.post(`${API}/assets/documents/upload`, formData, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });

// DIRECTORY
export const searchEmployees = (params = {}) =>
  axios.get(`${API}/directory`, {
    ...config(),
    params
  });

// UPDATE MY PROFILE
export const updateMyProfile = (data) =>
  axios.put(
    `${API}/directory/my-profile`,
    data,
    config()
  );

// UPDATE AVAILABILITY
export const updateAvailability = (availability) =>
  axios.put(
    `${API}/directory/my-availability`,
    { availability },
    config()
  );
