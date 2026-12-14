
$(document).ready(function () {
    $("#loginForm").on("submit", async function (event) {
        event.preventDefault();
        const username = $("#username").val().trim();
        const password = $("#password").val();

        if (!username || !password) {
            Swal.fire({
                icon: "warning",
                title: "Missing Details",
                text: "Enter username and password."
            });
            return;
        }
        $("#loginButton")
            .prop("disabled", true)
            .text("Logging in...");

        try {
            // Login
            const response = await authApi.login(username, password);
            if (!response.access_token) {
                throw new Error("Access token not received.");
            }

            //Store tokens
            sessionStorage.setItem("access_token", response.access_token);
            if (response.refresh_token) {
                sessionStorage.setItem(
                    "refresh_token",
                    response.refresh_token
                );
            }

            // Get current logged-in user
            const user = await authApi.getCurrentUser();

            // Get role from backend profile
            const role = String(user.role || "").toLowerCase();
            if (!role) {
                throw new Error("User role not received.");
            }

            sessionStorage.setItem("user_role", role);

            // Redirect based on role
            if (role === "admin") {
                window.location.href = "../pages/admin_dashboard.html";
            } else if (role === "vendor") {
                window.location.href = "../pages/vendor_dashboard.html";
            } else {
                throw new Error("Invalid user role.");
            }
        } catch (error) {
            // Remove tokens if login/profile verification fails
            sessionStorage.removeItem("access_token");
            sessionStorage.removeItem("refresh_token");
            sessionStorage.removeItem("user_role");

            Swal.fire({
                icon: "error",
                title: "Login Failed",
                text: error.message
            });
        } finally {

            $("#loginButton")
                .prop("disabled", false)
                .html('Login <i class="bi bi-arrow-right ms-2"></i>');
        }
    });

});

