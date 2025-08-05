import React, { useState } from 'react';
import type { TestResults, Fault, Suggestion } from '../types';
import { BRANDING } from '../constants';
import { CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, LightBulbIcon, DocumentArrowDownIcon, ClipboardDocumentListIcon, BugAntIcon, CheckBadgeIcon, ArrowPathIcon, ChevronLeftIcon, EnvelopeIcon, TableCellsIcon, ChevronDownIcon } from './Icons';

// Use a global declaration for jsPDF since it's loaded from a script tag.
declare const jspdf: any;

interface ResultsDashboardProps {
    results: TestResults;
    onRetest: () => void;
    onBackToUpload: () => void;
    onMarkAsVerified: () => void;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results, onRetest, onBackToUpload, onMarkAsVerified }) => {
    const [activeTab, setActiveTab] = useState('summary');
    const [shownSolutions, setShownSolutions] = useState<Set<string>>(new Set());

    const { overallAssessment, testLog, faultAnalysis, suggestions } = results;

    const toggleSolution = (faultId: string) => {
        setShownSolutions(prev => {
            const newSet = new Set(prev);
            if (newSet.has(faultId)) {
                newSet.delete(faultId);
            } else {
                newSet.add(faultId);
            }
            return newSet;
        });
    };
    
    const severityClasses = {
        CRITICAL: 'bg-red-700 text-white',
        HIGH: 'bg-danger text-white',
        MEDIUM: 'bg-warning text-black',
        LOW: 'bg-yellow-600 text-white',
    };

    const getStatusInfo = () => {
        if (overallAssessment.manualOverride === 'Verified') {
            return {
                text: 'Manually Verified',
                icon: <CheckBadgeIcon className="w-8 h-8 text-success" />,
                textColor: 'text-success',
                summary: 'The user has manually verified this circuit.'
            };
        }
        switch (overallAssessment.status) {
            case 'PASS': return { text: 'PASS', icon: <CheckCircleIcon className="w-8 h-8 text-success" />, textColor: 'text-success', summary: overallAssessment.summary };
            case 'FAIL': return { text: 'FAIL', icon: <XCircleIcon className="w-8 h-8 text-danger" />, textColor: 'text-danger', summary: overallAssessment.summary };
            case 'WARNING': return { text: 'WARNING', icon: <ExclamationTriangleIcon className="w-8 h-8 text-warning" />, textColor: 'text-warning', summary: overallAssessment.summary };
            default: return { text: 'UNKNOWN', icon: null, textColor: 'text-text-secondary', summary: 'Status unknown.' };
        }
    };

    const statusInfo = getStatusInfo();

    const generateReportText = () => {
        let report = `Testing and Verification Automation Report\n`;
        report += `Generated: ${new Date().toLocaleString()}\n\n`;
        report += `--- OVERALL ASSESSMENT ---\n`;
        report += `Status: ${statusInfo.text.toUpperCase()}\n`;
        report += `Summary: ${statusInfo.summary}\n\n`;

        if (testLog.length > 0) {
            report += `--- TEST LOG ---\n`;
            testLog.forEach(log => {
                report += `ID: ${log.id}, Status: ${log.status}\n`;
                report += `Description: ${log.description}\n`;
                report += `Input: ${log.input}\n`;
                report += `Expected: ${log.expectedOutput}\n`;
                report += `Actual: ${log.actualOutput}\n\n`;
            });
        }
        if (faultAnalysis.length > 0) {
            report += `--- FAULT ANALYSIS ---\n`;
            faultAnalysis.forEach(fault => {
                report += `ID: ${fault.faultId}, Severity: ${fault.severity}\n`;
                report += `Location: ${fault.location}\n`;
                report += `Description: ${fault.description}\n\n`;
            });
        }
        if (suggestions.length > 0) {
            report += `--- SUGGESTIONS ---\n`;
            suggestions.forEach(s => {
                report += `ID: ${s.suggestionId} (for Fault ${s.relatedFaultId})\n`;
                report += `Recommendation: ${s.recommendation}\n\n`;
            });
        }
        return report;
    };
    
    const exportToCsv = () => {
        const headers = [
            'Category', 'ID', 'Status/Severity', 'Description/Location', 'Details', 'Recommendation'
        ];
        const rows = [headers];

        testLog.forEach(log => {
            rows.push(['Test Log', log.id, log.status, log.description, `Input: ${log.input} | Expected: ${log.expectedOutput} | Actual: ${log.actualOutput}`, '']);
        });
        faultAnalysis.forEach(fault => {
            const suggestion = suggestions.find(s => s.relatedFaultId === fault.faultId);
            rows.push(['Fault', fault.faultId, fault.severity, fault.location, fault.description, suggestion ? suggestion.recommendation : 'N/A']);
        });

        const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "circuit-verification-report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const emailReport = () => {
        const subject = "Circuit Verification Report";
        const body = generateReportText();
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const generatePDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(BRANDING.brand.organizationLongName, 14, 15);

        doc.setFontSize(18);
        doc.setTextColor(0);
        doc.text("Testing and Verification Automation Report", 14, 28);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Report Generated: ${new Date().toLocaleString()}`, 14, 34);
        
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text("Overall Assessment", 14, 48);
        doc.setFontSize(12);
        doc.text(`Status: ${statusInfo.text.toUpperCase()}`, 16, 56);
        const summaryLines = doc.splitTextToSize(statusInfo.summary, 180);
        doc.text(summaryLines, 16, 62);

        let lastTableY = 62 + (summaryLines.length * 5);

        if (testLog.length > 0) {
            doc.autoTable({
                startY: lastTableY + 10,
                head: [['ID', 'Test Case', 'Input', 'Expected', 'Actual', 'Status']],
                body: testLog.map(log => [log.id, log.description, log.input, log.expectedOutput, log.actualOutput, log.status]),
                headStyles: { fillColor: '#004040' },
            });
            lastTableY = (doc as any).lastAutoTable.finalY;
        }
        
        if (faultAnalysis.length > 0) {
             doc.autoTable({
                startY: lastTableY + 10,
                head: [['ID', 'Location', 'Description', 'Severity']],
                body: faultAnalysis.map(f => [f.faultId, f.location, f.description, f.severity]),
                headStyles: { fillColor: [220, 53, 69] },
             });
             lastTableY = (doc as any).lastAutoTable.finalY;
        }

        if (suggestions.length > 0) {
            doc.autoTable({
                startY: lastTableY + 10,
                head: [['ID', 'Recommendation']],
                body: suggestions.map(s => [s.suggestionId, s.recommendation]),
                headStyles: { fillColor: [40, 167, 69] },
            });
        }
        
        doc.save('circuit-verification-report.pdf');
    };

    const renderSummary = () => (
        <div>
            <div className={`p-4 rounded-lg flex items-start sm:items-center space-x-4 bg-primary border border-border-color`}>
                <div className="flex-shrink-0">{statusInfo.icon}</div>
                <div className="flex-grow">
                    <h4 className={`font-bold text-lg text-text-primary ${statusInfo.textColor}`}>Overall Status: {statusInfo.text}</h4>
                    <p className="text-sm text-text-secondary">{statusInfo.summary}</p>
                </div>
                {overallAssessment.status !== 'PASS' && overallAssessment.manualOverride !== 'Verified' && (
                    <button onClick={onMarkAsVerified} className="flex-shrink-0 flex items-center space-x-2 px-3 py-1.5 text-xs bg-success/20 text-success font-bold rounded-md hover:bg-success/40 transition-colors">
                        <CheckBadgeIcon className="w-4 h-4" />
                        <span>Mark as Verified</span>
                    </button>
                )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="bg-primary p-4 rounded-lg text-center border border-border-color">
                    <p className="text-2xl font-bold">{testLog.length}</p>
                    <p className="text-sm text-text-secondary">Tests Executed</p>
                </div>
                <div className="bg-primary p-4 rounded-lg text-center border border-border-color">
                    <p className="text-2xl font-bold text-success">{testLog.filter(t => t.status === 'PASS').length}</p>
                    <p className="text-sm text-text-secondary">Passed</p>
                </div>
                 <div className="bg-primary p-4 rounded-lg text-center border border-border-color">
                    <p className="text-2xl font-bold text-danger">{testLog.filter(t => t.status === 'FAIL').length}</p>
                    <p className="text-sm text-text-secondary">Failed</p>
                </div>
            </div>
        </div>
    );
    
    const renderTestLog = () => (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-text-secondary">
                <thead className="text-xs text-text-primary uppercase bg-border-color">
                    <tr>
                        <th scope="col" className="px-4 py-3">Status</th>
                        <th scope="col" className="px-4 py-3">Description</th>
                        <th scope="col" className="px-4 py-3">Actual Output</th>
                    </tr>
                </thead>
                <tbody>
                    {testLog.map(log => (
                        <tr key={log.id} className="bg-secondary border-b border-border-color">
                           <td className="px-4 py-3">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${log.status === 'PASS' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                                    {log.status}
                                </span>
                           </td>
                           <td className="px-4 py-3 text-text-primary">
                                {log.description}
                                <div className="text-xs mt-1">
                                    <span className="font-semibold">Input:</span> {log.input} | <span className="font-semibold">Expected:</span> {log.expectedOutput}
                                </div>
                           </td>
                           <td className="px-4 py-3 font-mono text-xs">{log.actualOutput}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderFaultAnalysis = () => (
        <div className="space-y-3">
            {faultAnalysis.length > 0 ? faultAnalysis.map(fault => {
                const suggestion = suggestions.find(s => s.relatedFaultId === fault.faultId);
                const isSolutionShown = shownSolutions.has(fault.faultId);

                return (
                <div key={fault.faultId} className="bg-primary p-4 rounded-lg border border-border-color">
                    <div className="flex justify-between items-start">
                        <p className="font-semibold text-text-primary">{fault.location}</p>
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${severityClasses[fault.severity]}`}>{fault.severity}</span>
                    </div>
                    <p className="text-sm text-text-secondary mt-1">{fault.description}</p>
                    {suggestion && (
                        <div className="mt-3">
                            <button onClick={() => toggleSolution(fault.faultId)} className="flex items-center text-sm text-accent font-semibold">
                                {isSolutionShown ? 'Hide Solution' : 'Show Solution'}
                                <ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${isSolutionShown ? 'rotate-180' : ''}`} />
                            </button>
                             {isSolutionShown && (
                                <div className="mt-2 bg-secondary p-3 rounded-md border border-border-color flex items-start space-x-3">
                                    <LightBulbIcon className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                                     <div>
                                        <p className="font-semibold text-text-primary text-sm">Recommendation</p>
                                        <p className="text-sm text-text-secondary">{suggestion.recommendation}</p>
                                     </div>
                                </div>
                             )}
                        </div>
                    )}
                </div>
            )}) : <p className="text-center text-text-secondary py-8">No faults detected.</p>}
        </div>
    );

    const tabs = [
        { id: 'summary', label: 'Summary', icon: <ClipboardDocumentListIcon className="w-5 h-5 mr-2" /> },
        { id: 'log', label: 'Test Log', icon: <ClipboardDocumentListIcon className="w-5 h-5 mr-2" /> },
        { id: 'faults', label: 'Fault Analysis', icon: <BugAntIcon className="w-5 h-5 mr-2" /> },
    ];

    return (
        <div className="bg-secondary p-4 sm:p-6 rounded-lg shadow-lg">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h3 className="text-xl font-semibold text-text-primary">Verification Results</h3>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                    <button onClick={onRetest} className="flex items-center justify-center space-x-2 px-3 py-1.5 text-xs bg-secondary hover:bg-border-color border border-border-color text-text-primary font-bold rounded-md transition-colors">
                        <ArrowPathIcon className="w-4 h-4"/>
                        <span>Re-Test</span>
                    </button>
                    <button onClick={onBackToUpload} className="flex items-center justify-center space-x-2 px-3 py-1.5 text-xs bg-secondary hover:bg-border-color border border-border-color text-text-primary font-bold rounded-md transition-colors">
                        <ChevronLeftIcon className="w-4 h-4"/>
                        <span>Back to Upload</span>
                    </button>
                    <button onClick={generatePDF} className="flex items-center justify-center space-x-2 px-3 py-1.5 text-xs bg-accent text-gray-900 font-bold rounded-md hover:bg-accent-hover transition-colors">
                        <DocumentArrowDownIcon className="w-4 h-4"/>
                        <span>PDF</span>
                    </button>
                    <button onClick={exportToCsv} className="flex items-center justify-center space-x-2 px-3 py-1.5 text-xs bg-accent text-gray-900 font-bold rounded-md hover:bg-accent-hover transition-colors">
                        <TableCellsIcon className="w-4 h-4"/>
                        <span>CSV</span>
                    </button>
                    <button onClick={emailReport} className="flex items-center justify-center space-x-2 px-3 py-1.5 text-xs bg-accent text-gray-900 font-bold rounded-md hover:bg-accent-hover transition-colors">
                        <EnvelopeIcon className="w-4 h-4"/>
                        <span>Email</span>
                    </button>
                </div>
            </div>
            
            <div className="border-b border-border-color">
                <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`whitespace-nowrap flex items-center py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id ? 'border-accent text-accent' : 'border-transparent text-text-secondary hover:text-text-primary hover:border-gray-500'}`}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            
            <div className="mt-6">
                {activeTab === 'summary' && renderSummary()}
                {activeTab === 'log' && renderTestLog()}
                {activeTab === 'faults' && renderFaultAnalysis()}
            </div>
        </div>
    );
};

export default ResultsDashboard;