
class AdminApi {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    // COMMON API REQUEST
    async request(endpoint, method = "GET", data = null) {
        const token = localStorage.getItem("access_token");
        const options = {
            method: method,
            headers: {
                "Authorization": `Bearer ${token}`
            }
        };
        if (data !== null) {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(data);
        }
        let response;
        try {
            response = await fetch(this.baseUrl + endpoint, options);
        } catch (error) {
            throw new Error("Cannot connect to the backend. Check whether FastAPI is running.");
        }

        const responseText = await response.text();
        let result = null;
        if (responseText) {
            try {
                result = JSON.parse(responseText);
            } catch {
                result = responseText;
            }
        }
        if (!response.ok) {
            let message = "Request failed.";
            if (typeof result === "string") {
                message = result;
            } else if (typeof result?.detail === "string") {
                message = result.detail;
            } else if (Array.isArray(result?.detail)) {
                message = result.detail.map(item => item.msg).join(", ");
            }

            if (response.status === 401) {
                localStorage.clear();
                window.location.replace("../pages/login.html");
            }
            throw new Error(message);
        }

        return result;
    }

    // DASHBOARD SUMMARY
    getDashboardSummary() {
        return this.request("/api/reports/dashboard");
    }

    // TENDERS
    getTenders(page = 1, limit = 10, status = "") {
        let url = `/api/tenders/?page=${page}&limit=${limit}`;
        if (status) {
            url += `&status=${encodeURIComponent(status)}`;
        }
        return this.request(url);
    }

    createTender(data) {
        return this.request("/api/tenders/", "POST", data);
    }

    updateTender(id, data) {
        return this.request(`/api/tenders/${id}`, "PUT", data);
    }

    updateTenderStatus(id, status) {
        return this.request(
            `/api/tenders/${id}/status`,
            "PATCH",
            { status: status }
        );
    }

    cancelTender(id) {
        return this.request(`/api/tenders/${id}`, "DELETE");
    }

    // QUOTATIONS
    getQuotations(page = 1, limit = 10) {
        return this.request(`/api/quotations/?page=${page}&limit=${limit}`);
    }
    // getQuotations(page, limit, tenderId = "") {
    //     let url = `/api/quotations/?page=${page}&limit=${limit}`;

    //     if (tenderId) {
    //         url += `&tender_id=${tenderId}`;
    //     }

    //     return this.request(url);
    // }

    // EVALUATIONS
    createEvaluation(quotationId, data) {
        return this.request(`/api/evaluations/${quotationId}`, "POST", data);
    }

    // SANCTIONS
    getSanctions(page = 1, limit = 10) {
        return this.request(`/api/sanctions/?page=${page}&limit=${limit}`);
    }

    createSanction(data) {
        return this.request("/api/sanctions/", "POST", data);
    }

    // REPORTS
    getTenderReport() {
        return this.request("/api/reports/tenders");
    }

    getEvaluationReport() {
        return this.request("/api/reports/evaluations");
    }

    getSanctionReport() {
        return this.request("/api/reports/sanctions");
    }
}

const adminApi = new AdminApi();
