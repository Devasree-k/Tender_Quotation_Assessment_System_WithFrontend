
$(document).ready(function () {
    $("#registerForm").on("submit", async function (event) {
        event.preventDefault();
        // Get password values and check it
        const password = $("#password").val();
        const confirmPassword = $("#confirmPassword").val();
        if (password !== confirmPassword) {
            Swal.fire({
                icon: "warning",
                title: "Password Mismatch",
                text: "Passwords do not match."
            });
            return;
        }

        // Prepare registration request body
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

        // Disable button
        $("#registerButton")
            .prop("disabled", true)
            .text("Registering...");

        try {
            // Call registration API
            await authApi.register(registrationData);
            await Swal.fire({
                icon: "success",
                title: "Registration Successful!",
                text: "Your account has been created. Please login to continue.",
                confirmButtonText: "Go to Login",
                confirmButtonColor: "#173b70"
            });
            window.location.href = "../pages/login.html";
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: error.message
            });
        } finally {
            $("#registerButton")
                .prop("disabled", false)
                .html(
                    'Create Account <i class="bi bi-arrow-right ms-2"></i>'
                );
        }
    });

    
});

