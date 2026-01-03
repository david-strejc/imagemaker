// HTTP client for backend API with Basic Auth
import { config } from '../config.js';
const getAuthHeader = () => {
    const credentials = Buffer.from(`${config.authUser}:${config.authPass}`).toString('base64');
    return `Basic ${credentials}`;
};
const apiRequest = async (endpoint, options = {}) => {
    const url = `${config.apiUrl}${endpoint}`;
    const response = await fetch(url, {
        ...options,
        headers: {
            'Authorization': getAuthHeader(),
            'Content-Type': 'application/json',
            ...options.headers,
        },
        signal: AbortSignal.timeout(config.timeout)
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`API Error ${response.status}: ${error}`);
    }
    return response.json();
};
// API Methods
export const listImages = async (page = 1, perPage = 12, search) => {
    const params = new URLSearchParams({
        page: page.toString(),
        perPage: perPage.toString()
    });
    if (search)
        params.set('search', search);
    return apiRequest(`/api/images?${params}`);
};
export const getImage = async (id) => {
    return apiRequest(`/api/images/${id}`);
};
export const generateImage = async (prompt, model = 'gemini', aspectRatio = '16:9', referenceImage) => {
    const body = { prompt, aspectRatio };
    if (referenceImage)
        body.referenceImage = referenceImage;
    return apiRequest(`/api/generate/${model}`, {
        method: 'POST',
        body: JSON.stringify(body)
    });
};
export const enhancePrompt = async (prompt, style = 'none') => {
    const response = await apiRequest('/api/enhance-prompt', {
        method: 'POST',
        body: JSON.stringify({ prompt, style })
    });
    return response.enhancedPrompt;
};
export const deleteImage = async (filename) => {
    await apiRequest(`/api/images/${filename}`, { method: 'DELETE' });
};
export const uploadImage = async (imageData, filename) => {
    const formData = new FormData();
    formData.append('image', new Blob([new Uint8Array(imageData)]), filename);
    const response = await fetch(`${config.apiUrl}/api/upload`, {
        method: 'POST',
        headers: {
            'Authorization': getAuthHeader()
        },
        body: formData,
        signal: AbortSignal.timeout(config.timeout)
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Upload Error ${response.status}: ${error}`);
    }
    return response.json();
};
export const downloadImage = async (imageUrl, _unused = false // kept for backward compatibility
) => {
    // imageUrl should be the full path like /images/filename.jpg
    const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${config.apiUrl}${imageUrl}`;
    const response = await fetch(fullUrl, {
        headers: { 'Authorization': getAuthHeader() },
        signal: AbortSignal.timeout(config.timeout)
    });
    if (!response.ok) {
        throw new Error(`Download Error ${response.status}`);
    }
    return Buffer.from(await response.arrayBuffer());
};
export const listModels = async () => {
    return apiRequest('/api/models');
};
export const listStyles = async () => {
    return apiRequest('/api/styles');
};
