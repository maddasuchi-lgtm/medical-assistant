import { MOCK_DIAGNOSES, MOCK_REPORTS, MOCK_IMAGES, getSimulatedResponse } from './mockData.js';

// Application State
let isApiLiveMode = false;
let geminiApiKey = '';
let currentActiveTab = 'chat';
let selectedResultTab = 'friendly';
let uploadedFileBase64 = null;
let uploadedFileMimeType = null;
let uploadedFileName = '';

// DOM Elements
const disclaimerModal = document.getElementById('disclaimer-modal');
const acceptDisclaimerBtn = document.getElementById('accept-disclaimer-btn');
const pageTitle = document.getElementById('page-title');
const systemStatusText = document.getElementById('system-status-text');

// Chat DOM Elements
const chatMessagesContainer = document.getElementById('chat-messages-container');
const chatUserInput = document.getElementById('chat-user-input');
const chatTypingIndicator = document.getElementById('chat-typing-indicator');
const triageBadge = document.getElementById('triage-badge');
const triageSummaryText = document.getElementById('triage-summary-text');

// API Settings DOM
const apiModeToggle = document.getElementById('api-mode-toggle');
const modeText = document.getElementById('mode-text');
const apiKeyGroup = document.getElementById('api-key-group');
const geminiKeyInput = document.getElementById('gemini-key-input');

// Lab/Analyzer DOM
const dropzone = document.getElementById('dropzone');
const labFileInput = document.getElementById('lab-file-input');
const analyzerProcessingBadge = document.getElementById('analyzer-processing-badge');
const analyzerPreviewBox = document.getElementById('analyzer-preview-box');
const previewImageWrapper = document.getElementById('preview-image-wrapper');
const previewImgElement = document.getElementById('preview-img-element');
const previewTextWrapper = document.getElementById('preview-text-wrapper');
const previewFilename = document.getElementById('preview-filename');
const previewFilesize = document.getElementById('preview-filesize');
const previewTextContent = document.getElementById('preview-text-content');
const analyzerProgressWrapper = document.getElementById('analyzer-progress-wrapper');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPct = document.getElementById('progress-pct');
const progressStatusLabel = document.getElementById('progress-status-label');
const analysisResultsContainer = document.getElementById('analysis-results-container');

// Results DOM
const friendlySummary = document.getElementById('friendly-summary');
const friendlyTranslationText = document.getElementById('friendly-translation-text');
const friendlyRecommendationsList = document.getElementById('friendly-recommendations-list');
const clinicalClass = document.getElementById('clinical-class');
const clinicalConfidence = document.getElementById('clinical-confidence');
const clinicalRawTrace = document.getElementById('clinical-raw-trace');
const clinicalRedFlagsAlert = document.getElementById('clinical-red-flags-alert');
const clinicalRedFlagsText = document.getElementById('clinical-red-flags-text');

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
    // Check local storage for safety disclaimer acknowledgement
    const disclaimerAccepted = localStorage.getItem('aegis_disclaimer_accepted');
    if (disclaimerAccepted === 'true') {
        disclaimerModal.classList.add('hidden');
    }

    // Load saved API credentials
    const savedKey = localStorage.getItem('aegis_gemini_key');
    const savedMode = localStorage.getItem('aegis_api_live');
    
    if (savedKey) {
        geminiApiKey = savedKey;
        geminiKeyInput.value = savedKey;
    }
    
    if (savedMode === 'true' && savedKey) {
        isApiLiveMode = true;
        apiModeToggle.checked = true;
        modeText.textContent = 'LIVE GEMINI';
        modeText.className = 'mode-badge live';
        apiKeyGroup.classList.remove('hidden');
        systemStatusText.textContent = 'Live Multimodal AI Connected';
    } else {
        isApiLiveMode = false;
        apiModeToggle.checked = false;
        modeText.textContent = 'SIMULATOR';
        modeText.className = 'mode-badge mock';
        if (savedKey) {
            apiKeyGroup.classList.remove('hidden');
        }
    }

    // Register Drag & Drop event listeners
    setupDragAndDrop();
});

// Event Handlers
acceptDisclaimerBtn.addEventListener('click', () => {
    localStorage.setItem('aegis_disclaimer_accepted', 'true');
    disclaimerModal.classList.add('hidden');
});

