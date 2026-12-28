# -*- coding: utf-8 -*-
import csv, functools, http.server, json, re, subprocess, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

CF = 0x08000000
ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "reference" / "dist"
SHOTS = ROOT / "evidence" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)

if not (DIST / "index.html").exists():
    subprocess.run(["npm.cmd", "--prefix", "reference", "run", "build"], cwd=str(ROOT), check=True, creationflags=CF)

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

handler = functools.partial(QuietHandler, directory=str(DIST))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
port = srv.server_address[1]
t = threading.Thread(target=srv.serve_forever, daemon=True)
t.start()
url = f"http://127.0.0.1:{port}/"

passed = 0
errors = []
def check(cond, msg):
    global passed
    assert cond, msg
    passed += 1
    print(f"  PASS {passed}: {msg}", flush=True)

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 960}, accept_downloads=True)
        console_errors = []
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: console_errors.append(str(e)))
        page.goto(url, wait_until="networkidle")
        page.wait_for_selector("[data-testid='app-root']")

        rev_default = float(page.get_attribute("[data-testid='kpi-revenue']", "data-revenue"))
        check(rev_default == 28639137, f"default B1 revenue {rev_default} == 28639137")

        # Click preset B2
        page.click("[data-testid='preset-B2']")
        rev_b2 = float(page.get_attribute("[data-testid='kpi-revenue']", "data-revenue"))
        check(rev_b2 == 7436870 and rev_b2 != rev_default, f"preset B2 revenue changes to {rev_b2}")

        # Click preset B5 (typhoon window)
        page.click("[data-testid='preset-B5']")
        rev_b5 = float(page.get_attribute("[data-testid='kpi-revenue']", "data-revenue"))
        anom_text = page.inner_text("[data-testid='anomaly-count']")
        anom_n = int(re.search(r"(\d+)", anom_text).group(1))
        check(rev_b5 == 453072 and anom_n >= 5, f"preset B5 revenue {rev_b5} and anomalies {anom_n} >= 5")

        # Anomaly dots visible, toggle off/on
        dots_on = page.locator(".anomaly-dot").count()
        check(dots_on >= 5, f"anomaly dots on line SVG = {dots_on} > 0")
        page.locator("[data-testid='toggle-anomalies']").uncheck()
        page.wait_for_timeout(100)
        check(page.locator(".anomaly-dot").count() == 0, "toggle-anomalies off hides anomaly dots")
        page.locator("[data-testid='toggle-anomalies']").check()
        page.wait_for_timeout(100)
        check(page.locator(".anomaly-dot").count() == dots_on, "toggle-anomalies on restores anomaly dots")

        # Granularity switching (use full-year preset B1 to verify day/week/month bucket counts)
        page.click("[data-testid='preset-B1']")
        page.click("[data-testid='granularity-month']")
        check("12 个" in page.inner_text("[data-testid='line-point-count']"), "granularity-month switches series to 12 monthly buckets")
        page.click("[data-testid='gran-week']")
        check(page.locator("[data-testid='line-trend-svg'] circle").count() >= 50, "gran-week switches to weekly buckets (>=50)")
        page.click("[data-testid='granularity-day']")
        check(page.locator("[data-testid='line-trend-svg'] circle").count() == 365, "granularity-day switches to 365 daily buckets")
        page.click("[data-testid='preset-B5']")

        # Theme toggle
        page.click("[data-testid='dark-toggle']")
        check(page.get_attribute("[data-testid='app-root']", "data-theme") == "light", "dark-toggle switches theme to light")
        page.click("[data-testid='dark-toggle']")
        check(page.get_attribute("[data-testid='app-root']", "data-theme") == "dark", "dark-toggle switches theme back to dark")

        # Search filtering
        page.fill("[data-testid='category-search']", "锂电")
        check("1 个品类" in page.inner_text("[data-testid='bar-count']"), "category-search filters to 1 category (锂电)")
        page.fill("[data-testid='category-search']", "")

        # SVG non-empty checks
        check(page.locator("[data-testid='line-trend-svg'] circle").count() > 0, "line-trend-svg has circles")
        check(page.locator("[data-testid='category-bar-svg'] rect").count() > 0, "category-bar-svg has rects")
        check(page.locator("[data-testid='heatmap-svg'] rect").count() > 0 and page.locator(".heat-cell").count() > 0, "heatmap-svg and heat cells non-empty")

        page.screenshot(path=str(SHOTS / "dashboard_01.png"), full_page=True)

        # CSV export download
        with page.expect_download() as dl_info:
            page.click("[data-testid='export-csv-btn']")
        dl = dl_info.value
        tmp = Path(dl.path())
        raw = tmp.read_bytes()
        text = raw.decode("utf-8-sig")
        lines = [ln for ln in text.splitlines() if ln.strip()]
        ui_csv = page.inner_text("[data-testid='csv-row-count']")
        ui_rows = int(re.search(r":\s*(\d+)", ui_csv).group(1))
        check(len(raw) > 100, f"downloaded CSV bytes {len(raw)} > 100")
        check(len(lines) == ui_rows == 32, f"CSV lines {len(lines)} == UI csv rows {ui_rows} == 32")
        check(lines[0] == "date_bucket,revenue,orders,on_time_rate_pct,stockout_rate_pct", "CSV header exact")

        # Back to B2 preset screenshot
        page.click("[data-testid='preset-B2']")
        page.click("[data-testid='region-btn-3']")
        page.screenshot(path=str(SHOTS / "dashboard_02_filtered.png"), full_page=True)

        check(len(console_errors) == 0, f"console.error count == 0 (got {console_errors})")
        browser.close()
finally:
    srv.shutdown()

print(f"e2e_dashboard PASS: {passed} assertions passed, exit_code=0", flush=True)
sys.exit(0)
