/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Modal Dialog Controller
   ========================================== */

class ModalController {
  constructor() {
    this.activeModal = null;
  }

  open({ title, content, footerButtons = [], width = '650px' }) {
    this.close();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.id = 'active-app-modal';

    backdrop.innerHTML = `
      <div class="modal-dialog" style="max-width: ${width};">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" id="modal-close-btn" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        ${footerButtons.length ? `
          <div class="modal-footer">
            ${footerButtons.map(btn => `
              <button type="button" class="btn ${btn.class || 'btn-secondary'}" id="${btn.id}">${btn.label}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;

    document.body.appendChild(backdrop);
    this.activeModal = backdrop;

    // Trigger reflow for transition
    setTimeout(() => backdrop.classList.add('show'), 10);

    // Event listener for close buttons
    const closeBtn = backdrop.querySelector('#modal-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this.close();
    });

    // Attach footer button listeners
    footerButtons.forEach(btn => {
      if (btn.onClick) {
        const el = backdrop.querySelector(`#${btn.id}`);
        if (el) el.addEventListener('click', (e) => btn.onClick(e, this));
      }
    });

    return backdrop;
  }

  close() {
    const existing = document.getElementById('active-app-modal');
    if (existing) {
      existing.classList.remove('show');
      setTimeout(() => {
        if (existing.parentNode) {
          existing.parentNode.removeChild(existing);
        }
      }, 250);
    }
    this.activeModal = null;
  }
}

export const modal = new ModalController();
