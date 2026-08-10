/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Auth & Landing View Render
   ========================================== */

import { store } from '../store.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';

export function renderAuthView(container) {
  let activeTab = 'student';

  function updateDOM() {
    container.innerHTML = `
      <div class="fullscreen-container">
        <div style="width: 100%; max-width: 950px; display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; align-items: center;" class="auth-grid-responsive">
          
          <!-- Left Hero Branding Column -->
          <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div style="display: inline-flex; align-items: center; gap: 0.5rem; background: var(--primary-100); color: var(--primary-800); padding: 0.4rem 0.9rem; border-radius: var(--radius-full); font-size: 0.8rem; font-weight: 700; width: fit-content; border: 1px solid var(--primary-200);">
              🎓 University Academic Voice Platform
            </div>
            
            <h1 style="font-size: 2.35rem; font-weight: 800; color: var(--text-main); line-height: 1.2; letter-spacing: -0.02em;">
              Smart Student Complaint Management System
            </h1>
            
            <p style="color: var(--text-muted); font-size: 0.95rem; line-height: 1.6;">
              A centralized digital resolution platform empowering students to submit, track, and resolve campus issues transparently with instant AI writing support and real-time status updates.
            </p>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 0.5rem;">
              <div style="background: #ffffff; padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; align-items: center; gap: 0.75rem; box-shadow: var(--shadow-xs);">
                <span style="font-size: 1.5rem;">🤖</span>
                <div>
                  <div style="font-weight: 700; font-size: 0.875rem;">AI Assistance</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">Smart complaint writer & chatbot</div>
                </div>
              </div>
              <div style="background: #ffffff; padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; align-items: center; gap: 0.75rem; box-shadow: var(--shadow-xs);">
                <span style="font-size: 1.5rem;">⚡</span>
                <div>
                  <div style="font-weight: 700; font-size: 0.875rem;">Live Timeline</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">Real-time status tracking</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Login Form Card -->
          <div class="card" style="padding: 2.25rem; box-shadow: var(--shadow-xl); border: 1px solid var(--border-color); background: #ffffff;">
            
            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.25rem;">
              <div style="width: 44px; height: 44px; background: linear-gradient(135deg, #1e3a8a, #2563eb); color: #fff; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 1.4rem;">
                🎓
              </div>
              <div>
                <h2 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main);">Smart Student Complaint Management System</h2>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Secure Campus Login Portal</div>
              </div>
            </div>

            <!-- Auth Tab Switcher -->
            <div style="display: flex; background: var(--bg-surface-secondary); padding: 0.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem;">
              <button type="button" class="btn ${activeTab === 'student' ? 'btn-primary' : 'btn-secondary'}" id="tab-student" style="flex: 1; border-radius: var(--radius-sm); font-size: 0.85rem;">
                🎓 Student Sign In
              </button>
              <button type="button" class="btn ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'}" id="tab-admin" style="flex: 1; border-radius: var(--radius-sm); font-size: 0.85rem;">
                ⚙️ Admin Sign In
              </button>
            </div>

            <form id="login-form" novalidate>
              ${activeTab === 'student' ? `
                <div class="form-group">
                  <label class="form-label" for="auth-name">Your Full Name <span class="required">*</span></label>
                  <input type="text" id="auth-name" class="form-control" placeholder="e.g. Rahul, Priya, or Alex Rivera" required />
                  <div class="form-error" id="auth-name-error" style="display:none;"></div>
                </div>
              ` : ''}

              <div class="form-group">
                <label class="form-label" for="auth-email">
                  ${activeTab === 'student' ? 'University Email / Student Roll No' : 'Admin Official Email'} <span class="required">*</span>
                </label>
                <input type="text" id="auth-email" class="form-control" 
                       placeholder="${activeTab === 'student' ? 'e.g. rahul@university.edu or 2023-CS-042' : 'e.g. s.jenkins@university.edu'}" required />
                <div class="form-error" id="auth-email-error" style="display:none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="auth-password">Password <span class="required">*</span></label>
                <input type="password" id="auth-password" class="form-control" placeholder="••••••••" required />
                <div class="form-error" id="auth-password-error" style="display:none;"></div>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; font-size: 0.8125rem;">
                <label style="display: flex; align-items: center; gap: 0.4rem; cursor: pointer; color: var(--text-muted);">
                  <input type="checkbox" id="auth-remember" checked style="cursor: pointer;" />
                  Remember my session
                </label>
                <a href="#" id="auth-forgot-pass" style="color: var(--primary-accent); font-weight: 600;">Forgot password?</a>
              </div>

              <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.8rem; font-size: 0.95rem; font-weight: 700; border-radius: var(--radius-md);">
                Sign In to Dashboard →
              </button>
            </form>

            <!-- Quick Demo Access Section -->
            <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px dashed var(--border-color);">
              <span style="font-size: 0.725rem; color: var(--text-muted); display: block; margin-bottom: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; text-align: center;">
                — Quick Presentation Demo Access —
              </span>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                <button type="button" class="btn btn-outline btn-sm demo-user-btn" data-name="Rahul" data-email="rahul@university.edu" style="font-size: 0.775rem;">
                  ⚡ Login as Rahul
                </button>
                <button type="button" class="btn btn-outline btn-sm demo-user-btn" data-name="Priya" data-email="priya@university.edu" style="font-size: 0.775rem;">
                  ⚡ Login as Priya
                </button>
                <button type="button" class="btn btn-outline btn-sm demo-user-btn" data-name="Alex Rivera" data-email="alex.rivera@university.edu" style="font-size: 0.775rem;">
                  ⚡ Login as Alex
                </button>
                <button type="button" class="btn btn-outline btn-sm demo-admin-btn" style="font-size: 0.775rem; color: #d97706; border-color: #fcd34d;">
                  ⚙️ Login as Admin
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>

      <style>
        @media (max-width: 820px) {
          .auth-grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      </style>
    `;

    // Attach listeners
    document.getElementById('tab-student')?.addEventListener('click', () => {
      activeTab = 'student';
      updateDOM();
    });

    document.getElementById('tab-admin')?.addEventListener('click', () => {
      activeTab = 'admin';
      updateDOM();
    });

    // Forgot password handler
    document.getElementById('auth-forgot-pass')?.addEventListener('click', (e) => {
      e.preventDefault();
      modal.open({
        title: '🔐 Forgot Password Assistant',
        content: `
          <div style="padding: 1rem 0;">
            <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">
              Enter your University Roll Number or Email below to receive a password reset link from campus IT support:
            </p>
            <input type="text" id="reset-input-email" class="form-control" placeholder="e.g. student@university.edu" />
          </div>
        `,
        footerButtons: [
          {
            id: 'btn-reset-submit',
            label: 'Send Reset Link',
            class: 'btn-primary',
            onClick: (_, m) => {
              const val = document.getElementById('reset-input-email')?.value.trim();
              if (val) {
                toast.success('Reset Link Sent', `Password reset instructions sent to ${val}`);
                m.close();
              } else {
                toast.error('Required', 'Please enter your email or roll number.');
              }
            }
          }
        ]
      });
    });

    // Demo user buttons
    container.querySelectorAll('.demo-user-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const name = e.currentTarget.getAttribute('data-name');
        const email = e.currentTarget.getAttribute('data-email');
        store.login('student', { name, email });
        toast.success('Logged In Successfully', `Welcome back, ${name}!`);
      });
    });

    container.querySelector('.demo-admin-btn')?.addEventListener('click', () => {
      store.login('admin');
      toast.success('Admin Logged In', 'Welcome, Dr. Sarah Jenkins');
    });

    // Form submit validation & login
    document.getElementById('login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('auth-name')?.value.trim();
      const emailInput = document.getElementById('auth-email')?.value.trim();
      const passwordInput = document.getElementById('auth-password')?.value.trim();

      const nameError = document.getElementById('auth-name-error');
      const emailError = document.getElementById('auth-email-error');
      const passError = document.getElementById('auth-password-error');

      if (nameError) nameError.style.display = 'none';
      if (emailError) emailError.style.display = 'none';
      if (passError) passError.style.display = 'none';

      let valid = true;

      if (activeTab === 'student' && (!nameInput || nameInput.length < 2)) {
        if (nameError) {
          nameError.textContent = 'Please enter your full name (minimum 2 characters).';
          nameError.style.display = 'flex';
        }
        valid = false;
      }

      if (!emailInput) {
        if (emailError) {
          emailError.textContent = activeTab === 'student' ? 'Please enter your email or roll number.' : 'Please enter your admin email.';
          emailError.style.display = 'flex';
        }
        valid = false;
      }

      if (!passwordInput || passwordInput.length < 4) {
        if (passError) {
          passError.textContent = 'Password must be at least 4 characters long.';
          passError.style.display = 'flex';
        }
        valid = false;
      }

      if (!valid) {
        toast.error('Login Failed', 'Please fix the errors in the login form.');
        return;
      }

      if (activeTab === 'student') {
        const loggedUser = store.login('student', {
          name: nameInput,
          email: emailInput.includes('@') ? emailInput : `${nameInput.toLowerCase().replace(/[^a-z0-9]/g, '')}@university.edu`,
          rollNo: emailInput
        });
        toast.success('Logged In Successfully', `Welcome, ${loggedUser.name}!`);
      } else {
        store.login('admin', { email: emailInput });
        toast.success('Admin Authenticated', 'Authorized into Administrative Console.');
      }
    });
  }

  updateDOM();
}
