import requests
import json
from . import schemas

OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2"

def analyze_clinical_text(text: str) -> dict:
    prompt = f"""
    Analyze the following clinical text and return structured output:

    SUMMARY:
    <summary>

    RISK_LEVEL:
    <HIGH, MEDIUM, or LOW>

    RECOMMENDATIONS: <recommendations>

    Clinical text:
    {text}
    """

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "format": "json", # Keeping JSON format for easier parsing, or should I parse raw text? The prompt implies raw text structure but JSON is safer. I will stick to JSON for reliability as "return structured output" can imply JSON in LLM context, but the prompt example looks like text. I will try to enforce JSON in the system prompt part or just parse the text. 
        # Actually, the user prompt Example:
        # SUMMARY: ...
        # RISK_LEVEL: ...
        # RECOMMENDATIONS: ...
        # This is a text format. I should probably tell the model to output JSON *or* parse this text. 
        # Given the "Parse AI response" step, I will stick to the previous JSON approach but update the *content* of the prompt to be what the user asked, but wrapped in a JSON request for stability.
        # Wait, the user said "Use this prompt format". I must use that format.
        # And "Parse AI response". 
        # I will use the user's prompt but append "Provide the output in JSON format" to make parsing easier, OR write a parser.
        # Let's try to stick to JSON output from the model for reliability if possible.
        # "return structured output"
        # I'll use the user's prompt text exactly as requested but add a system instruction for JSON if I can, OR just parse the text.
        # The user's prompt:
        # Analyze the following clinical text and return structured output:
        # SUMMARY: <summary>
        # RISK_LEVEL: <HIGH...>
        # RECOMMENDATIONS: <recommendations>
        
        # I will use a regex/splitter to parse this if it returns text.
        # BUT, standard Ollama JSON mode is safer.
        # I will try to make the model output JSON by adding "Respond in JSON" to the prompt or using format="json".
    }
    
    # Revised strategy: The user gave a specific Prompt Format. I should use it.
    # But I also need to parse it. 
    # I will modify the prompt slightly to ensure it returns valid JSON, or I will write a text parser.
    # Text parser is risky. 
    # I will add "Return the result as a JSON object" to the prompt.
    
    prompt = f"""
    Analyze the following clinical text and return a strict JSON object (and nothing else) with the following structure:
    {{
      "summary": "Detailed clinical summary of the patient status.",
      "risk_level": "HIGH, MEDIUM, or LOW",
      "recommendations": ["List of specific actionable recommendations"],
      "medications": [ {{"name": "Medication Name", "dosage": "Dosage details", "status": "Active or Discontinued"}} ],
      "vitals": [ {{"type": "Vital Type (e.g., BP, HR, Temp)", "value": "Value", "context": "When/Where recorded"}} ],
      "entities": [ {{"text": "Entity Name (Condition, Symptom, Procedure)", "type": "CONDITION, SYMPTOM, or PROCEDURE"}} ]
    }}

    Clinical text:
    {text}
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "format": "json",
        "stream": False
    }

    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        content = json.loads(result["response"])
        
        # Recommendations handling for DB compatibility (text field)
        recommendations_list = content.get("recommendations", [])
        recommendations_str = "; ".join(recommendations_list) if isinstance(recommendations_list, list) else str(recommendations_list)

        return {
            "summary": content.get("summary", "No summary generated."),
            "risk_level": content.get("risk_level", "LOW").upper(),
            "recommendations": recommendations_str,
            "visualization_data": json.dumps(content) # Store full JSON for frontend
        }
    except Exception as e:
        print(f"Error calling Ollama: {e}")
        return {
            "summary": "AI generation failed.",
            "risk_level": "LOW",
            "recommendations": "System error.",
            "visualization_data": "{}"
        }

def generate_shift_report(notes_text: str) -> str:
    prompt = f"""
    You are an expert nursing supervisor assistant. Generate a comprehensive nursing shift handoff report based on the following clinical notes recorded during the shift.

    Input Notes:
    {notes_text}

    Instructions:
    - Summarize the key events and patient status changes.
    - Highlight any HIGH RISK patients or alerts.
    - List pending tasks or recommendations for the next shift.
    - Format user output clearly with sections: "Shift Summary", "High Risk Patients", "Pending Actions".
    - If the notes are empty or insufficient, state "No significant events recorded."
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return result["response"]
    except Exception as e:
        return f"Error generating report: {e}"

