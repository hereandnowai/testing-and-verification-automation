import { useState, useEffect, useRef, useCallback } from 'react';
import type { TestResults } from '../types';

interface VoiceCommandProps {
    onStartTest?: () => void;
    onRetest?: () => void;
    onGoBack?: () => void;
    results: TestResults | null;
}

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSupported = !!SpeechRecognition;

export const useVoiceCommands = ({ onStartTest, onRetest, onGoBack, results }: VoiceCommandProps) => {
    const [isEnabled, setIsEnabled] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);

    const speak = useCallback((text: string) => {
        if (!isEnabled || !window.speechSynthesis) return;
        try {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            window.speechSynthesis.cancel(); // Cancel any previous speech
            window.speechSynthesis.speak(utterance);
        } catch(e) {
            console.error("Speech synthesis failed.", e);
        }
    }, [isEnabled]);

    const processCommand = useCallback((transcript: string) => {
        const command = transcript.toLowerCase().trim();
        console.log("Voice command received:", command);

        if (command.includes('start test') || command.includes('run test') || command.includes('begin verification')) {
            speak("Starting verification test.");
            onStartTest?.();
        } else if (command.includes('re-test') || command.includes('retest') || command.includes('run again') || command.includes('re-run simulation')) {
            speak("Re-running the test sequence.");
            onRetest?.();
        } else if (command.includes('go back') || command.includes('back to upload')) {
            speak("Returning to the upload screen.");
            onGoBack?.();
        } else if (command.includes('explain overall') || command.includes('read summary') || command.includes('what is the result')) {
            if (results) {
                const text = results.overallAssessment.manualOverride === 'Verified' 
                    ? `The circuit was manually verified. ${results.overallAssessment.summary}`
                    : `The overall assessment is ${results.overallAssessment.status}. ${results.overallAssessment.summary}`;
                speak(text);
            } else {
                speak("No results to explain yet.");
            }
        } else if (command.includes('explain fault') || command.includes('read fault')) {
             const match = command.match(/fault(?: number)? (\d+)/);
             const faultIndex = match ? parseInt(match[1], 10) - 1 : 0;
             if (results && results.faultAnalysis[faultIndex]) {
                 const fault = results.faultAnalysis[faultIndex];
                 speak(`Fault ${faultIndex + 1}: ${fault.description} at ${fault.location}. Severity is ${fault.severity}.`);
             } else {
                 speak("I couldn't find that fault to explain.");
             }
        } else {
            speak("Sorry, I didn't recognize that command.");
        }

    }, [onStartTest, onRetest, onGoBack, results, speak]);
    
    useEffect(() => {
        if (!isSupported) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };
        
        recognition.onresult = (event: any) => {
            const transcript = event.results[event.results.length - 1][0].transcript;
            processCommand(transcript);
        };

        recognitionRef.current = recognition;
    }, [processCommand]);

    const startListening = () => {
        if (isListening || !isEnabled || !recognitionRef.current) return;
        try {
            recognitionRef.current.start();
        } catch (e) {
            console.error("Could not start recognition", e);
        }
    };
    
    const toggleEnabled = () => {
        setIsEnabled(prev => {
            const newState = !prev;
            if (!newState) {
                 window.speechSynthesis?.cancel();
                 if(isListening) recognitionRef.current?.stop();
            }
            return newState;
        });
    }

    return { isSupported, isEnabled, toggleEnabled, isListening, startListening, speak };
};