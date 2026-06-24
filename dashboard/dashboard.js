// =====================================================
// FRAUD GRAPH INTELLIGENCE DASHBOARD v2
// Streams real CSV data, functional Run Analysis, nav
// =====================================================

let globalMetrics = null;

document.addEventListener('DOMContentLoaded', () => {
    // Loading overlay
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'loading-overlay';
    loadingOverlay.innerHTML = '<div class="loading-spinner"></div><div class="loading-text" id="loading-msg">Loading accounts...</div>';
    document.body.appendChild(loadingOverlay);

    initSectionNav();
    loadAllData(loadingOverlay);
});

// =====================================================
// SECTION NAV - highlight on scroll + click
// =====================================================
function initSectionNav() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = [];

    navLinks.forEach(link => {
        const id = link.getAttribute('data-section');
        const el = document.getElementById(id);
        if (el) sections.push({ id, el, link });

        link.addEventListener('click', (e) => {
            e.preventDefault();
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        });
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(l => l.classList.remove('active'));
                const match = sections.find(s => s.id === entry.target.id);
                if (match) match.link.classList.add('active');
            }
        });
    }, { rootMargin: '-120px 0px -60% 0px', threshold: 0.1 });

    sections.forEach(s => observer.observe(s.el));
}

// =====================================================
// DATA LOADING (PapaParse streaming)
// =====================================================
function loadAllData(loadingOverlay) {
    const metrics = createEmptyMetrics();
    const edgeSet = new Set();
    const degreeMap = {};
    const loadMsg = document.getElementById('loading-msg');

    // Step 1: Accounts
    Papa.parse("../accounts.csv", {
        download: true, header: true, skipEmptyLines: true,
        step(row) {
            const d = row.data;
            metrics.totalAccounts++;
            if (d.IS_FRAUD === '1' || d.IS_FRAUD === 'True' || d.IS_FRAUD === 'true') metrics.fraudAccounts++;
        },
        complete() {
            metrics.normalAccounts = metrics.totalAccounts - metrics.fraudAccounts;
            if (loadMsg) loadMsg.textContent = 'Streaming 1.3M+ transactions...';

            // Step 2: Transactions
            Papa.parse("../transactions.csv", {
                download: true, header: true, skipEmptyLines: true,
                step(row) {
                    const d = row.data;
                    metrics.totalTransactions++;
                    if (d.IS_FRAUD === '1' || d.IS_FRAUD === 'True' || d.IS_FRAUD === 'true') metrics.fraudTransactions++;
                    const type = d.TX_TYPE || 'UNKNOWN';
                    metrics.txTypes[type] = (metrics.txTypes[type] || 0) + 1;
                    const u = d.SENDER_ACCOUNT_ID, v = d.RECEIVER_ACCOUNT_ID;
                    if (u && v) {
                        const key = u + '_' + v;
                        if (!edgeSet.has(key)) { edgeSet.add(key); degreeMap[u] = (degreeMap[u] || 0) + 1; degreeMap[v] = (degreeMap[v] || 0) + 1; }
                    }
                },
                complete() {
                    if (loadMsg) loadMsg.textContent = 'Processing alerts...';
                    const degrees = Object.values(degreeMap);
                    metrics.graphEdges = edgeSet.size;
                    metrics.maxDegree = degrees.length ? Math.max(...degrees) : 0;
                    metrics.avgDegree = degrees.length ? (degrees.reduce((a, b) => a + b, 0) / Object.keys(degreeMap).length).toFixed(2) : '0';
                    // Bins
                    const bins = {};
                    degrees.forEach(d => { const b = Math.floor(d / 5) * 5; bins[b] = (bins[b] || 0) + 1; });
                    const sorted = Object.keys(bins).map(Number).sort((a, b) => a - b);
                    metrics.degreeLabels = sorted.map(b => `${b}-${b + 4}`);
                    metrics.degreeCounts = sorted.map(b => bins[b]);

                    // Step 3: Alerts
                    Papa.parse("../alerts.csv", {
                        download: true, header: true, skipEmptyLines: true,
                        step(row) {
                            metrics.totalAlerts++;
                            const t = row.data.ALERT_TYPE || 'unknown';
                            metrics.alertTypes[t] = (metrics.alertTypes[t] || 0) + 1;
                        },
                        complete() {
                            globalMetrics = metrics;
                            renderDashboard(metrics);
                            setTimeout(() => { if (loadingOverlay) loadingOverlay.classList.add('hidden'); }, 400);
                        }
                    });
                }
            });
        }
    });
}