// Expose switchTab globally
window.switchTab = function(tabId) {
    // Hide all tab content elements
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

    // Show selected content
    document.getElementById(`tab-content-${tabId}`).classList.add('active');
    // Set nav button active
    document.getElementById(`tab-btn-${tabId}`).classList.add('active');

    currentActiveTab = tabId;

    // Update Header Titles based on active tab
    if (tabId === 'chat') {
        pageTitle.textContent = 'Symptom Checker Chat';
    } else if (tabId === 'analyzer') {
        pageTitle.textContent = 'Report & Image Lab';
    } else if (tabId === 'redflags') {
        pageTitle.textContent = 'Emergency Triage Checker';
    } else if (tabId === 'tech') {
        pageTitle.textContent = 'Architecture & Technical Guide';
    }
};

window.showDisclaimer = function() {
    disclaimerModal.classList.remove('hidden');
};

// API Integration Controls
window.toggleApiMode = function() {
    isApiLiveMode = apiModeToggle.checked;
    
    if (isApiLiveMode) {
        modeText.textContent = 'LIVE GEMINI';
        modeText.className = 'mode-badge live';
        apiKeyGroup.classList.remove('hidden');
        localStorage.setItem('aegis_api_live', 'true');
        
        if (!geminiApiKey) {
            systemStatusText.textContent = 'API Key Required for Live Mode';
            alert('Please input your Gemini API Key in the sidebar field to enable live calls.');
        } else {
            systemStatusText.textContent = 'Live Multimodal AI Connected';
        }
    } else {
        modeText.textContent = 'SIMULATOR';
        modeText.className = 'mode-badge mock';
        localStorage.setItem('aegis_api_live', 'false');
        systemStatusText.textContent = 'Educational Support Mode Active';
    }
};

window.saveApiKey = function() {
    geminiApiKey = geminiKeyInput.value.trim();
    localStorage.setItem('aegis_gemini_key', geminiApiKey);
    if (isApiLiveMode && geminiApiKey) {
        systemStatusText.textContent = 'Live Multimodal AI Connected';
    }
};

// --- CHAT SYSTEM LOGIC ---

window.handleChatKey = function(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
};

window.sendSuggestion = function(text) {
    chatUserInput.value = text;
    sendChatMessage();
};

window.sendChatMessage = async function() {
    const text = chatUserInput.value.trim();
    if (!text) return;

    // Clear input field
    chatUserInput.value = '';

    // Append User Message to container
    appendMessage('user', text);

    // Show typing status
    chatTypingIndicator.classList.remove('hidden');
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;

    try {
        let responseData;
        if (isApiLiveMode && geminiApiKey) {
            responseData = await queryGeminiChat(text);
        } else {
            // Simulated local engine
            await delay(1200); // Simulate network/model thinking
            responseData = getSimulatedResponse(text);
        }

        // Remove typing indicator
        chatTypingIndicator.classList.add('hidden');

        // Handle and display results in UI
        displayBotResponse(responseData);
    } catch (error) {
        console.error('Chat error:', error);
        chatTypingIndicator.classList.add('hidden');
        appendMessage('bot', `⚠️ Connection Error: Failed to fetch analysis. ${error.message || 'Please verify API key and internet connection.'}`);
    }
};

function appendMessage(sender, text, customHtml = '') {
    const wrapper = document.createElement('div');
    wrapper.className = `message-wrapper ${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    
    if (sender === 'bot') {
        avatar.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <path d="M12 8v8"></path>
            <path d="M8 12h8"></path>
        </svg>`;
    } else {
        avatar.textContent = 'PT';
    }

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    // Add small disclaimer for bot responses
    if (sender === 'bot') {
        const disc = document.createElement('div');
        disc.className = 'disclaimer-alert';
        disc.innerHTML = `<strong>Aegis AI disclaimer:</strong> Preliminary info. Consult a doctor.`;
        bubble.appendChild(disc);
    }

    const contentParagraph = document.createElement('p');
    contentParagraph.innerHTML = text.replace(/\n/g, '<br>');
    bubble.appendChild(contentParagraph);

    if (customHtml) {
        const customContainer = document.createElement('div');
        customContainer.innerHTML = customHtml;
        bubble.appendChild(customContainer);
    }

    const time = document.createElement('span');
    time.className = 'message-time';
    const now = new Date();
    time.textContent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    bubble.appendChild(time);

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    chatMessagesContainer.appendChild(wrapper);

    // Auto-scroll chat log
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
}

