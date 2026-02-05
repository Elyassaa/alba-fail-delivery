// js/crud.js - UPDATED VERSION

let currentEditIndex = -1; // Track which contact is being edited
let allContacts = []; // Keep all contacts in memory for searching

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
  // Initialize with saved contacts
  loadContacts();
  
  // Setup event listeners for CRUD operations
  setupCrudListeners();
  
  // Setup search functionality
  setupSearch();
  
  // Setup edit modal listeners
  setupEditModal();
});

function loadContacts() {
  // Get contacts from storage
  allContacts = StorageManager.getContacts();
  
  // Display contacts
  renderContacts(allContacts);
  
  console.log(`📞 Loaded ${allContacts.length} contacts`);
}

function renderContacts(contacts) {
  const numbersDiv = document.querySelector('.numbersDiv');
  if (!numbersDiv) return;
  
  // Clear current display
  numbersDiv.innerHTML = '';
  
  if (contacts.length === 0) {
    numbersDiv.innerHTML = `
      <div class="no-results">
        <i class="fa-solid fa-address-book"></i>
        <p>Aucun contact enregistré</p>
      </div>
    `;
    return;
  }
  
  // Create HTML for each contact
  contacts.forEach((contact, index) => {
    const contactElement = createContactElement(contact, index);
    numbersDiv.appendChild(contactElement);
  });
}

function createContactElement(contact, index) {
  const div = document.createElement('div');
  div.className = 'userData';
  div.innerHTML = `
    <strong class="userName">${contact.name || 'Sans nom'}</strong>
    <p class="phoneNumber">${Utils.formatPhoneNumber(contact.phone)}</p>
    <div class="param">
      <i class="fa-solid fa-phone param-element" title="Appeler"></i>
      <i class="fa-solid fa-pen-to-square param-element edit-btn" title="Modifier"></i>
      <i class="fa-solid fa-copy param-element copy-btn" title="Copier le numéro"></i>
    </div>
    <div class="delete">
      <i class="fa-solid fa-trash-can" title="Supprimer"></i>
    </div>
  `;
  
  // Add event listeners to this contact
  setupContactEventListeners(div, contact, index);
  
  return div;
}

function setupContactEventListeners(contactElement, contact, index) {
  // Call button
  const callBtn = contactElement.querySelector('.fa-phone');
  callBtn.addEventListener('click', () => {
    window.location.href = `tel:${contact.phone}`;
  });
  
  // Edit button
  const editBtn = contactElement.querySelector('.edit-btn');
  editBtn.addEventListener('click', () => {
    openEditModal(contact, index);
  });
  
  // Copy button
  const copyBtn = contactElement.querySelector('.copy-btn');
  copyBtn.addEventListener('click', () => {
    Utils.copyToClipboard(contact.phone);
  });
  
  // Delete button
  const deleteBtn = contactElement.querySelector('.fa-trash-can');
  deleteBtn.addEventListener('click', () => {
    showDeleteConfirmation(index, contact);
  });
}

// ========== EDIT FUNCTIONALITY ==========
function openEditModal(contact, index) {
  currentEditIndex = index;
  
  const editModal = document.querySelector('.edit-modal');
  const editName = document.getElementById('editName');
  const editPhone = document.getElementById('editPhone');
  
  if (!editModal || !editName || !editPhone) return;
  
  // Fill form with contact data
  editName.value = contact.name || '';
  editPhone.value = contact.phone || '';
  
  // Show modal
  editModal.classList.add('visible');
}

function setupEditModal() {
  const editModal = document.querySelector('.edit-modal');
  const exitEditBtn = document.getElementById('exitEditButton');
  const cancelEditBtn = document.getElementById('cancelEdit');
  const saveEditBtn = document.getElementById('saveEdit');
  
  if (!editModal) return;
  
  // Close modal functions
  const closeModal = () => {
    editModal.classList.remove('visible');
    currentEditIndex = -1;
  };
  
  // Exit button
  if (exitEditBtn) {
    exitEditBtn.addEventListener('click', closeModal);
  }
  
  // Cancel button
  if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', closeModal);
  }
  
  // Save button
  if (saveEditBtn) {
    saveEditBtn.addEventListener('click', saveEditedContact);
  }
  
  // Close modal when clicking outside
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
      closeModal();
    }
  });
  
  // Close with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editModal.classList.contains('visible')) {
      closeModal();
    }
  });
}

