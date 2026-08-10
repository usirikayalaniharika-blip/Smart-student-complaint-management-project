/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Student Profile View Module
   ========================================== */

import { store } from '../store.js';
import { toast } from '../components/toast.js';
import { escapeHTML } from '../utils.js';

export function renderProfileView(container, navigateTo) {
  const user = store.getState().currentUser;
  const stats = store.getStats();

  container.innerHTML = `
    <div style="max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
      
      <!-- Back Navigation Header -->
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <div>
          <button class="btn btn-secondary btn-sm" id="profile-back-btn" style="margin-bottom: 0.5rem;">← Back to Dashboard</button>
          <h1 style="font-size: 1.75rem; font-weight: 800;">Student Profile</h1>
          <p style="font-size: 0.875rem; color: var(--text-muted);">
            Manage your personal academic identity details and view your support stats.
          </p>
        </div>
      </div>

      <!-- Main Profile Overview Card -->
      <div class="card" style="padding: 2rem; display: flex; flex-direction: column; gap: 1.75rem;">
        
        <!-- Header Banner & Avatar -->
        <div style="display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border-color);">
          <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); color: #ffffff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.25rem; font-weight: 800; box-shadow: var(--shadow-md);">
            ${escapeHTML(user.avatar || (user.name ? user.name.substring(0, 2).toUpperCase() : 'ST'))}
          </div>
          
          <div style="flex: 1;">
            <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
              <h2 style="font-size: 1.5rem; font-weight: 800; color: var(--text-main);">${escapeHTML(user.name)}</h2>
              <span class="badge badge-resolved" style="font-size: 0.75rem; padding: 0.2rem 0.6rem;">Verified Student</span>
            </div>
            
            <div style="font-size: 0.875rem; color: var(--text-muted); margin-top: 0.25rem;">
              🎓 ${escapeHTML(user.department || 'Computer Science')} • ${escapeHTML(user.year || '3rd Year')}
            </div>

            <div style="font-size: 0.8125rem; color: var(--primary-accent); margin-top: 0.2rem; font-weight: 600;">
              🆔 Student ID: ${escapeHTML(user.id || 'STU-2026-042')}
            </div>
          </div>
        </div>

        <!-- Student Metrics Summary -->
        <div>
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-main);">
            📊 Your Activity & Complaint Statistics
          </h3>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem;">
            <div style="background: var(--bg-app); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center;">
              <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary-accent);">${stats.total}</div>
              <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">Total Submitted</div>
            </div>

            <div style="background: var(--bg-app); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center;">
              <div style="font-size: 1.5rem; font-weight: 800; color: #d97706;">${stats.pending}</div>
              <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">Pending Triage</div>
            </div>

            <div style="background: var(--bg-app); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center;">
              <div style="font-size: 1.5rem; font-weight: 800; color: #0284c7;">${stats.inProgress}</div>
              <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">In Progress</div>
            </div>

            <div style="background: var(--bg-app); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center;">
              <div style="font-size: 1.5rem; font-weight: 800; color: #166534;">${stats.resolved}</div>
              <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">Resolved</div>
            </div>
          </div>
        </div>

        <!-- Detailed Student Details Grid -->
        <div style="padding-top: 1rem; border-top: 1px solid var(--border-color);">
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-main);">
            👤 Academic Profile Details
          </h3>

          <form id="profile-edit-form">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" class="form-control" value="${escapeHTML(user.name)}" readonly style="background: var(--bg-surface-secondary);" />
              </div>

              <div class="form-group">
                <label class="form-label">Student ID Reference</label>
                <input type="text" class="form-control" value="${escapeHTML(user.id)}" readonly style="background: var(--bg-surface-secondary);" />
              </div>

              <div class="form-group">
                <label class="form-label">University Email Address</label>
                <input type="email" id="prof-email" class="form-control" value="${escapeHTML(user.email)}" required />
              </div>

              <div class="form-group">
                <label class="form-label">Contact Phone Number</label>
                <input type="text" id="prof-phone" class="form-control" value="${escapeHTML(user.phone || '+1 (555) 234-5678')}" required />
              </div>

              <div class="form-group">
                <label class="form-label">Department / School</label>
                <input type="text" class="form-control" value="${escapeHTML(user.department)}" readonly style="background: var(--bg-surface-secondary);" />
              </div>

              <div class="form-group">
                <label class="form-label">Academic Year / Roll No</label>
                <input type="text" class="form-control" value="${escapeHTML(user.year)} (${escapeHTML(user.rollNo || '2023-CS-042')})" readonly style="background: var(--bg-surface-secondary);" />
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem;">
              <button type="submit" class="btn btn-primary" id="btn-save-profile">
                💾 Save Profile Updates
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  `;

  // Attach handlers
  document.getElementById('profile-back-btn')?.addEventListener('click', () => navigateTo('dashboard'));

  document.getElementById('profile-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedEmail = document.getElementById('prof-email').value.trim();
    const updatedPhone = document.getElementById('prof-phone').value.trim();

    store.login('student', {
      ...user,
      email: updatedEmail,
      phone: updatedPhone
    });

    toast.success('Profile Saved', 'Your student contact details have been updated.');
  });
}
