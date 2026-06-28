// Mock data and responses for Aegis AI Medical Assistant
// Used when Gemini API Key is not configured, providing a rich, realistic medical AI simulation.

export const MOCK_DIAGNOSES = {
  "chest pain": {
    isEmergency: true,
    redFlags: [
      "Pain radiating to left arm, neck, jaw, or back",
      "Shortness of breath, dizziness, or sweating",
      "Pressure, tightness, pressure, or squeezing in center of chest lasting more than a few minutes"
    ],
    summary: "Chest pain can indicate a critical cardiovascular event such as myocardial infarction (heart attack) or pulmonary embolism.",
    explanation: "You reported experiencing chest pain. This symptom requires immediate, urgent clinical evaluation because it can be a sign of a heart attack or other life-threatening conditions. Do not wait to see if it gets better.",
    guidance: "Please call 911 (or your local emergency services) immediately or go to the nearest emergency room. Sit down, try to remain calm, and do not drive yourself to the hospital."
  },
  "difficulty breathing": {
    isEmergency: true,
    redFlags: [
      "Struggling to speak in full sentences",
      "Blue or gray lips, face, or nails (cyanosis)",
      "Confusion, severe anxiety, or drowsiness"
    ],
    summary: "Difficulty breathing (dyspnea) can indicate severe asthma flare-ups, allergic reactions (anaphylaxis), pneumonia, or heart failure.",
    explanation: "Shortness of breath or difficulty breathing means your body is not getting enough oxygen. This is a critical warning sign that needs urgent emergency care.",
    guidance: "Seek emergency medical assistance immediately. Use a rescue inhaler if you have asthma. Sit upright and avoid physical exertion."
  },
  "sudden weakness": {
    isEmergency: true,
    redFlags: [
      "Sudden numbness or weakness in the face, arm, or leg, especially on one side of the body",
      "Sudden confusion, trouble speaking or understanding speech",
      "Sudden trouble seeing in one or both eyes, or loss of balance"
    ],
    summary: "These are classic signs of a stroke (cerebrovascular accident). Time is critical for treating stroke symptoms.",
    explanation: "Sudden onset of weakness (especially unilateral/one-sided) and speech difficulties indicate a potential blockage or rupture of a blood vessel in the brain.",
    guidance: "Act FAST. Call 911 or emergency services immediately. Note the time when the symptoms first appeared, as some emergency treatments are time-sensitive."
  },
  "headache": {
    isEmergency: false,
    summary: "Symptomatic headache. Most common types are tension headaches, migraines, or dehydration-related headaches.",
    explanation: "A headache is pain in any region of the head. While most headaches are benign and resolve with rest, hydration, or over-the-counter pain relievers, they can sometimes be caused by stress, lack of sleep, or sinus congestion.",
    guidance: "Ensure you are hydrated, rest in a dark, quiet room, and monitor for any sudden increase in severity. If accompanied by a stiff neck, high fever, confusion, or visual changes, seek emergency care immediately.",
    questions: ["How long have you had the headache?", "Is the pain throbbing, dull, or sharp?", "Are you experiencing any nausea or sensitivity to light?"]
  },
  "fever": {
    isEmergency: false,
    summary: "Elevated body temperature, typically indicative of an immune response to an infection (viral or bacterial).",
    explanation: "A fever is a temporary increase in your body temperature, often due to an illness. It is a sign that your immune system is actively fighting off an infection.",
    guidance: "Drink plenty of fluids, rest, and use over-the-counter fever reducers (like paracetamol/acetaminophen or ibuprofen) if you feel uncomfortable. Seek medical care if the fever exceeds 103°F (39.4°C) or lasts more than 3 days.",
    questions: ["What is your current temperature?", "Do you have other symptoms like a cough, sore throat, or body aches?", "How long have you had the fever?"]
  },
  "cough": {
    isEmergency: false,
    summary: "Respiratory cough reflex, possibly related to viral respiratory infection, allergies, or bronchitis.",
    explanation: "A cough is your body's way of clearing irritants, mucus, or foreign particles from your lungs and throat. It is very common with colds, flu, or seasonal allergies.",
    guidance: "Stay hydrated by drinking warm liquids, use honey (for adults/children over 1 year) to soothe your throat, and use a humidifier. If you cough up blood, have chest pain, or wheeze, consult a healthcare provider.",
    questions: ["Is it a dry cough or are you coughing up mucus?", "Have you been exposed to anyone who is sick?", "Is it worse at night or after physical activity?"]
  },
  "skin rash": {
    isEmergency: false,
    summary: "Dermatological rash. Could be contact dermatitis, eczema, hives, or a mild viral exanthem.",
    explanation: "A rash is a noticeable change in the texture or color of your skin. It can be itchy, dry, bumpy, or warm. Rashes are often caused by contact with irritating substances, allergic reactions, or infections.",
    guidance: "Avoid scratching the area to prevent infection. You can apply a cool compress or mild over-the-counter hydrocortisone cream. If the rash spreads rapidly, causes severe pain, or is accompanied by a fever, consult a doctor.",
    questions: ["Have you used any new soaps, lotions, or detergents?", "Is the rash itchy or painful?", "Where on your body did the rash start?"]
  }
};

