import frappe

RSG_LOGO = "/assets/rsg/images/rsg-logo.png"
# Frappe's developer modules, not meant for the RSG client role.
# Parts of the Setup menu that are technical, not needed by the client.
HIDDEN_SETUP_SECTIONS = ("Access", "Email", "Integrations")
HIDDEN_SETUP_LINKS = ("Bulk Transaction Log", "Rename Tool")
DEVELOPER_MODULES = ("Automation", "Build", "Flow", "Integrations", "Studio", "System", "Workflow")

def set_app_logos(bootinfo):
    """Show the RSG logo in place of the logo of these apps."""
    for app in bootinfo.get("app_data") or []:
        if app.get("app_name") in ("frappe", "erpnext", "frappe_theme", "hrms", "rsg"):
            app["app_logo_url"] = RSG_LOGO


def set_rsg_dock(bootinfo):
    """For the RSG role, show CRM and one HRMS entry on the same dock as the ERPNext modules.

    The dock already holds only what the user may open, so no permission is added here.
    A problem is logged and Frappe's own dock is kept, so that login never fails because of it.
    """
    user = frappe.session.user
    if user == "Administrator" or "RSG" not in frappe.get_roles(user):
        return

    try:
        dock = bootinfo.get("dock") or {}
        erpnext, hrms = dock.get("erpnext") or [], dock.get("hrms") or []
        if not erpnext:
            return

        rows = []
        for row in erpnext:
            # ERPNext ships CRM hidden on its dock.
            rows.append(dict(row, hidden=0) if row.get("link_to") == "CRM" else dict(row))
        # One "HRMS" entry stands for Frappe HR, instead of its separate modules.
        if hrms:
            hr = next((row for row in hrms if row.get("link_to") == "HR Setup"), hrms[0])
            rows.append(dict(hr, title="HRMS", hidden=0))

        # The dock on screen is that of the app owning the open module: give both the same one.
        # "frappe" is the dock of developer modules: an RSG user gets the business dock there too.
        dock["erpnext"] = dock["frappe"] = rows
        if hrms:
            dock["hrms"] = rows

        # Their menus stay empty even when such a page is opened by its address.
        sidebars = bootinfo.get("module_sidebars") or {}
        for module in DEVELOPER_MODULES:
            if module in sidebars:
                sidebars[module]["items"] = []

        if "Setup" in sidebars:
            sidebars["Setup"]["items"] = without_technical_items(sidebars["Setup"]["items"])

        # No "Framework" tile on the apps screen.
        for app in bootinfo.get("app_data") or []:
            if app.get("app_name") == "frappe":
                app["on_apps_screen"] = False
    except Exception:
        frappe.log_error(title="RSG dock setup failed")


def without_technical_items(items):
    """The Setup menu without its technical sections (with the links under them) and links."""
    kept, hidden_section = [], False
    for item in items:
        if item.get("type") == "Section Break":
            hidden_section = item.get("label") in HIDDEN_SETUP_SECTIONS
        elif not item.get("child"):
            hidden_section = False

        if not hidden_section and item.get("link_to") not in HIDDEN_SETUP_LINKS:
            kept.append(item)
    return kept
