
$(document).ready(function () {
    $("#loginForm").on("submit", function (event) {
        event.preventDefault();
        const username = $("#username").val().trim();
        const password = $("#password").val();
        if (!username || !password) {
            showMessage("Enter username and password.", "danger");
            return;
        }
        $("#loginButton")
            .prop("disabled", true)
            .text("Logging in...");

        $.ajax({
            url: API_BASE_URL + "/api/auth/login",
            type: "POST",
            // OAuth2PasswordRequestForm
            data: {
                username: username,
                password: password
            },
            dataType: "json",
            success: function (response) {
                if (!response.access_token) {
                    showMessage("Access token not received.", "danger");
                    return;
                }
                const token = response.access_token;

                // Store token
                sessionStorage.setItem("access_token", token);

                // Get role from response or JWT
                let role = response.role || response.user?.role || getRoleFromToken(token);

                if (!role) {
                    sessionStorage.removeItem("access_token");
                    showMessage(
                        "Login succeeded, but the backend did not provide a user role. Please check the login response.",
                        "danger"
                    );
                    return;
                }

                role = String(role).toLowerCase();

                // Redirect based on role
                if (role === "admin") {
                    sessionStorage.setItem("user_role", role);
                    window.location.href = "../pages/admin_dashboard.html";
                }
                else if (role === "vendor") {
                    sessionStorage.setItem("user_role", role);
                    window.location.href = "../pages/vendor_dashboard.html";
                }
                else {
                    sessionStorage.removeItem("access_token");
                    showMessage("Invalid user role.", "danger");
                }
            },

            error: function (xhr) {
                let errorMessage = "Login failed. Check your credentials.";
                if (xhr.responseJSON?.detail) {
                    errorMessage = xhr.responseJSON.detail;
                }
                showMessage(errorMessage, "danger");
            },

            complete: function () {
                $("#loginButton")
                    .prop("disabled", false)
                    .html('Login <i class="bi bi-arrow-right ms-2"></i>');
            }
        });
    });


    // Read role from JWT payload
    function getRoleFromToken(token) {
        try {
            const payload = token.split(".")[1];
            const base64 = payload
                .replace(/-/g, "+")
                .replace(/_/g, "/");

            const decoded = JSON.parse(
                decodeURIComponent(
                    atob(base64)
                        .split("")
                        .map(function (character) {
                            return "%" +
                                character.charCodeAt(0)
                                    .toString(16)
                                    .padStart(2, "0");
                        })
                        .join("")
                )
            );

            return decoded.role ||
                   decoded.user_role ||
                   decoded.user_type ||
                   null;
        }
        catch (error) {
            return null;
        }

    }


    function showMessage(message, type) {
        $("#message")
            .removeClass("d-none alert-success alert-danger")
            .addClass("alert-" + type)
            .text(message);
    }
});

