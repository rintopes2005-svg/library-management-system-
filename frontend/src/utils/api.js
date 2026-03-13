import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getProfile = () => API.get('/auth/profile');
export const seedLibrarian = () => API.post('/auth/seed-librarian');

export const getBooks = (params) => API.get('/books', { params });
export const getBook = (id) => API.get(`/books/${id}`);
export const addBook = (data) => API.post('/books', data);
export const updateBook = (id, data) => API.put(`/books/${id}`, data);
export const deleteBook = (id) => API.delete(`/books/${id}`);
export const getCategories = () => API.get('/books/meta/categories');

export const getMembers = () => API.get('/members');
export const getMember = (id) => API.get(`/members/${id}`);
export const updateMember = (id, data) => API.put(`/members/${id}`, data);
export const deleteMember = (id) => API.delete(`/members/${id}`);

export const getIssues = () => API.get('/issues');
export const issueBook = (data) => API.post('/issues', data);
export const returnBook = (id) => API.put(`/issues/${id}/return`);
export const getMyHistory = () => API.get('/issues/my-history');

export const getFines = () => API.get('/fines');
export const payFine = (id) => API.put(`/fines/${id}/pay`);

export default API;