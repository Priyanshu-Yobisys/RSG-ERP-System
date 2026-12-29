// RSG: the desk customizations apply only to users with the "RSG" role.
// Loaded first: the other scripts of this app ask window.rsg.applies().
(function () {
	window.rsg = window.rsg || {};
	window.rsg.applies = function () {
		const user = window.frappe?.boot?.user;
		// Administrator holds every role, so it is excluded by name.
		return !!user && user.name !== "Administrator" && !!user.roles?.includes("RSG");
	};
	if (window.rsg.applies()) document.documentElement.classList.add("rsg-role");
})();
