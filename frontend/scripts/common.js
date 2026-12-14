
// get list from api response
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


// status badge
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
        submitted: "bg-info text-dark",
        withdrawn: "bg-secondary"
    };

    const currentStatus = String(status || "Unknown").toLowerCase();
    const badgeClass = badgeClasses[currentStatus] || "bg-secondary";
    return $("<span>", {
        class: `badge ${badgeClass}`,
        text: currentStatus.replaceAll("_", " ")
    });
}


// display pagination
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


// display current date
function displayCurrentDate() {
    $("#currentDate").text(
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
    );
}


// sidebar active link
function setSidebarActiveLink() {

    $(".sidebar-nav .nav-link").on("click", function () {

        $(".sidebar-nav .nav-link").removeClass("active");

        $(this).addClass("active");
    });
}
