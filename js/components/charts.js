/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   SVG Analytics Chart Components
   ========================================== */

export function renderCategoryChart(complaints) {
  const counts = {};
  complaints.forEach(c => {
    counts[c.category] = (counts[c.category] || 0) + 1;
  });

  const categories = Object.keys(counts);
  if (categories.length === 0) {
    return `<div style="text-align:center; padding:2rem; color:var(--text-muted);">No data available</div>`;
  }

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];
  const total = complaints.length;

  let accumulatedPercent = 0;
  const slices = categories.map((cat, i) => {
    const value = counts[cat];
    const percent = (value / total) * 100;
    const color = colors[i % colors.length];
    
    // SVG stroke-dasharray calculations for 100px circumference
    const dashArray = `${percent} ${100 - percent}`;
    const dashOffset = 100 - accumulatedPercent;
    accumulatedPercent += percent;

    return { cat, value, percent, color, dashArray, dashOffset };
  });

  return `
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap;">
      <div style="position: relative; width: 140px; height: 140px; flex-shrink: 0; margin: 0 auto;">
        <svg viewBox="0 0 36 36" style="width: 100%; height: 100%; transform: rotate(-90deg); border-radius: 50%;">
          ${slices.map(s => `
            <circle cx="18" cy="18" r="15.91549430918954" fill="transparent"
                    stroke="${s.color}" stroke-width="4"
                    stroke-dasharray="${s.dashArray}" stroke-dashoffset="${s.dashOffset}" />
          `).join('')}
        </svg>
        <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <span style="font-weight: 800; font-size: 1.25rem;">${total}</span>
          <span style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase;">Total</span>
        </div>
      </div>
      <div style="flex: 1; min-width: 160px; display: flex; flex-direction: column; gap: 0.5rem;">
        ${slices.map(s => `
          <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.8125rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span style="width: 10px; height: 10px; border-radius: 50%; background-color: ${s.color};"></span>
              <span style="font-weight: 600; color: var(--text-main);">${s.cat}</span>
            </div>
            <span style="font-weight: 700; color: var(--text-muted);">${s.value} (${Math.round(s.percent)}%)</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderStatusChart(complaints) {
  const total = complaints.length || 1;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const rejected = complaints.filter(c => c.status === 'Rejected').length;

  const items = [
    { label: 'Pending Triage', count: pending, color: '#f59e0b', bg: '#fef3c7' },
    { label: 'In Progress', count: inProgress, color: '#0284c7', bg: '#e0f2fe' },
    { label: 'Resolved', count: resolved, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Rejected', count: rejected, color: '#dc2626', bg: '#ffe4e6' }
  ];

  return `
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      ${items.map(item => {
        const pct = Math.round((item.count / total) * 100);
        return `
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 0.8125rem; margin-bottom: 0.35rem; font-weight: 600;">
              <span>${item.label}</span>
              <span style="color: var(--text-muted);">${item.count} tickets (${pct}%)</span>
            </div>
            <div style="height: 10px; background: var(--bg-surface-secondary); border-radius: 5px; overflow: hidden;">
              <div style="width: ${pct}%; height: 100%; background: ${item.color}; border-radius: 5px; transition: width 0.5s ease;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
