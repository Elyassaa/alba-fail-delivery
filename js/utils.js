// js/utils.js - COMPLETE MOBILE-COMPATIBLE VERSION

const Utils = {
  // Show success message
  showSuccess(message = 'Contact ajouté avec succès') {
    const successDiv = document.querySelector('.addedSuccessfully');
    if (successDiv) {
      successDiv.querySelector('strong').textContent = message;
      successDiv.style.display = 'flex';
      
      // Auto hide after 3 seconds
      setTimeout(() => {
        successDiv.style.display = 'none';
      }, 3000);
    }
  },
  
  // Show error message
  showError(message) {
    const errorDiv = document.querySelector('.error');
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = 'block';
      
      // Auto hide after 5 seconds
      setTimeout(() => {
        errorDiv.style.display = 'none';
      }, 5000);
    }
  },
  
  // Validate phone number
  validatePhoneNumber(phone) {
    // Remove non-digits
    const cleanPhone = phone.toString().replace(/\D/g, '');
    
    // Algerian phone number validation (10 digits starting with 0)
    if (cleanPhone.length < 10) {
      return false;
    }
    
    return cleanPhone;
  },
  
  // Format phone number for display
  formatPhoneNumber(phone) {
    const cleanPhone = this.validatePhoneNumber(phone);
    if (!cleanPhone) return phone;
    
    // Format: 0XX-XX-XX-XX
    return cleanPhone.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3-$4');
  },
  
  // MOBILE-COMPATIBLE Copy to clipboard
  copyToClipboard(text) {
    // Try multiple methods for maximum compatibility
    
    // Method 1: Modern Clipboard API (works on newer browsers)
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          this.showCopySuccess(text);
        })
        .catch(err => {
          console.log('Modern API failed, trying fallback...');
          this.copyWithFallback(text);
        });
    } else {
      // Use fallback for older browsers
      this.copyWithFallback(text);
    }
  },
  
  // Fallback copy method (works on mobile)
  copyWithFallback(text) {
    // Create a temporary textarea (better for mobile)
    const textarea = document.createElement('textarea');
    textarea.value = text;
    
    // Style it to be invisible
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    
    // Add to document
    document.body.appendChild(textarea);
    
    // Select the text
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length); // For mobile
    
    try {
      // Try to copy using execCommand (works on iOS/Android)
      const successful = document.execCommand('copy');
      
      if (successful) {
        this.showCopySuccess(text);
      } else {
        // If execCommand fails, show manual copy instructions
        this.showCopyInstructions(text);
      }
    } catch (err) {
      console.error('Fallback copy failed:', err);
      this.showCopyInstructions(text);
    } finally {
      // Always clean up
      document.body.removeChild(textarea);
    }
  },
  
  // Show copy success notification
  showCopySuccess(text) {
    // Create floating notification
    const notification = document.createElement('div');
    notification.className = 'copy-notification';
    notification.innerHTML = `
      <i class="fa-solid fa-check"></i>
      <span>Copié: <strong>${this.formatPhoneNumber(text)}</strong></span>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Show animation
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);
    
    // Remove after 2 seconds
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }, 2000);
  },
  
  // Show manual copy instructions for difficult mobile browsers
  showCopyInstructions(text) {
    // Create instruction modal
    const modal = document.createElement('div');
    modal.className = 'copy-instruction-modal';
    modal.innerHTML = `
      <div class="copy-instruction-content">
        <div class="copy-instruction-header">
          <i class="fa-solid fa-copy"></i>
          <h3>Copier le numéro</h3>
        </div>
        
        <div class="copy-instruction-number">
          ${this.formatPhoneNumber(text)}
        </div>
        
        <div class="copy-instruction-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-text">Appuyez longuement sur le numéro ci-dessus</div>
          </div>
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-text">Sélectionnez "Copier" dans le menu</div>
          </div>
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-text">Collez où vous en avez besoin</div>
          </div>
        </div>
        
        <div class="copy-instruction-buttons">
          <button class="copy-ok-btn">
            <i class="fa-solid fa-check"></i>
            J'ai compris
          </button>
        </div>
      </div>
    `;
    
    // Add to document
    document.body.appendChild(modal);
    
    // Make number selectable
    const numberEl = modal.querySelector('.copy-instruction-number');
    numberEl.style.userSelect = 'text';
    numberEl.style.webkitUserSelect = 'text';
    
    // Add touch feedback
    numberEl.addEventListener('touchstart', function() {
      this.style.transform = 'scale(0.98)';
      this.style.backgroundColor = '#f0f0f0';
    });
    
    numberEl.addEventListener('touchend', function() {
      this.style.transform = 'scale(1)';
      this.style.backgroundColor = '';
    });
    
    // Close button
    const closeBtn = modal.querySelector('.copy-ok-btn');
    closeBtn.addEventListener('click', () => {
      modal.remove();
    });
    
    // Close when clicking outside
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }
};

// Make globally available
window.Utils = Utils;