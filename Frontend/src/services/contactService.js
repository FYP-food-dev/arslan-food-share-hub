import { api } from "./api";

export async function SendContactMessage(payload) {
  try {
    const response = await api.post("donations/contact/", payload);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || "Unable to send message right now.",
    };
  }
}