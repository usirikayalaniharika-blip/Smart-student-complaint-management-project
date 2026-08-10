/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Main Application Router & Lifecycle Coordinator
   ========================================== */

import { store } from './store.js';
import { toast } from './components/toast.js';
import { renderAuthView } from './views/authView.js';
import { renderStudentDashboard, renderSubmitForm, renderMyComplaintsView } from './views/studentView.js';
import { renderAiAssistantView } from './views/aiAssistantView.js';
import { renderProfileView } from './views/profileView.js';
import { renderAdminDashboard } from './views/adminView.js';

class App {
  constructor() {
    this.currentView = 'dashboard'; // 'dashboard', 'submit', 'my-complaints', 'ai-assistant', 'profile', 'admin-dashboard'
    this.appContainer = null;
    this.init();
  }

  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.appContainer = document.getElementById('app-dynamic-view');
      this.setupHeaderAndSidebar();
      
      // Subscribe to store updates
      store.subscribe(() => {
        this.updateHeaderUI();
        this.renderCurrentView();
      });

      this.updateHeaderUI();
      this.renderCurrentView();
    });
  }

  setupHeaderAndSidebar() {
    // Brand link returns to home dashboard
    document.getElementById('brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.navigateTo('dashboard');
    });

    // Mobile nav toggle
    const toggleBtn = document.getElementById('mobile-nav-toggle');
    const sidebar = document.getElementById('app-sidebar');
    toggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('mobile-open');
    });

    // Header Quick Nav buttons
    document.querySelectorAll('.hdr-nav-btn[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.currentTarget.getAttribute('data-view');
        this.navigateTo(view);
      });
    });

    // Reset Demo Data footer action
    document.getElementById('btn-reset-demo-data')?.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset all data back to original benchmark demo state?')) {
        store.resetDemoData();
        toast.success('Demo Data Restored', 'Benchmark dataset successfully reset.');
      }
    });

    // Notification bell icon
    document.getElementById('btn-notification-bell')?.addEventListener('click', () => {
      const stats = store.getStats();
      const user = store.getState().currentUser;
      toast.info(
        'Notifications Summary', 
        user?.role === 'admin' 
          ? `System total: ${stats.pending} pending tickets requiring admin triage.`
          : `Active tickets: ${stats.pending} pending review, ${stats.inProgress} in-progress updates.`
      );
    });
  }

  updateHeaderUI() {
    const user = store.getState().currentUser;
    const stats = store.getStats();

    const userProfileContainer = document.getElementById('header-user-profile');
    const sidebar = document.getElementById('app-sidebar');
    const bellBadge = document.getElementById('header-bell-badge');
    const bellBtn = document.getElementById('btn-notification-bell');
    const quickNav = document.getElementById('header-quick-nav');

    if (!user) {
      if (userProfileContainer) userProfileContainer.style.display = 'none';
      if (sidebar) sidebar.style.display = 'none';
      if (bellBtn) bellBtn.style.display = 'none';
      if (quickNav) quickNav.style.display = 'none';
      return;
    }

    if (sidebar) sidebar.style.display = 'flex';
    if (bellBtn) bellBtn.style.display = 'flex';
    if (quickNav && user.role === 'student') quickNav.style.display = 'flex';

    if (bellBadge) {
      const activeCount = stats.pending + stats.inProgress;
      bellBadge.textContent = activeCount;
      bellBadge.style.display = activeCount > 0 ? 'flex' : 'none';
    }

    if (userProfileContainer) {
      userProfileContainer.style.display = 'flex';
      userProfileContainer.innerHTML = `
        <div class="user-profile-chip" id="hdr-user-chip" style="cursor: pointer;" title="View Profile">
          <div class="user-avatar-circle ${user.role === 'admin' ? 'admin-avatar' : ''}">
            ${user.avatar || (user.name ? user.name.substring(0, 2).toUpperCase() : 'ST')}
          </div>
          <div class="user-info-meta">
            <span class="user-display-name">${user.name}</span>
            <span class="user-display-role">${user.role === 'admin' ? '⚙️ Admin' : '🎓 Student'}</span>
          </div>
        </div>
        <button class="logout-btn" id="btn-logout-inline">Logout</button>
      `;

      document.getElementById('hdr-user-chip')?.addEventListener('click', () => {
        if (user.role === 'student') this.navigateTo('profile');
      });

      document.getElementById('btn-logout-inline')?.addEventListener('click', () => {
        store.logout();
        toast.info('Logged Out', 'You have been signed out.');
      });
    }

    // Update active header quick nav links
    document.querySelectorAll('.hdr-nav-btn[data-view]').forEach(btn => {
      const v = btn.getAttribute('data-view');
      if (v === this.currentView) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update active state of sidebar links based on role
    this.updateSidebarNavLinks(user.role);
  }

  updateSidebarNavLinks(role) {
    const sidebarNav = document.getElementById('sidebar-menu-list');
    if (!sidebarNav) return;

    if (role === 'admin') {
      sidebarNav.innerHTML = `
        <li class="sidebar-section-label">Administrative Management</li>
        <li>
          <a class="nav-link ${this.currentView === 'admin-dashboard' || this.currentView === 'dashboard' ? 'active' : ''}" data-view="admin-dashboard">
            <span class="nav-icon">📊</span> Admin Console & Triage
          </a>
        </li>
      `;
    } else {
      sidebarNav.innerHTML = `
        <li class="sidebar-section-label">Student Portal</li>
        <li>
          <a class="nav-link ${this.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
            <span class="nav-icon">🏠</span> Overview Dashboard
          </a>
        </li>
        <li>
          <a class="nav-link ${this.currentView === 'submit' ? 'active' : ''}" data-view="submit">
            <span class="nav-icon">➕</span> File New Complaint
          </a>
        </li>
        <li>
          <a class="nav-link ${this.currentView === 'my-complaints' ? 'active' : ''}" data-view="my-complaints">
            <span class="nav-icon">📋</span> My Complaint Tickets
          </a>
        </li>
        <li>
          <a class="nav-link ${this.currentView === 'ai-assistant' ? 'active' : ''}" data-view="ai-assistant">
            <span class="nav-icon">🤖</span> Student AI Assistant
          </a>
        </li>
        <li>
          <a class="nav-link ${this.currentView === 'profile' ? 'active' : ''}" data-view="profile">
            <span class="nav-icon">👤</span> My Student Profile
          </a>
        </li>
      `;
    }

    // Re-attach sidebar view click listeners
    sidebarNav.querySelectorAll('.nav-link[data-view]').forEach(link => {
      link.addEventListener('click', (e) => {
        const view = e.currentTarget.getAttribute('data-view');
        document.getElementById('app-sidebar')?.classList.remove('mobile-open');
        this.navigateTo(view);
      });
    });
  }

  navigateTo(viewName) {
    this.currentView = viewName;
    this.renderCurrentView();
    window.scrollTo(0, 0);
  }

  renderCurrentView() {
    if (!this.appContainer) return;

    const user = store.getState().currentUser;

    if (!user) {
      renderAuthView(this.appContainer);
      return;
    }

    // Admin routing override
    if (user.role === 'admin') {
      renderAdminDashboard(this.appContainer, (v) => this.navigateTo(v));
      return;
    }

    // Student View Routing
    switch (this.currentView) {
      case 'submit':
        renderSubmitForm(this.appContainer, (v) => this.navigateTo(v));
        break;
      case 'my-complaints':
        renderMyComplaintsView(this.appContainer, (v) => this.navigateTo(v));
        break;
      case 'ai-assistant':
        renderAiAssistantView(this.appContainer, (v) => this.navigateTo(v));
        break;
      case 'profile':
        renderProfileView(this.appContainer, (v) => this.navigateTo(v));
        break;
      case 'dashboard':
      default:
        renderStudentDashboard(this.appContainer, (v) => this.navigateTo(v));
        break;
    }
  }
}

export const app = new App();
