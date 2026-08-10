/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   State Store & LocalStorage Persistence Manager
   ========================================== */

import { DEFAULT_USERS, INITIAL_COMPLAINTS } from './data/mockData.js';

const STORAGE_KEYS = {
  COMPLAINTS: 'smart_complaints_db_v1',
  CURRENT_USER: 'smart_complaints_user_v1'
};

class Store {
  constructor() {
    this.subscribers = [];
    this.init();
  }

  init() {
    // Load complaints from localStorage or seed initial mock data
    const savedComplaints = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    if (savedComplaints) {
      try {
        this.complaints = JSON.parse(savedComplaints);
      } catch (e) {
        console.error('Error parsing stored complaints. Resetting to defaults.', e);
        this.complaints = [...INITIAL_COMPLAINTS];
        this.saveComplaints();
      }
    } else {
      this.complaints = [...INITIAL_COMPLAINTS];
      this.saveComplaints();
    }

    // Load active session user or default to student
    const savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
      } catch (e) {
        this.currentUser = DEFAULT_USERS.student;
      }
    } else {
      this.currentUser = DEFAULT_USERS.student; // Default logged-in user
      this.saveUser();
    }
  }

  saveComplaints() {
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(this.complaints));
    this.notify();
  }

  saveUser() {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(this.currentUser));
    this.notify();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  notify() {
    this.subscribers.forEach(cb => cb(this.getState()));
  }

  getState() {
    return {
      currentUser: this.currentUser,
      complaints: [...this.complaints]
    };
  }

  // --- Auth Actions ---
  login(role, customData = {}) {
    if (role === 'admin') {
      this.currentUser = {
        ...DEFAULT_USERS.admin,
        ...customData
      };
    } else {
      const rawName = customData.name ? customData.name.trim() : 'Alex Rivera';
      const cleanSlug = rawName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const initials = rawName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST';
      const studentId = customData.id || `STU-2026-${cleanSlug.substring(0, 4).toUpperCase() || '042'}`;
      const email = customData.email || `${cleanSlug}@university.edu`;

      this.currentUser = {
        id: studentId,
        name: rawName,
        email: email,
        role: 'student',
        department: customData.department || 'Computer Science & Engineering',
        year: customData.year || '3rd Year (Semester VI)',
        rollNo: customData.rollNo || `2023-${cleanSlug.substring(0, 3).toUpperCase() || 'CS'}-042`,
        phone: customData.phone || '+1 (555) 234-5678',
        avatar: initials
      };

      // Seed initial sample complaint if the dynamic student has no complaints yet
      const existingUserComplaints = this.complaints.filter(
        c => c.studentId === this.currentUser.id || 
             c.email.toLowerCase() === this.currentUser.email.toLowerCase() ||
             c.studentName.toLowerCase() === this.currentUser.name.toLowerCase()
      );

      if (existingUserComplaints.length === 0) {
        this.complaints.unshift({
          id: `CMP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          studentId: this.currentUser.id,
          studentName: this.currentUser.name,
          department: this.currentUser.department,
          year: this.currentUser.year,
          email: this.currentUser.email,
          category: 'Classroom',
          priority: 'Medium',
          title: `Projector Connectivity Issue in ${this.currentUser.department.split(' ')[0]} Lab`,
          description: `HDMI display adapter in Classroom 204 keeps flickering during lectures. Requires technical check.`,
          location: `Academic Block B, Room 204`,
          isConfidential: false,
          status: 'In Progress',
          assignedAdmin: 'IT Support Service',
          createdDate: new Date(Date.now() - 86400000).toISOString(),
          updatedDate: new Date().toISOString(),
          remarks: 'Technician dispatched to inspect HDMI cabling.',
          resolutionDetails: '',
          rating: null,
          attachment: null,
          comments: [
            { sender: this.currentUser.name, role: 'student', text: 'Issue persists during morning lectures.', timestamp: new Date(Date.now() - 40000000).toISOString() }
          ]
        });
        this.saveComplaints();
      }
    }
    this.saveUser();
    return this.currentUser;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    this.notify();
  }

  // --- Complaint Actions ---
  addComplaint(data) {
    const newComplaint = {
      id: data.id,
      studentId: this.currentUser?.id || 'STU-2026-042',
      studentName: data.isConfidential ? 'Anonymous Student' : (this.currentUser?.name || data.studentName || 'Student'),
      department: data.department || this.currentUser?.department || 'General',
      year: data.year || this.currentUser?.year || '3rd Year',
      email: this.currentUser?.email || data.email || 'student@university.edu',
      category: data.category,
      priority: data.priority || 'Medium',
      title: data.title,
      description: data.description,
      location: data.location || '',
      isConfidential: !!data.isConfidential,
      status: 'Pending',
      assignedAdmin: 'Unassigned (Pending Triage)',
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
      remarks: '',
      resolutionDetails: '',
      rating: null,
      attachment: data.attachment || null,
      comments: []
    };

    this.complaints.unshift(newComplaint);
    this.saveComplaints();
    return newComplaint;
  }

  getComplaintById(id) {
    return this.complaints.find(c => c.id === id);
  }

  updateComplaintStatus(id, { status, remarks, assignedAdmin, resolutionDetails }) {
    const item = this.getComplaintById(id);
    if (!item) return null;

    if (status) item.status = status;
    if (remarks !== undefined) item.remarks = remarks;
    if (assignedAdmin) item.assignedAdmin = assignedAdmin;
    if (resolutionDetails !== undefined) item.resolutionDetails = resolutionDetails;
    
    item.updatedDate = new Date().toISOString();

    // Auto-add system log comment
    item.comments.push({
      sender: this.currentUser?.name || 'System Admin',
      role: 'admin',
      text: `Status updated to "${status}". ${remarks ? 'Remark: ' + remarks : ''}`,
      timestamp: new Date().toISOString()
    });

    this.saveComplaints();
    return item;
  }

  updateComplaintPriority(id, priority) {
    const item = this.getComplaintById(id);
    if (!item) return null;
    item.priority = priority;
    item.updatedDate = new Date().toISOString();
    this.saveComplaints();
    return item;
  }

  addComment(id, text) {
    const item = this.getComplaintById(id);
    if (!item) return null;

    const newComment = {
      sender: this.currentUser?.name || 'User',
      role: this.currentUser?.role || 'student',
      text: text,
      timestamp: new Date().toISOString()
    };

    item.comments.push(newComment);
    item.updatedDate = new Date().toISOString();
    this.saveComplaints();
    return item;
  }

  rateResolution(id, ratingStars) {
    const item = this.getComplaintById(id);
    if (!item) return null;
    item.rating = ratingStars;
    this.saveComplaints();
    return item;
  }

  // --- Filtering & Sorting ---
  getFilteredComplaints({ search = '', category = 'All', status = 'All', priority = 'All', sortBy = 'newest' }) {
    let list = [...this.complaints];

    // Strictly scope student view to logged-in student's complaints
    if (this.currentUser && this.currentUser.role === 'student') {
      const uName = this.currentUser.name.toLowerCase();
      const uEmail = this.currentUser.email.toLowerCase();
      const uId = this.currentUser.id;

      list = list.filter(c => 
        c.studentId === uId || 
        (c.email && c.email.toLowerCase() === uEmail) || 
        (c.studentName && c.studentName.toLowerCase() === uName)
      );
    }

    // Search query filter
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.location && c.location.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (category !== 'All') {
      list = list.filter(c => c.category === category);
    }

    // Status filter
    if (status !== 'All') {
      list = list.filter(c => c.status === status);
    }

    // Priority filter
    if (priority !== 'All') {
      list = list.filter(c => c.priority === priority);
    }

    // Sort order
    list.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdDate) - new Date(a.createdDate);
      if (sortBy === 'oldest') return new Date(a.createdDate) - new Date(b.createdDate);
      if (sortBy === 'priority') {
        const pMap = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
        return (pMap[b.priority] || 0) - (pMap[a.priority] || 0);
      }
      return 0;
    });

    return list;
  }

  // --- Stats & Metrics ---
  getStats() {
    let list = [...this.complaints];
    if (this.currentUser && this.currentUser.role === 'student') {
      const uName = this.currentUser.name.toLowerCase();
      const uEmail = this.currentUser.email.toLowerCase();
      const uId = this.currentUser.id;

      list = list.filter(c => 
        c.studentId === uId || 
        (c.email && c.email.toLowerCase() === uEmail) || 
        (c.studentName && c.studentName.toLowerCase() === uName)
      );
    }

    const total = list.length;
    const pending = list.filter(c => c.status === 'Pending').length;
    const inProgress = list.filter(c => c.status === 'In Progress').length;
    const resolved = list.filter(c => c.status === 'Resolved').length;
    const rejected = list.filter(c => c.status === 'Rejected').length;
    const urgent = list.filter(c => c.priority === 'Urgent' || c.priority === 'High').length;

    return { total, pending, inProgress, resolved, rejected, urgent };
  }

  // --- Reset Benchmark Data ---
  resetDemoData() {
    this.complaints = [...INITIAL_COMPLAINTS];
    this.currentUser = DEFAULT_USERS.student;
    this.saveComplaints();
    this.saveUser();
  }
}

export const store = new Store();

