import api from "../config/serverConfig";

export const getMuseums = async (text) => {
    try {
        const response = await api.get(`/museums?text=${text}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};
