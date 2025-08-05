
export interface UserRole {
    id: string;
    name: string;
    description: string;
}

export interface CircuitData {
    schematicFile: File | null;
    schematicPreview: string | null;
    description: string;
    expectedBehavior: string;
}

export interface TestLogEntry {
    id: string;
    timestamp: string;
    description: string;
    input: string;
    expectedOutput: string;
    actualOutput: string;
    status: 'PASS' | 'FAIL';
}

export interface Fault {
    faultId: string;
    location: string;
    description: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface Suggestion {
    suggestionId: string;
    relatedFaultId: string;
    recommendation: string;
}

export interface OverallAssessment {
    status: 'PASS' | 'FAIL' | 'WARNING';
    summary: string;
    manualOverride?: 'Verified';
}

export interface TestResults {
    overallAssessment: OverallAssessment;
    testLog: TestLogEntry[];
    faultAnalysis: Fault[];
    suggestions: Suggestion[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
