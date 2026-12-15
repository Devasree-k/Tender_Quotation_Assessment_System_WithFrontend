
function getList(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.items)) return response.items;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.results)) return response.results;
    return [];
}

function formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(Number(amount || 0));
}

function formatDate(dateValue) {
    if (!dateValue) return "-";

    const datePart = String(dateValue).substring(0, 10);
    const parts = datePart.split("-");

    if (parts.length !== 3) return dateValue;

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function statusBadge(status) {
    const currentStatus = String(status || "Unknown").toLowerCase();

    const badgeClasses = {
        open: "bg-success",
        closed: "bg-secondary",
        under_evaluation: "bg-warning text-dark",
        assigned: "bg-primary",
        cancelled: "bg-danger",
        approved: "bg-success",
        rejected: "bg-danger",
        pending: "bg-warning text-dark",
        submitted: "bg-info text-dark",
        withdrawn: "bg-secondary"
    };

    const badgeClass = badgeClasses[currentStatus] || "bg-secondary";
    const displayStatus = currentStatus.replaceAll("_", " ");

    return $("<span>", {
        class: `badge ${badgeClass}`,
        text: displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)
    });
}

function showPagination(container, response, page, pageSize, type, hasMore) {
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
            class: "btn btn-outline-primary btn-sm previous-page me-2",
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

function displayCurrentDate() {
    $("#currentDate").text(
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
    );
}

function setSidebarActiveLink() {
    $(".sidebar-nav .nav-link").on("click", function () {
        $(".sidebar-nav .nav-link").removeClass("active");
        $(this).addClass("active");
    });
}
