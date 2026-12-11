
document.addEventListener("DOMContentLoaded", function () {

    // Check login and admin role.
    const token = sessionStorage.getItem("access_token");
    const role = sessionStorage.getItem("user_role");

    if (!token || role !== "admin") {
        window.location.href = "../pages/login.html";
        return;
    }

    const messageBox = document.getElementById("message");

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });


});