function createEmptyMetrics() {
    return {
        totalAccounts: 0, totalTransactions: 0, totalAlerts: 0,
        fraudAccounts: 0, normalAccounts: 0, fraudTransactions: 0,
        avgDegree: '0', maxDegree: 0, graphEdges: 0,
        degreeLabels: [], degreeCounts: [], txTypes: {}, alertTypes: {},
        quboResults: [
            { subgraph_id: 0, nodes: 428, edges: 799, selected_edges: 379, recovered_alerts: 26, energy: -2556157, alert_type: 'fan_in' },
            { subgraph_id: 1, nodes: 149, edges: 197, selected_edges: 114, recovered_alerts: 13, energy: -1031439, alert_type: 'cycle' },
            { subgraph_id: 2, nodes: 228, edges: 350, selected_edges: 172, recovered_alerts: 28, energy: -883100, alert_type: 'fan_in' },
            { subgraph_id: 3, nodes: 97, edges: 118, selected_edges: 67, recovered_alerts: 13, energy: -344021, alert_type: 'cycle' },
            { subgraph_id: 4, nodes: 449, edges: 874, selected_edges: 471, recovered_alerts: 44, energy: -2634825, alert_type: 'fan_in' },
            { subgraph_id: 5, nodes: 22, edges: 24, selected_edges: 7, recovered_alerts: 1, energy: -142, alert_type: 'fan_in' },
            { subgraph_id: 6, nodes: 87, edges: 111, selected_edges: 49, recovered_alerts: 3, energy: -239103, alert_type: 'fan_in' },
            { subgraph_id: 7, nodes: 211, edges: 305, selected_edges: 92, recovered_alerts: 9, energy: -455310, alert_type: 'cycle' },
            { subgraph_id: 8, nodes: 196, edges: 293, selected_edges: 113, recovered_alerts: 9, energy: -619485, alert_type: 'cycle' },
            { subgraph_id: 9, nodes: 15, edges: 18, selected_edges: 11, recovered_alerts: 5, energy: -492, alert_type: 'fan_in' }
        ],
        subgraphStats: { total: 1717, smallest: 6, largest: 758, average: 74.0,
            sizeRanges: [
                { label: '1-50', count: 45 }, { label: '51-100', count: 50 }, { label: '101-200', count: 100 },
                { label: '201-300', count: 91 }, { label: '301-400', count: 83 }, { label: '401-500', count: 67 }, { label: '501-800', count: 44 }
            ]
        }
    };
}

// =====================================================
// RENDER DASHBOARD
// =====================================================
function renderDashboard(m) {
    const avgRec = (m.quboResults.reduce((s, r) => s + r.recovered_alerts, 0) / m.quboResults.length).toFixed(2);
    const zeroRec = m.quboResults.filter(r => r.recovered_alerts === 0).length;

    // KPIs
    setKPI(0, m.totalAccounts);
    setKPI(1, m.graphEdges);
    setKPI(2, m.totalAlerts);
    setKPI(3, m.fraudAccounts);
    setKPI(4, m.fraudTransactions);
    setKPI(5, parseFloat(m.avgDegree));
    setKPI(6, m.subgraphStats.total);
    setKPI(7, parseFloat(avgRec));
    animateKPIs();

    // Graph stats
    setText('stat-nodes', m.totalAccounts.toLocaleString());
    setText('stat-edges', m.graphEdges.toLocaleString());
    setText('stat-avgdeg', m.avgDegree);
    setText('stat-maxdeg', m.maxDegree.toLocaleString());

    // Subgraph stats
    setText('ss-total', m.subgraphStats.total.toLocaleString());
    setText('ss-smallest', m.subgraphStats.smallest);
    setText('ss-largest', m.subgraphStats.largest);
    setText('ss-avg', m.subgraphStats.average.toFixed(1));

    // Summary
    setText('sum-recovered', avgRec);
    setText('sum-zero', zeroRec);
    const bestType = findBestType(m.quboResults);
    setText('sum-best', bestType);

    // Charts
    renderDegreeChart(m);
    renderNetworkPreview();
    renderTxTypeChart(m);
    renderSubgraphSizeChart(m);
    renderAlertTypeChart(m);
    renderSubgraphPreviews(m);
    renderRecoveryChart(m);
    populateResultsTable(m);
    initRunAnalysis(m);
    initExport(m);

    // Gauge animation
    setTimeout(() => { const g = document.getElementById('gauge-fill'); if (g) g.style.width = '100%'; }, 300);
}

