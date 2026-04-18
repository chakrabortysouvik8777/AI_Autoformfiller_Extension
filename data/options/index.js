document.addEventListener('DOMContentLoaded', () => {
  const apiKeyInput = document.getElementById('apiKey');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // STORES USER API FROM INPUT 
  chrome.storage.local.get(['geminiApiKey'], (result) => {
    if (result.geminiApiKey) {
      apiKeyInput.value = result.geminiApiKey;
    }
  });

  // SAVE DATA
  saveBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    
    if (!key) {
      alert("Please enter a valid API Key!");
      return;
    }

    // API SAVE IN BROWSER STORAGE
    chrome.storage.local.set({ geminiApiKey: key }, () => {
      statusDiv.classList.remove('hidden');
      saveBtn.textContent = 'Saved! ✓';
      saveBtn.style.backgroundColor = '#10b981'; // Success green color
      
      // RESET AFTER 3 SECONDS
      setTimeout(() => {
        statusDiv.classList.add('hidden');
        saveBtn.textContent = 'Save Settings';
        saveBtn.style.backgroundColor = '#2563eb';
      }, 3000);
    });
  });
});