document.addEventListener('DOMContentLoaded', () => {
  const userDataInput = document.getElementById('userData');
  const btnFill = document.getElementById('btn-fill');
  const btnSettings = document.getElementById('btn-settings');
  const statusMsg = document.getElementById('status-msg');

  //  Drag & Drop Logic Start 
  
  // IF USER DRAG FILE INTO THE BOX
  userDataInput.addEventListener('dragover', (e) => {
    e.preventDefault(); 
    userDataInput.classList.add('drag-over');
  });

  // IF USER DRAG FILE OUT OF THE BOX
  userDataInput.addEventListener('dragleave', () => {
    userDataInput.classList.remove('drag-over');
  });

  // IF USER DROPS FILE INTO THE BOX
  userDataInput.addEventListener('drop', (e) => {
    e.preventDefault();
    userDataInput.classList.remove('drag-over');

    if (e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      
      //FILE READ
      const reader = new FileReader();
      
      reader.onload = (event) => {
        userDataInput.value = event.target.result; // EXTRACT DATA AND PASTE INTO THE BOX
        statusMsg.textContent = "File loaded successfully! ✅";
        statusMsg.style.color = "#10b981";
      };

     
      if (file.type === "application/pdf") {
        alert("For this prototype, please drop a .txt file, or copy-paste your PDF text directly. PDF parsing will be added in the future!");
      } else {
        reader.readAsText(file);
      }
    }
  });
  
  //  Drag & Drop Logic End 


  // LOAD PREV. DATA AFTER OPEN PAGE
  chrome.storage.local.get(['userContext'], (result) => {
    if (result.userContext) {
      userDataInput.value = result.userContext;
    }
  });

  btnSettings.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Auto Fill 
  btnFill.addEventListener('click', async () => {
    const data = userDataInput.value.trim();
    
    if (!data) {
      statusMsg.textContent = "Please add some info first!";
      statusMsg.style.color = "red";
      return;
    }

    chrome.storage.local.set({ userContext: data }, async () => {
      btnFill.classList.add('btn-loading');
      btnFill.innerHTML = '⏳ Scanning and Filling...';
      statusMsg.textContent = "Processing form with AI...";
      statusMsg.style.color = "#2563eb";

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab) {
        chrome.tabs.sendMessage(tab.id, { action: "FILL_FORM", context: data }, (response) => {
          btnFill.classList.remove('btn-loading');
          btnFill.innerHTML = '<span class="icon">✨</span> Auto Fill with AI';
          
          if (chrome.runtime.lastError) {
            statusMsg.textContent = "Error! Please refresh the page.";
            statusMsg.style.color = "red";
          } else {
            statusMsg.textContent = "Done! Check the form.";
            statusMsg.style.color = "#10b981";
          }
        });
      }
    });
  });
});