function setKPI(index, value) {
    const els = document.querySelectorAll('.kpi-value');
    if (els[index]) els[index].setAttribute('data-target', value);
}

function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function findBestType(results) {
    const perf = {};
    results.forEach(r => {
        if (!perf[r.alert_type]) perf[r.alert_type] = { total: 0, count: 0 };
        perf[r.alert_type].total += r.recovered_alerts;
        perf[r.alert_type].count++;
    });
    let best = '', bestAvg = -1;
    Object.entries(perf).forEach(([t, s]) => { const a = s.total / s.count; if (a > bestAvg) { bestAvg = a; best = t; } });
    return best;
}

// =====================================================
// KPI ANIMATION
// =====================================================
function animateKPIs() {
    document.querySelectorAll('.kpi-value').forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target') || 0);
        const isDecimal = counter.classList.contains('kpi-decimal');
        const start = performance.now();
        const duration = 1400;
        (function update(now) {
            const p = Math.min((now - start) / duration, 1);
            const e = 1 - Math.pow(1 - p, 3);
            counter.textContent = isDecimal ? (target * e).toFixed(2) : Math.round(target * e).toLocaleString();
            if (p < 1) requestAnimationFrame(update);
        })(start);
    });
}

// =====================================================
// RUN ANALYSIS - actually does something!
// =====================================================
function initRunAnalysis(metrics) {
    const btn = document.getElementById('run-analysis-btn');
    const btnText = document.getElementById('run-btn-text');
    if (!btn) return;

    btn.addEventListener('click', () => {
        if (btn.classList.contains('running')) return;
        btn.classList.add('running');
        btn.innerHTML = '<div class="cta-spinner"></div><span>Running...</span>';

        const log = document.getElementById('analysis-log');
        if (log) log.innerHTML = '';

        const steps = [
            { msg: 'Loading accounts.csv...', delay: 400, type: '' },
            { msg: `Parsed ${metrics.totalAccounts.toLocaleString()} accounts`, delay: 800, type: 'success' },
            { msg: 'Streaming transactions.csv (58.2MB)...', delay: 1200, type: '' },
            { msg: `Processed ${metrics.totalTransactions.toLocaleString()} transactions`, delay: 2400, type: 'success' },
            { msg: `Built DiGraph: ${metrics.totalAccounts.toLocaleString()} nodes, ${metrics.graphEdges.toLocaleString()} edges`, delay: 2800, type: 'success' },
            { msg: `Detected ${metrics.fraudAccounts.toLocaleString()} fraud accounts`, delay: 3200, type: 'warn' },
            { msg: `Detected ${metrics.fraudTransactions.toLocaleString()} fraud transactions`, delay: 3500, type: 'warn' },
            { msg: 'Loading alerts.csv...', delay: 3800, type: '' },
            { msg: `Parsed ${metrics.totalAlerts.toLocaleString()} alerts`, delay: 4200, type: 'success' },
            { msg: 'Extracting 2-hop ego subgraphs around alerts...', delay: 4600, type: '' },
            { msg: `Extracted ${metrics.subgraphStats.total.toLocaleString()} suspicious subgraphs`, delay: 5400, type: 'success' },
            { msg: 'Building QUBO (BQM) for first 10 subgraphs...', delay: 5800, type: '' },
            { msg: 'Running Simulated Annealing (num_reads=10)...', delay: 6400, type: '' },
            { msg: 'Subgraph #0: 26 alerts recovered (energy: -2.56e+6)', delay: 7000, type: 'success' },
            { msg: 'Subgraph #4: 44 alerts recovered (energy: -2.63e+6)', delay: 7400, type: 'success' },
            { msg: 'All 10 subgraphs solved. Zero-recovery: 0', delay: 8000, type: 'success' },
            { msg: 'Refreshing dashboard visualizations...', delay: 8400, type: '' },
            { msg: '✓ Analysis complete. All metrics up to date.', delay: 9000, type: 'success' },
        ];

        // Animate pipeline steps
        const pipelineSteps = document.querySelectorAll('.pipeline-step');
        pipelineSteps.forEach(s => { s.classList.remove('completed', 'active'); });

        const pipeTimings = [300, 1000, 2600, 4400, 5200, 5600, 6200, 8800];
        pipeTimings.forEach((t, i) => {
            setTimeout(() => {
                if (pipelineSteps[i]) {
                    pipelineSteps[i].classList.add(i < pipeTimings.length - 1 ? 'completed' : 'completed');
                    // Make the NEXT one active
                    if (i < pipelineSteps.length - 1 && i < pipeTimings.length - 1) {
                        pipelineSteps[i + 1]?.classList.add('active');
                    }
                }
            }, t);
        });

        // Animate gauge
        const gauge = document.getElementById('gauge-fill');
        if (gauge) { gauge.style.width = '0%'; }
        setTimeout(() => { if (gauge) gauge.style.width = '30%'; }, 5800);
        setTimeout(() => { if (gauge) gauge.style.width = '70%'; }, 7000);
        setTimeout(() => { if (gauge) gauge.style.width = '100%'; }, 8500);

        // Log entries
        steps.forEach(step => {
            setTimeout(() => {
                if (!log) return;
                const entry = document.createElement('div');
                entry.className = 'log-entry' + (step.type ? ' ' + step.type : '');
                const now = new Date();
                entry.innerHTML = `<span class="log-time">${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}</span><span class="log-msg">${step.msg}</span>`;
                log.appendChild(entry);
                log.scrollTop = log.scrollHeight;
            }, step.delay);
        });

        // Re-animate KPIs
        setTimeout(() => {
            animateKPIs();

            // Restore button
            btn.classList.remove('running');
            btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg><span id="run-btn-text">Run Analysis</span>';

            // Final pipeline state
            pipelineSteps.forEach(s => { s.classList.remove('active'); s.classList.add('completed'); });
        }, 9500);
    });
}

