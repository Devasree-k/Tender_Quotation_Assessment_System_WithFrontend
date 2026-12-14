
$(document).ready(async function () {
    const pageSize = 7;
    const statuses = [
        "open",
        "closed",
        "under_evaluation",
        "assigned",
        "cancelled"
    ];

    let tenderPage = 1;
    let quotationPage = 1;
    let sanctionPage = 1;

    let currentTenders = [];

    // GET LIST FROM API RESPONSE
    function getList(response) {
        if (Array.isArray(response)) {
            return response;
        }
        if (Array.isArray(response?.items)) {
            return response.items;
        }
        if (Array.isArray(response?.data)) {
            return response.data;
        }
        if (Array.isArray(response?.results)) {
            return response.results;
        }
        return [];
    }

    // STATUS BADGE
    function statusBadge(status) {
        const badgeClasses = {
            open: "bg-success",
            closed: "bg-secondary",
            under_evaluation: "bg-warning text-dark",
            assigned: "bg-primary",
            cancelled: "bg-danger",
            approved: "bg-success",
            rejected: "bg-danger",
            pending: "bg-warning text-dark",
            submitted: "bg-info text-dark"
        };
        const badgeClass = badgeClasses[status] || "bg-secondary";
        return $("<span>", {
            class: `badge ${badgeClass}`,
            text: String(status || "Unknown").replaceAll("_", " ")
        });
    }

    // DISPLAY PAGINATION
    function showPagination(container, response, page, type, hasMore) {
        const total = response?.total ??
                      response?.total_count ??
                      response?.total_items ??
                      response?.count;
        let totalPages = null;

        if (total !== undefined && total !== null) {
            totalPages = Math.max(1, Math.ceil(total / pageSize));
            hasMore = page < totalPages;
        }
        const pagination = $("<div>", {
            class: "d-flex justify-content-between align-items-center"
        });
        const pageText = totalPages !== null
            ? `Page ${page} of ${totalPages}`
            : `Page ${page}`;

        pagination.append($("<span>").text(pageText));
        const buttons = $("<div>");
        buttons.append(
            $("<button>", {
                type: "button",
                class: "btn btn-outline-primary btn-sm previous-page me-2 ",
                text: "Previous",
                disabled: page <= 1
            }).attr("data-type", type)
        );
        buttons.append(
            $("<button>", {
                type: "button",
                class: "btn btn-outline-primary btn-sm next-page",
                text: "Next",
                disabled: !hasMore
            }).attr("data-type", type)
        );
        pagination.append(buttons);

        $(container).empty().append(pagination);
    }

    // CHECK ADMIN LOGIN
    const token = sessionStorage.getItem("access_token");
    if (!token) {
        window.location.replace("../pages/login.html");
        return;
    }
    try {
        const user = await authApi.getCurrentUser();
        const role = String(
            user?.role ?? user?.user?.role ?? ""
        ).toLowerCase();

        if (role !== "admin") {
            sessionStorage.clear();
            window.location.replace("../pages/login.html");
            return;
        }

    } catch (error) {
        sessionStorage.clear();
        window.location.replace("../pages/login.html");
        return;
    }

    // CURRENT DATE
    $("#currentDate").text(
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
    );

    // DASHBOARD SUMMARY
    async function loadDashboardSummary() {
        try {
            const data = await adminApi.getDashboardSummary();

            $("#totalTenders").text(data.total_tenders ?? 0);
            $("#openTenders").text(data.open_tenders ?? 0);
            $("#totalQuotations").text(data.total_quotations ?? 0);
            $("#totalEvaluations").text(data.total_evaluations ?? 0);
            $("#approvedEvaluations").text(data.approved_evaluations ?? 0);
            $("#rejectedEvaluations").text(data.rejected_evaluations ?? 0);
            $("#totalSanctions").text(data.total_sanctions ?? 0);
            $("#totalSanctionAmount").text(data.total_sanction_amount ?? 0);

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // LOAD TENDERS
    async function loadTenders() {
        try {
            const status = $("#tenderStatusFilter").val();

            // Request one extra record when the response has no total count.
            const response = await adminApi.getTenders(
                tenderPage,
                pageSize + 1,
                status
            );

            const allTenders = getList(response);
            const hasMore = allTenders.length > pageSize;
            const tenders = allTenders.slice(0, pageSize);
            currentTenders = tenders;
            const table = $("#tenderList");
            table.empty();
            if (tenders.length === 0) {

                table.append(
                    $("<tr>").append(
                        $("<td>", {
                            colspan: 7,
                            class: "text-center"
                        }).text("No tenders found.")
                    )
                );
            }

            tenders.forEach(function (tender) {

                const row = $("<tr>");

                row.append($("<td>").text(tender.tender_id));
                row.append($("<td>").text(tender.tender_title));
                row.append($("<td>").text(tender.estimated_cost));
                row.append($("<td>").text(tender.publish_date));
                row.append($("<td>").text(tender.end_date));

                // STATUS BADGE
                row.append(
                    $("<td>").append(statusBadge(tender.status))
                );

                // STATUS DROPDOWN
                const statusSelect = $("<select>", {
                    class: "form-select form-select-sm tender-status"
                }).attr("data-id", tender.tender_id);

                statuses.forEach(function (status) {

                    statusSelect.append(
                        $("<option>", {
                            value: status,
                            text: status.replaceAll("_", " ")
                        })
                    );

                });

                statusSelect.val(tender.status);

                const actionCell = $("<td>");

                actionCell.append(statusSelect);

                // EDIT BUTTON
                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-warning mt-3 edit-tender",
                        text: "Edit"
                    }).attr("data-id", tender.tender_id)
                );

                // CANCEL BUTTON
                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-danger mt-3 ms-1 cancel-tender",
                        text: "Cancel"
                    }).attr("data-id", tender.tender_id)
                );

                row.append(actionCell);

                table.append(row);

            });

            showPagination(
                "#tenderPagination",
                response,
                tenderPage,
                "tenders",
                hasMore
            );

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // FILTER TENDERS
    $("#tenderStatusFilter").on("change", function () {

        tenderPage = 1;

        loadTenders();
    });

    // UPDATE TENDER STATUS
    $("#tenderList").on("change", ".tender-status", async function () {
        const select = $(this);
        const id = select.attr("data-id");
        const newStatus = select.val();
        const tender = currentTenders.find(
            item => String(item.tender_id) === String(id)
        );
        if (!tender) {
            return;
        }
        const oldStatus = tender.status;

        try {
            await adminApi.updateTenderStatus(id, newStatus);
            await Swal.fire(
                "Status Updated",
                "Tender status updated successfully.",
                "success"
            );

            await loadTenders();
            await loadDashboardSummary();

        } catch (error) {

            select.val(oldStatus);

            Swal.fire("Error", error.message, "error");
        }
    });

    // EDIT TENDER
    $("#tenderList").on("click", ".edit-tender", function () {
        const id = $(this).attr("data-id");
        const tender = currentTenders.find(
            item => String(item.tender_id) === String(id)
        );

        if (!tender) {
            return;
        }

        $("#tenderId").val(tender.tender_id);
        $("#tenderTitle").val(tender.tender_title);
        $("#tenderType").val(tender.tender_type);
        $("#description").val(tender.description);
        $("#eligibilityCriteria").val(tender.eligibility_criteria);
        $("#estimatedCost").val(tender.estimated_cost);

        $("#publishDate").val(
            String(tender.publish_date).slice(0, 10)
        );

        $("#endDate").val(
            String(tender.end_date).slice(0, 10)
        );

        $("#completionPeriod").val(tender.completion_period);

        $("#tenderFormHeading").text("Edit Tender");
        $("#createTenderButton").text("Update Tender");

        $("#cancelEditButton").removeClass("d-none");

        bootstrap.Collapse.getOrCreateInstance(
            document.getElementById("createTenderPanel")
        ).show();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // RESET TENDER FORM
    function resetTenderForm() {
        $("#tenderForm")[0].reset();
        $("#tenderId").val("");
        $("#tenderFormHeading").text("Create New Tender");
        $("#createTenderButton").text("Create Tender");
        $("#cancelEditButton").addClass("d-none");
    }

    $("#cancelEditButton").on("click", resetTenderForm);

    // CREATE OR UPDATE TENDER
    $("#tenderForm").on("submit", async function (event) {
        event.preventDefault();
        const id = $("#tenderId").val();
        const tenderData = {
            tender_title: $("#tenderTitle").val().trim(),
            tender_type: $("#tenderType").val(),
            description: $("#description").val().trim(),
            eligibility_criteria: $("#eligibilityCriteria").val().trim(),
            estimated_cost: Number($("#estimatedCost").val()),
            publish_date: $("#publishDate").val(),
            end_date: $("#endDate").val(),
            completion_period: Number($("#completionPeriod").val())
        };

        if (tenderData.end_date <= tenderData.publish_date) {
            Swal.fire(
                "Invalid Dates",
                "End date must be later than publish date.",
                "warning"
            );
            return;
        }

        const button = $("#createTenderButton");

        try {
            button.prop("disabled", true);
            if (id) {
                await adminApi.updateTender(id, tenderData);
                await Swal.fire(
                    "Updated",
                    "Tender updated successfully.",
                    "success"
                );

            } else {
                await adminApi.createTender(tenderData);
                await Swal.fire(
                    "Created",
                    "Tender created successfully.",
                    "success"
                );
            }

            resetTenderForm();

            bootstrap.Collapse.getOrCreateInstance(
                document.getElementById("createTenderPanel")
            ).hide();
            await loadTenders();
            await loadDashboardSummary();
        } catch (error) {
            Swal.fire("Error", error.message, "error");
        } finally {
            button.prop("disabled", false);
        }
    });

    // CANCEL TENDER
    $("#tenderList").on("click", ".cancel-tender", async function () {
        const id = $(this).attr("data-id");
        const result = await Swal.fire({
            title: "Cancel Tender?",
            text: "This tender will be marked as cancelled.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Cancel Tender",
            confirmButtonColor: "#dc3545"
        });

        if (!result.isConfirmed) {
            return;
        }
        try {
            await adminApi.cancelTender(id);
            await Swal.fire(
                "Cancelled",
                "Tender cancelled successfully.",
                "success"
            );
            await loadTenders();
            await loadDashboardSummary();
        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    });

    // LOAD QUOTATIONS
    async function loadQuotations() {
        try {
            const response = await adminApi.getQuotations(
                quotationPage,
                pageSize + 1
            );
            const allQuotations = getList(response);
            const hasMore = allQuotations.length > pageSize;
            const quotations = allQuotations.slice(0, pageSize);
            const table = $("#quotationList");
            table.empty();

            if (quotations.length === 0) {

                table.append(
                    $("<tr>").append(
                        $("<td>", {
                            colspan: 6,
                            class: "text-center"
                        }).text("No quotations found.")
                    )
                );
            }

            quotations.forEach(function (quotation) {

                const row = $("<tr>");

                row.append($("<td>").text(quotation.quotation_id));
                row.append($("<td>").text(quotation.tender_id));
                row.append($("<td>").text(quotation.vendor_id));
                row.append($("<td>").text(quotation.amount_quoted));
                row.append($("<td>").text(quotation.submitted_date));

                row.append(
                    $("<td>").append(statusBadge(quotation.status))
                );

                table.append(row);
            });
            showPagination(
                "#quotationPagination",
                response,
                quotationPage,
                "quotations",
                hasMore
            );
        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // CREATE EVALUATION
    $("#evaluationForm").on("submit", async function (event) {
        event.preventDefault();
        const quotationId = Number($("#evaluationQuotationId").val());

        const data = {
            eligibility_score: Number($("#eligibilityScore").val()),
            company_profile_score: Number($("#companyProfileScore").val()),
            proposal_score: Number($("#proposalScore").val()),
            eligibility_status: $("#eligibilityStatus").val(),
            decision: $("#decision").val(),
            remarks: $("#evaluationRemarks").val().trim() || null
        };

        try {
            await adminApi.createEvaluation(quotationId, data);
            await Swal.fire(
                "Success",
                "Evaluation submitted successfully.",
                "success"
            );
            this.reset();
            await loadDashboardSummary();
        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    });

    // LOAD SANCTIONS
    async function loadSanctions() {
        try {
            const response = await adminApi.getSanctions(
                sanctionPage,
                pageSize + 1
            );
            const allSanctions = getList(response);
            const hasMore = allSanctions.length > pageSize;
            const sanctions = allSanctions.slice(0, pageSize);
            const table = $("#sanctionList");
            table.empty();
            if (sanctions.length === 0) {
                table.append(
                    $("<tr>").append(
                        $("<td>", {
                            colspan: 5,
                            class: "text-center"
                        }).text("No sanctions found.")
                    )
                );
            }

            sanctions.forEach(function (sanction) {
                const row = $("<tr>");
                row.append($("<td>").text(sanction.sanction_id));
                row.append($("<td>").text(sanction.quotation_id));
                row.append($("<td>").text(sanction.tender_id));
                row.append($("<td>").text(sanction.sanctioned_amount));
                row.append($("<td>").text(sanction.sanctioned_date));
                table.append(row);
            });

            showPagination(
                "#sanctionPagination",
                response,
                sanctionPage,
                "sanctions",
                hasMore
            );
        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // CREATE SANCTION
    $("#sanctionForm").on("submit", async function (event) {
        event.preventDefault();
        const data = {
            quotation_id: Number($("#sanctionQuotationId").val()),
            amount: Number($("#sanctionAmount").val())
        };

        try {
            await adminApi.createSanction(data);
            await Swal.fire(
                "Success",
                "Sanction created successfully.",
                "success"
            );
            this.reset();
            await loadSanctions();
            await loadDashboardSummary();

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    });

    // PAGINATION BUTTONS
    $(document).on("click", ".previous-page, .next-page", async function () {
        const type = $(this).attr("data-type");
        const change = $(this).hasClass("next-page") ? 1 : -1;
        if (type === "tenders") {
            tenderPage += change;
            await loadTenders();
        }

        if (type === "quotations") {
            quotationPage += change;
            await loadQuotations();
        }

        if (type === "sanctions") {
            sanctionPage += change;
            await loadSanctions();
        }
    });

    // LOAD REPORT
    async function loadReport(reportFunction) {
        $("#reportOutput").text("Loading report...");
        try {
            const result = await reportFunction();
            $("#reportOutput").text(
                JSON.stringify(result, null, 4)
            );

        } catch (error) {
            $("#reportOutput").text(error.message);
        }
    }

    // REPORT BUTTONS
    $("#tenderReportButton").on("click", function () {
        loadReport(() => adminApi.getTenderReport());
    });

    $("#evaluationReportButton").on("click", function () {
        loadReport(() => adminApi.getEvaluationReport());
    });

    $("#sanctionReportButton").on("click", function () {
        loadReport(() => adminApi.getSanctionReport());
    });

    // LOAD ALL DASHBOARD DATA
    async function loadAllDashboardData() {
        await Promise.all([
            loadDashboardSummary(),
            loadTenders(),
            loadQuotations(),
            loadSanctions()
        ]);
    }

    // LOGOUT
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

    // Sidebar active link
    $(".sidebar-nav .nav-link").on("click", function () {
        $(".sidebar-nav .nav-link").removeClass("active");
        $(this).addClass("active");
    });

    await loadAllDashboardData();

});
