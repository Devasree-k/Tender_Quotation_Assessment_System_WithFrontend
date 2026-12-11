
$(document).ready(function () {
    $("#registerForm").on("submit", function (event) {
        event.preventDefault();
        
        // Get password values
        const password = $("#password").val();
        const confirmPassword = $("#confirmPassword").val();

        // Check password confirmation
        if (password !== confirmPassword) {
            showMessage("Passwords do not match.", "danger");
            return;
        }

        // Prepare JSON request body
        const registrationData = {
            user: {
                username: $("#username").val().trim(),
                email: $("#email").val().trim(),
                hash_password: password
            },
            vendor: {
                company_name: $("#companyName").val().trim(),
                owner_name: $("#ownerName").val().trim(),
                company_phone: $("#companyPhone").val().trim(),
                pro_name: $("#proName").val().trim(),
                pro_phone: $("#proPhone").val().trim(),
                registration_id: $("#registrationId").val().trim(),
                company_experience: Number($("#experience").val()),
                company_category: $("#category").val(),
                company_address: $("#companyAddress").val().trim()
            }
        };

        // Disable button while request is running
        $("#registerButton")
            .prop("disabled", true)
            .text("Registering...");

        // Send request to FastAPI
        $.ajax({
            url: API_BASE_URL + "/api/auth/register",
            type: "POST",
            contentType: "application/json",
            dataType: "json",
            data: JSON.stringify(registrationData),
            success: function (response) {
                showMessage("Registration successful! You can now login.","success");
                $("#registerForm")[0].reset();
            },

            error: function (xhr) {
                let errorMessage = "Registration failed. Please try again.";

                if (xhr.responseJSON) {
                    const detail = xhr.responseJSON.detail;
                    if (typeof detail === "string") {
                        errorMessage = detail;
                    }
                    else if (Array.isArray(detail)) {
                        errorMessage = detail
                            .map(function (item) {
                                return item.msg;
                            })
                            .join(", ");
                    }
                }
                showMessage(errorMessage, "danger");
            },

            complete: function () {
                $("#registerButton")
                    .prop("disabled", false)
                    .html('Create Account <i class="bi bi-arrow-right ms-2"></i>');
            }
        });

    });


    // Display success or error message
    function showMessage(message, type) {
        $("#message")
            .removeClass("d-none alert-success alert-danger")
            .addClass("alert-" + type)
            .text(message);

        $("html, body").animate({
            scrollTop: $("#message").offset().top - 100
        }, 300);
    }
});
