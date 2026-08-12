import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000/api' })

export const getGroups = () => api.get('/groups/')
export const createGroup = (name) => api.post('/groups/', { name })
export const getGroup = (id) => api.get(`/groups/${id}/`)
export const addMember = (groupId, name) => api.post(`/groups/${groupId}/members/`, { name })
export const addExpense = (groupId, data) => api.post(`/groups/${groupId}/expenses/`, data)
export const getBalances = (groupId) => api.get(`/groups/${groupId}/balances/`)
export const deleteExpense = (id) => api.delete(`/expenses/${id}/`)
export const deleteMember = (id) => api.delete(`/members/${id}/`)
export const updateGroup = (id, name) => api.patch(`/groups/${id}/`, { name })
export const deleteGroup = (id) => api.delete(`/groups/${id}/`)
export const getDashboard = () => api.get('/dashboard/')
