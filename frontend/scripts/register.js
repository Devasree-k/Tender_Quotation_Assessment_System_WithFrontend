
$(document).ready(function () {
    let submitted = false;

    const fieldIds = [
        "username",
        "email",
        "password",
        "confirmPassword",
        "companyName",
        "ownerName",
        "companyPhone",
        "registrationId",
        "experience",
        "category",
        "proName",
        "proPhone",
        "companyAddress"
    ];

    function getErrorMessage(id) {
        const value = $("#" + id).val();
        switch (id) {
            case "username":
                if (!value.trim()) return "Username is required.";
                if (value.trim().length < 3)
                    return "Username must contain at least 3 characters.";
                return "";

            case "email":
                if (!value.trim()) return "Email address is required.";
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
                    return "Enter a valid email address.";
                return "";

            case "password":
                if (!value) return "Password is required.";
                if (value.length < 8)
                    return "Password must contain at least 8 characters.";
                return "";

            case "confirmPassword":
                if (!value) return "Please confirm your password.";
                if (value !== $("#password").val())
                    return "Passwords do not match.";
                return "";

            case "companyName":
                if (!value.trim()) return "Company name is required.";
                return "";

            case "ownerName":
                if (!value.trim()) return "Owner name is required.";
                return "";

            case "companyPhone":
                if (!value.trim()) return "Company phone is required.";
                if (!/^[0-9]{10}$/.test(value.trim()))
                    return "Enter a valid 10-digit phone number.";
                return "";

            case "registrationId":
                if (!value.trim()) return "Registration ID is required.";
                return "";

            case "experience":
                if (value === "") return "Company experience is required.";
                if (!Number.isFinite(Number(value)) || Number(value) < 0)
                    return "Experience must be zero or a positive number.";
                return "";

            case "category":
                if (!value) return "Please select a company category.";
                return "";

            case "proName":
                if (!value.trim()) return "PRO name is required.";
                return "";

            case "proPhone":
                if (!value.trim()) return "PRO phone is required.";
                if (!/^[0-9]{10}$/.test(value.trim()))
                    return "Enter a valid 10-digit phone number.";
                return "";

            case "companyAddress":
                if (!value.trim()) return "Company address is required.";
                return "";

            default:
                return "";
        }
    }

    // display field error or success
    function validateField(id) {
        const field = $("#" + id);
        const errorMessage = getErrorMessage(id);
        let feedback = field.next(".invalid-feedback");

        if (!feedback.length) {
            feedback = $('<div class="invalid-feedback"></div>');
            feedback.insertAfter(field);
        }

        if (errorMessage) {
            field.removeClass("is-valid");
            field.addClass("is-invalid");
            feedback.text(errorMessage);
            return false;
        } else {
            field.removeClass("is-invalid");
            field.addClass("is-valid");
            feedback.text("");
            return true;
        }
    }

    function validateAllFields() {
        let isFormValid = true;
        fieldIds.forEach(function (id) {
            const isValid = validateField(id);
            if (!isValid) {
                isFormValid = false;
            }
        });
        return isFormValid;
    }

    // live validation while typing
    fieldIds.forEach(function (id) {
        $("#" + id).on("input change blur", function () {
            validateField(id);
            if (id === "password") {
                if ($("#confirmPassword").val() !== "") {
                    validateField("confirmPassword");
                }
            }
        });
    });

    // form submission
    $("#registerForm").on("submit", async function (event) {
        event.preventDefault();
        submitted = true;

        if (!validateAllFields()) {                                      // Validate every field before API call
            const firstInvalidField = $(".is-invalid").first();
            if (firstInvalidField.length) {
                firstInvalidField.trigger("focus");
            }
            return;
        }

        // Prepare registration request body
        const registrationData = {
            user: {
                username: $("#username").val().trim(),
                email: $("#email").val().trim(),
                hash_password: $("#password").val()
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

        // Disable button during registration
        $("#registerButton").prop("disabled", true).html('<span class="spinner-border spinner-border-sm me-2"></span>Registering...');

        try {
            await authApi.register(registrationData);
            await Swal.fire({
                icon: "success",
                title: "Registration Successful!",
                text: "Your account has been created. Please login to continue.",
                confirmButtonText: "Go to Login",
                confirmButtonColor: "#245b9d"
            });
            window.location.href = "../pages/login.html";

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: error.message
            });
        } finally {
            $("#registerButton").prop("disabled", false).html('Create Account <i class="bi bi-arrow-right ms-2"></i>');
        }
    });
});
