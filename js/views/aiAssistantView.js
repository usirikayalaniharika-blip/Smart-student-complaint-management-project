/* ==========================================
   SMART STUDENT COMPLAINT MANAGEMENT SYSTEM
   Student AI Assistant View Module
   ========================================== */

import { store } from '../store.js';
import { toast } from '../components/toast.js';
import { escapeHTML } from '../utils.js';
import { COMPLAINT_CATEGORIES } from '../data/mockData.js';

let chatHistory = [
  {
    sender: 'ai',
    text: `Hello! I am your **EduResolve AI Support Assistant**. 🤖\n\nI'm here to help you navigate the complaint submission process, choose the right category & priority, polish your complaint text, or answer questions about your ticket status. How can I assist you today?`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];

export function renderAiAssistantView(container, navigateTo) {
  const user = store.getState().currentUser;

  function updateChatUI() {
    container.innerHTML = `
      <div style="max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.25rem;">
        
        <!-- AI Assistant Header Card -->
        <div class="card" style="padding: 1.5rem; background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff; border: none; box-shadow: var(--shadow-md);">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <div style="width: 52px; height: 52px; background: rgba(255,255,255,0.15); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; border: 1px solid rgba(255,255,255,0.2);">
                🤖
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <h1 style="font-size: 1.35rem; font-weight: 800; color: #ffffff;">Student AI Assistant</h1>
                  <span style="background: #10b981; color: #ffffff; font-size: 0.65rem; padding: 0.15rem 0.5rem; border-radius: var(--radius-full); font-weight: 700;">ONLINE ⚡</span>
                </div>
                <p style="font-size: 0.85rem; color: #93c5fd; margin-top: 0.2rem;">
                  Smart guidance on complaint writing, category selection, urgency rules, and status tracking.
                </p>
              </div>
            </div>

            <div style="display: flex; gap: 0.5rem;">
              <button class="btn btn-secondary btn-sm" id="btn-clear-chat" style="background: rgba(255,255,255,0.15); color: #ffffff; border: 1px solid rgba(255,255,255,0.25);">
                🗑️ Clear Chat
              </button>
              <button class="btn btn-primary btn-sm" id="btn-ai-submit-ticket" style="background: #ffffff; color: #1e3a8a; font-weight: 700; border: none;">
                ➕ File Complaint Form →
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Suggested Prompt Chips -->
        <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.25rem;" class="prompt-chips-container">
          <button class="prompt-chip-btn" data-prompt="How do I submit a complaint?">
            ❓ How do I submit a complaint?
          </button>
          <button class="prompt-chip-btn" data-prompt="Help me write my complaint description">
            ✨ Help me write my complaint
          </button>
          <button class="prompt-chip-btn" data-prompt="What category should I select for Wi-Fi or lab issues?">
            🏷️ What category to select?
          </button>
          <button class="prompt-chip-btn" data-prompt="What does 'In Progress' status mean?">
            ⏳ What does 'In Progress' mean?
          </button>
          <button class="prompt-chip-btn" data-prompt="How can I track my submitted complaint?">
            🔍 How can I track my complaint?
          </button>
        </div>

        <!-- Chat Container Window -->
        <div class="card" style="padding: 0; display: flex; flex-direction: column; height: 520px; overflow: hidden; border: 1px solid var(--border-color);">
          
          <!-- Message Thread Scroll Container -->
          <div id="ai-chat-thread" style="flex: 1; padding: 1.5rem; overflow-y: auto; display: flex; flex-direction: column; gap: 1rem; background: #f8fafc;">
            ${chatHistory.map(msg => renderChatMessage(msg)).join('')}
          </div>

          <!-- Typing Indicator -->
          <div id="ai-typing-indicator" style="display: none; padding: 0.5rem 1.5rem; background: #f8fafc; font-size: 0.8rem; color: var(--text-muted); align-items: center; gap: 0.5rem;">
            <span>🤖 AI Assistant is typing...</span>
            <div class="typing-dots"><span>.</span><span>.</span><span>.</span></div>
          </div>

          <!-- Input Footer Controls -->
          <div style="padding: 1rem 1.25rem; background: #ffffff; border-top: 1px solid var(--border-color); display: flex; gap: 0.75rem; align-items: center;">
            <input type="text" id="ai-chat-input" class="form-control" placeholder="Ask AI Assistant anything about campus complaints..." style="flex: 1; border-radius: var(--radius-full); padding: 0.75rem 1.25rem;" />
            <button class="btn btn-primary" id="btn-send-chat" style="border-radius: var(--radius-full); padding: 0.75rem 1.5rem; font-weight: 700; display: flex; align-items: center; gap: 0.4rem;">
              Send 🚀
            </button>
          </div>

        </div>

      </div>
    `;

    // Scroll chat thread to bottom
    const threadEl = document.getElementById('ai-chat-thread');
    if (threadEl) threadEl.scrollTop = threadEl.scrollHeight;

    // Attach Handlers
    document.getElementById('btn-ai-submit-ticket')?.addEventListener('click', () => navigateTo('submit'));
    document.getElementById('btn-clear-chat')?.addEventListener('click', () => {
      chatHistory = [
        {
          sender: 'ai',
          text: `Chat history cleared. How can I help you, **${escapeHTML(user.name)}**?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ];
      updateChatUI();
    });

    // Quick prompts
    container.querySelectorAll('.prompt-chip-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const text = e.currentTarget.getAttribute('data-prompt');
        handleSendMessage(text);
      });
    });

    // Send button
    document.getElementById('btn-send-chat')?.addEventListener('click', () => {
      const input = document.getElementById('ai-chat-input');
      if (input && input.value.trim()) {
        handleSendMessage(input.value.trim());
        input.value = '';
      }
    });

    // Enter key press in input
    document.getElementById('ai-chat-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const input = document.getElementById('ai-chat-input');
        if (input && input.value.trim()) {
          handleSendMessage(input.value.trim());
          input.value = '';
        }
      }
    });
  }

  function handleSendMessage(userMsg) {
    // Push user message
    chatHistory.push({
      sender: 'user',
      text: userMsg,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    updateChatUI();

    // Show typing animation
    const typingIndicator = document.getElementById('ai-typing-indicator');
    if (typingIndicator) typingIndicator.style.display = 'flex';

    // Simulate AI response delay
    setTimeout(() => {
      const aiReply = generateAiResponse(userMsg, user);
      if (typingIndicator) typingIndicator.style.display = 'none';

      chatHistory.push({
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      updateChatUI();
    }, 600);
  }

  updateChatUI();
}

function renderChatMessage(msg) {
  const isAi = msg.sender === 'ai';
  // Simple markdown bold formatting convert
  let formattedText = escapeHTML(msg.text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');

  return `
    <div style="display: flex; gap: 0.75rem; justify-content: ${isAi ? 'flex-start' : 'flex-end'};">
      ${isAi ? `<div style="width: 36px; height: 36px; background: #3b82f6; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0;">🤖</div>` : ''}
      
      <div style="max-width: 80%; background: ${isAi ? '#ffffff' : '#1e3a8a'}; color: ${isAi ? 'var(--text-main)' : '#ffffff'}; padding: 0.85rem 1.125rem; border-radius: var(--radius-md); border: ${isAi ? '1px solid var(--border-color)' : 'none'}; box-shadow: var(--shadow-xs);">
        <div style="font-size: 0.85rem; line-height: 1.5;">${formattedText}</div>
        <div style="font-size: 0.6875rem; color: ${isAi ? 'var(--text-muted)' : 'rgba(255,255,255,0.7)'}; text-align: right; margin-top: 0.35rem;">${msg.timestamp}</div>
      </div>

      ${!isAi ? `<div style="width: 36px; height: 36px; background: #6366f1; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; flex-shrink: 0;">👤</div>` : ''}
    </div>
  `;
}

/**
 * Intelligent AI response generator
 */
function generateAiResponse(input, user) {
  const text = input.toLowerCase();

  if (text.includes('how do i submit') || text.includes('how to submit') || text.includes('submit a complaint')) {
    return `Submitting a complaint is quick and easy! 🚀\n\n1. Click the **"Submit Complaint"** tab in the menu.\n2. Select the issue **Category** (e.g., Classroom, Hostel, Wi-Fi).\n3. Pick the **Priority level** (Low, Medium, High, or Urgent).\n4. Specify the **Building / Room location**.\n5. Write a clear title and description. You can use our **✨ Improve with AI** button inside the form!\n6. Click **Submit Ticket** to get your reference ID.`;
  }

  if (text.includes('category') || text.includes('categories') || text.includes('select')) {
    return `We offer 11 specific categories for fast triage:\n\n` + 
      COMPLAINT_CATEGORIES.map(c => `• **${c.label}** (${c.icon})`).join('\n') + 
      `\n\nIf you're unsure, type your issue in the complaint form and click **✨ Auto-Detect Category & Priority**!`;
  }

  if (text.includes('in progress') || text.includes('status') || text.includes('pending') || text.includes('resolved')) {
    return `Here is what each ticket status means:\n\n• ⏳ **Pending**: Your complaint is lodged and waiting for department admin review.\n• 🔄 **In Progress**: An administrator or technician has been assigned and is actively working on a fix.\n• ✅ **Resolved**: The issue has been inspected, fixed, and cleared.\n• ❌ **Rejected**: Closed if duplicate or out of administrative scope.`;
  }

  if (text.includes('track') || text.includes('history') || text.includes('my complaints')) {
    return `To track your complaints, click **"My Complaints"** in the navigation bar. You will see live status badges, officer remarks, and a visual progress timeline for each of your tickets.`;
  }

  if (text.includes('fan') || text.includes('ac') || text.includes('projector') || text.includes('wifi') || text.includes('water') || text.includes('write') || text.includes('help me write')) {
    return `Here's a tip for writing a great complaint:\n\n**Example Poor Text:** "The fan isn't working."\n**AI Enhanced Text:** "The ceiling fan in Science Block Room 204 is non-functional and producing a burning odor, causing severe discomfort during afternoon lectures."\n\nWhen you open the **Submit Complaint** form, try the **✨ Improve with AI** button for instant automatic polishing!`;
  }

  return `Thanks for asking, **${user.name}**! I'm here to support you with any aspect of the Smart Student Complaint Management System. You can ask me how to file complaints, check priority rules, or get advice on specific campus issues!`;
}
