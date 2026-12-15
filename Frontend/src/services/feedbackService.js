import { api } from "./api";

// ==================== SUBMIT FEEDBACK ====================
// Kaam: Receiver feedback submit karega (rating + comments).
export async function submitFeedback(donationId, payload) {
    try {
        const response = await api.post(`donations/feedback/${donationId}/`, payload);
        return { success: true, data: response.data };
    } catch (error) {
        return { 
            success: false, 
            error: error.response?.data || "Network Error" 
        };
    }
}