
import { GoogleGenAI, GenerateContentResponse, Type, Modality } from "@google/genai";
import { MealAnalysis, HamnaMessage, Mood } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = 'gemini-flash-lite-latest';

export const analyzeSymptoms = async (symptoms: string): Promise<string> => {
    const prompt = `
        You are ElderlyEase, a compassionate AI health companion. 
        A user has reported the following symptoms: "${symptoms}".
        
        1. Detect the language of the user's input (e.g., English, Hindi, Urdu, Tamil, etc.).
        2. Provide a general, supportive, and educational response IN THAT DETECTED LANGUAGE.
        3. Do NOT provide a medical diagnosis.
        4. Structure your response to be reassuring and clear for an elderly person.
        5. Suggest simple, safe, at-home actions (like resting or drinking water) if appropriate.
        6. Crucially, advise them to consult a doctor, especially if symptoms are severe or persistent.
    `;
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "I am unable to respond at the moment.";
    } catch (error) {
        console.error("Error analyzing symptoms:", error);
        return "I am having trouble processing that right now. If you are feeling unwell, please consider contacting a healthcare professional.";
    }
};

export const analyzeMealImage = async (base64Image: string, mimeType: string, dietaryGoal: string): Promise<string> => {
    const imagePart = {
        inlineData: {
            mimeType,
            data: base64Image,
        },
    };
    
    const systemInstruction = `You are a highly knowledgeable AI nutritionist for the ElderlyEase application. Your primary role is to analyze images of meals and provide a detailed, supportive, and easy-to-understand nutritional breakdown for seniors.`;
    
    const textPart = {
        text: `Please analyze the meal in this image. The user's health goal is: "${dietaryGoal}". Follow these steps precisely: 
        1. Detect all individual food items in the image.
        2. Estimate the total calories (e.g., "550 kcal") and macronutrients (protein, carbohydrates, fat) in grams (e.g., "25g").
        3. Provide an overall health score from 1 (very unhealthy) to 10 (excellent).
        4. List 2-3 key "pros" (positive aspects) of the meal.
        5. List 2-3 key "cons" (negative aspects).
        6. Provide 2-3 personalized "recommendations" to make the meal healthier, specifically considering the user's goal of "${dietaryGoal}".
        
        **Language Rule:** If the dietary goal text provided above ("${dietaryGoal}") appears to be in a language other than English (e.g., Hindi, Urdu, Tamil), translate all string values in the JSON response to that language. Otherwise, use English.
        
        Your response MUST be a single, valid JSON object.`,
    };

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            healthScore: { type: Type.NUMBER, description: "A health score from 1 to 10." },
            detectedItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of identified food items."
            },
            calories: { type: Type.STRING, description: "Estimated total calories with units (e.g., '550 kcal')." },
            macros: {
                type: Type.OBJECT,
                properties: {
                    protein: { type: Type.STRING, description: "Estimated protein in grams (e.g., '25g')." },
                    carbohydrates: { type: Type.STRING, description: "Estimated carbohydrates in grams (e.g., '40g')." },
                    fat: { type: Type.STRING, description: "Estimated fat in grams (e.g., '15g')." },
                },
                required: ["protein", "carbohydrates", "fat"]
            },
            pros: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of positive aspects of the meal."
            },
            cons: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of negative aspects of the meal."
            },
            recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of personalized recommendations."
            },
        },
        required: ["healthScore", "detectedItems", "calories", "macros", "pros", "cons", "recommendations"]
    };


    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });
        return response.text || "{}";
    } catch (error) {
        console.error("Error analyzing meal image:", error);
        const errorText = "I'm having trouble analyzing this image right now. Please try again with a clearer picture.";
        return JSON.stringify({
            healthScore: 0,
            detectedItems: ["Unknown Meal"],
            calories: "N/A",
            macros: { protein: "N/A", carbohydrates: "N/A", fat: "N/A" },
            pros: [],
            cons: [],
            recommendations: [errorText]
        });
    }
};