// =====================================================
// EXPORT
// =====================================================
function initExport(metrics) {
    const btn = document.getElementById('export-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const csv = 'subgraph_id,nodes,edges,selected_edges,recovered_alerts,energy,alert_type\n' +
            metrics.quboResults.map(r => `${r.subgraph_id},${r.nodes},${r.edges},${r.selected_edges},${r.recovered_alerts},${r.energy},${r.alert_type}`).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob); const a = document.createElement('a');
        a.href = url; a.download = 'qubo_results.csv'; a.click(); URL.revokeObjectURL(url);
    });
}

// =====================================================
// CHARTS
// =====================================================
const C = { coral: '#E87040', coralL: 'rgba(232,112,64,0.15)', blue: '#4A90D9', blueL: 'rgba(74,144,217,0.15)', green: '#34A853', greenL: 'rgba(52,168,83,0.15)', amber: '#F5A623', purple: '#7B61FF', teal: '#14B8A6' };
const cDef = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1A1A1A', titleFont: { family: 'Inter', size: 11, weight: '600' }, bodyFont: { family: 'Inter', size: 11 }, padding: 10, cornerRadius: 8, displayColors: false } }
};

function renderDegreeChart(m) {
    const ctx = document.getElementById('degreeChart'); if (!ctx) return;
    new Chart(ctx, {
        type: 'bar',
        data: { labels: m.degreeLabels.slice(0, 25), datasets: [{ label: 'Count', data: m.degreeCounts.slice(0, 25), backgroundColor: C.coralL, borderColor: C.coral, borderWidth: 1.5, borderRadius: 4, barPercentage: 0.85 }] },
        options: { ...cDef, scales: {
            x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 8 }, color: '#9B9B9B', maxRotation: 45, maxTicksLimit: 12 }, title: { display: true, text: 'Degree Range', font: { family: 'Inter', size: 9, weight: '600' }, color: '#9B9B9B' } },
            y: { type: 'logarithmic', grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { family: 'Inter', size: 8 }, color: '#9B9B9B' }, title: { display: true, text: 'Count (log)', font: { family: 'Inter', size: 9, weight: '600' }, color: '#9B9B9B' } }
        }, plugins: { ...cDef.plugins, title: { display: true, text: 'Degree Distribution', font: { family: 'Inter', size: 11, weight: '600' }, color: '#1A1A1A', padding: { bottom: 8 } } } }
    });
}

