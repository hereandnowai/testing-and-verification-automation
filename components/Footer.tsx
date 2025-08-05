import React from 'react';
import { BRANDING } from '../constants';
import { BlogIcon, LinkedInIcon, InstagramIcon, GitHubIcon, XIcon, YouTubeIcon, MicrophoneIcon, StopCircleIcon } from './Icons';
import type { useVoiceCommands } from '../hooks/useVoiceCommands';

const socialIcons: { [key: string]: React.ReactNode } = {
    blog: <BlogIcon className="w-5 h-5" />,
    linkedin: <LinkedInIcon className="w-5 h-5" />,
    instagram: <InstagramIcon className="w-5 h-5" />,
    github: <GitHubIcon className="w-5 h-5" />,
    x: <XIcon className="w-5 h-5" />,
    youtube: <YouTubeIcon className="w-5 h-5" />,
};

interface FooterProps {
    voice: ReturnType<typeof useVoiceCommands>;
}

const Footer: React.FC<FooterProps> = ({ voice }) => {
    const { isSupported, isEnabled, toggleEnabled, isListening, startListening } = voice;
    
    return (
        <footer className="bg-secondary text-text-secondary border-t border-border-color mt-auto p-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-4">
                <div className="text-xs">
                    <p>&copy; {new Date().getFullYear()} {BRANDING.brand.organizationLongName}. All Rights Reserved.</p>
                    <p>Developed by Aadhithiyan.T</p>
                </div>

                {isSupported && (
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                             <label htmlFor="voice-toggle" className="text-xs font-medium cursor-pointer">Voice Assistant</label>
                            <button
                                id="voice-toggle"
                                onClick={toggleEnabled}
                                role="switch"
                                aria-checked={isEnabled}
                                className={`${isEnabled ? 'bg-accent' : 'bg-gray-600'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
                            >
                                <span className={`${isEnabled ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}/>
                            </button>
                        </div>
                        <button 
                            onClick={startListening}
                            disabled={!isEnabled || isListening}
                            className="flex items-center justify-center w-10 h-10 rounded-full bg-accent text-gray-900 hover:bg-accent-hover disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                            aria-label={isListening ? 'Listening...' : 'Start voice command'}
                        >
                            {isListening 
                                ? <StopCircleIcon className="w-6 h-6 animate-pulse" />
                                : <MicrophoneIcon className="w-6 h-6" />
                            }
                        </button>
                    </div>
                )}
                
                <div className="flex items-center space-x-3">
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
            </div>
        </footer>
    );
};

export default Footer;