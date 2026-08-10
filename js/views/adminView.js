/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Admin Dashboard & Management Console
   ========================================== */

import { store } from '../store.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';
import { renderCategoryChart, renderStatusChart } from '../components/charts.js';
import { renderTimeline } from '../components/timeline.js';
import { 
  formatDate, 
  getStatusBadgeClass, 
  getPriorityBadgeClass, 
  getCategoryIcon, 
  downloadReceipt,
  escapeHTML 
} from '../utils.js';
import { COMPLAINT_CATEGORIES } from '../data/mockData.js';

export function renderAdminDashboard(container, navigateTo) {
  const adminUser = store.getState().currentUser;
  const stats = store.getStats();
  const allComplaints = store.getState().complaints;

  let search = '';
  let category = 'All';
  let status = 'All';
  let priority = 'All';
  let sortBy = 'newest';

  function renderAdminUI() {
    const filteredList = store.getFilteredComplaints({ search, category, status, priority, sortBy });

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.75rem;">
        
        <!-- Admin Banner Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; background: var(--bg-surface); padding: 1.5rem; border-radius: var(--radius-lg); border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
              <span class="badge" style="background: #fef3c7; color: #92400e; font-weight: 700;">⚙️ Administrative Console</span>
              <span style="font-size: 0.8125rem; color: var(--text-muted);">${adminUser.designation || 'Dean of Students'}</span>
            </div>
            <h1 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main);">
              University Complaint Management Portal
            </h1>
            <p style="font-size: 0.875rem; color: var(--text-muted);">
              Triage complaints, assign officers, update status lifecycles, and monitor campus health analytics.
            </p>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-secondary btn-sm" id="admin-refresh-btn">🔄 Refresh Data</button>
            <button class="btn btn-outline btn-sm" id="admin-export-btn">📥 Export Summary</button>
          </div>
        </div>

        <!-- Metric Stat Cards -->
        <div class="stat-card-grid">
          <div class="stat-card">
            <div class="stat-icon-wrapper stat-icon-primary">📋</div>
            <div class="stat-content">
              <div class="stat-value">${stats.total}</div>
              <div class="stat-label">Total Received</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-wrapper stat-icon-pending">⏳</div>
            <div class="stat-content">
              <div class="stat-value">${stats.pending}</div>
              <div class="stat-label">Pending Triage</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-wrapper stat-icon-progress">🔄</div>
            <div class="stat-content">
              <div class="stat-value">${stats.inProgress}</div>
              <div class="stat-label">Active In-Progress</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-wrapper stat-icon-resolved">✅</div>
            <div class="stat-content">
              <div class="stat-value">${stats.resolved}</div>
              <div class="stat-label">Resolved</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon-wrapper stat-icon-urgent">🚨</div>
            <div class="stat-content">
              <div class="stat-value">${stats.urgent}</div>
              <div class="stat-label">High / Urgent Priority</div>
            </div>
          </div>
        </div>

        <!-- Visual Analytics Grid -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;" class="charts-grid-responsive">
          
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Category Distribution</h2>
              <span style="font-size: 0.75rem; color: var(--text-muted);">By Department / Topic</span>
            </div>
            ${renderCategoryChart(allComplaints)}
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Status Breakdown</h2>
              <span style="font-size: 0.75rem; color: var(--text-muted);">Resolution Pipeline</span>
            </div>
            ${renderStatusChart(allComplaints)}
          </div>

        </div>

        <!-- Master Complaint Management Table Section -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">All Student Complaint Tickets</h2>
              <div class="card-subtitle">Manage, reassign, update priority, and post resolution notes</div>
            </div>
          </div>

          <!-- Filters & Toolbar -->
          <div class="toolbar-bar" style="border: none; padding: 0; margin-bottom: 1.25rem; background: transparent;">
            
            <div class="search-input-wrapper">
              <span class="search-icon">🔍</span>
              <input type="text" id="admin-search" class="form-control" placeholder="Search by Ticket ID, student name, roll no, or title..." value="${escapeHTML(search)}" />
            </div>

            <div class="filter-group">
              
              <select id="admin-cat-filter" class="form-select" style="min-width: 140px;">
                <option value="All">All Categories</option>
                ${COMPLAINT_CATEGORIES.map(c => `<option value="${c.id}" ${category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
              </select>

              <select id="admin-status-filter" class="form-select" style="min-width: 130px;">
                <option value="All" ${status === 'All' ? 'selected' : ''}>All Statuses</option>
                <option value="Pending" ${status === 'Pending' ? 'selected' : ''}>Pending</option>
                <option value="In Progress" ${status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option value="Resolved" ${status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                <option value="Rejected" ${status === 'Rejected' ? 'selected' : ''}>Rejected</option>
              </select>

              <select id="admin-priority-filter" class="form-select" style="min-width: 120px;">
                <option value="All" ${priority === 'All' ? 'selected' : ''}>All Priority</option>
                <option value="Urgent" ${priority === 'Urgent' ? 'selected' : ''}>Urgent</option>
                <option value="High" ${priority === 'High' ? 'selected' : ''}>High</option>
                <option value="Medium" ${priority === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="Low" ${priority === 'Low' ? 'selected' : ''}>Low</option>
              </select>

            </div>

          </div>

          <!-- Table View -->
          ${filteredList.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">📂</div>
              <div class="empty-title">No complaint records found</div>
              <div class="empty-text">No complaint tickets match the selected filter criteria.</div>
            </div>
          ` : `
            <div class="data-table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Student Info</th>
                    <th>Complaint Title & Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned Admin</th>
                    <th style="text-align: right;">Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredList.map(c => `
                    <tr>
                      <td><span class="complaint-id">${c.id}</span></td>
                      <td>
                        <div style="font-weight: 700; color: var(--text-main); font-size: 0.875rem;">
                          ${escapeHTML(c.studentName)}
                        </div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">
                          ${escapeHTML(c.department)}
                        </div>
                      </td>
                      <td>
                        <div style="font-weight: 600; color: var(--text-main); font-size: 0.875rem; margin-bottom: 0.15rem;">
                          ${escapeHTML(c.title)}
                        </div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">
                          ${getCategoryIcon(c.category)} ${c.category} • 📍 ${escapeHTML(c.location || 'Campus')}
                        </div>
                      </td>
                      <td><span class="badge ${getPriorityBadgeClass(c.priority)}">${c.priority}</span></td>
                      <td><span class="badge ${getStatusBadgeClass(c.status)}">${c.status}</span></td>
                      <td>
                        <span style="font-size: 0.8125rem; font-weight: 600; color: var(--text-main);">
                          ${escapeHTML(c.assignedAdmin || 'Unassigned')}
                        </span>
                      </td>
                      <td style="text-align: right;">
                        <button class="btn btn-primary btn-sm btn-admin-manage" data-id="${c.id}">
                          ⚙️ Manage & Update
                        </button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}

        </div>

      </div>

      <style>
        @media (max-width: 900px) {
          .charts-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      </style>
    `;

    // Event Listeners
    document.getElementById('admin-refresh-btn')?.addEventListener('click', () => {
      toast.info('Refreshed', 'Complaint dataset updated.');
      renderAdminUI();
    });

    document.getElementById('admin-export-btn')?.addEventListener('click', () => {
      toast.success('Export Ready', 'Complaint summary data compiled.');
    });

    document.getElementById('admin-search')?.addEventListener('input', (e) => {
      search = e.target.value;
      renderAdminUI();
    });

    document.getElementById('admin-cat-filter')?.addEventListener('change', (e) => {
      category = e.target.value;
      renderAdminUI();
    });

    document.getElementById('admin-status-filter')?.addEventListener('change', (e) => {
      status = e.target.value;
      renderAdminUI();
    });

    document.getElementById('admin-priority-filter')?.addEventListener('change', (e) => {
      priority = e.target.value;
      renderAdminUI();
    });

    container.querySelectorAll('.btn-admin-manage').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        openAdminManageModal(id, () => renderAdminUI());
      });
    });
  }

  renderAdminUI();
}

/**
 * Admin Complaint Processing Drawer / Modal
 */

function openAdminManageModal(ticketId, onSaveCallback) {
  const complaint = store.getComplaintById(ticketId);
  if (!complaint) return;

  const adminOptions = [
    "Dr. Sarah Jenkins (Dean of Students)",
    "Prof. David Miller (IT Head)",
    "Mr. Robert Vance (Estate Maintenance)",
    "Mrs. Elena Rostova (Chief Librarian)",
    "Campus Safety & Security Office",
    "Hostel Warden Office"
  ];

  modal.open({
    title: `⚙️ Administrative Management: ${complaint.id}`,
    width: '750px',
    content: `
      <div>
        
        <!-- Header Info -->
        <div style="background: var(--bg-surface-secondary); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; border: 1px solid var(--border-color);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
            <div>
              <span class="complaint-id">${complaint.id}</span>
              <h3 style="font-size: 1.1rem; font-weight: 700; margin-top: 0.25rem;">${escapeHTML(complaint.title)}</h3>
            </div>
            <div style="display: flex; gap: 0.5rem;">
              <span class="badge ${getStatusBadgeClass(complaint.status)}">${complaint.status}</span>
              <span class="badge ${getPriorityBadgeClass(complaint.priority)}">${complaint.priority}</span>
            </div>
          </div>
          <div style="font-size: 0.8125rem; color: var(--text-muted);">
            Student: <strong>${escapeHTML(complaint.studentName)}</strong> (${escapeHTML(complaint.department)}) • Logged: ${formatDate(complaint.createdDate)}
          </div>
        </div>

        <!-- Issue Description Box -->
        <div style="margin-bottom: 1.25rem;">
          <label style="font-size: 0.775rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Issue Description</label>
          <div style="background: #ffffff; padding: 0.75rem 1rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 0.85rem; margin-top: 0.25rem; max-height: 120px; overflow-y: auto;">
            ${escapeHTML(complaint.description)}
          </div>
        </div>

        <!-- Visual Timeline Status Preview -->
        ${renderTimeline(complaint)}

        <!-- Admin Processing Form -->
        <form id="admin-update-form" style="padding-top: 1rem; border-top: 1px solid var(--border-color);">
          <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 1rem; color: var(--primary-accent);">
            🛠️ Action & Status Control
          </h4>

          <div class="form-grid-2">
            
            <div class="form-group">
              <label class="form-label">Update Lifecycle Status <span class="required">*</span></label>
              <select id="adm-status" class="form-select" required>
                <option value="Pending" ${complaint.status === 'Pending' ? 'selected' : ''}>⏳ Pending (Awaiting Review)</option>
                <option value="Under Review" ${complaint.status === 'Under Review' ? 'selected' : ''}>🔍 Under Review (Inspecting Issue)</option>
                <option value="In Progress" ${complaint.status === 'In Progress' ? 'selected' : ''}>🔄 In Progress (Action Being Taken)</option>
                <option value="Resolved" ${complaint.status === 'Resolved' ? 'selected' : ''}>✅ Resolved (Issue Fixed & Closed)</option>
                <option value="Rejected" ${complaint.status === 'Rejected' ? 'selected' : ''}>🚫 Rejected (Invalid / Closed)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Adjust Priority Severity</label>
              <select id="adm-priority" class="form-select">
                <option value="Low" ${complaint.priority === 'Low' ? 'selected' : ''}>Low</option>
                <option value="Medium" ${complaint.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                <option value="High" ${complaint.priority === 'High' ? 'selected' : ''}>High</option>
                <option value="Urgent" ${complaint.priority === 'Urgent' ? 'selected' : ''}>Urgent</option>
              </select>
            </div>

          </div>

          <div class="form-group">
            <label class="form-label">Assign Responsible Officer / Department</label>
            <select id="adm-assignee" class="form-select">
              ${adminOptions.map(opt => `
                <option value="${opt}" ${complaint.assignedAdmin === opt ? 'selected' : ''}>${opt}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Official Administrative Remarks & Action Notes</label>
            <textarea id="adm-remarks" class="form-textarea" rows="3" placeholder="Enter resolution steps taken, technician notes, or reasons for status change...">${escapeHTML(complaint.remarks || '')}</textarea>
            <div class="form-hint">These remarks will be visible on the student's live tracking feed.</div>
          </div>

        </form>

      </div>
    `,
    footerButtons: [
      {
        id: 'btn-adm-cancel',
        label: 'Cancel',
        class: 'btn-secondary',
        onClick: (_, m) => m.close()
      },
      {
        id: 'btn-adm-save',
        label: '💾 Save Updates & Notify Student',
        class: 'btn-primary',
        onClick: (_, m) => {
          const status = document.getElementById('adm-status').value;
          const priority = document.getElementById('adm-priority').value;
          const assignedAdmin = document.getElementById('adm-assignee').value;
          const remarks = document.getElementById('adm-remarks').value.trim();

          store.updateComplaintStatus(complaint.id, {
            status,
            remarks,
            assignedAdmin
          });

          store.updateComplaintPriority(complaint.id, priority);

          toast.success('Complaint Updated', `Ticket ${complaint.id} status changed to ${status}`);
          m.close();
          if (onSaveCallback) onSaveCallback();
        }
      }
    ]
  });
}
