import React, { useState, useCallback } from 'react';
import type { UserRole, CircuitData, TestResults } from './types';
import { USER_ROLES } from './constants';
import RoleSelector from './components/RoleSelector';
import Header from './components/Header';
import CircuitInput from './components/CircuitInput';
import TestConfiguration from './components/TestConfiguration';
import ResultsDashboard from './components/ResultsDashboard';
import { runTestAndVerification } from './services/geminiService';
import { GearIcon } from './components/Icons';
import Footer from './components/Footer';
import { useVoiceCommands } from './hooks/useVoiceCommands';
import Chatbot from './components/Chatbot';

const App: React.FC = () => {
    const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
    const [circuitData, setCircuitData] = useState<CircuitData>({
        schematicFile: null,
        schematicPreview: null,
        description: '',
        expectedBehavior: '',
    });
    const [testEnvironment, setTestEnvironment] = useState<'simulation' | 'hardware'>('simulation');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<TestResults | null>(null);

    const handleRoleSelect = (role: UserRole) => {
        setCurrentRole(role);
    };

    const handleStartTest = useCallback(async () => {
        if (isLoading) return;
        if (!circuitData.description && !circuitData.schematicFile) {
            setError("Please provide a circuit description or schematic to begin testing.");
            return;
        }
        if (!circuitData.expectedBehavior) {
            setError("Please define the expected output behavior.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setResults(null);

        try {
            const testResults = await runTestAndVerification(circuitData, testEnvironment);
            setResults(testResults);
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : "An unknown error occurred during testing.");
        } finally {
            setIsLoading(false);
        }
    }, [circuitData, testEnvironment, isLoading]);
    
    const handleBackToUpload = () => {
        setResults(null);
        setError(null);
        setIsLoading(false);
    };

    const handleReTest = () => {
        handleStartTest();
    };

    const handleMarkAsVerified = () => {
        if (!results) return;
        setResults({
            ...results,
            overallAssessment: {
                ...results.overallAssessment,
                manualOverride: 'Verified',
            }
        });
    };

    const handleReset = () => {
        setCurrentRole(null);
        setCircuitData({
            schematicFile: null,
            schematicPreview: null,
            description: '',
            expectedBehavior: '',
        });
        setTestEnvironment('simulation');
        handleBackToUpload();
    };

    const voice = useVoiceCommands({
        onStartTest: handleStartTest,
        onRetest: handleReTest,
        onGoBack: handleBackToUpload,
        results,
    });

    if (!currentRole) {
        return <RoleSelector roles={USER_ROLES} onSelectRole={handleRoleSelect} />;
    }

    return (
        <div className="min-h-screen bg-primary font-sans flex flex-col">
            <Header currentRole={currentRole} onReset={handleReset} />
            <main className="p-4 sm:p-6 lg:p-8 flex-grow">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 space-y-8">
                        <CircuitInput data={circuitData} setData={setCircuitData} disabled={isLoading || !!results} />
                        <TestConfiguration environment={testEnvironment} setEnvironment={setTestEnvironment} disabled={isLoading || !!results} />
                    </div>

                    <div className="lg:col-span-8">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-full bg-secondary rounded-lg p-8">
                                <GearIcon className="w-16 h-16 text-accent animate-spin" />
                                <p className="mt-4 text-lg text-text-primary">Running test sequences...</p>
                                <p className="text-sm text-text-secondary">AI is analyzing the circuit, please wait.</p>
                            </div>
                        ) : results ? (
                            <ResultsDashboard 
                                results={results}
                                onRetest={handleReTest}
                                onBackToUpload={handleBackToUpload}
                                onMarkAsVerified={handleMarkAsVerified}
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full bg-secondary rounded-lg p-8 border-2 border-dashed border-border-color">
                                <h2 className="text-2xl font-bold text-text-primary">Test Dashboard</h2>
                                <p className="mt-2 text-text-secondary">Your test results will appear here.</p>
                                <button
                                    onClick={handleStartTest}
                                    disabled={isLoading}
                                    className="mt-6 px-6 py-3 bg-accent text-gray-900 font-bold rounded-lg shadow-md hover:bg-accent-hover transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center"
                                >
                                    Start Verification Test
                                </button>
                                {error && <p className="mt-4 text-danger">{error}</p>}
                            </div>
                        )}
                    </div>
                </div>
            </main>
            <Footer voice={voice} />
            <Chatbot />
        </div>
    );
};

export default App;