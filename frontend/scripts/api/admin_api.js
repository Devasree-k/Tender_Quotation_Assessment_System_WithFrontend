class AdminApi {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    // common api request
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

    // dashboard summary
    getDashboardSummary() {
        return this.request("/api/reports/dashboard");
    }

    // tenders
    getTenders(page = 1, limit = 10, status = "", publishDateFrom = "", publishDateTo = "") {
        let url = `/api/tenders/?page=${page}&limit=${limit}`;
        if (status) {
            url += `&status=${encodeURIComponent(status)}`;
        }
        if (publishDateFrom) {
            url += `&publish_date_from=${encodeURIComponent(publishDateFrom)}`;
        }
        if (publishDateTo) {
            url += `&publish_date_to=${encodeURIComponent(publishDateTo)}`;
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

    // quotations
    getQuotations(page, limit, tenderId = "", status = "") {
        let url = `/api/quotations/?page=${page}&limit=${limit}`;
        if (tenderId) {
            url += `&tender_id=${encodeURIComponent(tenderId)}`;
        }
        if (status) {
            url += `&status=${encodeURIComponent(status)}`;
        }
        return this.request(url);
    }

    // evaluations
    createEvaluation(quotationId, data) {
        return this.request(`/api/evaluations/${quotationId}`, "POST", data);
    }

    // sanctions
    getSanctions(page = 1, limit = 10) {
        return this.request(`/api/sanctions/?page=${page}&limit=${limit}`);
    }

    createSanction(data) {
        return this.request("/api/sanctions/", "POST", data);
    }

    // reports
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