function displayBotResponse(data) {
    let messageText = '';
    let customHtml = '';

    if (data.isEmergency) {
        messageText = `🚨 **EMERGENCY WARNING DETECTED**\n\n**Summary:** ${data.summary}\n\n**Explanation:** ${data.explanation}\n\n**Urgent Action Guidance:** ${data.guidance}`;
        
        // Highlight triage widget
        triageBadge.className = 'triage-level-badge red';
        triageBadge.innerHTML = '<span>🚨 CRITICAL EMERGENCY</span>';
        triageSummaryText.textContent = `CRITICAL WARNING: ${data.summary}. Call 911 immediately.`;

        // Create alert box html
        customHtml = `<div class="danger-banner" style="margin-top: 10px;">
            <h5>Emergency Red-Flags to Watch:</h5>
            <ul style="margin-left: 15px; font-size: 0.85rem; color: var(--text-main);">
                ${data.redFlags.map(flag => `<li>❌ ${flag}</li>`).join('')}
            </ul>
        </div>`;
    } else {
        messageText = `**Preliminary Analysis:** ${data.summary}\n\n**Detailed Information:** ${data.explanation}\n\n**Patient Guidance:** ${data.guidance}`;
        
        if (data.questions && data.questions.length > 0) {
            customHtml = `<div style="margin-top: 10px; border-top: 1px solid var(--border-color); padding-top: 10px;">
                <p style="font-size: 0.85rem; font-weight: 700; margin-bottom: 5px;">Follow-up context questions to consider:</p>
                <ul style="margin-left: 15px; font-size: 0.8rem; color: var(--text-muted);">
                    ${data.questions.map(q => `<li>❓ ${q}</li>`).join('')}
                </ul>
            </div>`;
        }

        // Reset sidebar triage if normal
        triageBadge.className = 'triage-level-badge green';
        triageBadge.innerHTML = '<span>No Critical Alerts</span>';
        triageSummaryText.textContent = 'AI is running regular preliminary assessments. No emergency red flags detected in current chat history.';
    }

    appendMessage('bot', messageText, customHtml);
}

