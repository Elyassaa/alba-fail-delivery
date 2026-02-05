
// Wait for DOM
document.addEventListener('DOMContentLoaded', function() {
  
  // Load saved UI states
  loadUIStates();
  
  // Your existing UI code here
  setupUIListeners();
});

function loadUIStates() {
  const uiState = StorageManager.getUIState();
  
  // Apply saved menu states
  const listMenuStyle = document.querySelector(".list-menu");
  const contactDiv = document.querySelector(".contact-div");
  
  if (uiState.listMenuOpen && listMenuStyle) {
    listMenuStyle.classList.add("visible");
    document.body.classList.add("overlay-active");
  }
  
  if (uiState.contactDivOpen && contactDiv) {
    contactDiv.classList.add("visible");
  }
}

function setupUIListeners() {
  // Your existing UI toggle code with storage saving
  const displayList = document.getElementById("showList");
  const listMenuStyle = document.querySelector(".list-menu");
  
  if (displayList && listMenuStyle) {
    displayList.addEventListener("click", function(event) {
      event.stopPropagation();
      
      // Toggle UI
      listMenuStyle.classList.toggle("visible");
      document.body.classList.toggle("overlay-active");
      
      // Save state
      const uiState = StorageManager.getUIState();
      uiState.listMenuOpen = listMenuStyle.classList.contains("visible");
      StorageManager.saveUIState(uiState);
    });
  }
  
  // Contact toggle with storage
  const contactButton = document.getElementById("contactButton");
  const contactDiv = document.querySelector(".contact-div");
  
  if (contactButton && contactDiv) {
    contactButton.addEventListener("click", function(event) {
      event.stopPropagation();
      
      // Toggle UI
      contactDiv.classList.toggle("visible");
      
      // Save state
      const uiState = StorageManager.getUIState();
      uiState.contactDivOpen = contactDiv.classList.contains("visible");
      StorageManager.saveUIState(uiState);
    });
  }
  
  // Your other UI code...
  
  // Add number button
  const addButton = document.getElementById('addNumberButton');
  const formDiv = document.querySelector('.newNumber-div');
  const exitButton = document.getElementById('exitButton');
  
  if (addButton && formDiv) {
    addButton.addEventListener('click', () => {
      formDiv.classList.add('visible');
    });
  }
  
  if (exitButton && formDiv) {
    exitButton.addEventListener('click', () => {
      formDiv.classList.remove('visible');
    });
  }
}