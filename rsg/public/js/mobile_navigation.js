// RSG: on the phone bottom bar, the Home tab of a System Manager opens the RSG Dashboard.
// Administrator and every other role keep Frappe's default (/desk). Desktop is untouched
// (the bottom bar only exists below 768px). Search / Notifications / Profile are not touched.
(function () {
	const DASHBOARD = "/desk/rsg-dashboard";
	const DASHBOARD_ROUTE = "rsg-dashboard";

	function applies() {
		return (
			frappe.session &&
			frappe.session.user !== "Administrator" &&
			frappe.user &&
			frappe.user.has_role("System Manager")
		);
	}

	// The Home tab is the bar item that points at plain /desk.
	function home_item(target) {
		const item = target.closest && target.closest("es-bottom-bar-item");
		if (!item || !item.closest(".desk-mobile-nav")) return null;
		return item.getAttribute("to") === "/desk" || item.getAttribute("to") === DASHBOARD
			? item
			: null;
	}

	// Capture phase: runs before the bar's own link / Frappe router handles the tap.
	document.addEventListener(
		"click",
		(e) => {
			if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
			if (!window.frappe || !applies()) return;
			if (!home_item(e.target)) return;
			e.preventDefault();
			e.stopPropagation();
			frappe.set_route(DASHBOARD);
		},
		true
	);

	// Keep the Home tab highlighted while the dashboard is open.
	function sync_active() {
		if (!window.frappe || !frappe.get_route || !applies()) return;
		const on_dashboard = (frappe.get_route() || [])[0] === DASHBOARD_ROUTE;
		document.querySelectorAll(".desk-mobile-nav es-bottom-bar-item").forEach((item) => {
			// Only add; Frappe's own set_active clears it when leaving the dashboard.
			if (on_dashboard && item.getAttribute("to") === "/desk") {
				item.setAttribute("active", "");
			}
		});
	}

	$(document).on("startup", () => {
		if (frappe.router && frappe.router.on) {
			frappe.router.on("change", () => setTimeout(sync_active, 0));
		}
		setTimeout(sync_active, 500);
	});
})();
