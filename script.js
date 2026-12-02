const DATASETS = {
  7: [
    { segment: 'SaaS Subscription', orders: 142, revenue: 18460000 },
    { segment: 'E-Commerce Retail', orders: 215, revenue: 24725000 },
    { segment: 'Mobile App Pro', orders: 96, revenue: 8160000 },
    { segment: 'Enterprise API', orders: 18, revenue: 21600000 },
  ],
  30: [
    { segment: 'SaaS Subscription', orders: 580, revenue: 75400000 },
    { segment: 'E-Commerce Retail', orders: 910, revenue: 104650000 },
    { segment: 'Mobile App Pro', orders: 412, revenue: 35020000 },
    { segment: 'Enterprise API', orders: 64, revenue: 76800000 },
  ],
  90: [
    { segment: 'SaaS Subscription', orders: 1690, revenue: 219700000 },
    { segment: 'E-Commerce Retail', orders: 2740, revenue: 315100000 },
    { segment: 'Mobile App Pro', orders: 1180, revenue: 100300000 },
    { segment: 'Enterprise API', orders: 185, revenue: 222000000 },
  ]
};

let currentPeriod = '30';
let currentRows = JSON.parse(JSON.stringify(DATASETS[currentPeriod]));
let streamTimer = null;

function formatRp(val) {
  return 'Rp ' + val.toLocaleString('id-ID');
}

function renderDashboard() {
  const totalRev = currentRows.reduce((s, r) => s + r.revenue, 0);
  const totalOrders = currentRows.reduce((s, r) => s + r.orders, 0);
  const avgOrder = totalOrders ? Math.round(totalRev / totalOrders) : 0;
  const maxRev = Math.max(...currentRows.map(r => r.revenue), 1);

  document.getElementById('kpiRevenue').textContent = formatRp(totalRev);
  document.getElementById('kpiOrders').textContent = totalOrders.toLocaleString('id-ID');
  document.getElementById('kpiConv').textContent = `${(3.8 + (totalOrders % 14) * 0.1).toFixed(1)}%`;
  document.getElementById('kpiAvg').textContent = formatRp(avgOrder);

  document.getElementById('barChart').innerHTML = currentRows.map(r => {
    const pct = Math.round((r.revenue / maxRev) * 100);
    return `
      <div class="bar-row">
        <div class="bar-meta">
          <span>${r.segment}</span>
          <span>${formatRp(r.revenue)}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${pct}%;"></div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('datasetTableBody').innerHTML = currentRows.map(r => `
    <tr>
      <td>${r.segment}</td>
      <td>${r.orders}</td>
      <td>${formatRp(r.revenue)}</td>
    </tr>
  `).join('');
}

document.getElementById('periodSelect').addEventListener('change', (e) => {
  currentPeriod = e.target.value;
  currentRows = JSON.parse(JSON.stringify(DATASETS[currentPeriod]));
  renderDashboard();
});

const liveBtn = document.getElementById('liveStreamBtn');
liveBtn.addEventListener('click', () => {
  if (streamTimer) {
    clearInterval(streamTimer);
    streamTimer = null;
    liveBtn.textContent = 'Stream: OFF';
    liveBtn.classList.remove('active');
    return;
  }
  liveBtn.textContent = 'Stream: ON';
  liveBtn.classList.add('active');
  streamTimer = setInterval(() => {
    const idx = Math.floor(Math.random() * currentRows.length);
    const deltaOrders = Math.floor(1 + Math.random() * 4);
    currentRows[idx].orders += deltaOrders;
    currentRows[idx].revenue += deltaOrders * 115000;
    renderDashboard();
  }, 1500);
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const header = 'Segmen,Order,Pendapatan\n';
  const body = currentRows.map(r => `"${r.segment}",${r.orders},${r.revenue}`).join('\n');
  const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `metrics-${currentPeriod}hari.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

renderDashboard();
