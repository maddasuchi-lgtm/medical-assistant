# Aegis AI — Medical Assistant Bot & Triage Dashboard

Aegis AI is a premium, user-friendly, and responsible AI-powered medical assistant dashboard built for the **AI Model Development Contest**. It helps patients evaluate symptoms, translate complex medical lab reports into simple terms, triage skin lesions/images, and detect critical emergency red flags.

## Key Features

1. **Symptom Checker Chatbot**: Responsive messaging system with built-in medical safety boundaries, predefined starting points, and interactive patient follow-up queries.
2. **Multimodal Report & Image Lab**:
   - **Document OCR/Text Parser**: Decodes complete blood count (CBC) or lipid panel reports, explaining markers (like LDL or Hemoglobin) in plain English.
   - **Vision Triage**: Analyzes skin rashes or scans (e.g. conjunctivitis, eczema) using multimodal vision processing.
   - **Demo Presets**: Preloaded test templates (CBC, Lipid, Rash, X-Ray) for quick demo videos without needing external files.
3. **Emergency Red-Flag Guidance**: A dedicated quick-triage form targeting major critical symptoms (chest pain, FAST stroke signs, breathing issues) with flashing alerts and emergency directions.
4. **Dual-Mode System Integration**:
   - **Simulator Mode (Offline)**: Works out of the box using built-in diagnostic rule libraries (`mockData.js`) for reliable video recordings and demo trials.
   - **Live API Mode (Multimodal)**: Simple toggle to connect the app directly to Google Gemini's `gemini-1.5-flash` model. Uploaded images are read in real-time, converted to base64, and analyzed via the Gemini API.
5. **Privacy First & HIPAA Aligned**: Zero remote storage. All uploads are processed in memory client-side.
6. **Detailed Technical tab**: Clear contest documentation of the model configuration, prompt engineering instruction parameters, and workflow diagrams.

---

## Project Structure

```bash
ai-medical/
├── index.html        # Main dashboard structure & layout with descriptive IDs
├── styles.css        # Premium dark slate-navy theme & glassmorphic styling
├── app.js            # Main controller, state management, and Gemini API fetch
├── mockData.js       # Offline diagnostics library & demo assets
├── package.json      # Vite local server settings
└── README.md         # Setup and walkthrough instructions
```

---

## Getting Started & Running Locally

### Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed.

### Setup and Start Dev Server

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Launch the application**:
   ```bash
   npm run dev
   ```
   This will spin up a local development server at `http://localhost:3000` and automatically open it in your browser.

---

## Technical Contest Highlights

### Safety Guardrails Prompt
Our system instructs the Gemini model to maintain strict boundaries:
```javascript
You are Aegis, a responsible preliminary medical assistant bot.
1. Under no circumstance provide a definitive diagnosis.
2. Translate all clinical findings (like WBC, Hemoglobin, LDL) into patient-friendly, easy-to-understand explanations.
3. If emergency symptoms (chest pain, stroke symptoms, breathlessness) are detected, immediately prioritize emergency red-flag warnings.
4. State that this is for educational & preliminary support only, and recommend consulting a physician.
```

### Multimodal Vision Workflow
1. Uploaded files (JPEG, PNG, etc.) are converted to Base64 in `app.js`.
2. The payload is sent with system instructions directly to the `gemini-1.5-flash` endpoint using clean, dependency-free REST calls:
   `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`
