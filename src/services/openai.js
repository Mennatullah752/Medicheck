// OpenAI Symptom Analysis Service

// Mock data generator for Demo Mode
const generateMockAnalysis = (symptomsText) => {
  const query = symptomsText.toLowerCase();
  
  if (query.includes('chest pain') || query.includes('heart') || query.includes('cardiac') || query.includes('pressure in chest')) {
    return {
      conditions: [
        { name: "Acute Coronary Syndrome (Angina / Heart Attack)", probability: 75, explanation: "Symptoms of chest discomfort, pressure, or radiating pain are primary clinical signs of potential myocardial ischemia." },
        { name: "Myocarditis or Pericarditis", probability: 45, explanation: "Inflammation of the heart muscle or surrounding sac, often presenting after viral illness." },
        { name: "Panic Attack / Anxiety Disorder", probability: 35, explanation: "Anxiety can closely mimic acute cardiac symptoms, including chest tightness and hyperventilation." }
      ],
      riskLevel: "High",
      severityExplanation: "Chest discomfort or pressure is considered a high-risk symptom because it could indicate a life-threatening cardiac event.",
      recommendedActions: [
        "Call emergency services (911 or your local emergency number) immediately.",
        "Chew a standard adult aspirin (325mg) if you are not allergic and do not have contraindications.",
        "Sit down, rest, and try to remain calm while waiting for help.",
        "Do not attempt to drive yourself to the emergency room."
      ],
      emergencyWarning: "CRITICAL WARNING: If your chest pain radiates to your left arm, jaw, neck, or back, or is accompanied by shortness of breath, sweating, or dizziness, seek IMMEDIATE EMERGENCY MEDICAL ATTENTION.",
      summary: "Potential acute cardiac event. Emergency evaluation is strongly recommended."
    };
  }

  if (query.includes('shortness of breath') || query.includes('breathing') || query.includes('difficulty breathing') || query.includes('asthma')) {
    return {
      conditions: [
        { name: "Asthma Exacerbation", probability: 70, explanation: "Airway hyper-responsiveness causing bronchospasm and limited airflow, typically presenting with wheezing." },
        { name: "Acute Bronchitis or Pneumonia", probability: 60, explanation: "Lower respiratory tract infection causing inflammation, accumulation of mucus, and impaired gas exchange." },
        { name: "Pulmonary Embolism", probability: 30, explanation: "A blood clot blocking a major artery in the lungs. High risk, requires emergency exclusion." }
      ],
      riskLevel: "High",
      severityExplanation: "Shortness of breath indicates potential respiratory distress and compromised oxygen saturation, which requires urgent clinical attention.",
      recommendedActions: [
        "If you have a rescue inhaler (e.g., Albuterol), use it immediately as directed.",
        "Sit in an upright position (leaning forward slightly) to ease breathing effort.",
        "Loosen tight clothing and try to practice pursed-lip breathing.",
        "Seek immediate emergency medical evaluation if breathing does not improve within minutes."
      ],
      emergencyWarning: "EMERGENCY ALERT: Severe breathing difficulty, bluish lips or face, or inability to speak in full sentences represents respiratory failure. Call emergency services immediately.",
      summary: "Respiratory compromise showing signs of distress. Urgent evaluation recommended."
    };
  }

  if (query.includes('abdominal') || query.includes('stomach') || query.includes('appendix') || query.includes('belly')) {
    return {
      conditions: [
        { name: "Acute Gastroenteritis", probability: 65, explanation: "Inflammation of the stomach and intestines, usually viral or bacterial, causing cramps and discomfort." },
        { name: "Appendicitis", probability: 40, explanation: "Inflammation of the appendix, typically starting around the navel and migrating to the lower right abdomen." },
        { name: "Cholecystitis (Gallstones)", probability: 35, explanation: "Gallbladder inflammation, often causing severe upper right quadrant pain radiating to the shoulder." }
      ],
      riskLevel: "Medium",
      severityExplanation: "Abdominal pain has numerous origins, some of which (like appendicitis or bowel obstruction) require prompt surgical evaluation.",
      recommendedActions: [
        "Avoid eating solid foods or drinking large volumes of water until evaluated.",
        "Do not take pain relievers (like ibuprofen or aspirin) or laxatives as they may mask symptoms or worsen underlying issues.",
        "Monitor for localized pain progression, fever, or persistent vomiting.",
        "Consult a physician or visit an urgent care center if pain worsens or concentrates in the lower right side."
      ],
      emergencyWarning: "WARNING: Sudden, severe abdominal pain that is hot to touch, rigid, or accompanied by high fever, persistent vomiting, or inability to keep fluids down requires immediate evaluation.",
      summary: "Localized abdominal distress. Watch for migrating pain to the lower right quadrant."
    };
  }

  if (query.includes('fever') || query.includes('cough') || query.includes('sore throat') || query.includes('flu') || query.includes('cold')) {
    return {
      conditions: [
        { name: "Viral Upper Respiratory Infection (Common Cold)", probability: 85, explanation: "Mild viral infection of the nose and throat, characterized by sneezing, sore throat, and low-grade fever." },
        { name: "Influenza (Seasonal Flu)", probability: 65, explanation: "Acute respiratory infection causing sudden high fever, dry cough, body aches, and fatigue." },
        { name: "Mild COVID-19 Infection", probability: 55, explanation: "Coronavirus infection causing respiratory symptoms, fever, body aches, or loss of taste/smell." }
      ],
      riskLevel: "Low",
      severityExplanation: "Standard viral symptoms with mild fever are generally self-limiting and manageable at home, provided there is no respiratory distress.",
      recommendedActions: [
        "Rest abundantly and stay hydrated with water, herbal teas, or electrolyte solutions.",
        "Use over-the-counter fever reducers/pain relievers (such as Acetaminophen/Paracetamol or Ibuprofen) if appropriate.",
        "Monitor your body temperature periodically.",
        "Isolate and wear a mask if in contact with high-risk individuals."
      ],
      emergencyWarning: null,
      summary: "Likely viral respiratory infection. Standard supportive home care is recommended."
    };
  }

  if (query.includes('headache') || query.includes('migraine') || query.includes('dizzy')) {
    return {
      conditions: [
        { name: "Tension Headache", probability: 75, explanation: "Common headache caused by muscle contractions in the neck and scalp, often related to stress or fatigue." },
        { name: "Migraine with/without Aura", probability: 60, explanation: "Neurological condition characterized by intense throbbing pain, sensitivity to light/sound, and sometimes nausea." },
        { name: "Dehydration Headache", probability: 50, explanation: "Pain caused by temporary fluid deficit, leading to narrowing of blood vessels." }
      ],
      riskLevel: "Medium",
      severityExplanation: "Headaches are usually benign but can require evaluation if they represent a new onset pattern or are accompanied by neurological symptoms.",
      recommendedActions: [
        "Rest in a quiet, dark, and cool room.",
        "Apply a cold compress to your forehead or the back of your neck.",
        "Drink a large glass of water to ensure hydration.",
        "Avoid caffeine, screens, and bright lights."
      ],
      emergencyWarning: "WARNING: A sudden, excruciating headache that peaks within seconds (thunderclap headache), or a headache accompanied by stiff neck, high fever, confusion, or weakness on one side of the body, requires immediate emergency services.",
      summary: "Typical headache symptoms, likely tension or migraine. Monitor for neurological red flags."
    };
  }

  // General Fallback
  return {
    conditions: [
      { name: "Generic Viral Syndrome", probability: 50, explanation: "A general immune response to a mild infection manifesting as systemic fatigue or discomfort." },
      { name: "Physical Exhaustion / Stress Reaction", probability: 45, explanation: "Somatization of chronic stress, anxiety, or lack of restorative sleep." },
      { name: "Mild Inflammation or Muscle Strain", probability: 35, explanation: "Localized tissue strain or general mild inflammation." }
    ],
    riskLevel: "Low",
    severityExplanation: "Symptoms are non-specific and lack urgent warning indicators, suggesting home care and monitoring are appropriate initially.",
    recommendedActions: [
      "Keep a log of when symptoms occur and what triggers them.",
      "Get 7-8 hours of sleep and drink adequate fluids.",
      "Avoid heavy physical exertion for 24-48 hours.",
      "Schedule a routine consultation with a primary care doctor if symptoms do not improve within 3 days."
    ],
    emergencyWarning: null,
    summary: "Generalized mild symptoms. Home observation is appropriate. See a doctor if symptoms persist."
  };
};

