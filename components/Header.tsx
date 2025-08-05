import React from 'react';
import type { UserRole } from '../types';
import { BRANDING } from '../constants';
import { ArrowLeftOnRectangleIcon } from './Icons';

interface HeaderProps {
    currentRole: UserRole;
    onReset: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentRole, onReset }) => {
    return (
        <header className="bg-secondary p-3 shadow-md flex items-center justify-between border-b border-border-color">
            <div className="flex items-center space-x-3">
                <img src={BRANDING.brand.logo.title} alt={`${BRANDING.brand.organizationShortName} Logo`} className="h-10"/>
                <div className="border-l border-border-color pl-3">
                    <p className="text-sm font-semibold text-text-primary">Testing and Verification Automation</p>
                    <p className="text-xs text-text-secondary">Role: {currentRole.name}</p>
                </div>
            </div>
            <button 
                onClick={onReset} 
                className="flex items-center space-x-2 px-4 py-2 text-sm bg-accent text-gray-900 font-bold rounded-md hover:bg-accent-hover transition-colors"
            >
                <ArrowLeftOnRectangleIcon className="w-4 h-4" />
                <span>Start Over</span>
            </button>
        </header>
    );
};

export default Header;