function saveEditedContact() {
  const editName = document.getElementById('editName');
  const editPhone = document.getElementById('editPhone');
  const editError = document.querySelector('.edit-error');
  
  if (!editName || !editPhone || !editError) return;
  
  const name = editName.value.trim();
  const phone = editPhone.value.trim();
  
  // Validate phone
  const validPhone = Utils.validatePhoneNumber(phone);
  if (!validPhone) {
    editError.style.display = 'block';
    return;
  }
  
  // Hide error if validation passes
  editError.style.display = 'none';
  
  // Update the contact
  const contacts = StorageManager.getContacts();
  
  if (currentEditIndex >= 0 && currentEditIndex < contacts.length) {
    contacts[currentEditIndex] = {
      ...contacts[currentEditIndex], // Keep existing properties
      name: name || 'Sans nom',
      phone: validPhone,
      updatedAt: new Date().toISOString()
    };
    
    // Save to storage
    StorageManager.saveContacts(contacts);
    
    // Update global contacts array
    allContacts = contacts;
    
    // Re-render contacts
    renderContacts(allContacts);
    
    // Close modal
    document.querySelector('.edit-modal').classList.remove('visible');
    currentEditIndex = -1;
    
    // Show success message
    Utils.showSuccess('Contact modifié avec succès');
  }
}

// ========== SEARCH FUNCTIONALITY ==========
function setupSearch() {
  const searchInput = document.getElementById('searchNumber');
  if (!searchInput) return;
  
  // Add event listener for search
  searchInput.addEventListener('input', handleSearch);
  
  // Add search icon click
  const searchIcon = document.querySelector('.fa-magnifying-glass');
  if (searchIcon) {
    searchIcon.addEventListener('click', () => {
      handleSearch({ target: searchInput });
    });
  }
  
  // Add Enter key support
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSearch({ target: searchInput });
    }
  });
}

function handleSearch(e) {
  const searchTerm = e.target.value.trim().toLowerCase();
  
  if (!searchTerm) {
    // If search is empty, show all contacts
    renderContacts(allContacts);
    return;
  }
  
  // Filter contacts
  const filteredContacts = allContacts.filter(contact => {
    const nameMatch = contact.name.toLowerCase().includes(searchTerm);
    const phoneMatch = contact.phone.includes(searchTerm);
    
    return nameMatch || phoneMatch;
  });
  
  // Display filtered contacts with highlighting
  renderFilteredContacts(filteredContacts, searchTerm);
}

function renderFilteredContacts(contacts, searchTerm) {
  const numbersDiv = document.querySelector('.numbersDiv');
  if (!numbersDiv) return;
  
  // Clear current display
  numbersDiv.innerHTML = '';
  
  if (contacts.length === 0) {
    numbersDiv.innerHTML = `
      <div class="no-results">
        <i class="fa-solid fa-magnifying-glass"></i>
        <p>Aucun résultat pour "${searchTerm}"</p>
      </div>
    `;
    return;
  }
  
  // Create HTML for each filtered contact with highlighting
  contacts.forEach((contact, index) => {
    const originalIndex = allContacts.findIndex(c => c.id === contact.id);
    const contactElement = createHighlightedContactElement(contact, originalIndex, searchTerm);
    numbersDiv.appendChild(contactElement);
  });
}

