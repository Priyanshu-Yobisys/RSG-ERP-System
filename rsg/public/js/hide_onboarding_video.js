// RSG: hide the YouTube intro video of the onboarding steps on module home pages
// (Buying, Accounting, Stock, Manufacturing ...) for users who have the System Manager role.
(function () {
	function applies() {
		return frappe.user && frappe.user.has_role("System Manager");
	}

	// The video is built from step.intro_video_url, so blank it while the step opens.
	function without_video(original) {
		return function (step, ...args) {
			if (!applies() || !step || !step.intro_video_url) {
				return original.call(this, step, ...args);
			}
			const url = step.intro_video_url;
			step.intro_video_url = "";
			try {
				return original.call(this, step, ...args);
			} finally {
				step.intro_video_url = url;
			}
		};
	}

	function apply_patch() {
		const widget = frappe.widget && frappe.widget.widget_factory && frappe.widget.widget_factory.onboarding;
		const proto = widget && widget.prototype;
		if (!proto || !proto.set_open_step || proto.set_open_step.__rsg_no_video) return;
		proto.set_open_step = without_video(proto.set_open_step);
		proto.set_open_step.__rsg_no_video = true;
	}

	apply_patch();
	$(document).on("startup", apply_patch);
})();
