

import React from 'react';
import { BeakerIcon, CpuChipIcon } from './Icons';

interface TestConfigurationProps {
    environment: 'simulation' | 'hardware';
    setEnvironment: (env: 'simulation' | 'hardware') => void;
    disabled?: boolean;
}

const TestConfiguration: React.FC<TestConfigurationProps> = ({ environment, setEnvironment, disabled = false }) => {
    return (
        <div className={`bg-secondary p-6 rounded-lg shadow-lg ${disabled ? 'opacity-50' : ''}`}>
            <h3 className="text-lg font-semibold text-text-primary mb-4">2. Test Environment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                    onClick={() => setEnvironment('simulation')}
                    disabled={disabled}
                    className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors ${environment === 'simulation' ? 'border-accent bg-accent/10' : 'border-border-color'} ${!disabled && 'hover:border-accent/50'} disabled:cursor-not-allowed`}
                >
                    <BeakerIcon className={`w-8 h-8 mb-2 ${environment === 'simulation' ? 'text-accent' : 'text-text-secondary'}`} />
                    <span className="font-semibold">Simulation</span>
                    <span className="text-xs text-text-secondary">e.g., LTSpice, Multisim</span>
                </button>
                <button
                    onClick={() => setEnvironment('hardware')}
                    disabled={disabled}
                    className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors ${environment === 'hardware' ? 'border-accent bg-accent/10' : 'border-border-color'} ${!disabled && 'hover:border-accent/50'} disabled:cursor-not-allowed`}
                >
                    <CpuChipIcon className={`w-8 h-8 mb-2 ${environment === 'hardware' ? 'text-accent' : 'text-text-secondary'}`} />
                    <span className="font-semibold">Real Hardware</span>
                    <span className="text-xs text-text-secondary">e.g., Test Bench</span>
                </button>
            </div>
        </div>
    );
};

export default TestConfiguration;