
async function askAI(prompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
      ]
    })
  });

  const data = await response.json();
  
  if (data.error) {
    console.error("Gemini API Error:", data.error.message);
    throw new Error(data.error.message); 
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
}


function findLabel(el) {
  let labelText = "";
  if (el.labels && el.labels.length > 0) {
    labelText = Array.from(el.labels).map(l => l.innerText).join(' ');
  }
  if (!labelText) {
    labelText = el.placeholder || el.getAttribute('aria-label') || el.name || el.id;
  }
  return labelText ? labelText.trim() : "";
}

//  REACT/ANGULAR BYPASS FUNCTION (Ensures dynamic frameworks detect changes)
function setNativeValue(element, value) {
  const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set;
  const prototype = Object.getPrototypeOf(element);
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;

  if (valueSetter && valueSetter !== prototypeValueSetter) {
      prototypeValueSetter.call(element, value);
  } else if (valueSetter) {
      valueSetter.call(element, value);
  } else {
      element.value = value;
  }
  
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}


function showModernAlert() {
  
  if (document.getElementById("wd007-security-overlay")) return;

  const overlay = document.createElement('div');
  overlay.id = "wd007-security-overlay";
  overlay.innerHTML = `
    <div style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(15, 23, 42, 0.8); backdrop-filter: blur(8px); z-index: 99999999; display: flex; justify-content: center; align-items: center; font-family: 'Inter', -apple-system, sans-serif;">
      <div style="background: white; padding: 40px; border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); text-align: center; max-width: 400px; border-top: 8px solid #ef4444; animation: popIn 0.3s ease-out;">
        <div style="font-size: 56px; margin-bottom: 16px; animation: shake 0.5s ease-in-out;">🛑</div>
        <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">Security Blocked!</h2>
        <p style="margin: 0 0 28px 0; color: #475569; font-size: 15px; line-height: 1.6;"><strong>WD 007 AI Filler</strong> is strictly disabled on exam and quiz pages to maintain academic integrity.</p>
        <button id="wd007-close-btn" style="background: #ef4444; color: white; border: none; padding: 14px 28px; border-radius: 10px; font-weight: 600; cursor: pointer; font-size: 15px; width: 100%; transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.3);">I Understand</button>
      </div>
    </div>
    <style>
      @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px) rotate(-5deg); } 75% { transform: translateX(5px) rotate(5deg); } }
      #wd007-close-btn:hover { background: #dc2626 !important; transform: translateY(-2px); }
      #wd007-close-btn:active { transform: translateY(0); }
    </style>
  `;
  document.body.appendChild(overlay);

  
  overlay.querySelector('#wd007-close-btn').onclick = function() {
    overlay.remove();
  };
}


chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "FILL_FORM") {
    
    //  ANTI-CHEAT CHECK 
    const pageContext = (document.title + " " + window.location.href).toLowerCase();
    if (pageContext.includes("exam") || pageContext.includes("quiz") || pageContext.includes("mcq") || pageContext.includes("test")) {
        showModernAlert(); 
        sendResponse({ success: false });
        return;
    }

    const userContext = request.context;
    
    chrome.storage.local.get(['geminiApiKey'], async (result) => {
      const apiKey = result.geminiApiKey;
      
      if (!apiKey) {
        alert("WD 007: Please save your Gemini API Key in the settings first!");
        sendResponse({ success: false });
        return;
      }

      
      const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="password"]):not([type="submit"]), textarea, select');
      
      const fieldsToFill = {}; 
      const inputElementsMap = new Map();
      const radioGroups = {}; 

      for (let input of inputs) {
        if (input.type === 'radio') {
            const name = input.name || "unnamed_radio";
            const label = findLabel(input) || input.value;
            if (!radioGroups[name]) radioGroups[name] = { elements: [], labels: [] };
            radioGroups[name].elements.push({ input, label });
            radioGroups[name].labels.push(label);
            continue;
        }

        const label = findLabel(input);
        if (label && (input.value.trim() === "" || input.type === 'checkbox')) {
          
          let fieldInstruction = label;
          const labelLower = label.toLowerCase();
          
          
          const isDateField = input.type === 'date' || labelLower.includes('date') || labelLower.includes('dob') || labelLower.includes('birth');

          if (input.tagName.toLowerCase() === 'select') {
             const options = Array.from(input.options).map(opt => opt.text).filter(t => t.trim() !== "").join(", ");
             fieldInstruction = `${label} (Choose ONE option: [${options}])`;
             inputElementsMap.set(label, { type: 'select', el: input });
          } 
          else if (isDateField) {
             fieldInstruction = `${label} (CRITICAL: Convert date to MM-DD-YYYY or YYYY-MM-DD. Use ONLY numeric digits like '04-20-2026'. DO NOT output any letters like 'Y' or 'M' or 'D').`;
             inputElementsMap.set(label, { type: 'text', el: input });
          }
          else if (input.type === 'checkbox') {
             if (!input.checked) {
                 fieldInstruction = `${label} (Checkbox) - Answer "true" to check, or "false" to leave unchecked`;
                 inputElementsMap.set(label, { type: 'checkbox', el: input });
             } else { continue; }
          }
          else {
             inputElementsMap.set(label, { type: 'text', el: input });
          }

          fieldsToFill[label] = fieldInstruction;
        }
      }

      for (let name in radioGroups) {
          const group = radioGroups[name];
          const isChecked = group.elements.some(item => item.input.checked);
          if (!isChecked) {
              const groupLabel = `Radio Group: ${name}`;
              const optionsList = group.labels.join(", ");
              fieldsToFill[groupLabel] = `Choose exactly ONE from: [${optionsList}]`;
              inputElementsMap.set(groupLabel, { type: 'radio', elements: group.elements });
          }
      }

      if (Object.keys(fieldsToFill).length === 0) {
        console.log("[WD 007] No empty fields found.");
        sendResponse({ success: true });
        return;
      }

      
      const prompt = `
        You are an intelligent form autofill assistant.
        User Information:
        """${userContext}"""
        
        Target Form Fields and Instructions:
        ${JSON.stringify(fieldsToFill, null, 2)}
        
        Task: Provide the exact text to fill into each field. 
        CRITICAL RULES:
        1. Output ONLY a valid JSON object. 
        2. Keys must be the exact original labels.
        3. For dates, IGNORE input masks like '__-__-____'. Output pure numbers (e.g., "05-01-2026").
        
        Values must be an object with two properties:
          1. "value": Your answer. If not found, use "N/A".
          2. "confidence": Use "high" for factual matches, "low" for generated text.
      `;

      try {
        const aiResponse = await askAI(prompt, apiKey);
        
        let cleanedResponse = aiResponse.trim();
        if (cleanedResponse.startsWith('```')) {
            cleanedResponse = cleanedResponse.replace(/^```(json)?\n?/, '').replace(/\n?```$/, '');
        }

        const answers = JSON.parse(cleanedResponse);
        console.log("[WD 007] Smart AI Answers Received:", answers);

        for (let [label, data] of inputElementsMap) {
          const responseObj = answers[label];
          if (!responseObj || responseObj.value === "N/A" || responseObj.value === "false") continue;

          const val = responseObj.value;
          const conf = responseObj.confidence;
          let targetElement = null;
          let valueApplied = false;

          if (data.type === 'checkbox') {
              if (String(val).toLowerCase() === 'true' && !data.el.checked) {
                  data.el.click(); 
                  targetElement = data.el;
                  valueApplied = true;
              }
          } else if (data.type === 'radio') {
              const targetRadio = data.elements.find(item => item.label.toLowerCase().includes(val.toLowerCase()));
              if (targetRadio && !targetRadio.input.checked) {
                  targetRadio.input.click(); 
                  targetElement = targetRadio.input;
                  valueApplied = true;
              }
          } else if (data.type === 'select') {
              const optionToSelect = Array.from(data.el.options).find(opt => opt.text.toLowerCase().includes(val.toLowerCase()) || opt.value.toLowerCase() === val.toLowerCase());
              if (optionToSelect) {
                  setNativeValue(data.el, optionToSelect.value); 
                  targetElement = data.el;
                  valueApplied = true;
              }
          } else {
              setNativeValue(data.el, val); 
              targetElement = data.el;
              valueApplied = true;
          }
          
          if (valueApplied && targetElement) {
            if (conf === 'low') {
                targetElement.style.border = "2px solid #f59e0b"; 
                targetElement.style.backgroundColor = "#fffbeb";
                targetElement.title = "AI generated this text. Please review.";
            } else {
                targetElement.style.border = "2px solid #10b981"; 
                targetElement.style.backgroundColor = "#ecfdf5";
            }
          }
        }
      } catch (error) {
        console.error(`[WD 007] AI Batch filling failed:`, error);
      }
      
      console.log("[WD 007] Form filling complete!");
      sendResponse({ success: true });
    });

    return true; 
  }
});