// RSG: hide the "Documentation" button from list views (empty state + "..." menu)
// for users who have the System Manager role.
(function () {
	function applies() {
		return frappe.user && frappe.user.has_role("System Manager");
	}

	// The button is built from meta.documentation, so blank it while Frappe renders.
	function without_documentation(original) {
		return function (...args) {
			const meta = this.meta;
			if (!applies() || !meta || !meta.documentation) {
				return original.apply(this, args);
			}
			const documentation = meta.documentation;
			meta.documentation = null;
			try {
				return original.apply(this, args);
			} finally {
				meta.documentation = documentation;
			}
		};
	}

	function patch(klass, method) {
		const proto = klass && klass.prototype;
		if (!proto || !proto[method] || proto[method].__rsg_no_docs) return;
		proto[method] = without_documentation(proto[method]);
		proto[method].__rsg_no_docs = true;
	}

	function apply_patches() {
		patch(frappe.views.ListView, "get_no_result_message");
		patch(frappe.views.BaseList, "set_menu_items");
	}

	apply_patches();
	$(document).on("startup", apply_patches);
})();