export const MOCK_REPORTS = {
  "cbc": {
    title: "Complete Blood Count (CBC) Report",
    summary: "Mild anemia indicated by slightly low hemoglobin and red blood cell count.",
    explanation: "A Complete Blood Count measures the cells in your blood. Your results show a slightly lower number of Red Blood Cells (RBC) and Hemoglobin than typical. This suggests mild anemia, which is often caused by low iron levels. All other markers, including White Blood Cells (fighting infection) and Platelets (helping blood clot), are in the normal range.",
    patientFriendly: "Your blood count is mostly healthy, but your 'oxygen carriers' (hemoglobin) are just a little bit low. This might make you feel slightly more tired than usual. It's common and often easily treated with dietary changes or iron supplements after talking with your doctor.",
    recommendations: [
      "Incorporate more iron-rich foods (like spinach, red meat, beans) into your diet.",
      "Consider getting your ferritin (iron stores) levels checked.",
      "Discuss with your primary care physician at your next visit."
    ]
  },
  "lipid": {
    title: "Lipid (Cholesterol) Panel",
    summary: "Elevated LDL (bad) cholesterol and borderline high total cholesterol.",
    explanation: "A Lipid Panel measures fats in your blood. Your LDL (Low-Density Lipoprotein), often called 'bad cholesterol', is elevated at 145 mg/dL (optimal is under 100). High LDL can build up in the walls of your arteries over time. Your HDL ('good cholesterol') and Triglycerides are within normal, healthy limits.",
    patientFriendly: "Your total and 'bad' cholesterol levels are higher than ideal. Think of LDL as sticky material that can build up in pipes. Keeping it low keeps your cardiovascular system clear. This is very manageable through nutrition, exercise, and sometimes medication.",
    recommendations: [
      "Reduce intake of saturated fats and trans fats.",
      "Increase daily dietary fiber (oats, whole grains, fruits, vegetables).",
      "Aim for at least 150 minutes of moderate cardiovascular exercise per week.",
      "Re-test in 3 to 6 months."
    ]
  },
  "urinalysis": {
    title: "Urinalysis Report",
    summary: "Possible urinary tract infection (UTI) suggested by presence of nitrites and moderate white blood cells.",
    explanation: "A urinalysis tests the chemical and cellular composition of urine. Your report shows the presence of 'Nitrites' and an elevated number of 'Leukocytes' (white blood cells). These findings are classic markers for a urinary tract infection (UTI), as white blood cells rush to fight off bacteria.",
    patientFriendly: "Your test suggests you may have a mild urinary tract infection (UTI). This is a common bacterial infection in the bladder that is easily treated with a short course of antibiotics from your doctor.",
    recommendations: [
      "Drink plenty of water to help flush out the urinary system.",
      "Avoid caffeine, alcohol, and spicy foods which can irritate the bladder.",
      "Consult a doctor to get a prescription for antibiotics if symptoms like burning during urination or urgency are present."
    ]
  }
};

