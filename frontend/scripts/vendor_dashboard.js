
$(document).ready(async function () {
    let openTenders = [];

    // check vendor login
    const token = localStorage.getItem("access_token");
    if (!token) {
        window.location.replace("../pages/login.html");
        return;
    }

    try {
        const user = await authApi.getCurrentUser();
        const role = String(
            user?.role ?? user?.user?.role ?? localStorage.getItem("user_role") ?? ""
        ).toLowerCase();

        if (role !== "vendor") {
            localStorage.clear();
            window.location.replace("../pages/login.html");
            return;
        }

    } catch (error) {
        localStorage.clear();
        window.location.replace("../pages/login.html");
        return;
    }

    displayCurrentDate();

    // load open tenders
    async function loadOpenTenders() {
        const table = $("#tenderList");
        table.html(`
            <tr>
                <td colspan="7" class="text-center">Loading tenders...</td>
            </tr>
        `);

        try {
            const response = await vendorApi.getOpenTenders();
            openTenders = getList(response);
            table.empty();
            $("#totalOpenTenders").text(openTenders.length);
            if (openTenders.length === 0) {
                table.append(
                    $("<tr>").append(
                        $("<td>", {
                            colspan: 7,
                            class: "text-center"
                        }).text("No open tenders available.")
                    )
                );
                return;
            }

            openTenders.forEach(function (tender) {
                const row = $("<tr>");

                row.append($("<td>").text(tender.tender_id));
                row.append($("<td>").text(tender.tender_title));
                row.append($("<td>").text(String(tender.tender_type || "").replaceAll("_", " ") ));
                row.append($("<td>").text(tender.estimated_cost));
                row.append($("<td>").text(tender.end_date));
                row.append($("<td>").append(statusBadge(tender.status)));

                const actionCell = $("<td>");

                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-outline-primary me-1 view-tender",
                        text: "View"
                    }).attr("data-id", tender.tender_id)
                );

                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-primary apply-tender",
                        text: "Submit"
                    }).attr("data-id", tender.tender_id)
                );

                row.append(actionCell);
                table.append(row);
            });

        } catch (error) {
            table.html(`
                <tr>
                    <td colspan="7" class="text-center text-danger">
                        Could not load tenders.
                    </td>
                </tr>
            `);
            Swal.fire("Error", error.message, "error");
        }
    }


    // view tender details
    $("#tenderList").on("click", ".view-tender", async function () {
        const id = $(this).attr("data-id");
        try {
            const tender = await vendorApi.getTenderDetails(id);
            $("#tenderDetails").empty();

            const details = [
                ["Tender ID", tender.tender_id],
                ["Tender Title", tender.tender_title],
                ["Tender Type", String(tender.tender_type || "").replaceAll("_", " ")],
                ["Description", tender.description],
                ["Eligibility Criteria", tender.eligibility_criteria],
                ["Estimated Cost", tender.estimated_cost],
                ["Publish Date", tender.publish_date],
                ["End Date", tender.end_date],
                ["Completion Period", tender.completion_period],
                ["Status", tender.status]
            ];

            details.forEach(function (item) {
                const row = $("<p>");
                row.append(
                    $("<strong>").text(item[0] + ": ")
                );
                row.append(
                    $("<span>").text(item[1] ?? "-")
                );
                $("#tenderDetails").append(row);
            });

            $("#tenderDetailsPanel").removeClass("d-none");
            document.getElementById("tenderDetailsPanel").scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    });


    // close tender details
    $("#closeTenderDetailsButton").on("click", function () {
        $("#tenderDetailsPanel").addClass("d-none");
    });


    // select tender for quotation
    $("#tenderList").on("click", ".apply-tender", function () {
        const id = $(this).attr("data-id");
        const tender = openTenders.find(
            item => String(item.tender_id) === String(id)
        );

        if (!tender) {
            return;
        }

        $("#quotationTenderId").val(tender.tender_id);
        $("#selectedTenderTitle").val(tender.tender_title);

        document.getElementById("submitQuotation").scrollIntoView({
            behavior: "smooth"
        });

        $("#amountQuoted").trigger("focus");
    });


    // submit quotation
    $("#quotationForm").on("submit", async function (event) {
        event.preventDefault();
        const tenderId = $("#quotationTenderId").val();
        const amount = Number($("#amountQuoted").val());
        const proposal = $("#proposal").val().trim();
        const documentFile = $("#quotationDocument")[0].files[0];
        if (!tenderId) {
            Swal.fire(
                "Select Tender",
                "Please select a tender before submitting a quotation.",
                "warning"
            );
            return;
        }

        if (amount <= 0 || !Number.isFinite(amount)) {
            Swal.fire(
                "Invalid Amount",
                "Enter a valid quotation amount.",
                "warning"
            );
            return;
        }

        if (!documentFile) {
            Swal.fire(
                "Document Required",
                "Please upload your quotation document.",
                "warning"
            );
            return;
        }

        const formData = new FormData();

        formData.append("tender_id", tenderId);
        formData.append("amount_quoted", amount);
        formData.append("proposal", proposal);
        formData.append("document", documentFile);

        const button = $("#submitQuotationButton");

        try {
            button.prop("disabled", true);
            await vendorApi.submitQuotation(formData);
            await Swal.fire(
                "Submitted",
                "Your quotation has been submitted successfully.",
                "success"
            );

            this.reset();

            $("#quotationTenderId").val("");
            $("#selectedTenderTitle").val("");

            await loadMyQuotations();

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        } finally {
            button.prop("disabled", false);
        }
    });


    // clear quotation form
    $("#clearQuotationButton").on("click", function () {
        $("#quotationForm")[0].reset();
        $("#quotationTenderId").val("");
        $("#selectedTenderTitle").val("");
    });


    // load my quotations
    async function loadMyQuotations() {
        const table = $("#quotationList");
        table.html(`
            <tr>
                <td colspan="6" class="text-center">Loading quotations...</td>
            </tr>
        `);

        try {
            const response = await vendorApi.getMyQuotations();
            const quotations = getList(response);
            table.empty();
            $("#totalQuotations").text(quotations.length);

            const approvedCount = quotations.filter(function (quotation) {
                return String(quotation.status).toLowerCase() === "approved";
            }).length;

            $("#approvedQuotations").text(approvedCount);

            if (quotations.length === 0) {
                table.append(
                    $("<tr>").append(
                        $("<td>", {
                            colspan: 6,
                            class: "text-center"
                        }).text("You have not submitted any quotations.")
                    )
                );
                return;
            }

            quotations.forEach(function (quotation) {

                const row = $("<tr>");

                row.append($("<td>").text(quotation.quotation_id));
                row.append($("<td>").text(quotation.tender_id));
                row.append($("<td>").text(quotation.amount_quoted));
                row.append($("<td>").text(quotation.submitted_date));

                row.append(
                    $("<td>").append(statusBadge(quotation.status))
                );

                const actionCell = $("<td>");

                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-outline-primary me-1 view-evaluation",
                        text: "Evaluation"
                    }).attr("data-id", quotation.quotation_id)
                );

                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-outline-danger withdraw-quotation",
                        text: "Withdraw"
                    }).attr("data-id", quotation.quotation_id)
                );

                row.append(actionCell);
                table.append(row);
            });

        } catch (error) {
            table.html(`
                <tr>
                    <td colspan="6" class="text-center text-danger">
                        Could not load quotations.
                    </td>
                </tr>
            `);
            Swal.fire("Error", error.message, "error");
        }
    }


    // withdraw quotation
    $("#quotationList").on("click", ".withdraw-quotation", async function () {

        const id = $(this).attr("data-id");
        const result = await Swal.fire({
            title: "Withdraw Quotation?",
            text: "Are you sure you want to withdraw this quotation?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Withdraw",
            confirmButtonColor: "#dc3545"
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await vendorApi.withdrawQuotation(id);
            await Swal.fire(
                "Withdrawn",
                "Your quotation has been withdrawn.",
                "success"
            );
            await loadMyQuotations();

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    });


    // view quotation evaluation
    $("#quotationList").on("click", ".view-evaluation", async function () {
        const id = $(this).attr("data-id");

        try {
            const evaluation = await vendorApi.getQuotationEvaluation(id);
            const result = getList(evaluation);
            const details = Array.isArray(evaluation)
                ? result[0]
                : evaluation;

            if (!details || Object.keys(details).length === 0) {
                Swal.fire(
                    "No Evaluation",
                    "No evaluation details are available for this quotation yet.",
                    "info"
                );
                return;
            }

            const fields = [
                ["Eligibility Score", details.eligibility_score],
                ["Company Profile Score", details.company_profile_score],
                ["Proposal Score", details.proposal_score],
                ["Eligibility Status", details.eligibility_status],
                ["Decision", details.decision],
                ["Remarks", details.remarks]
            ];

            const content = $("<div>", {
                class: "text-start"
            });

            fields.forEach(function (item) {

                const row = $("<p>");

                row.append(
                    $("<strong>").text(item[0] + ": ")
                );

                row.append(
                    $("<span>").text(item[1] ?? "-")
                );

                content.append(row);
            });

            Swal.fire({
                title: "Quotation Evaluation",
                html: content,
                confirmButtonText: "Close"
            });

        } catch (error) {

            Swal.fire(
                "Evaluation Not Available",
                error.message,
                "info"
            );
        }
    });

    // logout
    $("#logoutButton").on("click", async function () {
        const result = await Swal.fire({
            title: "Logout?",
            text: "Are you sure you want to logout?",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Logout"
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await authApi.logout();
            window.location.replace("../pages/login.html");

        } catch (error) {
            await Swal.fire(
                "Logout Warning",
                "Logout request failed. Your refresh token may not have been revoked.",
                "warning"
            );
            window.location.replace("../pages/login.html");
        }
    });

    
    setSidebarActiveLink();

    // initial load
    await Promise.all([
        loadOpenTenders(),
        loadMyQuotations()
    ]);

});
    