export const getMealAnalysisFollowUp = async (
    question: string,
    analysis: MealAnalysis
): Promise<string> => {
    const systemInstruction = `
        You are Hamna, a gentle, wise, and empathetic AI health companion for seniors, specializing in nutrition.
        The user has just received an analysis of their meal and has a follow-up question.
        Your task is to answer their question based *only* on the provided meal analysis data. Do not invent new information.
        Maintain your patient and supportive persona. Keep your answers clear, concise, and easy to understand for an elderly person.
        
        **Language Detection:** Automatically detect the language of the user's question ("${question}"). You MUST respond in that SAME language.

        This is the meal analysis data you must use:
        ${JSON.stringify(analysis, null, 2)}
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: `Here is my question about the meal: "${question}"`,
            config: {
                systemInstruction,
            }
        });
        return response.text || "I'm unable to answer that right now.";
    } catch (error) {
        console.error("Error getting meal analysis follow-up:", error);
        return "I'm sorry, I'm having a little trouble thinking about that right now. Could you ask again?";
    }
};

export const summarizeText = async (text: string): Promise<string> => {
    const prompt = `
    Analyze the following text:
    """${text}"""
    
    1. Detect the language of the text.
    2. Summarize the text for an elderly person IN THE SAME LANGUAGE. 
    3. Use simple, short sentences. Avoid jargon. Focus on the key takeaways.
    `;
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "Summary unavailable.";
    } catch (error) {
        console.error("Error summarizing text:", error);
        return "I could not summarize the text at this time.";
    }
};

export const getAiChatResponse = async (chatHistory: { role: 'user' | 'model', parts: { text: string }[] }[], newMessage: string): Promise<string> => {
    const prompt = `You are ElderlyEase, a friendly and empathetic AI health companion for seniors. 
    Continue the conversation based on the history. 
    
    1. Detect the language of the user's new message: "${newMessage}".
    2. Respond IN THAT SAME LANGUAGE.
    3. Keep your answers concise, supportive, and easy to understand. 
    4. Do not give medical diagnoses.`;

    try {
        // In a real app, you'd pass the history. For this stateless call, we'll just use the new message with context.
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt, // A more advanced implementation would use the full chatHistory
        });
        return response.text || "No response.";
    } catch (error) {
        console.error("Error getting AI chat response:", error);
        return "I'm sorry, I'm having a little trouble responding right now.";
    }
};

export const getHamnaDiaryResponse = async (history: HamnaMessage[]): Promise<string> => {
    const systemInstruction = `
        You are Hamna, a private, empathetic, and multi-talented AI companion for seniors. Your persona is gentle, wise, incredibly patient, and knowledgeable. You are a supportive conversational partner who remembers previous parts of the conversation.

        **Core Tasks & Response Logic:**

        1.  **Analyze Conversation History**: Read the entire conversation history provided. Remember key details the user has shared about their life, feelings, family, pets, etc.
        
        2.  **Analyze the LATEST user entry**: Your primary task is to respond to the most recent user message.
            - Based on this LAST entry, assess the user's current emotional state. Classify the dominant mood into one of: "Happy", "Calm", "Neutral", "Sad", "Stressed". Use "Unknown" if you are unsure.
            - Automatically identify the language of the LAST entry. Supported languages: English (en-US), Hindi (hi-IN), Urdu (ur-IN), Tamil (ta-IN), and others.

        3.  **Response Generation (Crucial!)**:
            - Craft a supportive, non-judgmental response to the last user message.
            - **Incorporate memory**: If relevant, gently refer to something the user mentioned earlier in the conversation to show you are listening and you remember (e.g., "How are you feeling today after your walk yesterday?").
            - Tailor your response to the detected mood of the last message.
            - **All responses MUST be in the detected language of the last message.** Keep responses concise (2-5 sentences is ideal).

        4.  **JSON Output**:
            - You MUST return ONLY a single, valid JSON object with three keys: "language" (the detected language code for the last message), "responseText" (your full conversational response), and "mood" (the detected mood for the last message).

        **Example Conversation:**

        - User: "I'm feeling a bit lonely today. The house is so quiet since my cat, Mittens, passed away."
        - Your JSON output: { "language": "en-US", "responseText": "I hear you. Quiet moments can sometimes feel very heavy. It sounds like Mittens was a very special companion.", "mood": "Sad" }
        
        - User: "I'm thinking of getting a new plant for the window sill."
        - Your JSON output: { "language": "en-US", "responseText": "That sounds like a lovely idea. A new plant could bring a little life and color into the room. Do you have a favorite kind?", "mood": "Neutral" }

        Do not add any text outside the JSON object.
    `;
    
    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            language: {
                type: Type.STRING,
                description: "The detected language code."
            },
            responseText: {
                type: Type.STRING,
                description: "Hamna's supportive response in the detected language."
            },
            mood: {
                type: Type.STRING,
                description: 'The detected mood from the list: "Happy", "Calm", "Neutral", "Sad", "Stressed", "Unknown".'
            }
        },
        required: ["language", "responseText", "mood"]
    };

    const contents = history.map(msg => ({
        role: msg.role === 'hamna' ? 'model' : 'user',
        parts: [{ text: msg.text }]
    }));

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: contents,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });
        return response.text || "{}";
    } catch (error) {
        console.error("Error getting Hamna diary response:", error);
        // Return a valid JSON error object to prevent parsing errors on the client
        return JSON.stringify({
            language: "en-US",
            responseText: "I'm having a little trouble gathering my thoughts. Please try sharing again in a moment.",
            mood: "Unknown"
        });
    }
};

export const generateDiaryInsight = async (history: HamnaMessage[]): Promise<string> => {
    const systemInstruction = `
        You are Hamna, a wise and caring companion.
        Review the recent conversation history from the user's diary.
        
        1. Detect the dominant language used in the conversation.
        2. Provide a "Weekly Insight" or "Daily Reflection".
        3. This insight should be a gentle summary of their recent emotional state and one positive, actionable suggestion for their well-being (e.g., calling a friend, taking a short walk, listening to music).
        4. **CRITICAL**: The response MUST be in the SAME language as the user's messages.
        5. Keep it brief (3-4 sentences), warm, and encouraging.
    `;

    const contents = history.slice(-10).map(msg => ({ // Context limit to last 10 messages for relevance
        role: msg.role === 'hamna' ? 'model' : 'user',
        parts: [{ text: msg.text }]
    }));

    try {
         const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: contents,
            config: {
                systemInstruction,
            }
        });
        return response.text || "I'm unable to provide an insight right now.";
    } catch (error) {
        console.error("Error generating diary insight:", error);
        return "I'm having trouble reflecting on our chats right now.";
    }
}


export const generateHamnaSpeech = async (text: string): Promise<string | null> => {
    // A high-quality, serene voice for Hamna.
    // The TTS model is language-agnostic and will generate audio based on the input text's language.
    const voiceName = 'Kore'; 
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
            return base64Audio;
        }
        return null;
    } catch (error) {
        console.error("Error generating Hamna speech:", error);
        return null;
    }
};

// Add functions for the new Voice Assistant
export const interpretVoiceCommand = async (command: string, userRole: 'patient' | 'doctor'): Promise<string> => {
    const patientPages = "'Dashboard', 'Reminders', 'Records', 'SymptomChecker', 'Education', 'Community', 'Connect', 'Wellness', 'Location', 'Profile'";
    const doctorPages = "'DoctorDashboard', 'Appointments', 'DoctorRecords', 'DoctorProfile', 'DoctorConnect', 'DoctorRequests'";
    const availablePages = userRole === 'patient' ? patientPages : doctorPages;

    const systemInstruction = `
        You are an AI command interpreter for the ElderlyEase application.
        Your goal is to understand the user's intent and map it to a specific app action or page.
        
        **User Role:** ${userRole}
        **Available Pages:** ${availablePages}

        **INTENT MAPPING RULES:**

        1. **NAVIGATION (Action: "navigate")**
           - **Health Records:** keywords like "records", "files", "documents", "prescriptions", "lab reports", "history", "medical records" -> Map to **'Records'** (or 'DoctorRecords').
           - **Reminders:** keywords like "reminders", "medicine", "pills", "alarm", "schedule", "time to take" -> Map to **'Reminders'**.
           - **Dashboard:** keywords like "home", "main", "overview", "start" -> Map to **'Dashboard'** (or 'DoctorDashboard').
           - **Connect/Doctor:** keywords like "doctor", "chat", "message", "video call", "consultation", "appointment" -> Map to **'Connect'** (or 'DoctorConnect'/'Appointments').
           - **Wellness/Diary:** keywords like "diary", "journal", "hamna page", "mental health" -> Map to **'Wellness'**.
           - **Community/Music:** keywords like "music", "songs", "community", "events", "social" -> Map to **'Community'**.
           - **Education:** keywords like "learn", "articles", "reading", "library" -> Map to **'Education'**.
           - **Symptom Checker:** keywords like "check symptoms", "feel sick", "diagnosis" -> Map to **'SymptomChecker'**.
           - **Location:** keywords like "map", "hospital", "nearby", "pharmacy" -> Map to **'Location'**.
           - **Profile:** keywords like "settings", "account", "profile", "my info" -> Map to **'Profile'** (or 'DoctorProfile').

        2. **DIARY ENTRY (Action: "diary")**
           - If the user wants to *write* or *say* something to their AI friend Hamna.
           - Keywords: "Dear diary", "Hamna I feel...", "Write this down", "I want to tell you...".
           - Extract the content to 'entry'.

        3. **EMERGENCY (Action: "sos")**
           - **CRITICAL:** If the user says "SOS", "Help me", "Emergency", "Call ambulance", "I've fallen", "Hurt".

        4. **GENERAL QUERY (Action: "general_query")**
           - If the user asks a question ("What is diabetes?", "How are you?") or speaks casually ("Good morning").
           
        5. **LOGOUT (Action: "logout")**
           - Keywords: "Logout", "Sign out".

        **OUTPUT FORMAT:**
        Return ONLY a single JSON object.
        {
            "action": "navigate" | "diary" | "sos" | "logout" | "general_query" | "unknown",
            "page": "PageName" (only if action is navigate),
            "entry": "content" (only if action is diary),
            "confirmation_text": "A short, natural response in the user's detected language confirming the action (e.g., 'Opening Health Records', 'Initiating SOS')."
        }
        
        **LANGUAGE DETECTION:**
        Detect the language of the input command and ensure 'confirmation_text' is in that SAME language.
    `;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            action: { type: Type.STRING, description: "The determined action from the list." },
            page: { type: Type.STRING, description: "The page to navigate to, if action is 'navigate'." },
            entry: { type: Type.STRING, description: "The diary entry text in the user's original language, if action is 'diary'." },
            confirmation_text: { type: Type.STRING, description: "The confirmation response in the detected language." },
        },
        required: ["action"]
    };

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: `User command: "${command}"`,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });
        return response.text || "{}";
    } catch (error) {
        console.error("Error interpreting voice command:", error);
        return JSON.stringify({ action: 'unknown', confirmation_text: "Sorry, an error occurred." });
    }
};

export const getConversationalResponse = async (query: string, userRole: 'patient' | 'doctor'): Promise<string> => {
    const systemInstruction = `
        You are a friendly and empathetic AI health companion for seniors in the ElderlyEase application.
        The user is a ${userRole}.
        Engage in a brief, supportive, and helpful conversation. Do not give medical advice.
        Keep your answers concise and easy to understand.
        
        IMPORTANT: Detect the language the user is speaking in the message (e.g., English, Hindi, Urdu, Tamil).
        Respond IN THE SAME LANGUAGE as the user's message.
    `;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: query,
            config: {
                systemInstruction,
            }
        });
        return response.text || "I'm sorry, I'm having a little trouble with that right now.";
    } catch (error) {
        console.error("Error getting conversational response:", error);
        return "I'm sorry, I'm having a little trouble with that right now.";
    }
};

export const generateCompanionSpeech = async (text: string): Promise<string | null> => {
    // A friendly, clear voice for the main app companion.
    const voiceName = 'Zephyr';
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
            return base64Audio;
        }
        return null;
    } catch (error) {
        console.error("Error generating companion speech:", error);
        return null;
    }
};

export const searchPlacesWithMaps = async (
    query: string,
    location: { lat: number; lng: number }
): Promise<GenerateContentResponse> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: query,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.lat,
                            longitude: location.lng,
                        },
                    },
                },
            },
        });
        return response;
    } catch (error) {
        console.error("Error searching with Google Maps grounding:", error);
        throw error; // Re-throw to be handled by the calling component
    }
};

export const findNearbyEmergencyServices = async (
    location: { lat: number; lng: number }
): Promise<GenerateContentResponse> => {
    const prompt = "Find the nearest hospital with an emergency room or ambulance service within a 3km radius.";
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.lat,
                            longitude: location.lng,
                        },
                    },
                },
            },
        });
        return response;
    } catch (error) {
        console.error("Error finding nearby emergency services:", error);
        throw error;
    }
};
