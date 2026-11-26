import api from "../config/serverConfig";

export const addArtifact = async (artifactData) => {
    try {
        const response = await api.post(`/artifact`, artifactData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};
