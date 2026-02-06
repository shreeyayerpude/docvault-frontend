import api from "./axios";

export const getStats = () => api.get("/documents/stats");
export const getRecentDocuments = () => api.get("/documents/recent");
export const getDocumentsByCategory = (category) =>
  api.get(`/documents/category/${category}`);

export const uploadDocument = (formData) =>
  api.post("/documents/upload", formData);