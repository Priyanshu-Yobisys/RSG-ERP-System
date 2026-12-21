/* ============================================================
   RSG Manufacturing Dashboard – rsg_dashboard.js  v2
   Frappe v17 | RSG ERP
   ============================================================ */

frappe.pages["rsg-dashboard"].on_page_load = function (wrapper) {
	frappe.ui.make_app_page({
		parent: wrapper,
		title: "RSG Manufacturing Dashboard",
		single_column: true,
	});

	$(wrapper).find(".page-head").hide();

	const $body = $(wrapper).find(".page-content");
	$body.addClass("rsg-dashboard-page");
	$body.html(RSG.buildPage());

	RSG.startClock(wrapper);
	RSG.fetchStats();
	RSG.fetchActivity();
};

frappe.pages["rsg-dashboard"].on_page_show = function (wrapper) {
	RSG.startClock(wrapper);
};

/* ================================================================
   RSG NAMESPACE
   ================================================================ */
const RSG = {

	/* ── SVG icon library ───────────────────────────────────────── */
	icons: {
		manufacturing: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
		stock:         `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
		buying:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
		selling:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
		accounts:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
		quality:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
		hr:            `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
		projects:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
		assets:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>`,
		reports:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6"  y1="20" x2="6"  y2="14"/></svg>`,

		/* KPI icons */
		workorder:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
		check:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
		box:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
		wallet:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
		cart:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
		invoice:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
		users:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
		arrow:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
		refresh:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
		lightning:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
		trend:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
		clock:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
		plus:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
	},

	/* ── Module definitions ─────────────────────────────────────── */
	modules: [
		{ key:"manufacturing", title:"Manufacturing", sub:"Work Orders & BOM",         route:"manufacturing",    color:"var(--rsg-blue)",   lt:"var(--rsg-blue-lt)"   },
		{ key:"stock",         title:"Stock",         sub:"Inventory & Warehouses",     route:"stock",            color:"var(--rsg-teal)",   lt:"var(--rsg-teal-lt)"   },
		{ key:"buying",        title:"Buying",        sub:"Purchase Orders & RFQ",      route:"buying",           color:"var(--rsg-purple)", lt:"var(--rsg-purple-lt)" },
		{ key:"selling",       title:"Selling",       sub:"Sales Orders & Quotations",  route:"selling",          color:"var(--rsg-green)",  lt:"var(--rsg-green-lt)"  },
		{ key:"accounts",      title:"Accounts",      sub:"Ledgers & Payments",         route:"accounting",       color:"var(--rsg-amber)",  lt:"var(--rsg-amber-lt)"  },
		{ key:"quality",       title:"Quality",       sub:"Inspections & Goals",        route:"quality",          color:"var(--rsg-sky)",    lt:"var(--rsg-sky-lt)"    },
		{ key:"hr",            title:"HR",            sub:"Employees & Payroll",        route:"payroll",            color:"var(--rsg-rose)",   lt:"var(--rsg-rose-lt)"   },
		{ key:"projects",      title:"Projects",      sub:"Tasks & Timesheets",         route:"projects",         color:"var(--rsg-orange)", lt:"var(--rsg-orange-lt)" },
		{ key:"assets",        title:"Assets",        sub:"Fixed Assets & Maintenance", route:"assets",           color:"var(--rsg-slate)",  lt:"var(--rsg-slate-lt)"  },
		{ key:"reports",       title:"Reports",       sub:"Analytics & Insights",       route:"query-report",     color:"var(--rsg-indigo)", lt:"var(--rsg-indigo-lt)" },
	],

	/* ── Quick actions ──────────────────────────────────────────── */
	quickActions: [
		{ label:"New Work Order",         icon:"workorder", doctype:"Work Order",          color:"var(--rsg-blue)",   lt:"var(--rsg-blue-lt)"   },
		{ label:"New Purchase Order",     icon:"cart",      doctype:"Purchase Order",       color:"var(--rsg-purple)", lt:"var(--rsg-purple-lt)" },
		{ label:"New Sales Order",        icon:"trend",     doctype:"Sales Order",          color:"var(--rsg-green)",  lt:"var(--rsg-green-lt)"  },
		{ label:"Stock Entry",            icon:"box",       doctype:"Stock Entry",          color:"var(--rsg-teal)",   lt:"var(--rsg-teal-lt)"   },
		{ label:"Quality Inspection",     icon:"quality",   doctype:"Quality Inspection",   color:"var(--rsg-sky)",    lt:"var(--rsg-sky-lt)"    },
		{ label:"Journal Entry",          icon:"accounts",  doctype:"Journal Entry",        color:"var(--rsg-amber)",  lt:"var(--rsg-amber-lt)"  },
		{ label:"Material Request",       icon:"invoice",   doctype:"Material Request",     color:"var(--rsg-orange)", lt:"var(--rsg-orange-lt)" },
		{ label:"Bill of Materials",      icon:"manufacturing", doctype:"BOM",             color:"var(--rsg-indigo)", lt:"var(--rsg-indigo-lt)" },
	],

	/* ── Clock ──────────────────────────────────────────────────── */
	_timer: null,

	startClock(wrapper) {
		clearInterval(RSG._timer);
		const tick = () => {
			const n = new Date();
			const t = n.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
			const d = n.toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
			$(wrapper).find(".rsg-clock-time").text(t);
			$(wrapper).find(".rsg-clock-date").text(d);
		};
		tick();
		RSG._timer = setInterval(tick, 1000);
	},

	/* ── Page skeleton ──────────────────────────────────────────── */
	buildPage() {
		return `
		<!-- ===== HERO ===== -->
		<div class="rsg-hero">
			<div class="rsg-hero-left">
				<div class="rsg-logo-wrap">
					<img src="/assets/rsg/images/rsg-logo.png" alt="RSG"
						onerror="this.style.display='none';this.parentElement.innerHTML='<svg viewBox=&quot;0 0 24 24&quot; fill=&quot;none&quot; stroke=&quot;currentColor&quot; stroke-width=&quot;2&quot; width=&quot;32&quot; height=&quot;32&quot;><path d=&quot;M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z&quot;/></svg>'">
				</div>
				<div class="rsg-hero-info">
					<h1>RSG GROUP SYSTEM</h1>
					<span class="rsg-hero-label">Enterprise Resource Planning</span>
					<!--
					<div class="rsg-hero-badges">
						<span class="rsg-hero-badge"><span class="dot"></span> Live Data</span>
						<span class="rsg-hero-badge">Production Dashboard</span>
					</div>
					-->
				</div>
			</div>
			<div class="rsg-hero-right">
				<div class="rsg-clock-pill">
					${RSG.icons.clock}
					<span class="rsg-clock-time">--:--</span>
				</div>
				<span class="rsg-clock-date"></span>
			</div>
		</div>

		<div class="rsg-content">

		<!-- ===== MODULES (top) ===== -->
		<div class="rsg-section">
			<div class="rsg-section-label">
				<div class="rsg-section-heading">
					<div class="rsg-section-heading-icon" style="background:var(--rsg-teal-lt);color:var(--rsg-teal)">
						${RSG.icons.projects}
					</div>
					<span class="rsg-section-heading-text">ERP Modules</span>
					<span class="rsg-section-heading-sub">— Click to open</span>
				</div>
			</div>
			<div class="rsg-divider"></div>
			<div class="rsg-modules-grid">
				${RSG.buildModuleCards()}
			</div>
		</div>

		<!-- ===== KPI STATS ===== -->
		<div class="rsg-section">
			<div class="rsg-section-label">
				<div class="rsg-section-heading">
					<div class="rsg-section-heading-icon" style="background:var(--rsg-blue-lt);color:var(--rsg-blue)">
						${RSG.icons.trend}
					</div>
					<span class="rsg-section-heading-text">Live Manufacturing KPIs</span>
				</div>
				<a href="#" class="rsg-section-action"
					onclick="RSG.fetchStats(); return false;">
					${RSG.icons.refresh} Refresh
				</a>
			</div>
			<div class="rsg-divider"></div>
			<div class="rsg-stats-grid" id="rsg-stats">
				${RSG.statSkeleton(7)}
			</div>
		</div>

		<!-- ===== LOWER GRID ===== -->
		<div class="rsg-lower-grid rsg-section">
			<!-- Quick Actions -->
			<div class="rsg-card">
				<div class="rsg-card-header">
					${RSG.icons.lightning} Quick Actions
				</div>
				<div class="rsg-card-body">
					<div class="rsg-qa-grid">
						${RSG.buildQuickActions()}
					</div>
				</div>
			</div>

			<!-- Trend Chart -->
			<div class="rsg-card">
				<div class="rsg-card-header">
					${RSG.icons.trend} 7-Day Production Trend
				</div>
				<div class="rsg-card-body" id="rsg-trend">
					<div class="rsg-loading"><div class="rsg-spinner"></div> Loading chart…</div>
				</div>
			</div>
		</div>

		<!-- ===== RECENT WORK ORDERS ===== -->
		<div class="rsg-card rsg-section">
			<div class="rsg-card-header">
				${RSG.icons.clock} Recent Work Orders
			</div>
			<div class="rsg-card-body" id="rsg-wo" style="padding:0">
				<div class="rsg-loading"><div class="rsg-spinner"></div> Loading…</div>
			</div>
		</div>

		</div>`;
	},

	/* ── Build module cards ─────────────────────────────────────── */
	buildModuleCards() {
		return RSG.modules.map(m => `
		<a class="rsg-module-card"
			href="/app/${m.route}"
			onclick="frappe.set_route('${m.route}'); return false;"
			style="--mod-color:${m.color}; --mod-color-lt:${m.lt}">
			<div class="rsg-module-icon-circle">
				${RSG.icons[m.key] || RSG.icons.box}
			</div>
			<div class="rsg-module-body">
				<div class="rsg-module-name">${m.title}</div>
				<div class="rsg-module-sub">${m.sub}</div>
			</div>
			<div class="rsg-module-link">
				Open ${m.title} ${RSG.icons.arrow}
			</div>
		</a>`).join("");
	},

	/* ── Build quick action buttons ─────────────────────────────── */
	buildQuickActions() {
		return RSG.quickActions.map(a => `
		<a class="rsg-qa-btn"
			href="#"
			onclick="frappe.new_doc('${a.doctype}'); return false;"
			style="--qa-color:${a.color}; --qa-lt:${a.lt}">
			<div class="rsg-qa-icon">${RSG.icons[a.icon] || RSG.icons.plus}</div>
			<span class="rsg-qa-label">${a.label}</span>
		</a>`).join("");
	},

	/* ── Stat skeleton while loading ────────────────────────────── */
	statSkeleton(n) {
		return Array(n).fill(0).map(() => `
		<div class="rsg-stat-card" style="opacity:.35;pointer-events:none;--stat-color:var(--rsg-blue);--stat-bg:var(--rsg-blue-lt)">
			<div class="rsg-stat-top">
				<div class="rsg-stat-icon-wrap"></div>
			</div>
			<div class="rsg-stat-value">—</div>
			<div class="rsg-stat-label">Loading…</div>
			<div class="rsg-stat-footer">View Details ${RSG.icons.arrow}</div>
		</div>`).join("");
	},

	/* ── Fetch stats from Python ────────────────────────────────── */
	fetchStats() {
		frappe.call({
			method: "rsg.rsg.page.rsg_dashboard.rsg_dashboard.get_dashboard_stats",
			freeze: false,
			callback(r) { RSG.renderStats((r && r.message) || {}); },
			error()     { RSG.renderStats({}); },
		});
		frappe.call({
			method: "rsg.rsg.page.rsg_dashboard.rsg_dashboard.get_production_trend",
			freeze: false,
			callback(r) { RSG.renderTrend((r && r.message) || []); },
			error()     { RSG.renderTrend([]); },
		});
	},

	/* ── Render KPI stat cards ──────────────────────────────────── */
	renderStats(d) {
		const stats = [
			{
				icon:"workorder", label:"Open Work Orders",
				value: d.open_work_orders ?? 0,
				color:"var(--rsg-blue)", bg:"var(--rsg-blue-lt)",
				badge:null, route:"work-order",
			},
			{
				icon:"check", label:"Completed Today",
				value: d.completed_work_orders_today ?? 0,
				color:"var(--rsg-green)", bg:"var(--rsg-green-lt)",
				badge:"Today", badgeCls:"badge-green", route:"work-order",
			},
			{
				icon:"box", label:"Zero-Stock Items",
				value: d.low_stock_items ?? 0,
				color: d.low_stock_items > 0 ? "var(--rsg-red)" : "var(--rsg-green)",
				bg:    d.low_stock_items > 0 ? "var(--rsg-red-lt)" : "var(--rsg-green-lt)",
				badge: d.low_stock_items > 0 ? "Alert" : "OK",
				badgeCls: d.low_stock_items > 0 ? "badge-red" : "badge-green",
				route:"stock/item-price",
			},
			{
				icon:"wallet", label:"Total Stock Value",
				value: d.total_stock_value ?? "₹ 0.00",
				color:"var(--rsg-teal)", bg:"var(--rsg-teal-lt)",
				badge:null, small:true, route:"query-report/Stock Balance",
			},
			{
				icon:"cart", label:"Pending Purchase Orders",
				value: d.pending_purchase_orders ?? 0,
				color:"var(--rsg-purple)", bg:"var(--rsg-purple-lt)",
				badge:null, route:"purchase-order",
			},
			{
				icon:"invoice", label:"Open Sales Orders",
				value: d.open_sales_orders ?? 0,
				color:"var(--rsg-green)", bg:"var(--rsg-green-lt)",
				badge:null, route:"sales-order",
			},
			{
				icon:"users", label:"Active Employees",
				value: d.total_active_employees ?? 0,
				color:"var(--rsg-rose)", bg:"var(--rsg-rose-lt)",
				badge:null, route:"employee",
			},
		];

		const html = stats.map(s => `
		<div class="rsg-stat-card"
			style="--stat-color:${s.color}; --stat-bg:${s.bg}"
			onclick="frappe.set_route('${s.route}')">
			<div class="rsg-stat-top">
				<div class="rsg-stat-icon-wrap">${RSG.icons[s.icon] || ""}</div>
				${s.badge ? `<span class="rsg-stat-badge-pill ${s.badgeCls || "badge-blue"}">${s.badge}</span>` : ""}
			</div>
			<div class="rsg-stat-value ${s.small ? "sm" : ""}">${s.value}</div>
			<div class="rsg-stat-label">${s.label}</div>
			<div class="rsg-stat-footer">View Details ${RSG.icons.arrow}</div>
		</div>`).join("");

		$("#rsg-stats").html(html);
	},

	/* ── Render trend bar chart ─────────────────────────────────── */
	renderTrend(data) {
		const $el = $("#rsg-trend");
		if (!data.length) {
			$el.html(`<div class="rsg-empty">No production data in the last 7 days</div>`);
			return;
		}
		const max = Math.max(...data.map(d => d.count), 1);
		const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
		const bars = data.map(d => {
			const h = Math.max(Math.round((d.count / max) * 140), 6);
			const day = days[new Date(d.date).getDay()];
			return `
			<div class="rsg-bar-col">
				<div class="rsg-bar-fill" style="height:${h}px" data-tip="${d.count} completed"></div>
				<span class="rsg-bar-day">${day}</span>
			</div>`;
		}).join("");
		$el.html(`<div class="rsg-trend-wrap">${bars}</div>`);
	},

	/* ── Fetch recent work orders ───────────────────────────────── */
	fetchActivity() {
		frappe.db.get_list("Work Order", {
			fields: ["name","production_item","qty","status","modified"],
			order_by: "modified desc",
			limit: 10,
		})
		.then(list => RSG.renderActivity(list || []))
		.catch(() => RSG.renderActivity([]));
	},

	/* ── Render work orders table ───────────────────────────────── */
	renderActivity(list) {
		const $el = $("#rsg-wo");
		if (!list.length) {
			$el.html(`<div class="rsg-empty">No Work Orders found</div>`);
			return;
		}

		const statusMap = {
			"Completed":   { cls:"s-completed",  dot:"#15803d" },
			"In Process":  { cls:"s-inprocess",  dot:"#1e4dbf" },
			"Not Started": { cls:"s-notstarted", dot:"#64748b" },
			"Stopped":     { cls:"s-stopped",    dot:"#dc2626" },
			"Cancelled":   { cls:"s-cancelled",  dot:"#dc2626" },
		};

		const rows = list.map(wo => {
			const s = statusMap[wo.status] || { cls:"s-default", dot:"#64748b" };
			const ago = frappe.datetime.prettyDate(wo.modified);
			return `
			<tr>
				<td>
					<a class="rsg-wo-name-link"
						onclick="frappe.set_route('Form','Work Order','${frappe.utils.escape_html(wo.name)}'); return false;"
						href="#">
						${frappe.utils.escape_html(wo.name)}
					</a>
				</td>
				<td style="font-weight:600">${frappe.utils.escape_html(wo.production_item || "—")}</td>
				<td style="font-weight:700;color:var(--rsg-text)">${wo.qty || 0}</td>
				<td>
					<span class="rsg-status-pill ${s.cls}">
						<span class="s-dot" style="background:${s.dot}"></span>
						${wo.status}
					</span>
				</td>
				<td style="color:var(--rsg-text-muted)">${ago}</td>
			</tr>`;
		}).join("");

		$el.html(`
		<table class="rsg-wo-table">
			<thead>
				<tr>
					<th>Work Order</th>
					<th>Item</th>
					<th>Qty</th>
					<th>Status</th>
					<th>Last Updated</th>
				</tr>
			</thead>
			<tbody>${rows}</tbody>
		</table>`);
	},
};