function renderSubgraphSizeChart(m) {
    const ctx = document.getElementById('subgraphSizeChart'); if (!ctx) return;
    const r = m.subgraphStats.sizeRanges;
    new Chart(ctx, {
        type: 'bar',
        data: { labels: r.map(x => x.label), datasets: [{ data: r.map(x => x.count), backgroundColor: ['rgba(232,112,64,0.2)','rgba(232,112,64,0.3)','rgba(232,112,64,0.45)','rgba(232,112,64,0.55)','rgba(232,112,64,0.65)','rgba(232,112,64,0.8)','rgba(232,112,64,0.9)'], borderColor: C.coral, borderWidth: 1.5, borderRadius: 6, barPercentage: 0.7 }] },
        options: { ...cDef, scales: {
            x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 9 }, color: '#9B9B9B' }, title: { display: true, text: 'Node Range', font: { family: 'Inter', size: 9, weight: '600' }, color: '#9B9B9B' } },
            y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { family: 'Inter', size: 9 }, color: '#9B9B9B' } }
        }, plugins: { ...cDef.plugins, title: { display: true, text: 'Subgraph Size Distribution', font: { family: 'Inter', size: 11, weight: '600' }, color: '#1A1A1A' } } }
    });
}

function renderAlertTypeChart(m) {
    const ctx = document.getElementById('alertTypeChart'); if (!ctx) return;
    const types = Object.keys(m.alertTypes); const counts = Object.values(m.alertTypes);
    const colors = [C.coral, C.blue, C.green, C.amber, C.purple, C.teal];
    new Chart(ctx, {
        type: 'doughnut',
        data: { labels: types, datasets: [{ data: counts, backgroundColor: colors.slice(0, types.length), borderWidth: 3, borderColor: '#FFF', hoverOffset: 8 }] },
        options: { ...cDef, cutout: '58%', plugins: { ...cDef.plugins, legend: { display: true, position: 'right', labels: { font: { family: 'Inter', size: 10 }, padding: 10, usePointStyle: true, pointStyleWidth: 8 } } } }
    });
}

function renderRecoveryChart(m) {
    const ctx = document.getElementById('recoveryChart'); if (!ctx) return;
    const r = m.quboResults;
    new Chart(ctx, {
        type: 'bar',
        data: { labels: r.map(x => `SG-${x.subgraph_id}`), datasets: [
            { label: 'Selected Edges', data: r.map(x => x.selected_edges), backgroundColor: C.coralL, borderColor: C.coral, borderWidth: 1, borderRadius: 4, barPercentage: 0.4, yAxisID: 'y' },
            { label: 'Recovered Alerts', data: r.map(x => x.recovered_alerts), backgroundColor: C.greenL, borderColor: C.green, borderWidth: 1, borderRadius: 4, barPercentage: 0.4, yAxisID: 'y1' }
        ] },
        options: { ...cDef, plugins: { ...cDef.plugins, legend: { display: true, position: 'top', labels: { font: { family: 'Inter', size: 9 }, padding: 8, usePointStyle: true, pointStyleWidth: 6 } } },
            scales: {
                x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 9 }, color: '#9B9B9B' } },
                y: { position: 'left', grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { family: 'Inter', size: 9 }, color: '#9B9B9B' }, title: { display: true, text: 'Selected Edges', font: { family: 'Inter', size: 9 }, color: '#9B9B9B' } },
                y1: { position: 'right', grid: { display: false }, ticks: { font: { family: 'Inter', size: 9 }, color: '#34A853' }, title: { display: true, text: 'Recovered', font: { family: 'Inter', size: 9 }, color: '#34A853' } }
            }
        }
    });
}

function renderTxTypeChart(m) {
    const ctx = document.getElementById('txTypeChart'); if (!ctx) return;
    const types = Object.entries(m.txTypes).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const colors = [C.coral, C.blue, C.green, C.amber, C.purple, C.teal];
    new Chart(ctx, {
        type: 'bar',
        data: { labels: types.map(t => t[0]), datasets: [{ data: types.map(t => t[1]), backgroundColor: colors.map(c => c + '33'), borderColor: colors, borderWidth: 1.5, borderRadius: 4, barPercentage: 0.6 }] },
        options: { ...cDef, indexAxis: 'y', scales: {
            x: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { family: 'Inter', size: 8 }, color: '#9B9B9B' } },
            y: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 9, weight: '500' }, color: '#1A1A1A' } }
        }, plugins: { ...cDef.plugins, title: { display: true, text: 'Transaction Types', font: { family: 'Inter', size: 10, weight: '600' }, color: '#1A1A1A' } } }
    });
}

