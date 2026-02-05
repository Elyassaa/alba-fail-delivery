// js/storage.js

// 🎯 MAIN STORAGE KEY
const STORAGE_KEY = 'albaBabyApp';

// 🎯 DEFAULT DATA STRUCTURE
const defaultData = {
  version: '1.0',
  contacts: [],  // Array to store your phone contacts
  uiState: {
    listMenuOpen: false,
    contactDivOpen: false,
    // Add more UI states as needed
  },
  settings: {
    theme: 'light',
    language: 'en'
  }
};

// 🎯 STORAGE MANAGER
const StorageManager = {
  
  // Initialize or get data
  init() {
    if (!this.getData()) {
      this.saveData(defaultData);
      console.log('✅ AlbaBaby storage initialized');
    }
    return this.getData();
  },
  
  // Get all data
  getData() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('❌ Error reading from storage:', error);
      return null;
    }
  },
  
  // Save all data
  saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('❌ Error saving to storage:', error);
      return false;
    }
  },
  
  // Get specific contacts
  getContacts() {
    const data = this.getData();
    return data?.contacts || [];
  },
  
  // Save contacts
  saveContacts(contacts) {
    const data = this.getData() || defaultData;
    data.contacts = contacts;
    return this.saveData(data);
  },
  
  // Get UI state
  getUIState() {
    const data = this.getData();
    return data?.uiState || defaultData.uiState;
  },
  
  // Save UI state
  saveUIState(uiState) {
    const data = this.getData() || defaultData;
    data.uiState = uiState;
    return this.saveData(data);
  },
  
  // Clear all data
  clear() {
    localStorage.removeItem(STORAGE_KEY);
    console.log('🗑️ Storage cleared');
  }
};

// 🎯 INITIALIZE IMMEDIATELY
// This runs as soon as storage.js loads
StorageManager.init();

// 🎯 MAKE IT AVAILABLE GLOBALLY
// Since you're not using modules, attach to window
window.StorageManager = StorageManager;
console.log('🚀 StorageManager ready to use');