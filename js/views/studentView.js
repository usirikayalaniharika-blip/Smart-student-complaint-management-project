/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Student Views (Dashboard, Submit Form, My Complaints & Details)
   ========================================== */

import { store } from '../store.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';
import { renderTimeline } from '../components/timeline.js';
import { 
  formatDate, 
  generateTicketId, 
  getStatusBadgeClass, 
  getPriorityBadgeClass, 
  getCategoryIcon, 
  truncateText, 
  downloadReceipt,
  escapeHTML 
} from '../utils.js';
import { COMPLAINT_CATEGORIES } from '../data/mockData.js';

/**
 * Render Main Personalized Student Dashboard View
 */
export function renderStudentDashboard(container, navigateTo) {
  const user = store.getState().currentUser;
  const stats = store.getStats();
  const complaints = store.getFilteredComplaints({ sortBy: 'newest' }).slice(0, 4); // Top 4 recent tickets

  // Calculate percentage breakdown for Status Overview bar
  const total = stats.total || 1;
  const pendingPct = Math.round((stats.pending / total) * 100);
  const inProgPct = Math.round((stats.inProgress / total) * 100);
  const resolvedPct = Math.round((stats.resolved / total) * 100);

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 1.75rem;">
      
      <!-- Welcome Student Identity Hero Card -->
      <div style="background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); border-radius: var(--radius-lg); padding: 2rem 2.25rem; color: #ffffff; box-shadow: var(--shadow-md); position: relative; overflow: hidden;">
        <div style="position: relative; z-index: 2;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.25rem;">
            <div>
              <span style="font-size: 0.775rem; font-weight: 700; background: rgba(255,255,255,0.2); padding: 0.3rem 0.85rem; border-radius: var(--radius-full); text-transform: uppercase; letter-spacing: 0.05em; border: 1px solid rgba(255,255,255,0.3);">
                🎓 ${escapeHTML(user.department || 'Computer Science')} • ${escapeHTML(user.year || '3rd Year')}
              </span>
              <h1 style="font-size: 1.85rem; font-weight: 800; margin-top: 0.6rem; color: #ffffff; letter-spacing: -0.01em;">
                Welcome back, ${escapeHTML(user.name)} 👋
              </h1>
              <p style="font-size: 0.925rem; opacity: 0.92; margin-top: 0.35rem; max-width: 620px; line-height: 1.5;">
                Here's an overview of your complaints and support requests. Submit new campus issues, track live status timelines, and receive official resolutions.
              </p>
            </div>
            
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <button class="btn btn-primary" id="dash-btn-submit" style="background: #ffffff; color: #1e3a8a; font-weight: 700; border: none; padding: 0.75rem 1.25rem; box-shadow: var(--shadow-sm);">
                ➕ Submit New Complaint
              </button>
              <button class="btn btn-outline" id="dash-btn-ai" style="color: #ffffff; border-color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.1);">
                🤖 Ask AI Assistant
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Feature Metric Cards Grid -->
      <div class="stat-card-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper stat-icon-primary">📂</div>
          <div class="stat-content">
            <div class="stat-value">${stats.total}</div>
            <div class="stat-label">Total Complaints</div>
            <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.1rem;">Logged in system</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper stat-icon-pending">⏳</div>
          <div class="stat-content">
            <div class="stat-value">${stats.pending}</div>
            <div class="stat-label">Pending</div>
            <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.1rem;">Awaiting triage</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper stat-icon-progress">🔄</div>
          <div class="stat-content">
            <div class="stat-value">${stats.inProgress}</div>
            <div class="stat-label">In Progress</div>
            <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.1rem;">Active resolution</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper stat-icon-resolved">✅</div>
          <div class="stat-content">
            <div class="stat-value">${stats.resolved}</div>
            <div class="stat-label">Resolved</div>
            <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.1rem;">Successfully closed</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper stat-icon-urgent">🚨</div>
          <div class="stat-content">
            <div class="stat-value">${stats.urgent}</div>
            <div class="stat-label">High Priority</div>
            <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.1rem;">High / Urgent items</div>
          </div>
        </div>
      </div>

      <!-- Complaint Status Overview Breakdown Bar -->
      <div class="card" style="padding: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
          <div>
            <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main);">Complaint Status Overview</h3>
            <div style="font-size: 0.8rem; color: var(--text-muted);">Visual resolution progress for ${escapeHTML(user.name)}</div>
          </div>
          <div style="font-size: 0.8125rem; font-weight: 700; color: var(--primary-accent);">
            Resolution Rate: ${stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%
          </div>
        </div>

        <div style="height: 12px; background: #e2e8f0; border-radius: var(--radius-full); overflow: hidden; display: flex; margin-bottom: 1rem;">
          <div style="width: ${pendingPct}%; background: #f59e0b;" title="Pending: ${stats.pending}"></div>
          <div style="width: ${inProgPct}%; background: #0284c7;" title="In Progress: ${stats.inProgress}"></div>
          <div style="width: ${resolvedPct}%; background: #10b981;" title="Resolved: ${stats.resolved}"></div>
        </div>

        <div style="display: flex; gap: 1.5rem; font-size: 0.8125rem; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 0.4rem;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #f59e0b;"></span>
            <span>Pending (${stats.pending})</span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.4rem;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #0284c7;"></span>
            <span>In Progress (${stats.inProgress})</span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.4rem;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #10b981;"></span>
            <span>Resolved (${stats.resolved})</span>
          </div>
        </div>
      </div>

      <!-- Quick Action Cards Section -->
      <div>
        <h2 style="font-size: 1.15rem; font-weight: 800; margin-bottom: 0.875rem; color: var(--text-main);">
          ⚡ Quick Actions & Tools
        </h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
          
          <div class="card quick-action-card" id="qa-submit" style="padding: 1.25rem; cursor: pointer; border: 1px solid var(--border-color); transition: all var(--transition-fast);">
            <div style="font-size: 1.75rem; margin-bottom: 0.5rem;">📝</div>
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">Submit New Complaint</div>
            <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">Lodge campus issues with AI assistance</div>
          </div>

          <div class="card quick-action-card" id="qa-track" style="padding: 1.25rem; cursor: pointer; border: 1px solid var(--border-color); transition: all var(--transition-fast);">
            <div style="font-size: 1.75rem; margin-bottom: 0.5rem;">🔍</div>
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">Track Complaint</div>
            <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">View live resolution timeline & remarks</div>
          </div>

          <div class="card quick-action-card" id="qa-ai" style="padding: 1.25rem; cursor: pointer; border: 1px solid var(--border-color); transition: all var(--transition-fast);">
            <div style="font-size: 1.75rem; margin-bottom: 0.5rem;">🤖</div>
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">Ask AI Assistant</div>
            <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">24/7 smart guidance & writing advice</div>
          </div>

          <div class="card quick-action-card" id="qa-history" style="padding: 1.25rem; cursor: pointer; border: 1px solid var(--border-color); transition: all var(--transition-fast);">
            <div style="font-size: 1.75rem; margin-bottom: 0.5rem;">📋</div>
            <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">View History</div>
            <div style="font-size: 0.775rem; color: var(--text-muted); margin-top: 0.2rem;">Search all your filed ticket records</div>
          </div>

        </div>
      </div>

      <!-- Recent Complaints Activity Section -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Recent Complaints</h2>
            <div class="card-subtitle">Your latest reported tickets and status updates</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="dash-view-all">View All (${stats.total}) →</button>
        </div>

        ${complaints.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">📝</div>
            <div class="empty-title">No complaints submitted yet</div>
            <div class="empty-text">You haven't filed any complaints under this profile yet. Click below to log your first ticket.</div>
            <button class="btn btn-primary" id="empty-submit-btn">File First Complaint</button>
          </div>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${complaints.map(c => `
              <div style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.125rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; background: #ffffff;" class="recent-item-hover">
                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                  <div style="font-size: 1.75rem; width: 46px; height: 46px; background: var(--bg-surface-secondary); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    ${getCategoryIcon(c.category)}
                  </div>
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.25rem;">
                      <span class="complaint-id">${c.id}</span>
                      <span class="badge ${getStatusBadgeClass(c.status)}">${c.status}</span>
                      <span class="badge ${getPriorityBadgeClass(c.priority)}">${c.priority} Priority</span>
                    </div>
                    <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem;">
                      ${escapeHTML(c.title)}
                    </h3>
                    <div style="font-size: 0.775rem; color: var(--text-muted);">
                      📍 ${escapeHTML(c.location || c.category)} • Logged on ${formatDate(c.createdDate)}
                    </div>
                  </div>
                </div>
                
                <button class="btn btn-outline btn-sm btn-view-detail" data-id="${c.id}">
                  View Details →
                </button>
              </div>
            `).join('')}
          </div>
        `}
      </div>

    </div>
  `;

  // Attach event listeners
  document.getElementById('dash-btn-submit')?.addEventListener('click', () => navigateTo('submit'));
  document.getElementById('dash-btn-ai')?.addEventListener('click', () => navigateTo('ai-assistant'));
  document.getElementById('empty-submit-btn')?.addEventListener('click', () => navigateTo('submit'));
  document.getElementById('dash-view-all')?.addEventListener('click', () => navigateTo('my-complaints'));

  document.getElementById('qa-submit')?.addEventListener('click', () => navigateTo('submit'));
  document.getElementById('qa-track')?.addEventListener('click', () => navigateTo('my-complaints'));
  document.getElementById('qa-ai')?.addEventListener('click', () => navigateTo('ai-assistant'));
  document.getElementById('qa-history')?.addEventListener('click', () => navigateTo('my-complaints'));

  container.querySelectorAll('.btn-view-detail').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      showComplaintDetailsModal(id);
    });
  });
}

