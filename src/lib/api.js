
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, method = "GET", body, token) {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        ...(body !== undefined ? {
            body: JSON.stringify(body)
        } : {})
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

export const api = {
    register: (data) =>
        request("/auth/register", "POST", data),

    login: (data) =>
        request("/auth/login", "POST", data),

    getTrips: (token) =>
        request("/trips", "GET", undefined, token),

    saveTrip: (data, token) =>
        request("/trips", "POST", data, token),

    updateTrip: (id, data, token) =>
        request(`/trips/${id}`, "PATCH", data, token),

    deleteTrip: (id, token) =>
        request(`/trips/${id}`, "DELETE", undefined, token)
};
