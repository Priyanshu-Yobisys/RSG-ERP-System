// RSG: turn off the Flow AI assistant on Desk: its dock / sidebar icon, its side panel
// and the Cmd/Ctrl+I shortcut. Runs before Frappe's deferred flow_launcher script.
(function () {
	if (!window.rsg?.applies()) return;

	// Both the dock and the sidebar ask this before drawing the Flow button.
	if (window.frappe?.flow) frappe.flow.can_offer = () => false;

	// The launcher reopens a panel that was left open; forget that state.
	try {
		localStorage.removeItem("flow_launcher");
	} catch {
		// blocked storage has nothing to restore
	}

	// Registered before the launcher's own listener, so it never sees the shortcut.
	window.addEventListener(
		"keydown",
		(e) => {
			const is_toggle =
				(e.ctrlKey || e.metaKey) &&
				!e.altKey &&
				!e.shiftKey &&
				(e.key.toLowerCase() === "i" || e.code === "KeyI");
			// Rich text editors keep the shortcut for italics.
			if (is_toggle && !e.composedPath()[0].isContentEditable) e.stopImmediatePropagation();
		},
		true
	);
})();