// REST Client for Gemini chat calls
async function queryGeminiChat(userInput) {
    const sysPrompt = `You are Aegis, a responsible preliminary medical assistant bot. 
Instructions:
1. State clearly that this is for educational and preliminary support only and is NOT a substitute for a qualified doctor.
2. Prioritize safety: identify if there is any indication of a cardiovascular event, difficulty breathing, stroke signs, or severe poisoning.
3. Respond in structured JSON only, matching this schema:
{
  "isEmergency": boolean,
  "redFlags": string[],
  "summary": "Short 1-sentence diagnostic category",
  "explanation": "Patient-friendly details in simple language",
  "guidance": "Recommended next steps / warning recommendations",
  "questions": string[] (questions to narrow down symptoms)
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [
                    { text: sysPrompt },
                    { text: `Assess this patient query: "${userInput}"` }
                ]
            }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const resJson = await response.json();
    const resultText = resJson.candidates[0].content.parts[0].text;
    return JSON.parse(resultText.trim());
}


// --- REPORT & IMAGE LAB SYSTEM LOGIC ---

function setupDragAndDrop() {
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
        }, false);
    });

    dropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            processUploadedFile(files[0]);
        }
    }, false);
}

window.triggerFileSelect = function() {
    labFileInput.click();
};

window.handleFileSelect = function(e) {
    const files = e.target.files;
    if (files.length > 0) {
        processUploadedFile(files[0]);
    }
};

function processUploadedFile(file) {
    uploadedFileName = file.name;
    uploadedFileMimeType = file.type;

    // UI Feedback: Reset previous results
    analysisResultsContainer.classList.add('hidden');
    analyzerPreviewBox.classList.remove('empty');
    previewImageWrapper.classList.add('hidden');
    previewTextWrapper.classList.add('hidden');
    analyzerProcessingBadge.textContent = 'Processing File...';
    analyzerProcessingBadge.className = 'badge-neutral';

    // Show progress bar
    analyzerProgressWrapper.classList.remove('hidden');
    updateProgressBar(0, 'Reading file...');

    const reader = new FileReader();
    
    if (file.type.startsWith('image/')) {
        reader.onload = function(event) {
            uploadedFileBase64 = event.target.result.split(',')[1];
            
            // Show image preview
            previewImgElement.src = event.target.result;
            previewImageWrapper.classList.remove('hidden');
            
            // Run analysis pipeline
            runAnalysisPipeline('image');
        };
        reader.readAsDataURL(file);
    } else {
        // Assume text/PDF
        reader.onload = function(event) {
            uploadedFileBase64 = null; // Plain text
            const textContent = event.target.result;
            
            previewFilename.textContent = file.name;
            previewFilesize.textContent = `${(file.size / 1024).toFixed(1)} KB`;
            previewTextContent.textContent = textContent.slice(0, 1000) + (textContent.length > 1000 ? '\n...[Content Truncated]...' : '');
            previewTextWrapper.classList.remove('hidden');
            
            runAnalysisPipeline('report', textContent);
        };
        reader.readAsText(file);
    }
}

// Simulate parser pipeline with animations
async function runAnalysisPipeline(fileType, textContent = '') {
    // Stage 1: Load file content
    await animateProgress(0, 30, 'Decrypting data structures...', 400);

    // Stage 2: OCR/Vision scan
    await animateProgress(30, 70, fileType === 'image' ? 'Running visual feature scans...' : 'Parsing medical abbreviations & records...', 800);

    // Stage 3: Fetch findings
    await animateProgress(70, 100, 'Generating patient translation...', 500);

    analyzerProgressWrapper.classList.add('hidden');
    analyzerProcessingBadge.textContent = 'Complete';
    analyzerProcessingBadge.className = 'badge-neutral';

    try {
        let analysisResult;
        if (isApiLiveMode && geminiApiKey) {
            analysisResult = await queryGeminiLab(fileType, textContent);
        } else {
            // Simulator fallbacks
            if (fileType === 'image') {
                analysisResult = MOCK_IMAGES['rash']; // Default mock
            } else {
                analysisResult = MOCK_REPORTS['cbc'];  // Default mock
            }
        }
        
        displayLabResults(analysisResult);
    } catch (error) {
        console.error('Lab analysis error:', error);
        alert('Failed to analyze medical file. Error: ' + error.message);
    }
}

// REST Client for Multimodal Vision & Text Lab requests
async function queryGeminiLab(fileType, textContent) {
    let promptText = '';
    let parts = [];

    if (fileType === 'image') {
        promptText = `You are Aegis, a medical assistant. Examine this clinical image (skin lesion, rash, etc.). 
Analyze visual parameters and respond in structured JSON format only:
{
  "label": "Potential Skin Condition Category",
  "confidence": "Estimated accuracy match percentage",
  "analysis": "Clinical features observed (color, border, symmetry)",
  "explanation": "What this means in basic, patient-friendly terms",
  "safetyWarning": "Signs of secondary infection or critical alerts to trigger immediate doctor visits",
  "recommendations": ["Symptom comfort measure 1", "Comfort measure 2"]
}`;

        parts.push({ text: promptText });
        parts.push({
            inlineData: {
                mimeType: uploadedFileMimeType || 'image/jpeg',
                data: uploadedFileBase64
            }
        });
    } else {
        promptText = `You are Aegis, a medical report assistant. Extract details from this medical report text:
"${textContent}"
Deconstruct medical terms and respond in structured JSON format only:
{
  "title": "Clean medical report name",
  "summary": "Key takeaway summary sentence of the overall report",
  "explanation": "Clinical details and metrics translated in detailed layman words",
  "patientFriendly": "Basic summary explaining what this means to the patient without complex doctor terms",
  "recommendations": ["Follow-up medical step or comfort measure 1", "Recommended step 2"]
}`;
        parts.push({ text: promptText });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const resJson = await response.json();
    const result = resJson.candidates[0].content.parts[0].text;
    return JSON.parse(result.trim());
}

function displayLabResults(data) {
    analysisResultsContainer.classList.remove('hidden');

    // Populate patient friendly tab
    if (data.title || data.label) {
        friendlySummary.innerHTML = `<strong>Identified Category:</strong> ${data.title || data.label}`;
    }
    
    friendlyTranslationText.textContent = data.patientFriendly || data.explanation || '';
    
    friendlyRecommendationsList.innerHTML = '';
    const recs = data.recommendations || [];
    recs.forEach(rec => {
        const li = document.createElement('li');
        li.textContent = rec;
        friendlyRecommendationsList.appendChild(li);
    });

    // Populate clinical data tab
    clinicalClass.textContent = data.title || data.label || 'Standard Report';
    clinicalConfidence.textContent = data.confidence || '90%';
    clinicalRawTrace.textContent = JSON.stringify(data, null, 2);

    // Populate red flags banner if safety warning or warnings present
    if (data.safetyWarning) {
        clinicalRedFlagsAlert.classList.remove('hidden');
        clinicalRedFlagsText.textContent = data.safetyWarning;
    } else {
        clinicalRedFlagsAlert.classList.add('hidden');
    }

    // Default to friendly results tab
    switchResultTab('friendly');
}

// Preset assets handlers (Used to bypass local file uploads for simple video demo)
window.loadPresetReport = async function(presetKey) {
    const reportData = MOCK_REPORTS[presetKey];
    if (!reportData) return;

    // Reset UI
    analysisResultsContainer.classList.add('hidden');
    analyzerPreviewBox.classList.remove('empty');
    previewImageWrapper.classList.add('hidden');
    previewTextWrapper.classList.remove('hidden');
    
    previewFilename.textContent = `${presetKey}_report.txt`;
    previewFilesize.textContent = '1.2 KB';
    
    // Create realistic looking clinical text
    let reportTxt = '';
    if (presetKey === 'cbc') {
        reportTxt = `CLINICAL LAB LABS INC.\nTEST: COMPLETE BLOOD COUNT\nPATIENT: GUEST\nDATE: 06/12/2026\n-----------------------------\nRed Blood Cell Count (RBC) : 3.8 x10^6/uL (Low)\nHemoglobin (Hgb)           : 11.2 g/dL   (Low)\nWhite Blood Cells (WBC)    : 6.4 x10^3/uL  (Normal)\nPlatelets                  : 245 x10^3/uL  (Normal)`;
    } else if (presetKey === 'lipid') {
        reportTxt = `CARDIO HEALTH CLINIC\nTEST: LIPID PANEL\nDATE: 06/11/2026\n-----------------------------\nTotal Cholesterol   : 210 mg/dL   (High)\nLDL Cholesterol     : 145 mg/dL   (Elevated)\nHDL Cholesterol     : 48 mg/dL    (Normal)\nTriglycerides       : 135 mg/dL   (Normal)`;
    }
    
    previewTextContent.textContent = reportTxt;

    analyzerProgressWrapper.classList.remove('hidden');
    await animateProgress(0, 100, 'Parsing preset data...', 1200);
    analyzerProgressWrapper.classList.add('hidden');

    displayLabResults(reportData);
};

window.loadPresetImage = async function(presetKey) {
    const imgData = MOCK_IMAGES[presetKey];
    if (!imgData) return;

    // Reset UI
    analysisResultsContainer.classList.add('hidden');
    analyzerPreviewBox.classList.remove('empty');
    previewTextWrapper.classList.add('hidden');
    previewImageWrapper.classList.remove('hidden');

    // Load mock images from web or local (we can use solid color/svg placeholders)
    if (presetKey === 'rash') {
        previewImgElement.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23df4040" opacity="0.15"/><circle cx="150" cy="100" r="45" fill="%23d02020" opacity="0.3"/><circle cx="130" cy="90" r="30" fill="%23e53935" opacity="0.45"/><circle cx="160" cy="115" r="20" fill="%23b71c1c" opacity="0.5"/><text x="10" y="25" fill="%23fff" font-family="sans-serif" font-size="12">Skin Lesion Demo Specimen</text></svg>';
        uploadedFileMimeType = 'image/svg+xml';
    } else if (presetKey === 'xray') {
        previewImgElement.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%231a2436"/><ellipse cx="90" cy="100" rx="35" ry="70" fill="none" stroke="%234b6584" stroke-width="3"/><ellipse cx="210" cy="100" rx="35" ry="70" fill="none" stroke="%234b6584" stroke-width="3"/><circle cx="150" cy="100" r="25" fill="%234b6584" opacity="0.5"/><path d="M150,20 L150,180" stroke="%234b6584" stroke-width="4"/><text x="10" y="25" fill="%23fff" font-family="sans-serif" font-size="12">Chest X-Ray Demo Specimen</text></svg>';
        uploadedFileMimeType = 'image/svg+xml';
    }

    analyzerProgressWrapper.classList.remove('hidden');
    await animateProgress(0, 100, 'Scanning image pixels...', 1500);
    analyzerProgressWrapper.classList.add('hidden');

    displayLabResults(imgData);
};

window.switchResultTab = function(tabKey) {
    document.querySelectorAll('.res-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.res-tab-content').forEach(cont => cont.classList.remove('active'));

    document.getElementById(`res-tab-${tabKey}`).classList.add('active');
    document.getElementById(`res-content-${tabKey}`).classList.add('active');
    selectedResultTab = tabKey;
};


// --- EMERGENCY TRIAGE SYSTEM LOGIC ---

window.evaluateEmergencyTriage = function() {
    const isChestPain = document.getElementById('em-chest-pain').checked;
    const isStroke = document.getElementById('em-stroke').checked;
    const isBreath = document.getElementById('em-breath').checked;
    const isConscious = document.getElementById('em-consciousness').checked;

    const hasEmergency = isChestPain || isStroke || isBreath || isConscious;
    const outputBox = document.getElementById('triage-decision-output');
    const decisionTitle = document.getElementById('decision-title');
    const decisionDesc = document.getElementById('decision-desc');
    const phoneDetails = document.getElementById('emergency-phone-details');

    if (hasEmergency) {
        outputBox.className = 'triage-decision-output red-state';
        outputBox.querySelector('.decision-icon').textContent = '🚨';
        decisionTitle.textContent = 'URGENT MEDICAL ATTENTION REQUIRED';
        decisionDesc.textContent = 'Based on the checklist details selected, the patient is experiencing critical emergency red-flag symptoms. Time is vital.';
        phoneDetails.classList.remove('hidden');

        // Update triage banner on sidebar as well
        triageBadge.className = 'triage-level-badge red';
        triageBadge.innerHTML = '<span>🚨 CRITICAL EMERGENCY</span>';
        triageSummaryText.textContent = 'Emergency Triage checklist reported critical symptoms. Direct patient guidance triggered.';
    } else {
        outputBox.className = 'triage-decision-output green-state';
        outputBox.querySelector('.decision-icon').textContent = '✅';
        decisionTitle.textContent = 'No Immediate Red Flags Checked';
        decisionDesc.textContent = 'Please complete the checklist if symptoms worsen. Continue to monitor for severe distress.';
        phoneDetails.classList.add('hidden');

        // Restore sidebar triage
        triageBadge.className = 'triage-level-badge green';
        triageBadge.innerHTML = '<span>No Critical Alerts</span>';
        triageSummaryText.textContent = 'AI is running regular preliminary assessments. No emergency red flags detected in current chat history.';
    }
};


// --- HELPERS ---

function updateProgressBar(pct, statusText) {
    progressBarFill.style.width = `${pct}%`;
    progressPct.textContent = `${pct}%`;
    progressStatusLabel.textContent = statusText;
}

function animateProgress(start, end, text, duration) {
    return new Promise(resolve => {
        let current = start;
        const range = end - start;
        const stepTime = Math.abs(Math.floor(duration / range));
        
        const timer = setInterval(() => {
            current += 1;
            updateProgressBar(current, text);
            if (current >= end) {
                clearInterval(timer);
                resolve();
            }
        }, stepTime);
    });
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

window.copyCodePrompt = function() {
    const codeText = document.getElementById('system-prompt-code').textContent;
    navigator.clipboard.writeText(codeText).then(() => {
        alert('System prompt copied to clipboard!');
    });
};