export const MOCK_IMAGES = {
  "rash": {
    label: "Contact Dermatitis / Mild Eczema",
    confidence: "84%",
    analysis: "Visual features show localized erythema (redness) with mild scaling and no visible purulent discharge. The borders are irregular but not raised, suggesting an inflammatory response to an external allergen or dry skin rather than a systemic infection.",
    explanation: "The uploaded image looks like an inflamed patch of skin, typical of eczema or a mild allergic reaction from touching something irritating (like a harsh soap or specific plant).",
    safetyWarning: "Monitor for signs of secondary infection: increasing warmth, throbbing pain, pus/drainage, or spreading red streaks. Seek professional medical evaluation for an accurate diagnosis.",
    recommendations: [
      "Apply a cool, damp compress to soothe the skin.",
      "Avoid scratching, which can break the skin and invite bacteria.",
      "Use fragrance-free moisturizers and avoid harsh soaps.",
      "Consider a mild over-the-counter hydrocortisone cream (0.5% - 1%) for temporary itch relief."
    ]
  },
  "eye": {
    label: "Mild Conjunctivitis (Pink Eye)",
    confidence: "78%",
    analysis: "The image shows diffuse redness of the sclera (white part of the eye) with mild watery discharge. No pupillary asymmetry or severe corneal opacity is observed, suggesting a viral or allergic conjunctivitis.",
    explanation: "This looks like conjunctivitis, commonly known as pink eye. It is an inflammation of the clear membrane covering the white part of your eye. It can be caused by viruses, bacteria, or allergies.",
    safetyWarning: "If you experience severe eye pain, changes in your vision (blurriness or sensitivity to light), or thick green/yellow discharge, see an eye doctor immediately.",
    recommendations: [
      "Avoid touching or rubbing your eye to prevent spreading it to the other eye or other people.",
      "Use clean, warm compresses over the closed eye.",
      "Wash your hands frequently with soap and water.",
      "Discontinue wearing contact lenses until fully resolved."
    ]
  },
  "xray": {
    label: "Normal Chest X-Ray (No Acute Pathology)",
    confidence: "91%",
    analysis: "Lung fields appear clear bilaterally. No consolidations, infiltrates, or pleural effusions detected. Cardiomediastinal silhouette is within normal limits. Bony structures are intact.",
    explanation: "The chest X-ray appears clear, indicating that the lungs are fully expanded without fluid, infection (like pneumonia), or obvious abnormalities. The heart size also looks normal.",
    safetyWarning: "A normal X-ray does not rule out all respiratory conditions (such as asthma, bronchitis, or pulmonary embolisms). Always correlate with clinical symptoms like cough or breathing trouble.",
    recommendations: [
      "Discuss these results with the ordering physician for clinical correlation.",
      "If you have an active cough or chest discomfort, follow your doctor's treatment plan even if the X-ray is clear."
    ]
  }
};

// Simulated AI prompt builder and fallback engine
export function getSimulatedResponse(messageText) {
  const query = messageText.toLowerCase().trim();
  
  // 1. Emergency Pre-checks
  if (query.includes("chest pain") || query.includes("heart attack") || query.includes("angina") || (query.includes("pain") && query.includes("chest"))) {
    return createResponsePayload(MOCK_DIAGNOSES["chest pain"]);
  }
  if (query.includes("breathing") || query.includes("short of breath") || query.includes("suffocating") || query.includes("asthma attack") || query.includes("dyspnea")) {
    return createResponsePayload(MOCK_DIAGNOSES["difficulty breathing"]);
  }
  if (query.includes("weakness") && (query.includes("side") || query.includes("arm") || query.includes("face") || query.includes("stroke") || query.includes("speech"))) {
    return createResponsePayload(MOCK_DIAGNOSES["sudden weakness"]);
  }

  // 2. Common Symptoms Matching
  for (const [key, value] of Object.entries(MOCK_DIAGNOSES)) {
    if (query.includes(key)) {
      return createResponsePayload(value);
    }
  }

  // 3. Fallback General Medical Advice
  return {
    isEmergency: false,
    summary: "General medical inquiry response.",
    explanation: `I've received your query: "${messageText}". I am currently running in simulation mode. Based on general guidelines, this does not immediately match a critical emergency category, but symptoms should always be monitored.`,
    guidance: "Please keep track of how long you have felt this way, the severity (on a scale of 1-10), and if any new symptoms develop. Consult a doctor for diagnostic tests.",
    questions: [
      "When did you first notice this symptom?",
      "Does anything make it feel better or worse?",
      "Are you currently taking any medications?"
    ]
  };
}

function createResponsePayload(diagnosis) {
  return {
    isEmergency: diagnosis.isEmergency,
    redFlags: diagnosis.redFlags || [],
    summary: diagnosis.summary,
    explanation: diagnosis.explanation,
    guidance: diagnosis.guidance,
    questions: diagnosis.questions || []
  };
}
