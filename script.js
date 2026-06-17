/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // DOM ELEMENT SELECTORS & NODES
  // ==========================================
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  
  const searchInput = document.getElementById('search-input');
  const missionCards = document.querySelectorAll('.mission-card');
  
  const filterPills = document.querySelectorAll('.filter-pill');
  const missionsContainer = document.getElementById('missions-container');
  
  const notificationBell = document.getElementById('notification-bell');
  const notificationBadge = document.getElementById('notification-badge');
  const notificationDrawer = document.getElementById('notification-drawer');
  const clearNotificationsBtn = document.getElementById('drawer-btn-clear');
  
  const btnDeployTeam = document.getElementById('btn-deploy-team');
  const deployModal = document.getElementById('deploy-modal');
  const modalClose = document.getElementById('modal-close-trigger');
  const btnCancelDeploy = document.getElementById('btn-cancel-deploy');
  const deployForm = document.getElementById('deploy-mission-form');
  
  const btnSignalBeacon = document.getElementById('btn-signal-beacon');
  const btnTransmitIntel = document.getElementById('btn-transmit-intel');
  
  const toastDock = document.getElementById('alert-toast-dock');

  // ==========================================
  // MOBILE DRAWER SYSTEM
  // ==========================================
  if (sidebarToggle && sidebar && sidebarBackdrop) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.add('is-open');
      sidebarBackdrop.classList.add('is-visible');
    });

    const closeSidebar = () => {
      sidebar.classList.remove('is-open');
      sidebarBackdrop.classList.remove('is-visible');
    };

    sidebarBackdrop.addEventListener('click', closeSidebar);
  }

  // ==========================================
  // SIDEBAR LINK SELECTION HIGHLIGHTER
  // ==========================================
  const navLinks = document.querySelectorAll('.nav-item-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Small cosmetic selection
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // ==========================================
  // SEARCH DYNAMICS (LIVE MATCH-FILTERING)
  // ==========================================
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      missionCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const desc = card.querySelector('.mission-description').textContent.toLowerCase();
        const sector = card.querySelector('.mission-sector').textContent.toLowerCase();
        const id = card.id.toLowerCase();
        
        const isMatch = title.includes(query) || desc.includes(query) || sector.includes(query) || id.includes(query);
        
        if (isMatch) {
          card.style.display = 'flex';
          card.style.animation = 'fade-in 0.2s ease-out forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // ==========================================
  // THREAT LEVEL CATEGORY FILTERS
  // ==========================================
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      // Toggle active states
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      
      const category = pill.getAttribute('data-threat');
      
      missionCards.forEach(card => {
        const cardThreat = card.getAttribute('data-threat');
        
        if (category === 'all' || cardThreat === category) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ==========================================
  // NOTIFICATION UTILITIES
  // ==========================================
  if (notificationBell && notificationDrawer) {
    notificationBell.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationDrawer.classList.toggle('drawer-active');
    });
    
    // Close drawer when clicking anywhere outside
    document.addEventListener('click', (e) => {
      if (!notificationDrawer.contains(e.target) && e.target !== notificationBell) {
        notificationDrawer.classList.remove('drawer-active');
      }
    });
    
    if (clearNotificationsBtn && notificationBadge) {
      clearNotificationsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Clear effect
        const list = notificationDrawer.querySelector('.drawer-list');
        list.innerHTML = `
          <div class="drawer-item" style="justify-content: center; padding: 24px; color: var(--text-light)">
            <span>No alerts pending in buffer.</span>
          </div>
        `;
        
        notificationBadge.style.display = 'none';
        showToast('System Normalized', 'All telemetry buffer clearances processed successfully.', 'success');
        notificationDrawer.classList.remove('drawer-active');
      });
    }
  }

  // ==========================================
  // CARD BOOKMARK TOGGLE (HOVERING/SAVING STATE)
  // ==========================================
  const actionTriggers = document.querySelectorAll('.action-trigger');
  actionTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      trigger.classList.toggle('activated');
      
      const isSaved = trigger.classList.contains('activated');
      const cardTitle = trigger.closest('.mission-card').querySelector('h3').textContent;
      
      if (isSaved) {
        showToast('Operation Monitored', `Secured surveillance feed tracking for ${cardTitle}.`, 'info');
      } else {
        showToast('Feed Disconnected', `Removed tracker from ${cardTitle}.`, 'info');
      }
    });
  });

  // ==========================================
  // DEPLOY MISSION TEAM (MODAL WORKFLOW)
  // ==========================================
  if (btnDeployTeam && deployModal && modalClose && btnCancelDeploy) {
    const openModal = () => {
      deployModal.classList.add('modal-active');
    };
    
    const closeModal = () => {
      deployModal.classList.remove('modal-active');
      if (deployForm) deployForm.reset();
    };

    btnDeployTeam.addEventListener('click', openModal);
    modalClose.addEventListener('click', closeModal);
    btnCancelDeploy.addEventListener('click', closeModal);
    
    // Intercept submit
    if (deployForm) {
      deployForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const missionNameVal = document.getElementById('form-mission-name').value;
        const leaderVal = document.getElementById('form-strike-leader').value;
        const threatVal = document.getElementById('form-threat-level').value;
        
        if (!missionNameVal || !leaderVal) return;
        
        // Close modal
        closeModal();
        
        // Show success toast
        showToast(
          'Deployment Dispatched!',
          `Strike Team led by ${leaderVal} deployed for ${missionNameVal}. threat level: ${threatVal.toUpperCase()}.`,
          'success'
        );
        
        // Cosmetic: Shaking bell with warning increment!
        triggerBellAlarm();
      });
    }
  }

  // ==========================================
  // BEACON SIGNAL LIGHT SHOW & PULSE DOCK
  // ==========================================
  if (btnSignalBeacon) {
    btnSignalBeacon.addEventListener('click', () => {
      // Screen Strobe simulation
      const strobe = document.createElement('div');
      strobe.style.position = 'fixed';
      strobe.style.top = '0';
      strobe.style.left = '0';
      strobe.style.width = '100vw';
      strobe.style.height = '100vh';
      strobe.style.backgroundColor = 'rgba(217, 4, 41, 0.25)';
      strobe.style.zIndex = '9999';
      strobe.style.pointerEvents = 'none';
      strobe.style.transition = 'opacity 0.6s ease';
      document.body.appendChild(strobe);
      
      // Flash fade-out
      setTimeout(() => {
        strobe.style.opacity = '0';
        setTimeout(() => strobe.remove(), 600);
      }, 50);
      
      // Toast notification trigger
      showToast(
        'Avengers Beacon Engaged',
        'Direct orbital hyper-comms beam emitted. Reinforcements signaled.',
        'success'
      );
      
      triggerBellAlarm();
    });
  }

  // ==========================================
  // TRANSMIT CLASSIFIED INTEL REPORT
  // ==========================================
  if (btnTransmitIntel) {
    btnTransmitIntel.addEventListener('click', () => {
      showToast(
        'Intel Transmitted',
        'Coded data packets safely multiplexed to orbital relay S.H.I.E.L.D.-9.',
        'success'
      );
    });
  }

  // ==========================================
  // SYSTEM ENGINE UTILITIES
  // ==========================================
  
  // Show standard cosmetic notification toast
  function showToast(title, text, type = 'info') {
    if (!toastDock) return;
    
    // Create new toast
    const toast = document.createElement('div');
    toast.className = `toast-alert ${type === 'success' ? 'success-toast' : type === 'info' ? 'info-toast' : ''}`;
    
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `
        <svg class="toast-brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    } else {
      iconSvg = `
        <svg class="toast-brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      `;
    }
    
    toast.innerHTML = `
      ${iconSvg}
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-text">${text}</div>
      </div>
    `;
    
    toastDock.appendChild(toast);
    
    // Trigger entrance animation
    setTimeout(() => {
      toast.classList.add('is-visible');
    }, 10);
    
    // Timer auto-clear
    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 4500);
  }
  
  // Alarm effects
  function triggerBellAlarm() {
    if (notificationBell && notificationBadge) {
      // Make badge visible if it was hidden
      notificationBadge.style.display = 'flex';
      
      // Increment alert count
      let currentAlerts = parseInt(notificationBadge.textContent) || 0;
      currentAlerts += 1;
      notificationBadge.textContent = currentAlerts;
      
      // Appending a real alert inside notifications listing
      if (notificationDrawer) {
        const list = notificationDrawer.querySelector('.drawer-list');
        
        // Remove empty state if present
        const emptyState = list.querySelector('div[style*="justify-content"]');
        if (emptyState) emptyState.remove();
        
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        
        const nextAlert = document.createElement('div');
        nextAlert.className = 'drawer-item';
        nextAlert.innerHTML = `
          <span class="drawer-dot"></span>
          <div>
            <strong>[ACT_SEC_ALERT] Sector Event</strong>
            <p>External signal lock requested at ${timestamp}. Check command terminal buffers.</p>
          </div>
        `;
        list.prepend(nextAlert);
      }
      
      // Shaking animation
      notificationBell.style.animation = 'bell-clang 0.15s ease infinite alternate';
      setTimeout(() => {
        notificationBell.style.animation = '';
      }, 1000);
    }
  }
});

// Alarm shake keyframe helper injection
const styleTag = document.createElement('style');
styleTag.textContent = `
  @keyframes bell-clang {
    0% { transform: rotate(-15deg); }
    100% { transform: rotate(15deg); }
  }
`;
document.head.appendChild(styleTag);