function createHighlightedContactElement(contact, index, searchTerm) {
  const div = document.createElement('div');
  div.className = 'userData';
  
  // Highlight search term in name and phone
  const highlightedName = highlightText(contact.name, searchTerm);
  const highlightedPhone = highlightText(Utils.formatPhoneNumber(contact.phone), searchTerm);
  
  div.innerHTML = `
    <strong class="userName">${highlightedName || 'Sans nom'}</strong>
    <p class="phoneNumber">${highlightedPhone}</p>
    <div class="param">
      <i class="fa-solid fa-phone param-element" title="Appeler"></i>
      <i class="fa-solid fa-pen-to-square param-element edit-btn" title="Modifier"></i>
      <i class="fa-solid fa-copy param-element copy-btn" title="Copier le numéro"></i>
    </div>
    <div class="delete">
      <i class="fa-solid fa-trash-can" title="Supprimer"></i>
    </div>
  `;
  
  // Add event listeners
  setupContactEventListeners(div, contact, index);
  
  return div;
}

function highlightText(text, searchTerm) {
  if (!text || !searchTerm) return text;
  
  const regex = new RegExp(`(${searchTerm})`, 'gi');
  return text.replace(regex, '<span class="highlight">$1</span>');
}

// ========== EXISTING FUNCTIONS (UPDATED) ==========
function showDeleteConfirmation(index, contact) {
  const askToDelete = document.querySelector('.askToDelete');
  if (!askToDelete) return;
  
  // Set the contact info
  askToDelete.innerHTML = `
    <strong>Voulez-vous supprimer ce contact ?</strong>
    <p style="margin-top: 10px; color: white;">
      ${contact.name}<br>
      ${Utils.formatPhoneNumber(contact.phone)}
    </p>
    <div style="margin-top: 20px;">
      <button class="askToDeleteButton" id="annulerAction">Annuler</button>
      <button class="askToDeleteButton" id="deleteAction">Supprimer</button>
    </div>
  `;
  
  askToDelete.style.display = 'flex';
  
  // Cancel button
  const cancelBtn = askToDelete.querySelector('#annulerAction');
  cancelBtn.onclick = () => {
    askToDelete.style.display = 'none';
  };
  
  // Delete button
  const deleteBtn = askToDelete.querySelector('#deleteAction');
  deleteBtn.onclick = () => {
    deleteContact(index);
    askToDelete.style.display = 'none';
  };
}

function deleteContact(index) {
  const contacts = StorageManager.getContacts();
  
  // Remove the contact
  contacts.splice(index, 1);
  
  // Save back to storage
  StorageManager.saveContacts(contacts);
  
  // Update global array
  allContacts = contacts;
  
  // Re-render
  renderContacts(allContacts);
  
  // Clear search if active
  const searchInput = document.getElementById('searchNumber');
  if (searchInput) searchInput.value = '';
  
  Utils.showSuccess('Contact supprimé');
}

function setupCrudListeners() {
  // Add contact form submission
  const addForm = document.querySelector('.newNumber-div');
  if (addForm) {
    addForm.addEventListener('submit', function(e) {
      e.preventDefault();
      addNewContact();
    });
  }
}

function addNewContact() {
  const nameInput = document.getElementById('inputName');
  const phoneInput = document.getElementById('inputNumber');
  const errorDiv = document.querySelector('.error');
  
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  
  // Validate phone
  const validPhone = Utils.validatePhoneNumber(phone);
  if (!validPhone) {
    errorDiv.style.display = 'block';
    return;
  }
  
  // Hide error
  if (errorDiv) errorDiv.style.display = 'none';
  
  // Create contact object
  const newContact = {
    id: Date.now(),
    name: name || 'Sans nom',
    phone: validPhone,
    createdAt: new Date().toISOString()
  };
  
  // Get existing contacts
  const contacts = StorageManager.getContacts();
  
  // Add new contact
  contacts.push(newContact);
  
  // Save to storage
  StorageManager.saveContacts(contacts);
  
  // Update global array
  allContacts = contacts;
  
  // Clear form
  nameInput.value = '';
  phoneInput.value = '';
  
  // Re-render contacts
  renderContacts(allContacts);
  
  // Clear search input
  const searchInput = document.getElementById('searchNumber');
  if (searchInput) searchInput.value = '';
  
  // Show success
  Utils.showSuccess();
  
  // Hide form
  const formDiv = document.querySelector('.newNumber-div');
  if (formDiv) formDiv.classList.remove('visible');
}