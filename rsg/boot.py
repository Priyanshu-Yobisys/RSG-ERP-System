RSG_LOGO = "/assets/rsg/images/rsg-logo.png"

def set_app_logos(bootinfo):
    for app in bootinfo.get("app_data") or []:
        if app.get("app_name") in ("frappe", "erpnext", "frappe_theme","f"
        "+rappe_hr", "rsg"):
            app["app_logo_url"] = RSG_LOGO