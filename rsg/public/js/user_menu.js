// RSG: in the user menu at the foot of the dock, hide "Manage Dock", and show only the
// Profile tab in "My Settings".
// If Frappe changes these internals, each patch does nothing and Desk keeps its default.
(function () {
	if (!window.frappe?.ui || !window.rsg?.applies()) return;

	const sidebar = frappe.ui.Sidebar?.prototype;
	if (sidebar?.user_menu_options) {
		const user_menu_options = sidebar.user_menu_options;
		sidebar.user_menu_options = function (...args) {
			const groups = user_menu_options.apply(this, args);
			if (!Array.isArray(groups)) return groups;
			return groups.map((group) =>
				Array.isArray(group?.options)
					? {
							...group,
							options: group.options.filter(
								(item) => item?.name !== "workspace-selector"
							),
					  }
					: group
			);
		};
	}

	// My Settings is built by a lazily loaded bundle on top of the shared SettingsDialog,
	// which other screens use too: only the dialog that has a "profile" tab is changed.
	const dialog = frappe.ui.SettingsDialog?.prototype;
	if (dialog?.make) {
		const make = dialog.make;
		dialog.make = function (...args) {
			const items = (this.tabs || []).flatMap((group) => group?.items || []);
			const ids = items.map((item) => item?.id);
			// "session-defaults" tells My Settings apart from any other dialog with a profile tab.
			if (ids.includes("profile") && ids.includes("session-defaults")) {
				this.tabs = this.tabs
					.map((group) => ({
						...group,
						items: (group.items || []).filter((item) => item?.id === "profile"),
					}))
					.filter((group) => group.items.length);
				this.default_tab = "profile";
			}
			return make.apply(this, args);
		};
	}
})();
