"""Permissions of the "RSG" client role.

RSG gets, on every DocType, what the site's other roles can do, except developer and security
tools. Nothing that only Administrator can do is granted, and other roles are not changed.

Runs from a patch (existing sites) and after an app is installed (new sites). To run it again:
	bench --site <site> execute rsg.setup.rsg_role.setup
"""

import frappe
from frappe.permissions import add_permission, rights

ROLE = "RSG"

# Roles that every user has anyway, or that must not be copied.
IGNORED_ROLES = {ROLE, "Administrator", "All", "Guest", "Desk User"}

BLOCKED_MODULES = {"Automation", "Custom", "Flow", "Integrations"}

# Developer, security and system tools: no access.
BLOCKED_DOCTYPES = {
	"API Request Log", "Access Log", "Activity Log", "Custom DocPerm", "Custom Role", "DocType",
	"DocType Layout", "DocType Settings Map", "Domain", "Domain Settings", "DuckDB Sync",
	"Email Account", "Email Domain", "Error Log", "Installed Applications", "Log Settings",
	"Module Profile", "Navbar Settings", "Package", "Package Import", "Package Release",
	"Patch Log", "Permission Inspector", "Permission Log", "RQ Job", "RQ Worker",
	"Role Permission for Page and Report", "Scheduled Job Log", "Scheduled Job Type",
	"Scheduler Event", "Security Settings", "Server Script", "SMS Settings", "System Console",
	"System Health Report", "System Settings", "Transaction Deletion Record", "User Permission",
	"User Type", "Website Script", "Website Settings",
}

# Needed to work with documents, but changing them would let RSG raise its own access.
READ_ONLY_DOCTYPES = {
	"Module Def", "Page", "Print Format", "Print Settings", "Report", "Role", "Role Profile",
	"User",
	# frappe_theme reads it every time a form opens; without read, every form shows an error.
	"Workflow",
}
READ_RIGHTS = {"select", "read", "report", "print", "export"}


def setup(app_name=None):
	"""Safe to run any number of times. A problem is logged, never raised, so that a
	migrate or an app install on the server cannot fail because of it."""
	try:
		create_role()
		failed = set_doctype_permissions() + allow_reports()
		if failed:
			frappe.log_error(title="RSG role: some permissions were skipped", message="\n".join(failed))
		frappe.clear_cache()
	except Exception:
		frappe.log_error(title="RSG role setup failed")


def create_role():
	if not frappe.db.exists("Role", ROLE):
		frappe.get_doc({"doctype": "Role", "role_name": ROLE, "desk_access": 1}).insert(
			ignore_permissions=True
		)


def set_doctype_permissions() -> list[str]:
	failed = []
	for doctype in frappe.get_all("DocType", filters={"istable": 0}, fields=["name", "module"]):
		frappe.db.savepoint("rsg_role")
		try:
			if doctype.name in BLOCKED_DOCTYPES or doctype.module in BLOCKED_MODULES:
				frappe.db.delete("Custom DocPerm", {"parent": doctype.name, "role": ROLE})
			else:
				grant(doctype.name)
		except Exception as e:
			frappe.db.rollback(save_point="rsg_role")
			failed.append(f"{doctype.name}: {e}")
		frappe.clear_messages()
	return failed


def grant(doctype: str):
	meta = frappe.get_meta(doctype)
	levels = {}
	for perm in meta.permissions:
		if perm.role in IGNORED_ROLES or perm.if_owner:
			continue
		levels.setdefault(perm.permlevel or 0, set()).update(r for r in rights if perm.get(r))

	if 0 not in levels:
		return

	for level, granted in sorted(levels.items()):
		if not meta.is_submittable:
			granted -= {"submit", "cancel", "amend"}
		if meta.issingle:
			granted -= {"delete", "import", "export", "report"}
		if doctype in READ_ONLY_DOCTYPES:
			granted &= READ_RIGHTS

		key = {"parent": doctype, "role": ROLE, "permlevel": level, "if_owner": 0}
		if not frappe.db.exists("Custom DocPerm", key):
			# Copies the standard rules first, so other roles keep their access.
			add_permission(doctype, ROLE, level, "read")

		values = {r: int(r in granted) for r in rights}
		if doctype not in READ_ONLY_DOCTYPES:
			# Only add: rights given by hand in Role Permission Manager are kept.
			values = {r: 1 for r, on in values.items() if on}
		if values:
			frappe.db.set_value("Custom DocPerm", key, values)


def allow_reports() -> list[str]:
	"""Reports have their own role list. Add RSG where it can already report on the DocType."""
	failed = []
	reportable = set(
		frappe.get_all("Custom DocPerm", filters={"role": ROLE, "report": 1}, pluck="parent")
	)
	reports = frappe.get_all(
		"Report", filters={"disabled": 0, "ref_doctype": ["in", list(reportable)]}, pluck="name"
	)
	for report in reports:
		frappe.db.savepoint("rsg_role")
		try:
			name = frappe.db.get_value("Custom Role", {"report": report})
			if name:
				custom_role = frappe.get_doc("Custom Role", name)
				roles = {d.role for d in custom_role.roles}
			else:
				roles = set(
					frappe.get_all(
						"Has Role", filters={"parenttype": "Report", "parent": report}, pluck="role"
					)
				)
				# A report without roles is already open to everyone with access to the DocType.
				if not roles:
					continue
				custom_role = frappe.get_doc({"doctype": "Custom Role", "report": report})
				for role in sorted(roles):
					custom_role.append("roles", {"role": role})

			if ROLE not in roles:
				custom_role.append("roles", {"role": ROLE})
				custom_role.save(ignore_permissions=True)
		except Exception as e:
			frappe.db.rollback(save_point="rsg_role")
			failed.append(f"Report {report}: {e}")
		frappe.clear_messages()
	return failed