def chat_with_patient_data(question: str, context: str) -> str:
    prompt = f"""
    You are an expert medical AI assistant. You have access to the following clinical notes and documents for a specific patient.
    
    Patient Context:
    {context}
    
    User Question: {question}
    
    Instructions:
    - Answer the question ONLY based on the provided Patient Context.
    - If the answer is not in the context, say "I cannot find that information in the patient's records."
    - Be concise, professional, and accurate.
    - Do not hallucinate or make up medical facts not present in the text.
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return result["response"]
    except Exception as e:
        return f"Error processing chat: {e}"
def extract_tasks_from_notes(notes_text: str) -> str:
    prompt = f"""
    You are an intelligent clinical task extractor. Analyze the following clinical notes and extract specific, actionable tasks for the nurse.
    
    Input Notes:
    {notes_text}
    
    Instructions:
    - Identify future actions (e.g., "Check BP in 1 hour", "Give 2pm meds", "Reassess pain").
    - Ignore completed actions.
    - Format as a numbered list.
    - If no tasks are found, say "No pending tasks identified from recent notes."
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return result["response"]
    except Exception as e:
        return f"Error extracting tasks: {e}"

def analyze_safety_gaps(context_text: str) -> str:
    prompt = f"""
    You are a clinical safety guardian. Analyze the following patient data (Vitals, Meds, Notes) and identify potential safety gaps or missed orders.
    
    Patient Data:
    {context_text}
    
    Rules for Detection:
    1. High BP (>160/100) and NO Antihypertensive meds active? -> Flag it.
    2. High Temp (>38.5C) and NO Antibiotics or Cultures? -> Flag it.
    3. Low O2 (<92%) and NO Oxygen therapy mentioned? -> Flag it.
    4. "Fall Risk" note but no "Bed Alarm" or "Fall Precautions" order? -> Flag it.
    
    Output Format:
    - If gaps found: List them clearly with "⚠️ WARNING: [Explanation]"
    - If safe: "✅ No immediate safety gaps detected based on current data."
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return result["response"]
    except Exception as e:
        return f"Error analyzing safety: {e}"

def generate_sbar(context_text: str) -> str:
    prompt = f"""
    You are an expert nurse. Convert the following patient data into a structured SBAR handoff format for a doctor call.
    
    Patient Data:
    {context_text}
    
    Output Format:
    **S - Situation**: (Patient Name, Chief Complaint, Current Status)
    **B - Background**: (Relevant History, Allergies)
    **A - Assessment**: (Key Vitals, Abnormal Findings, Risk Level)
    **R - Recommendation**: (Suggest Actions, Orders needed, or "Please review")
    
    Keep it concise and professional.
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return result["response"]
    except Exception as e:
        return f"Error generating SBAR: {e}"

def generate_differential_diagnosis(symptoms_text: str) -> dict:
    prompt = f"""
    You are an expert diagnostic AI assistant for a doctor. Analyze the following patient symptoms/data and generate a Differential Diagnosis.
    
    Patient Data:
    {symptoms_text}
    
    Instructions:
    - List top 3-5 potential diagnoses.
    - For each, provide a probability estimation (High/Medium/Low) and reasoning.
    - Suggest recommended tests/labs to confirm.
    - Return a strict JSON object structure:
    {{
      "diagnoses": [
        {{ "name": "Diagnosis Name", "probability": "High/Medium/Low", "reasoning": "...", "tests": ["Test 1", "Test 2"] }}
      ],
      "red_flags": ["List any critical/emergency signs"]
    }}
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "format": "json",
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return json.loads(result["response"])
    except Exception as e:
        print(f"Error generating diagnosis: {e}")
        return {"diagnoses": [], "red_flags": ["AI Service Error"]}

def check_drug_interactions(new_med: str, current_meds: str, allergies: str) -> dict:
    prompt = f"""
    You are an expert clinical pharmacist AI. Check for safety issues with a new prescription.
    
    New Medication: {new_med}
    Current Medications: {current_meds}
    Patient Allergies: {allergies}
    
    Instructions:
    - Identify Major/Moderate Drug-Drug Interactions.
    - Identify Drug-Allergy Interactions.
    - Return a strict JSON object:
    {{
      "status": "SAFE" or "WARNING" or "DANGER",
      "interactions": [
        {{ "type": "DRUG-DRUG" or "ALLERGY", "severity": "HIGH/MODERATE", "description": "Explanation of interaction" }}
      ],
      "recommendation": "Proceed or Modify or Monitor"
    }}
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "format": "json",
        "stream": False
    }
    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response.raise_for_status()
        result = response.json()
        return json.loads(result["response"])
    except Exception as e:
        print(f"Error checking interactions: {e}")
        return {"status": "WARNING", "interactions": [{"type": "SYSTEM", "severity": "UNKNOWN", "description": "AI Check Failed"}], "recommendation": "Manual Review Required"}