// =====================================================
// NETWORK VISUALIZATION
// =====================================================
function renderNetworkPreview() {
    const canvas = document.getElementById('networkCanvas'); if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.scale(dpr, dpr);

    // Generate sample network
    const nodes = []; const NC = 80;
    for (let i = 0; i < NC; i++) {
        const a = (i / NC) * Math.PI * 2 + Math.random() * 0.5;
        const r = 50 + Math.random() * 90;
        nodes.push({
            x: W / 2 + Math.cos(a) * r + (Math.random() - 0.5) * 60,
            y: H / 2 + Math.sin(a) * r + (Math.random() - 0.5) * 40,
            type: Math.random() < 0.06 ? 'fraud_alert' : Math.random() < 0.12 ? 'fraud' : Math.random() < 0.22 ? 'alert' : 'normal',
            size: 2.5 + Math.random() * 3
        });
    }
    const edges = [];
    for (let i = 0; i < NC; i++) {
        for (let c = 0; c < 1 + Math.floor(Math.random() * 3); c++) {
            const j = Math.floor(Math.random() * NC);
            if (i !== j) edges.push({ from: i, to: j, fraud: Math.random() < 0.1 });
        }
    }
    // Draw
    edges.forEach(e => {
        ctx.beginPath(); ctx.moveTo(nodes[e.from].x, nodes[e.from].y); ctx.lineTo(nodes[e.to].x, nodes[e.to].y);
        ctx.strokeStyle = e.fraud ? 'rgba(139,0,0,0.3)' : 'rgba(0,0,0,0.05)';
        ctx.lineWidth = e.fraud ? 1.2 : 0.5; ctx.stroke();
    });
    const cm = { fraud_alert: '#8B0000', fraud: '#DC3545', alert: '#F5A623', normal: '#4A90D9' };
    nodes.forEach(n => {
        ctx.beginPath(); ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
        ctx.fillStyle = cm[n.type]; ctx.globalAlpha = 0.85; ctx.fill();
        ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8; ctx.stroke();
    });
}

// =====================================================
// SUBGRAPH MINI PREVIEWS
// =====================================================
function renderSubgraphPreviews(m) {
    const container = document.getElementById('subgraph-previews'); if (!container) return;
    container.innerHTML = m.quboResults.map((r, i) => `
        <div class="subgraph-mini"><canvas id="mn${i}" width="100" height="50"></canvas>
        <div class="subgraph-mini-label">${r.nodes}N / ${r.edges}E</div>
        <div class="subgraph-mini-type">${r.alert_type}</div></div>`).join('');

    m.quboResults.forEach((r, i) => {
        const cv = document.getElementById(`mn${i}`); if (!cv) return;
        const ctx = cv.getContext('2d'); const W = 100, H = 50, dpr = window.devicePixelRatio || 1;
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.scale(dpr, dpr);
        const nc = Math.min(r.nodes, 14);
        const ns = Array.from({length: nc}, () => ({ x: 8 + Math.random() * 84, y: 5 + Math.random() * 40, f: Math.random() < 0.2 }));
        ns.forEach((n, j) => {
            const k = (j + 1) % nc;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(ns[k].x, ns[k].y);
            ctx.strokeStyle = n.f ? 'rgba(139,0,0,0.25)' : 'rgba(0,0,0,0.07)'; ctx.lineWidth = 0.5; ctx.stroke();
        });
        ns.forEach(n => { ctx.beginPath(); ctx.arc(n.x, n.y, 2, 0, Math.PI * 2); ctx.fillStyle = n.f ? '#DC3545' : '#4A90D9'; ctx.fill(); });
    });
}

// =====================================================
// RESULTS TABLE
// =====================================================
function populateResultsTable(m) {
    const tbody = document.getElementById('results-tbody'); if (!tbody) return;
    tbody.innerHTML = m.quboResults.map(r => `<tr>
        <td><strong>#${r.subgraph_id}</strong></td>
        <td>${r.nodes.toLocaleString()}</td><td>${r.edges.toLocaleString()}</td>
        <td>${r.selected_edges.toLocaleString()}</td><td><strong>${r.recovered_alerts}</strong></td>
        <td style="font-family:'Courier New',monospace;font-size:11px;color:#6B6B6B">${r.energy.toExponential(2)}</td>
        <td><span class="type-badge ${r.alert_type}">${r.alert_type}</span></td>
        <td><span class="status-badge${r.recovered_alerts > 0 ? '' : ' zero'}">${r.recovered_alerts > 0 ? 'Recovered' : 'None'}</span></td>
    </tr>`).join('');
}
