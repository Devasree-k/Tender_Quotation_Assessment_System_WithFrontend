
class AuthApi {

    constructor() {
        this.baseUrl = API_BASE_URL;
    }
    // LOGIN
    async login(username, password) {
        const formData = new URLSearchParams();
        formData.append("username", username);
        formData.append("password", password);

        const response = await fetch(
            this.baseUrl + "/api/auth/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: formData
            }
        );

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.detail || "Login failed.");
        }
        return result;
    }

    // REGISTER
    async register(registrationData) {
        const response = await fetch(
            this.baseUrl + "/api/auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(registrationData)
            }
        );

        const result = await response.json();
        if (!response.ok) {
            throw new Error(this.getErrorMessage(result));
        }
        return result;
    }

    // GET CURRENT LOGGED-IN USER
    async getCurrentUser() {
        const token = sessionStorage.getItem("access_token");
        if (!token) {
            throw new Error("Please login first.");
        }
        const response = await fetch(
            this.baseUrl + "/api/auth/me",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.detail || "Unable to get current user.");
        }
        return result;
    }

    // LOGOUT AND REVOKE REFRESH TOKEN
    async logout() {
        const accessToken = sessionStorage.getItem("access_token");
        const refreshToken = sessionStorage.getItem("refresh_token");
        try {
            if (refreshToken) {
                const response = await fetch(
                    this.baseUrl + "/api/auth/logout",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + (accessToken || "")
                        },
                        body: JSON.stringify({
                            refresh_token: refreshToken
                        })
                    }
                );
                if (!response.ok) {
                    throw new Error("Unable to revoke refresh token.");
                }
            }
        } finally {
            // Clear local authentication data
            sessionStorage.removeItem("access_token");
            sessionStorage.removeItem("refresh_token");
            sessionStorage.removeItem("user_role");
        }
    }

    // HANDLE BACKEND VALIDATION ERRORS
    getErrorMessage(result) {
        if (typeof result.detail === "string") {
            return result.detail;
        }
        if (Array.isArray(result.detail)) {
            return result.detail
                .map(item => item.msg)
                .join(", ");
        }
        return "Request failed. Please try again.";
    }
}

const authApi = new AuthApi();
