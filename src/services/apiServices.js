import api from './api';

// --- Auth Services ---
export const registerUserApi = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  if (response.data.token) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('user');
};

// --- Lead Services ---
export const getLeads = async () => {
  const response = await api.get('/leads');
  return response.data;
};

export const createLead = async (leadData) => {
  const response = await api.post('/leads', leadData);
  return response.data;
};

export const updateLead = async (id, leadData) => {
  const response = await api.put(`/leads/${id}`, leadData);
  return response.data;
};

export const deleteLead = async (id) => {
  const response = await api.delete(`/leads/${id}`);
  return response.data;
};

export const updateLeadStatus = async (id, statusData) => {
  const response = await api.patch(`/leads/${id}/status`, statusData);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await api.get('/auth/users');
  return response.data;
};

// --- Customer Services ---
export const getCustomers = async () => {
  const response = await api.get('/customers');
  return response.data;
};

export const getCustomerById = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data;
};

export const convertLeadToCustomer = async (leadId) => {
  const response = await api.post('/customers/convert', { leadId });
  return response.data;
};

// --- Project Services ---
export const getProjects = async () => {
  const response = await api.get('/projects');
  return response.data;
};

export const createProject = async (projectData) => {
  const response = await api.post('/projects', projectData);
  return response.data;
};

export const updateProject = async (id, projectData) => {
  const response = await api.put(`/projects/${id}`, projectData);
  return response.data;
};

export const deleteProject = async (id) => {
  const response = await api.delete(`/projects/${id}`);
  return response.data;
};

// --- Quote Services ---
export const getQuotes = async () => {
  const response = await api.get('/quotes');
  return response.data;
};

export const createQuote = async (quoteData) => {
  const response = await api.post('/quotes', quoteData);
  return response.data;
};

export const updateQuoteStatus = async (id, statusData) => {
  const response = await api.patch(`/quotes/${id}/status`, statusData);
  return response.data;
};

export const deleteQuote = async (id) => {
  const response = await api.delete(`/quotes/${id}`);
  return response.data;
};

// --- Payment Services ---
export const getPayments = async () => {
  const response = await api.get('/payments');
  return response.data;
};

export const recordPayment = async (paymentData) => {
  const response = await api.post('/payments', paymentData);
  return response.data;
};

export const updatePaymentStatus = async (id, statusData) => {
  const response = await api.patch(`/payments/${id}/status`, statusData);
  return response.data;
};

export const deletePayment = async (id) => {
  const response = await api.delete(`/payments/${id}`);
  return response.data;
};
