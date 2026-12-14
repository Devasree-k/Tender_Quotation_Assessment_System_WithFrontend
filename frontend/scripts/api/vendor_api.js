
class VendorApi {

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

        if (data instanceof FormData) {
            options.body = data;
        } else if (data !== null) {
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

    // get open tenders
    getOpenTenders() {
        return this.request("/api/tenders/open");
    }

    // get tender details
    getTenderDetails(tenderId) {
        return this.request(`/api/tenders/${tenderId}`);
    }

    // get my quotations
    getMyQuotations() {
        return this.request("/api/quotations/my");
    }

    // submit quotation
    submitQuotation(formData) {
        return this.request("/api/quotations/", "POST", formData);
    }

    // withdraw quotation
    withdrawQuotation(quotationId) {
        return this.request(
            `/api/quotations/${quotationId}/withdraw`,
            "PATCH"
        );
    }

    // get quotation evaluation
    getQuotationEvaluation(quotationId) {
        return this.request(
            `/api/evaluations/quotation/${quotationId}`
        );
    }
}

const vendorApi = new VendorApi();
