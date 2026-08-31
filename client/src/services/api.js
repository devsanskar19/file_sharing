import axios from 'axios';


// Backend URL

const API_URL = "https://file-sharing-server-9k4m.onrender.com";


// ==========================================
// UPLOAD FILE
// ==========================================

export const uploadFile = async (data) => {

    try {

        const response = await axios.post(
            `${API_URL}/upload`,
            data
        );

        return response.data;

    } catch (error) {

        console.error(
            "UPLOAD FILE ERROR:",
            error
        );

        throw error;

    }

};


// ==========================================
// GET ALL FILES
// ==========================================

export const getFiles = async () => {

    try {

        const response = await axios.get(
            `${API_URL}/files`
        );

        return response.data;

    } catch (error) {

        console.error(
            "GET FILES ERROR:",
            error
        );

        throw error;

    }

};


// ==========================================
// DELETE FILE
// ==========================================

export const deleteFile = async (id) => {

    try {

        const response = await axios.delete(
            `${API_URL}/files/${id}`
        );

        return response.data;

    } catch (error) {

        console.error(
            "DELETE FILE ERROR:",
            error
        );

        throw error;

    }

};