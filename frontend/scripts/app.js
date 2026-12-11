
const API_BASE_URL = "http://127.0.0.1:8000/api";

const API_ROUTES = {
    TENDERS: {
        LIST: "/tenders/",
        CREATE: "/tenders/",
        BY_ID: (id) => `/tenders/${id}`,
        UPDATE: (id) => `/tenders/${id}`,
        STATUS: (id) => `/tenders/${id}/status`,
        CANCEL: (id) => `/tenders/${id}`,
        CLOSE_EXPIRED: "/tenders/close-expired"
    },

    QUOTATIONS: {
        LIST: "/quotations/",
        BY_ID: (id) => `/quotations/${id}`
    },

    EVALUATIONS: {
        LIST: "/evaluations/",
        CREATE: (quotationId) => `/evaluations/${quotationId}`,
        BY_QUOTATION: (id) => `/evaluations/quotation/${id}`
    },

    SANCTIONS: {
        LIST: "/sanctions/",
        CREATE: "/sanctions/",
        BY_ID: (id) => `/sanctions/${id}`
    },

    REPORTS: {
        DASHBOARD: "/reports/dashboard",
        TENDERS: "/reports/tenders",
        EVALUATIONS: "/reports/evaluations",
        SANCTIONS: "/reports/sanctions"
    }
};


class ApiService {

    constructor(baseUrl) {
        this.baseUrl = baseUrl.replace(/\/$/, "");
    }

    async request(path, options = {}) {

        const token = sessionStorage.getItem("access_token");

        const headers = {
            ...options.headers
        };

        // Attach JWT token to protected API requests.
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        // Automatically convert JavaScript objects into JSON.
        if (
            options.body &&
            !(options.body instanceof FormData)
        ) {
            headers["Content-Type"] = "application/json";

            options.body = JSON.stringify(options.body);
        }

        const response = await fetch(
            `${this.baseUrl}${path}`,
            {
                ...options,
                headers
            }
        );

        if (!response.ok) {

            let errorMessage = `Request failed (${response.status})`;

            try {
                const errorData = await response.json();

                if (typeof errorData.detail === "string") {
                    errorMessage = errorData.detail;
                } else if (Array.isArray(errorData.detail)) {
                    errorMessage = errorData.detail
                        .map(item => item.msg)
                        .join(", ");
                }

            } catch {
                // Keep the default error message.
            }

            if (response.status === 401) {
                sessionStorage.clear();
                window.location.href = "../pages/login.html";
            }

            throw new Error(errorMessage);
        }

        if (response.status === 204) {
            return null;
        }

        return response.json();
    }

    get(path) {
        return this.request(path, {
            method: "GET"
        });
    }

    post(path, data) {
        return this.request(path, {
            method: "POST",
            body: data
        });
    }

    put(path, data) {
        return this.request(path, {
            method: "PUT",
            body: data
        });
    }

    patch(path, data) {
        return this.request(path, {
            method: "PATCH",
            body: data
        });
    }

    delete(path) {
        return this.request(path, {
            method: "DELETE"
        });
    }
}


const api = new ApiService(API_BASE_URL);