/**
 * Render Submit Complaint Form Page with AI Assistants
 */
export function renderSubmitForm(container, navigateTo) {
  const user = store.getState().currentUser;

  container.innerHTML = `
    <div style="max-width: 850px; margin: 0 auto;">
      
      <div style="margin-bottom: 1.5rem;">
        <button class="btn btn-secondary btn-sm" id="form-back-btn" style="margin-bottom: 0.75rem;">← Back to Dashboard</button>
        <h1 style="font-size: 1.75rem; font-weight: 800;">Submit Campus Complaint</h1>
        <p style="color: var(--text-muted); font-size: 0.9rem;">
          Smart Student Complaint Management System — File your grievance with AI writing assistance and auto-categorization.
        </p>
      </div>

      <div class="card" style="padding: 2rem;">
        <form id="submit-complaint-form">
          
          <!-- Section 1: Dynamic Student Profile Information -->
          <div style="margin-bottom: 1.75rem; padding-bottom: 1.25rem; border-bottom: 1px dashed var(--border-color);">
            <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 1rem; color: var(--primary-accent); display: flex; align-items: center; gap: 0.5rem;">
              👤 Authenticated Student Profile
            </h3>
            
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Student Name</label>
                <input type="text" id="inp-name" class="form-control" value="${escapeHTML(user.name)}" readonly style="background: var(--bg-surface-secondary); font-weight: 600;" />
              </div>
              <div class="form-group">
                <label class="form-label">Student Roll No / ID</label>
                <input type="text" id="inp-stuid" class="form-control" value="${escapeHTML(user.id)}" readonly style="background: var(--bg-surface-secondary);" />
              </div>
              <div class="form-group">
                <label class="form-label">Academic Department</label>
                <input type="text" id="inp-dept" class="form-control" value="${escapeHTML(user.department)}" readonly style="background: var(--bg-surface-secondary);" />
              </div>
              <div class="form-group">
                <label class="form-label">Academic Year / Semester</label>
                <input type="text" id="inp-year" class="form-control" value="${escapeHTML(user.year)}" readonly style="background: var(--bg-surface-secondary);" />
              </div>
            </div>
          </div>

          <!-- Section 2: Complaint Details & AI Assistance -->
          <div style="margin-bottom: 1.5rem;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
              <h3 style="font-size: 1rem; font-weight: 700; color: var(--primary-accent); display: flex; align-items: center; gap: 0.5rem;">
                📝 Grievance & AI Auto-Detection
              </h3>
              
              <button type="button" class="btn btn-outline btn-sm" id="btn-ai-auto-detect" style="color: var(--primary-accent); border-color: var(--primary-300); background: var(--primary-50); font-weight: 700;">
                ✨ Auto-Detect Category & Priority
              </button>
            </div>

            <!-- AI Suggestion Box Display Container -->
            <div id="ai-suggestion-banner" style="display: none; margin-bottom: 1.25rem; background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 1px solid #7dd3fc; padding: 1rem 1.25rem; border-radius: var(--radius-md);">
              <!-- Populated by JS -->
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label" for="inp-category">Complaint Category <span class="required">*</span></label>
                <select id="inp-category" class="form-select" required>
                  <option value="" disabled selected>-- Select Issue Category --</option>
                  ${COMPLAINT_CATEGORIES.map(c => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('')}
                </select>
                <div class="form-error" id="err-category" style="display:none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="inp-priority">Urgency & Priority <span class="required">*</span></label>
                <select id="inp-priority" class="form-select" required>
                  <option value="Low">Low - Normal routine inquiry</option>
                  <option value="Medium" selected>Medium - General service issue</option>
                  <option value="High">High - Affecting daily class/exam</option>
                  <option value="Urgent">Urgent - Emergency / Safety impact</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="inp-location">Specific Location / Room <span class="required">*</span></label>
              <input type="text" id="inp-location" class="form-control" placeholder="e.g. Classroom 204 or Hostel Block C Room 12" required />
              <div class="form-hint">Specify exact building, room number, or block for technician dispatch.</div>
              <div class="form-error" id="err-location" style="display:none;"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="inp-title">Complaint Subject Title <span class="required">*</span></label>
              <input type="text" id="inp-title" class="form-control" placeholder="e.g. Ceiling fan non-functional in Classroom 204" required />
              <div class="form-error" id="err-title" style="display:none;"></div>
            </div>

            <div class="form-group">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem;">
                <label class="form-label" for="inp-desc" style="margin-bottom: 0;">Detailed Problem Description <span class="required">*</span></label>
                
                <button type="button" class="btn btn-sm" id="btn-ai-improve-desc" style="background: linear-gradient(135deg, #6366f1, #3b82f6); color: #ffffff; border: none; font-weight: 700; font-size: 0.775rem; border-radius: var(--radius-full); padding: 0.3rem 0.85rem; box-shadow: var(--shadow-xs);">
                  ✨ Improve with AI
                </button>
              </div>

              <textarea id="inp-desc" class="form-textarea" rows="5" placeholder="Enter a simple description (e.g. 'The fan is not working') and click 'Improve with AI' to refine it professionally..." required></textarea>
              
              <div style="display: flex; justify-content: space-between; margin-top: 0.35rem;">
                <div class="form-error" id="err-desc" style="display:none;"></div>
                <div class="form-hint" style="margin-left: auto;" id="char-counter">0 / 1000 characters</div>
              </div>
            </div>

            <!-- Optional Attachment Uploader -->
            <div class="form-group">
              <label class="form-label">Optional Photo Attachment / Proof</label>
              <div class="file-drop-area" id="file-drop-zone">
                <div class="file-drop-icon">📷</div>
                <div style="font-weight: 600; font-size: 0.875rem;">Click or Drag image file here</div>
                <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">Supports PNG, JPG, JPEG (Max size 5MB)</div>
                <input type="file" id="inp-file" accept="image/*" style="display: none;" />
              </div>
              <div id="file-preview-container" style="margin-top: 0.75rem; display: none;"></div>
            </div>

            <!-- Confidentiality Checkbox -->
            <div style="background: var(--bg-surface-secondary); padding: 1rem; border-radius: var(--radius-md); margin-top: 1rem; display: flex; align-items: flex-start; gap: 0.75rem;">
              <input type="checkbox" id="inp-confidential" style="margin-top: 0.25rem; width: 18px; height: 18px; cursor: pointer;" />
              <label for="inp-confidential" style="font-size: 0.85rem; cursor: pointer;">
                <strong>Submit as Confidential Complaint</strong><br/>
                <span style="color: var(--text-muted); font-size: 0.775rem;">
                  Your name will be hidden from public logs and shown as "Anonymous Student" to general staff.
                </span>
              </label>
            </div>

          </div>

          <!-- Form Buttons -->
          <div style="display: flex; justify-content: flex-end; gap: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
            <button type="button" class="btn btn-secondary" id="btn-reset">Reset Form</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-form" style="padding-left: 2.25rem; padding-right: 2.25rem; font-weight: 700;">
              Submit Complaint Ticket →
            </button>
          </div>

        </form>
      </div>

    </div>
  `;

  // Attach handlers
  document.getElementById('form-back-btn')?.addEventListener('click', () => navigateTo('dashboard'));
  document.getElementById('btn-reset')?.addEventListener('click', () => {
    document.getElementById('submit-complaint-form').reset();
    document.getElementById('file-preview-container').style.display = 'none';
    document.getElementById('ai-suggestion-banner').style.display = 'none';
  });

  // Character counter
  const descEl = document.getElementById('inp-desc');
  const counterEl = document.getElementById('char-counter');
  descEl?.addEventListener('input', () => {
    const len = descEl.value.length;
    counterEl.textContent = `${len} / 1000 characters`;
    if (len > 1000) descEl.value = descEl.value.substring(0, 1000);
  });

  // ✨ AI Improve Description Feature
  document.getElementById('btn-ai-improve-desc')?.addEventListener('click', () => {
    const rawText = descEl.value.trim();
    if (!rawText) {
      toast.info('Enter Description', 'Please type a short note in the description box first (e.g. "The fan is not working").');
      descEl.focus();
      return;
    }

    const titleText = document.getElementById('inp-title')?.value.trim() || 'Classroom Issue';
    const locText = document.getElementById('inp-location')?.value.trim() || 'Classroom 204';

    // Generate formal AI suggestion
    const aiImprovedText = generateAiPolishedDescription(rawText, titleText, locText);

    modal.open({
      title: '✨ AI Complaint Writing Assistant',
      content: `
        <div>
          <div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1rem;">
            AI has converted your original note into a formal, clear academic complaint:
          </div>

          <div style="background: var(--bg-surface-secondary); padding: 0.85rem; border-radius: var(--radius-md); font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1rem;">
            <strong>Original Text:</strong> "${escapeHTML(rawText)}"
          </div>

          <div style="margin-bottom: 1rem;">
            <strong style="font-size: 0.85rem; color: var(--primary-accent); display: block; margin-bottom: 0.35rem;">Suggested AI Enhancement:</strong>
            <textarea id="ai-modal-textarea" class="form-textarea" rows="5" style="background: #ffffff;">${escapeHTML(aiImprovedText)}</textarea>
          </div>
        </div>
      `,
      footerButtons: [
        {
          id: 'btn-ai-accept',
          label: '✅ Accept Suggestion',
          class: 'btn-primary',
          onClick: (_, m) => {
            const acceptedVal = document.getElementById('ai-modal-textarea').value;
            descEl.value = acceptedVal;
            counterEl.textContent = `${acceptedVal.length} / 1000 characters`;
            toast.success('AI Suggestion Applied', 'Description updated with formal AI phrasing.');
            m.close();
          }
        },
        {
          id: 'btn-ai-cancel',
          label: 'Cancel',
          class: 'btn-secondary',
          onClick: (_, m) => m.close()
        }
      ]
    });
  });

  // ✨ AI Auto-Detect Category & Priority Feature
  document.getElementById('btn-ai-auto-detect')?.addEventListener('click', () => {
    const titleVal = document.getElementById('inp-title').value.trim();
    const descVal = document.getElementById('inp-desc').value.trim();

    if (!titleVal && !descVal) {
      toast.info('Input Needed', 'Please type a title or description first so AI can analyze the topic.');
      return;
    }

    const recommendation = predictCategoryAndPriority(titleVal + ' ' + descVal);
    const banner = document.getElementById('ai-suggestion-banner');
    
    if (banner) {
      banner.style.display = 'block';
      banner.innerHTML = `
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;">
          <div>
            <div style="font-weight: 800; font-size: 0.95rem; color: #0369a1; margin-bottom: 0.25rem;">
              🤖 AI Intelligent Recommendation
            </div>
            <div style="font-size: 0.85rem; color: var(--text-main); margin-bottom: 0.4rem;">
              Suggested Category: <strong>${recommendation.categoryLabel}</strong> | Priority: <strong>${recommendation.priority}</strong>
            </div>
            <div style="font-size: 0.775rem; color: var(--text-muted);">
              <strong>Reason:</strong> ${escapeHTML(recommendation.reason)}
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-apply-ai-rec" style="font-size: 0.8rem; font-weight: 700; flex-shrink: 0;">
            Apply AI Suggestion
          </button>
        </div>
      `;

      document.getElementById('btn-apply-ai-rec')?.addEventListener('click', () => {
        document.getElementById('inp-category').value = recommendation.categoryId;
        document.getElementById('inp-priority').value = recommendation.priority;
        toast.success('Applied AI Suggestions', `Category set to "${recommendation.categoryLabel}" (${recommendation.priority} Priority).`);
      });
    }
  });

  // File Upload Simulation
  const dropZone = document.getElementById('file-drop-zone');
  const fileInput = document.getElementById('inp-file');
  const previewContainer = document.getElementById('file-preview-container');
  let selectedFile = null;

  dropZone?.addEventListener('click', () => fileInput.click());
  fileInput?.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      selectedFile = {
        name: file.name,
        type: 'image',
        preview: URL.createObjectURL(file)
      };
      previewContainer.style.display = 'block';
      previewContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.75rem; background: #ffffff; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-md);">
          <img src="${selectedFile.preview}" style="width: 48px; height: 48px; object-fit: cover; border-radius: 4px;" />
          <div style="flex: 1;">
            <div style="font-weight: 600; font-size: 0.85rem;">${escapeHTML(file.name)}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${(file.size / 1024).toFixed(1)} KB</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-remove-file">Remove</button>
        </div>
      `;
      document.getElementById('btn-remove-file')?.addEventListener('click', () => {
        selectedFile = null;
        fileInput.value = '';
        previewContainer.style.display = 'none';
      });
    }
  });

  // Form Submit Handler
  const form = document.getElementById('submit-complaint-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const category = document.getElementById('inp-category').value;
    const priority = document.getElementById('inp-priority').value;
    const location = document.getElementById('inp-location').value.trim();
    const title = document.getElementById('inp-title').value.trim();
    const description = document.getElementById('inp-desc').value.trim();
    const isConfidential = document.getElementById('inp-confidential').checked;

    let valid = true;

    if (!category) {
      document.getElementById('err-category').textContent = 'Please select a complaint category.';
      document.getElementById('err-category').style.display = 'flex';
      valid = false;
    }
    if (!location) {
      document.getElementById('err-location').textContent = 'Please specify the building or room location.';
      document.getElementById('err-location').style.display = 'flex';
      valid = false;
    }
    if (!title || title.length < 5) {
      document.getElementById('err-title').textContent = 'Please enter a descriptive title (min 5 chars).';
      document.getElementById('err-title').style.display = 'flex';
      valid = false;
    }
    if (!description || description.length < 15) {
      document.getElementById('err-desc').textContent = 'Please provide detailed description (min 15 chars).';
      document.getElementById('err-desc').style.display = 'flex';
      valid = false;
    }

    if (!valid) {
      toast.error('Validation Error', 'Please complete all required fields.');
      return;
    }

    const ticketId = generateTicketId();
    const newComplaint = store.addComplaint({
      id: ticketId,
      category,
      priority,
      location,
      title,
      description,
      isConfidential,
      attachment: selectedFile
    });

    toast.success('Complaint Submitted!', `Ticket ID: ${ticketId}`);

    // Show Confirmation Modal
    modal.open({
      title: '✅ Complaint Ticket Generated',
      content: `
        <div style="text-align: center; padding: 1rem 0;">
          <div style="font-size: 3rem; margin-bottom: 0.5rem;">🎉</div>
          <h2 style="font-size: 1.35rem; font-weight: 800; margin-bottom: 0.5rem;">Your complaint has been lodged successfully!</h2>
          <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.25rem;">
            A confirmation ticket has been created and assigned for administrative review.
          </p>

          <div style="background: var(--bg-surface-secondary); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: left; margin-bottom: 1.25rem;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
              <span style="font-size: 0.8rem; color: var(--text-muted);">Complaint Reference ID</span>
              <span class="complaint-id" style="font-size: 0.9rem;">${newComplaint.id}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
              <span style="font-size: 0.8rem; color: var(--text-muted);">Initial Status</span>
              <span class="badge badge-pending">Pending Review</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="font-size: 0.8rem; color: var(--text-muted);">Category</span>
              <span style="font-size: 0.85rem; font-weight: 600;">${newComplaint.category}</span>
            </div>
          </div>
        </div>
      `,
      footerButtons: [
        {
          id: 'btn-modal-print',
          label: '🖨️ Print / Download Receipt',
          class: 'btn-secondary',
          onClick: () => downloadReceipt(newComplaint)
        },
        {
          id: 'btn-modal-track',
          label: 'Track My Complaints →',
          class: 'btn-primary',
          onClick: (_, m) => {
            m.close();
            navigateTo('my-complaints');
          }
        }
      ]
    });
  });
}

/**
 * Render My Complaints & Track Page
 */
export function renderMyComplaintsView(container, navigateTo) {
  let search = '';
  let category = 'All';
  let status = 'All';
  let priority = 'All';
  let sortBy = 'newest';
  let viewMode = 'table';

  function updateList() {
    const list = store.getFilteredComplaints({ search, category, status, priority, sortBy });

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 1.75rem; font-weight: 800;">My Complaint Tickets</h1>
            <p style="color: var(--text-muted); font-size: 0.9rem;">
              Search, filter, track status timeline, and communicate on your filed grievances.
            </p>
          </div>
          <button class="btn btn-primary" id="track-btn-new">➕ Submit New Complaint</button>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="toolbar-bar">
          
          <div class="search-input-wrapper">
            <span class="search-icon">🔍</span>
            <input type="text" id="track-search" class="form-control" placeholder="Search by Ticket ID, title, or keywords..." value="${escapeHTML(search)}" />
          </div>

          <div class="filter-group">
            
            <select id="track-cat-filter" class="form-select" style="min-width: 150px;">
              <option value="All">All Categories</option>
              ${COMPLAINT_CATEGORIES.map(c => `<option value="${c.id}" ${category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>

            <select id="track-status-filter" class="form-select" style="min-width: 140px;">
              <option value="All" ${status === 'All' ? 'selected' : ''}>All Statuses</option>
              <option value="Pending" ${status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="In Progress" ${status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Resolved" ${status === 'Resolved' ? 'selected' : ''}>Resolved</option>
              <option value="Rejected" ${status === 'Rejected' ? 'selected' : ''}>Rejected</option>
            </select>

            <select id="track-priority-filter" class="form-select" style="min-width: 130px;">
              <option value="All" ${priority === 'All' ? 'selected' : ''}>All Priority</option>
              <option value="Urgent" ${priority === 'Urgent' ? 'selected' : ''}>Urgent</option>
              <option value="High" ${priority === 'High' ? 'selected' : ''}>High</option>
              <option value="Medium" ${priority === 'Medium' ? 'selected' : ''}>Medium</option>
              <option value="Low" ${priority === 'Low' ? 'selected' : ''}>Low</option>
            </select>

            <div style="display: flex; background: var(--bg-surface-secondary); padding: 2px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
              <button class="btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}" id="view-toggle-table" style="padding: 0.35rem 0.6rem;">📋 Table</button>
              <button class="btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}" id="view-toggle-grid" style="padding: 0.35rem 0.6rem;">🎴 Cards</button>
            </div>

          </div>

        </div>

        <!-- Results Counter & Sort Bar -->
        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; color: var(--text-muted);">
          <div>Showing <strong>${list.length}</strong> complaint records</div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span>Sort by:</span>
            <select id="track-sort-by" class="form-select" style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.8125rem;">
              <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Date: Newest First</option>
              <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Date: Oldest First</option>
              <option value="priority" ${sortBy === 'priority' ? 'selected' : ''}>Priority: Urgent First</option>
            </select>
          </div>
        </div>

        <!-- Content Area -->
        ${list.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon">🔍</div>
            <div class="empty-title">No complaints match your criteria</div>
            <div class="empty-text">Try adjusting your search keywords, status, or category filters.</div>
            <button class="btn btn-secondary" id="btn-clear-filters">Reset Filters</button>
          </div>
        ` : (viewMode === 'table' ? `
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title & Category</th>
                  <th>Priority</th>
                  <th>Date Logged</th>
                  <th>Current Status</th>
                  <th style="text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(c => `
                  <tr>
                    <td><span class="complaint-id">${c.id}</span></td>
                    <td>
                      <div style="font-weight: 700; color: var(--text-main); margin-bottom: 0.15rem;">
                        ${escapeHTML(c.title)}
                      </div>
                      <div style="font-size: 0.775rem; color: var(--text-muted);">
                        ${getCategoryIcon(c.category)} ${c.category} • 📍 ${escapeHTML(c.location || 'Campus')}
                      </div>
                    </td>
                    <td><span class="badge ${getPriorityBadgeClass(c.priority)}">${c.priority}</span></td>
                    <td><span style="font-size: 0.8125rem; color: var(--text-muted);">${formatDate(c.createdDate)}</span></td>
                    <td><span class="badge ${getStatusBadgeClass(c.status)}">${c.status}</span></td>
                    <td style="text-align: right;">
                      <button class="btn btn-outline btn-sm btn-open-detail" data-id="${c.id}">
                        View Timeline →
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="complaints-card-grid">
            ${list.map(c => `
              <div class="complaint-card">
                <div>
                  <div class="complaint-card-header">
                    <span class="complaint-id">${c.id}</span>
                    <span class="badge ${getStatusBadgeClass(c.status)}">${c.status}</span>
                  </div>
                  <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.5rem;">${escapeHTML(c.title)}</h3>
                  <p style="font-size: 0.8125rem; color: var(--text-muted); margin-bottom: 0.875rem; line-height: 1.4;">
                    ${escapeHTML(truncateText(c.description, 100))}
                  </p>
                </div>
                <div>
                  <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 0.75rem; border-top: 1px solid var(--border-color); margin-bottom: 0.75rem; font-size: 0.775rem; color: var(--text-muted);">
                    <span>${getCategoryIcon(c.category)} ${c.category}</span>
                    <span class="badge ${getPriorityBadgeClass(c.priority)}">${c.priority}</span>
                  </div>
                  <button class="btn btn-primary btn-sm btn-open-detail" data-id="${c.id}" style="width: 100%;">
                    View Ticket & Comments →
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `)}

      </div>
    `;

    // Event listeners
    document.getElementById('track-btn-new')?.addEventListener('click', () => navigateTo('submit'));
    document.getElementById('btn-clear-filters')?.addEventListener('click', () => {
      search = ''; category = 'All'; status = 'All'; priority = 'All';
      updateList();
    });

    document.getElementById('track-search')?.addEventListener('input', (e) => {
      search = e.target.value;
      updateList();
    });

    document.getElementById('track-cat-filter')?.addEventListener('change', (e) => {
      category = e.target.value;
      updateList();
    });

    document.getElementById('track-status-filter')?.addEventListener('change', (e) => {
      status = e.target.value;
      updateList();
    });

    document.getElementById('track-priority-filter')?.addEventListener('change', (e) => {
      priority = e.target.value;
      updateList();
    });

    document.getElementById('track-sort-by')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      updateList();
    });

    document.getElementById('view-toggle-table')?.addEventListener('click', () => {
      viewMode = 'table';
      updateList();
    });

    document.getElementById('view-toggle-grid')?.addEventListener('click', () => {
      viewMode = 'grid';
      updateList();
    });

    container.querySelectorAll('.btn-open-detail').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        showComplaintDetailsModal(id);
      });
    });
  }

  updateList();
}

/**
 * Open Complaint Details Modal with Timeline & Discussion Feed
 */
export function showComplaintDetailsModal(ticketId) {
  const complaint = store.getComplaintById(ticketId);
  if (!complaint) return;

  function renderModalContent() {
    const timelineHTML = renderTimeline(complaint);

    return `
      <div>
        
        <!-- Header Metadata -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color); flex-wrap: wrap;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.35rem;">
              <span class="complaint-id" style="font-size: 0.85rem;">${complaint.id}</span>
              <span class="badge ${getStatusBadgeClass(complaint.status)}">${complaint.status}</span>
              <span class="badge ${getPriorityBadgeClass(complaint.priority)}">${complaint.priority} Priority</span>
            </div>
            <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-main); line-height: 1.3;">
              ${escapeHTML(complaint.title)}
            </h2>
          </div>

          <button class="btn btn-secondary btn-sm" id="modal-receipt-btn">
            🖨️ Receipt
          </button>
        </div>

        <!-- Visual Progress Timeline -->
        ${timelineHTML}

        <!-- Information Grid -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem; background: var(--bg-surface-secondary); padding: 1rem; border-radius: var(--radius-md); font-size: 0.85rem;">
          <div>
            <strong style="color: var(--text-muted); display: block; font-size: 0.75rem; text-transform: uppercase;">Submitted By</strong>
            ${escapeHTML(complaint.studentName)} (${escapeHTML(complaint.department)})
          </div>
          <div>
            <strong style="color: var(--text-muted); display: block; font-size: 0.75rem; text-transform: uppercase;">Location / Room</strong>
            📍 ${escapeHTML(complaint.location || 'N/A')}
          </div>
          <div>
            <strong style="color: var(--text-muted); display: block; font-size: 0.75rem; text-transform: uppercase;">Category</strong>
            ${getCategoryIcon(complaint.category)} ${complaint.category}
          </div>
          <div>
            <strong style="color: var(--text-muted); display: block; font-size: 0.75rem; text-transform: uppercase;">Assigned Administrative Officer</strong>
            ⚙️ ${escapeHTML(complaint.assignedAdmin || 'Unassigned')}
          </div>
        </div>

        <!-- Full Description -->
        <div style="margin-bottom: 1.25rem;">
          <h4 style="font-size: 0.875rem; font-weight: 700; margin-bottom: 0.5rem;">Detailed Description</h4>
          <p style="font-size: 0.875rem; color: var(--text-main); background: #ffffff; padding: 0.875rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); line-height: 1.5; white-space: pre-line;">
            ${escapeHTML(complaint.description)}
          </p>
        </div>

        <!-- Attachment Preview if available -->
        ${complaint.attachment ? `
          <div style="margin-bottom: 1.25rem;">
            <h4 style="font-size: 0.875rem; font-weight: 700; margin-bottom: 0.5rem;">Attached Proof File</h4>
            <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-md);">
              <img src="${complaint.attachment.preview || 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=400&q=80'}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;" />
              <div>
                <div style="font-weight: 600; font-size: 0.85rem;">${escapeHTML(complaint.attachment.name)}</div>
                <a href="${complaint.attachment.preview || '#'}" target="_blank" style="font-size: 0.75rem; font-weight: 600;">View Full Attachment ↗</a>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Official Administrative Remarks -->
        ${complaint.remarks ? `
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.25rem;">
            <h4 style="font-size: 0.875rem; font-weight: 700; color: #166534; margin-bottom: 0.35rem;">💬 Official Admin Remark</h4>
            <p style="font-size: 0.85rem; color: #14532d; line-height: 1.4;">
              "${escapeHTML(complaint.remarks)}"
            </p>
          </div>
        ` : ''}

        <!-- Discussion & Updates Feed -->
        <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-color);">
          <h4 style="font-size: 0.875rem; font-weight: 700; margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
            💬 Communication Feed (${complaint.comments ? complaint.comments.length : 0})
          </h4>

          <div class="comment-feed" id="modal-comments-list">
            ${(!complaint.comments || complaint.comments.length === 0) ? `
              <div style="font-size: 0.8125rem; color: var(--text-muted); text-align: center; padding: 1rem;">
                No comments or follow-up notes posted yet.
              </div>
            ` : complaint.comments.map(c => `
              <div class="comment-item">
                <div class="comment-avatar ${c.role === 'admin' ? 'admin' : ''}">
                  ${c.role === 'admin' ? '⚙️' : '🎓'}
                </div>
                <div class="comment-bubble">
                  <div class="comment-header">
                    <span class="comment-author">${escapeHTML(c.sender)} (${c.role.toUpperCase()})</span>
                    <span class="comment-time">${formatDate(c.timestamp)}</span>
                  </div>
                  <div class="comment-text">${escapeHTML(c.text)}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Add Comment Input Box -->
          <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
            <input type="text" id="modal-inp-comment" class="form-control" placeholder="Type a follow-up note or inquiry..." />
            <button class="btn btn-primary btn-sm" id="modal-btn-send-comment">Send</button>
          </div>
        </div>

      </div>
    `;
  }

  modal.open({
    title: `Ticket Details: ${complaint.id}`,
    content: renderModalContent(),
    width: '720px'
  });

  // Modal event listeners
  document.getElementById('modal-receipt-btn')?.addEventListener('click', () => downloadReceipt(complaint));

  document.getElementById('modal-btn-send-comment')?.addEventListener('click', () => {
    const inp = document.getElementById('modal-inp-comment');
    const text = inp?.value.trim();
    if (text) {
      store.addComment(complaint.id, text);
      toast.success('Comment Added', 'Your follow-up note has been posted.');
      inp.value = '';
      showComplaintDetailsModal(complaint.id);
    }
  });
}

/**
 * AI Helper: Generate polished formal academic description
 */
function generateAiPolishedDescription(rawText, titleText, locText) {
  const cleanRaw = rawText.replace(/\.+$/, '');
  const lower = rawText.toLowerCase();

  if (lower.includes('fan') || lower.includes('ac') || lower.includes('light') || lower.includes('projector') || lower.includes('bench')) {
    return `The ${cleanRaw.toLowerCase()} in ${locText} has not been functioning properly, which is causing disruption and discomfort during daily lectures. We request campus maintenance to inspect and repair the unit at the earliest.`;
  }

  if (lower.includes('wifi') || lower.includes('internet') || lower.includes('network') || lower.includes('lab')) {
    return `The wireless network signal in ${locText} is experiencing frequent drops and slow connectivity (${cleanRaw}). This issue is hindering access to online academic resources and practical programming labs.`;
  }

  return `Regarding "${titleText}" at ${locText}: ${cleanRaw}. This issue requires administrative review and technical intervention to restore normal campus operations.`;
}

/**
 * AI Helper: Auto-detect Category and Priority
 */
function predictCategoryAndPriority(text) {
  const q = text.toLowerCase();

  if (q.includes('wifi') || q.includes('internet') || q.includes('network') || q.includes('router') || q.includes('signal')) {
    return {
      categoryId: 'Internet',
      categoryLabel: 'Wi-Fi & Network Access',
      priority: 'High',
      reason: 'Network outage affects digital learning and online exam access.'
    };
  }

  if (q.includes('fan') || q.includes('ac') || q.includes('air conditioner') || q.includes('projector') || q.includes('bench') || q.includes('desk') || q.includes('classroom')) {
    return {
      categoryId: 'Classroom',
      categoryLabel: 'Classroom Amenities',
      priority: q.includes('ac') || q.includes('projector') ? 'High' : 'Medium',
      reason: 'Physical classroom condition impacts lecture environment.'
    };
  }

  if (q.includes('bus') || q.includes('shuttle') || q.includes('transport') || q.includes('metro')) {
    return {
      categoryId: 'Transportation',
      categoryLabel: 'Campus Bus & Transport',
      priority: 'Medium',
      reason: 'Transport delay impacts student arrival for morning lectures.'
    };
  }

  if (q.includes('hostel') || q.includes('water') || q.includes('room') || q.includes('bed')) {
    return {
      categoryId: 'Hostel',
      categoryLabel: 'Hostel & Accommodation',
      priority: q.includes('water') ? 'High' : 'Medium',
      reason: 'Essential resident amenity required for student living.'
    };
  }

  if (q.includes('food') || q.includes('canteen') || q.includes('lunch') || q.includes('hygiene')) {
    return {
      categoryId: 'Canteen',
      categoryLabel: 'Canteen & Dining Hygiene',
      priority: 'High',
      reason: 'Food safety and dining service standards directly affect student health.'
    };
  }

  return {
    categoryId: 'Infrastructure',
    categoryLabel: 'Infrastructure & Buildings',
    priority: 'Medium',
    reason: 'General campus facility maintenance request.'
  };
}
