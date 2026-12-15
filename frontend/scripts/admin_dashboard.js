$(document).ready(async function () {
    const pageSize = 7;
    const statuses = [
        "open",
        "closed",
        "under_evaluation",
        "assigned",
        "cancelled"
    ];

    let quotationTenderId = "";
    let tenderPage = 1;
    let quotationPage = 1;
    let sanctionPage = 1;
    let currentTenders = [];

    // check admin login
    const token = localStorage.getItem("access_token");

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
            localStorage.clear();
            window.location.replace("../pages/login.html");
            return;
        }

    } catch (error) {
        localStorage.clear();
        window.location.replace("../pages/login.html");
        return;
    }

    // current date
    displayCurrentDate();

    // sidebar section navigation
    function showSection(sectionId) {
        $(".main-content > section").addClass("d-none");
        $("#" + sectionId).removeClass("d-none");

        $(".sidebar-nav .nav-link").removeClass("active");
        $(`.sidebar-nav .nav-link[href="#${sectionId}"]`).addClass("active");
    }

    $(".sidebar-nav .nav-link").on("click", function (event) {
        event.preventDefault();

        const sectionId = $(this).attr("href").substring(1);

        if ($("#" + sectionId).length) {
            showSection(sectionId);
            history.replaceState(null, "", "#" + sectionId);
        }
    });

    // Dashboard visible by default
    const initialSection = window.location.hash.substring(1);

    if (initialSection && $("#" + initialSection).length) {
        showSection(initialSection);
    } else {
        showSection("overview");
    }

    // dashboard summary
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
            $("#totalSanctionAmount").text(formatINR(data.total_sanction_amount ?? 0));

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // load tenders
    async function loadTenders() {
        try {
            const status = $("#tenderStatusFilter").val();
            const publishDateFrom = $("#tenderDateFrom").val();
            const publishDateTo = $("#tenderDateTo").val();

            if (publishDateFrom && publishDateTo && publishDateFrom > publishDateTo) {
                Swal.fire(
                    "Invalid Date Range",
                    "From date must be earlier than or equal to To date.",
                    "warning"
                );
                return;
            }

            const response = await adminApi.getTenders(
                tenderPage,
                pageSize + 1,
                status,
                publishDateFrom,
                publishDateTo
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
                const rowStatus = String(tender.status || "")
                    .toLowerCase()
                    .replace(/\s+/g, "_");

                row.addClass("tender-row-" + rowStatus);

                row.append($("<td>").text(tender.tender_id));
                row.append($("<td>").text(tender.tender_title));
                row.append($("<td>").text(formatINR(tender.estimated_cost)));
                row.append($("<td>").text(formatDate(tender.publish_date)));
                row.append($("<td>").text(formatDate(tender.end_date)));

                // STATUS COLUMN
                const statusCell = $("<td>");

                const statusSelect = $("<select>", {
                    class: "form-select form-select-sm tender-status"
                }).attr("data-id", tender.tender_id);

                statuses.forEach(function (status) {
                    statusSelect.append(
                        $("<option>", {
                            value: status,
                            text: status.replaceAll("_", " ")
                                .replace(/\b\w/g, char => char.toUpperCase())
                        })
                    );
                });

                statusSelect.val(tender.status);

                statusCell.append(statusSelect);
                row.append(statusCell);

                // ACTION COLUMN
                const actionCell = $("<td>");

                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-warning edit-tender",
                        text: "Edit"
                    }).attr("data-id", tender.tender_id)
                );

                actionCell.append(
                    $("<button>", {
                        type: "button",
                        class: "btn btn-sm btn-danger ms-2 cancel-tender",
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
                pageSize,
                "tenders",
                hasMore
            );

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // filter tenders
    $("#tenderStatusFilter, #tenderDateFrom, #tenderDateTo").on("change", function () {
        tenderPage = 1;
        loadTenders();
    });

    // clear tender filters
    $("#clearTenderFilterButton").on("click", function () {
        $("#tenderStatusFilter").val("");
        $("#tenderDateFrom").val("");
        $("#tenderDateTo").val("");
        tenderPage = 1;
        loadTenders();
    });

    // update tender status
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

    // edit tender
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

    // reset tender form
    function resetTenderForm() {
        $("#tenderForm")[0].reset();
        $("#tenderId").val("");
        $("#tenderFormHeading").text("Create New Tender");
        $("#createTenderButton").text("Create Tender");
        $("#cancelEditButton").addClass("d-none");
    }

    $("#cancelEditButton").on("click", resetTenderForm);

    // create or update tender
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

    // cancel tender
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

    // FILTER QUOTATIONS
    $("#filterQuotationsButton").on("click", async function () {
        quotationTenderId = $("#quotationTenderFilter").val().trim();
        quotationPage = 1;
        await loadQuotations();
    });

    // CLEAR QUOTATION FILTER
    $("#clearQuotationFilterButton").on("click", async function () {
        $("#quotationTenderFilter").val("");
        quotationTenderId = "";
        quotationPage = 1;
        await loadQuotations();
    });

    // load quotations
    async function loadQuotations() {
        try {
            const response = await adminApi.getQuotations(
                quotationPage,
                pageSize + 1,
                quotationTenderId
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
                row.append($("<td>").text(quotation.proposal || "-"));
                row.append($("<td>").text(formatINR(quotation.amount_quoted)));
                row.append($("<td>").text(formatDate(quotation.submitted_date)));

                row.append(
                    $("<td>").append(statusBadge(quotation.status))
                );

                table.append(row);
            });

            showPagination(
                "#quotationPagination",
                response,
                quotationPage,
                pageSize,
                "quotations",
                hasMore
            );

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // create evaluation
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

    // load sanctions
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
                row.append($("<td>").text(formatINR(sanction.sanctioned_amount)));
                row.append($("<td>").text(formatDate(sanction.sanctioned_date)));

                table.append(row);
            });

            showPagination(
                "#sanctionPagination",
                response,
                sanctionPage,
                pageSize,
                "sanctions",
                hasMore
            );

        } catch (error) {
            Swal.fire("Error", error.message, "error");
        }
    }

    // create sanction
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

    // pagination buttons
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

    // REPORT DISPLAY HELPERS
    function getReportRows(result) {
        if (Array.isArray(result)) {
            return result;
        }

        if (result && typeof result === "object") {
            if (Array.isArray(result.data)) return result.data;
            if (Array.isArray(result.items)) return result.items;
            if (Array.isArray(result.results)) return result.results;

            return [result];
        }

        return [];
    }

    function formatReportValue(key, value) {
        if (value === null || value === undefined || value === "") {
            return "-";
        }

        const field = String(key).toLowerCase();

        if (
            field.includes("amount") ||
            field.includes("cost") ||
            field.includes("price")
        ) {
            return formatINR(value);
        }

        if (
            field.includes("date") ||
            field.endsWith("_at") ||
            field.endsWith("_on")
        ) {
            return formatDate(value);
        }

        if (typeof value === "object") {
            return JSON.stringify(value);
        }

        return String(value).replaceAll("_", " ");
    }

    function displayReport(result) {
        const rows = getReportRows(result);
        const output = $("#reportOutput");

        output.empty();

        if (rows.length === 0) {
            output.append(
                $("<p>", {
                    class: "text-center text-muted mb-0"
                }).text("No report data available.")
            );
            return;
        }

        const firstRow = rows[0];

        if (typeof firstRow !== "object" || firstRow === null) {
            output.append(
                $("<p>").text(String(firstRow))
            );
            return;
        }

        const columns = Object.keys(firstRow);
        const table = $("<table>", {
            class: "table table-hover align-middle report-table"
        });

        const thead = $("<thead>");
        const headerRow = $("<tr>");

        columns.forEach(function (column) {
            headerRow.append(
                $("<th>").text(
                    column.replaceAll("_", " ")
                        .replace(/\b\w/g, char => char.toUpperCase())
                )
            );
        });

        thead.append(headerRow);
        table.append(thead);

        const tbody = $("<tbody>");

        rows.forEach(function (item) {
            const row = $("<tr>");

            columns.forEach(function (column) {
                row.append(
                    $("<td>").text(formatReportValue(column, item[column]))
                );
            });

            tbody.append(row);
        });

        table.append(tbody);

        output.append(
            $("<div>", {
                class: "table-responsive"
            }).append(table)
        );
    }

    // load report
    async function loadReport(reportFunction, reportName) {
        $("#reportOutput").html(
            `<div class="report-loading">
                <div class="spinner-border spinner-border-sm text-primary"></div>
                <span>Loading ${reportName}...</span>
            </div>`
        );

        $(".report-button").removeClass("active");

        try {
            const result = await reportFunction();
            displayReport(result);

        } catch (error) {
            $("#reportOutput").html(
                $("<div>", {
                    class: "alert alert-danger mb-0"
                }).text(error.message)
            );
        }
    }

    // report buttons
    $("#tenderReportButton").on("click", function () {
        loadReport(() => adminApi.getTenderReport(), "tender report");
        $(this).addClass("active");
    });

    $("#evaluationReportButton").on("click", function () {
        loadReport(() => adminApi.getEvaluationReport(), "evaluation report");
        $(this).addClass("active");
    });

    $("#sanctionReportButton").on("click", function () {
        loadReport(() => adminApi.getSanctionReport(), "sanction report");
        $(this).addClass("active");
    });

    // load all dashboard data
    async function loadAllDashboardData() {
        await Promise.all([
            loadDashboardSummary(),
            loadTenders(),
            loadQuotations(),
            loadSanctions()
        ]);
    }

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

    await loadAllDashboardData();

});