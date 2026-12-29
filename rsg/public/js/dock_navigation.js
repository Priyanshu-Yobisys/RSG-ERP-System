// RSG: on desktop, the logo at the top of the dock opens the RSG Dashboard instead of /desk,
// and the sidebar header (e.g. "Build") no longer opens its menu.
// Apps without a dock keep the header menu, as it is their only module/app switcher.
(function () {
	if (!window.rsg?.applies()) return;

	const DASHBOARD = "/desk/rsg-dashboard";

	// Users without access to the dashboard page keep Frappe's default logo link.
	const can_open_dashboard = () => !!frappe.boot?.page_info?.["rsg-dashboard"];

	const dock = frappe.ui.Dock?.prototype;
	if (dock?.render_logo) {
		const render_logo = dock.render_logo;
		dock.render_logo = function (...args) {
			const allowed = can_open_dashboard();
			// Created first, so that Frappe does not add its own "All apps" tooltip.
			if (allowed && !this.header_tooltip) {
				this.header_tooltip = new frappe.ui.Tooltip(this.$header[0], {
					text: __("Home"),
					side: "right",
					delay: 0,
					offset: 10,
					class: "es-tooltip--plain",
				});
			}
			render_logo.apply(this, args);
			if (allowed) {
				this.$header.attr({ href: DASHBOARD, "aria-label": __("Home") });
			}
		};
	}

	// Capture phase: runs before the dropdown's own handler on the header.
	function block_header_menu(e) {
		if (!e.target.closest?.(".sidebar-header")) return;
		const sidebar = frappe.app?.sidebar;
		if (frappe.is_mobile() || !sidebar?.dock_enabled()) return;
		// While the sidebar is being edited, the header menu belongs to the editor.
		if (sidebar.editor) return;
		if (e.type === "keydown" && !["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) return;
		e.preventDefault();
		e.stopPropagation();
	}

	document.addEventListener("click", block_header_menu, true);
	document.addEventListener("keydown", block_header_menu, true);
})();
