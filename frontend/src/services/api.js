import axios from 'axios';

const API_URL = '/api'; // Proxy configured in vite.config.js

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/upload/pdf', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const uploadYoutube = async (url) => {
    const formData = new FormData();
    formData.append('url', url);
    const response = await api.post('/upload/youtube', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const uploadText = async (text) => {
    const formData = new FormData();
    formData.append('text', text);
    const response = await api.post('/upload/text', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const getJobStatus = async (jobId) => {
    const response = await api.get(`/status/${jobId}`);
    return response.data;
};

export const generateVisualizer = async (text) => {
    const response = await api.post('/transform/visualizer', { text, type: 'visual' });
    return response.data;
};

export const generateQuiz = async (text) => {
    const response = await api.post('/transform/quiz', { text, type: 'quiz' });
    return response.data;
};

export const microChunkText = async (text) => {
    const response = await api.post('/transform/micro-chunk', { text, type: 'bionic' });
    return response.data;
};

export default api;