// Main Analysis Function
export async function analyzeSymptoms(symptomsText, chatHistory = [], customApiKey = null) {
  // If no custom API key is supplied, check local storage
  const apiKey = customApiKey || localStorage.getItem('medicheck_openai_key') || process.env.REACT_APP_OPENAI_API_KEY;

  if (!apiKey) {
    console.log("No API Key detected. Simulating AI analysis...");
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return generateMockAnalysis(symptomsText);
  }

  try {
    const messages = [
      {
        role: "system",
        content: `You are an expert AI clinical assistant named "MediCheck AI".
Your task is to analyze user-submitted symptoms and provide a structured clinical assessment.
You MUST output your response strictly as a JSON object, with no markdown formatting tags and no extra text outside the JSON.
The JSON object must contain the following keys exactly:
{
  "conditions": [
    { "name": "Condition Name", "probability": 85, "explanation": "Detailed explanation of why this matches the symptoms." },
    { "name": "Condition 2", "probability": 40, "explanation": "Secondary condition explanation." }
  ],
  "riskLevel": "Low" | "Medium" | "High",
  "severityExplanation": "Clinical reason for this risk categorization.",
  "recommendedActions": [
    "Specific action step 1",
    "Specific action step 2"
  ],
  "emergencyWarning": "Critical safety warning string if riskLevel is High or emergency signs are present. Otherwise null or empty.",
  "summary": "Brief 1-2 sentence medical summary of the initial triage."
}
Be precise, professional, objective, and clear. Always include a disclaimer context in your wording, emphasizing that this is a screening tool, not a definitive diagnosis.`
      },
      ...chatHistory.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      })),
      {
        role: "user",
        content: `The patient reports the following symptoms: "${symptomsText}". Generate the structured assessment.`
      }
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: messages,
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.choices[0].message.content;
    return JSON.parse(resultText);

  } catch (error) {
    console.error("OpenAI API call failed, falling back to local simulation:", error);
    // Fallback to local simulation rather than crashing the UI
    return generateMockAnalysis(symptomsText);
  }
}
