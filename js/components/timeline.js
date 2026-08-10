/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Visual Status Timeline Component
   ========================================== */

import { formatDate } from '../utils.js';

export function renderTimeline(complaint) {
  const isRejected = complaint.status === 'Rejected';

  const stages = [
    { key: 'Pending', label: 'Submitted', desc: 'Complaint Received' },
    { key: 'Under Review', label: 'Under Review', desc: 'Admin Triage' },
    { key: 'In Progress', label: 'In Progress', desc: 'Action Taken' },
    { key: 'Resolved', label: 'Resolved', desc: 'Closed' }
  ];

  // Determine active step index based on current complaint status
  let activeIndex = 0;
  if (complaint.status === 'Pending') activeIndex = 0;
  else if (complaint.status === 'Under Review') activeIndex = 1;
  else if (complaint.status === 'In Progress') activeIndex = 2;
  else if (complaint.status === 'Resolved') activeIndex = 3;

  // Calculate progress bar line percentage width
  const progressPercent = isRejected ? 100 : (activeIndex / (stages.length - 1)) * 80;

  if (isRejected) {
    return `
      <div class="timeline-container">
        <div style="background: #ffe4e6; border: 1px solid #fecdd3; padding: 1rem 1.25rem; border-radius: var(--radius-md); text-align: center;">
          <div style="font-weight: 700; color: #9f1239; font-size: 1rem; margin-bottom: 0.25rem;">
            🚫 Complaint Rejected / Closed
          </div>
          <div style="font-size: 0.85rem; color: #881337;">
            ${complaint.remarks ? `Reason: ${complaint.remarks}` : 'This complaint was reviewed and determined to be invalid or unresolvable by administration.'}
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="timeline-container">
      <div class="timeline-track">
        <div class="timeline-progress-line" style="width: ${progressPercent}%;"></div>
        ${stages.map((stage, idx) => {
          let stepClass = '';
          let icon = idx + 1;

          if (idx < activeIndex || complaint.status === 'Resolved') {
            stepClass = 'completed';
            icon = '✓';
          } else if (idx === activeIndex) {
            stepClass = 'active';
          }

          return `
            <div class="timeline-step ${stepClass}">
              <div class="step-circle">${icon}</div>
              <div class="step-label">${stage.label}</div>
              <div class="step-sublabel">
                ${idx === 0 ? formatDate(complaint.createdDate) : (idx === activeIndex ? 'Current Status' : stage.desc)}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}
