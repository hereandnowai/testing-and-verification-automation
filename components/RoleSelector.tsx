import React from 'react';
import type { UserRole } from '../types';
import { BRANDING } from '../constants';
import { ChipIcon, BeakerIcon, WrenchScrewdriverIcon, BlogIcon, LinkedInIcon, InstagramIcon, GitHubIcon, XIcon, YouTubeIcon } from './Icons';

interface RoleSelectorProps {
    roles: UserRole[];
    onSelectRole: (role: UserRole) => void;
}

const roleIcons: { [key: string]: React.ReactNode } = {
    designer: <ChipIcon className="w-8 h-8 mb-2 text-accent" />,
    engineer: <BeakerIcon className="w-8 h-8 mb-2 text-accent" />,
    technician: <WrenchScrewdriverIcon className="w-8 h-8 mb-2 text-accent" />,
};

const socialIcons: { [key: string]: React.ReactNode } = {
    blog: <BlogIcon className="w-6 h-6" />,
    linkedin: <LinkedInIcon className="w-6 h-6" />,
    instagram: <InstagramIcon className="w-6 h-6" />,
    github: <GitHubIcon className="w-6 h-6" />,
    x: <XIcon className="w-6 h-6" />,
    youtube: <YouTubeIcon className="w-6 h-6" />,
};

const RoleSelector: React.FC<RoleSelectorProps> = ({ roles, onSelectRole }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-primary p-4">
            <div className="w-full max-w-4xl flex-grow flex flex-col items-center justify-center">
                <div className="text-center mb-10">
                    <img src={BRANDING.brand.logo.title} alt={`${BRANDING.brand.organizationShortName} Logo`} className="h-20 mx-auto mb-4" />
                    <h1 className="text-4xl sm:text-5xl font-bold text-text-primary">Testing and Verification Automation</h1>
                    <p className="mt-3 text-lg text-text-secondary italic">{BRANDING.brand.slogan}</p>
                </div>
                <div>
                    <h2 className="text-2xl font-semibold text-center text-text-primary mb-6">Select Your Role</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                onClick={() => onSelectRole(role)}
                                className="bg-secondary p-6 rounded-lg shadow-lg text-left hover:bg-border-color hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent"
                            >
                                <div className="flex flex-col items-start">
                                    {roleIcons[role.id]}
                                    <h3 className="text-xl font-bold text-text-primary">{role.name}</h3>
                                    <p className="mt-2 text-text-secondary text-sm">{role.description}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <footer className="w-full max-w-4xl text-center py-4 text-text-secondary">
                 <div className="flex justify-center items-center space-x-4">
                    {Object.entries(BRANDING.brand.socialMedia).map(([key, value]) => (
                        <a 
                            key={key} 
                            href={value} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            aria-label={key}
                            className="text-text-secondary hover:text-accent transition-colors"
                        >
                           {socialIcons[key]}
                        </a>
                    ))}
                </div>
                <p className="text-xs mt-4">&copy; {new Date().getFullYear()} {BRANDING.brand.organizationLongName}. All Rights Reserved.</p>
            </footer>
        </div>
    );
};

export default RoleSelector;