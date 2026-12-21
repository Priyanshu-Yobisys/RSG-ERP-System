import frappe
from frappe import _


@frappe.whitelist()
def get_dashboard_stats():
	"""Return key manufacturing statistics for the RSG Dashboard."""
	stats = {}

	# --- Manufacturing ---
	stats["open_work_orders"] = frappe.db.count(
		"Work Order", {"status": ["in", ["Not Started", "In Process"]]}
	)
	stats["completed_work_orders_today"] = frappe.db.count(
		"Work Order",
		{
			"status": "Completed",
			"modified": [">=", frappe.utils.today()],
		},
	)

	# --- Stock ---
	stats["low_stock_items"] = frappe.db.count(
		"Bin",
		{"actual_qty": ["<=", 0]},
	)
	stock_value = frappe.db.sql(
		"SELECT IFNULL(SUM(stock_value), 0) FROM `tabBin`"
	)
	stats["total_stock_value"] = frappe.utils.fmt_money(
		stock_value[0][0] if stock_value else 0,
		currency=frappe.defaults.get_global_default("currency"),
	)

	# --- Buying ---
	stats["pending_purchase_orders"] = frappe.db.count(
		"Purchase Order", {"status": ["in", ["To Receive and Bill", "To Bill", "To Receive"]]}
	)

	# --- Selling ---
	stats["open_sales_orders"] = frappe.db.count(
		"Sales Order", {"status": ["in", ["To Deliver and Bill", "To Bill", "To Deliver"]]}
	)

	# --- Accounts ---
	outstanding = frappe.db.sql(
		"SELECT IFNULL(SUM(outstanding_amount), 0) FROM `tabSales Invoice` WHERE docstatus=1 AND outstanding_amount > 0"
	)
	stats["outstanding_receivables"] = frappe.utils.fmt_money(
		outstanding[0][0] if outstanding else 0,
		currency=frappe.defaults.get_global_default("currency"),
	)

	# --- Quality ---
	stats["pending_inspections"] = frappe.db.count(
		"Quality Inspection", {"status": "Pending"}
	)

	# --- HR ---
	stats["total_active_employees"] = frappe.db.count("Employee", {"status": "Active"})

	return stats


@frappe.whitelist()
def get_production_trend():
	"""Return last 7-day production Work Order completion counts."""
	data = frappe.db.sql(
		"""
		SELECT DATE(modified) as date, COUNT(*) as count
		FROM `tabWork Order`
		WHERE status = 'Completed'
		  AND modified >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
		GROUP BY DATE(modified)
		ORDER BY date ASC
		""",
		as_dict=True,
	)
	return data
