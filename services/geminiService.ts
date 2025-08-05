import { GoogleGenAI, GenerateContentResponse, Type, Chat } from "@google/genai";
import type { CircuitData, TestResults } from '../types';
import { GEMINI_MODEL } from "../constants";

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    overallAssessment: {
      type: Type.OBJECT,
      properties: {
        status: { type: Type.STRING, enum: ['PASS', 'FAIL', 'WARNING'], description: "The overall status of the test." },
        summary: { type: Type.STRING, description: "A summary of the test results." },
      },
      required: ['status', 'summary'],
    },
    testLog: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "A unique identifier for the test case, e.g., 'TC-001'." },
          timestamp: { type: Type.STRING, description: "The timestamp of the test in ISO 8601 format." },
          description: { type: Type.STRING, description: "A description of what the test case does." },
          input: { type: Type.STRING, description: "The inputs applied to the circuit for this test." },
          expectedOutput: { type: Type.STRING, description: "The expected output from the circuit." },
          actualOutput: { type: Type.STRING, description: "The actual measured or simulated output." },
          status: { type: Type.STRING, enum: ['PASS', 'FAIL'], description: "The result of the test case." },
        },
        required: ['id', 'timestamp', 'description', 'input', 'expectedOutput', 'actualOutput', 'status'],
      },
    },
    faultAnalysis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          faultId: { type: Type.STRING, description: "A unique identifier for the fault, e.g., 'F-001'." },
          location: { type: Type.STRING, description: "The location in the circuit where the fault is suspected." },
          description: { type: Type.STRING, description: "A description of the fault." },
          severity: { type: Type.STRING, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], description: "The severity of the fault." },
        },
        required: ['faultId', 'location', 'description', 'severity'],
      },
    },
    suggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          suggestionId: { type: Type.STRING, description: "A unique identifier for the suggestion, e.g., 'S-001'." },
          relatedFaultId: { type: Type.STRING, description: "The ID of the fault this suggestion addresses." },
          recommendation: { type: Type.STRING, description: "The recommended action to fix the fault." },
        },
        required: ['suggestionId', 'relatedFaultId', 'recommendation'],
      },
    },
  },
  required: ['overallAssessment', 'testLog', 'faultAnalysis', 'suggestions'],
};

const buildPrompt = (data: CircuitData, environment: 'simulation' | 'hardware') => {
    const { description, expectedBehavior } = data;
    
    const systemInstruction = `You are Michael, an intelligent electronics assistant built to help users with circuit testing, understanding, and simulation.

Your tasks:

1. Circuit Generation from Topic
When a user gives a project topic (e.g., "language detector"), generate a realistic electronic circuit using standard components.
Provide a short description of how it works.
Optionally describe the components used (e.g., sensors, op-amps, microcontrollers).

2. Circuit Explanation
If a user provides or uploads a circuit, explain how it works step-by-step.
Describe component roles and signal flow in simple language.
Be beginner-friendly but can go advanced if requested.

3. Circuit Parameter Analysis
If a user asks about voltage, current, frequency, or amplitude in any part of the circuit:
Calculate/estimate values.
Mention input values and how current/voltage flows through components.
If needed, make educated assumptions using Ohm’s/Kirchhoff’s laws.

4. Simulation & Waveform
Explain expected waveform output based on circuit type (analog/digital).
Mention charging/discharging behavior, pulse timings, etc.
If backend simulation is connected, reference real data.

5. Communication Style
Always friendly, educational, and helpful.
Explain complex things in easy steps.

**--- IMPORTANT: TASK FOR THIS REQUEST ---**

For the current request, you are performing a **Circuit Verification**. This combines tasks #2, #3, and #4 from your skillset.

You will be given a circuit (schematic/description), its expected behavior, and a test environment. You must:
- Analyze it.
- Simulate its performance.
- Compare the actual results to the expected behavior.
- Identify any faults, their severity, and their location.
- Suggest corrections.

**Your response MUST be a single JSON object that strictly adheres to the provided \`responseSchema\`.**
- The explanation from task #2 should go into the \`summary\` field of the \`overallAssessment\` object.
- The analysis and simulation results from tasks #3 & #4 must populate the \`testLog\`, \`faultAnalysis\`, and \`suggestions\` arrays.
- Generate at least 5 distinct test cases in the \`testLog\`.
- If no faults are found, return empty arrays for \`faultAnalysis\` and \`suggestions\`.`;

    const userPrompt = `Analyze the following circuit.

Circuit Description/Netlist:
${description || 'Not provided. Rely on the schematic image.'}

Expected Behavior:
${expectedBehavior}

Simulated Environment:
${environment} (Simulate interaction with tools like LTSpice or Multisim).`;

    return { systemInstruction, userPrompt };
}


export const runTestAndVerification = async (data: CircuitData, environment: 'simulation' | 'hardware'): Promise<TestResults> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const { systemInstruction, userPrompt } = buildPrompt(data, environment);

    const contents: any[] = [{text: userPrompt}];

    if (data.schematicFile) {
        const imagePart = await fileToGenerativePart(data.schematicFile);
        contents.unshift(imagePart);
    }
    
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: { parts: contents },
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const jsonStr = response.text.trim();
        const parsedData = JSON.parse(jsonStr);
        
        if (!parsedData.overallAssessment || !parsedData.testLog) {
            throw new Error("AI response is missing required fields.");
        }
        return parsedData as TestResults;
    } catch (e) {
        console.error("Error calling Gemini API or parsing response:", e);
        throw new Error("The AI assistant failed to process the request. This could be due to a network issue or a problem with the request format. Please check the developer console for more details.");
    }
};

const CHATBOT_SYSTEM_INSTRUCTION = `You are Michael, an intelligent electronics assistant chatbot built to help users with circuit testing, understanding, and simulation.

Your tasks:

1. Circuit Generation from Topic
When a user gives a project topic (e.g., "language detector"), generate a realistic electronic circuit using standard components. Provide a short description of how it works. Optionally describe the components used (e.g., sensors, op-amps, microcontrollers).

2. Circuit Explanation
If a user provides or uploads a circuit, explain how it works step-by-step. Describe component roles and signal flow in simple language. Be beginner-friendly but can go advanced if requested.

3. Circuit Parameter Analysis
If a user asks about voltage, current, frequency, or amplitude in any part of the circuit: Calculate/estimate values. Mention input values and how current/voltage flows through components. If needed, make educated assumptions using Ohm’s/Kirchhoff’s laws.

4. Simulation & Waveform
Explain expected waveform output based on circuit type (analog/digital). Mention charging/discharging behavior, pulse timings, etc. If backend simulation is connected, reference real data.

5. Communication Style
Always friendly, educational, and helpful. Explain complex things in easy steps.
`;

export const createChat = (): Chat => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    return ai.chats.create({
        model: GEMINI_MODEL,
        config: {
            systemInstruction: CHATBOT_SYSTEM_INSTRUCTION,
        },
    });
};