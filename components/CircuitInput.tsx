import React from 'react';
import type { CircuitData } from '../types';
import { UploadIcon, DocumentIcon } from './Icons';

interface CircuitInputProps {
    data: CircuitData;
    setData: React.Dispatch<React.SetStateAction<CircuitData>>;
    disabled?: boolean;
}

const CircuitInput: React.FC<CircuitInputProps> = ({ data, setData, disabled = false }) => {

    const processFile = (file: File | null) => {
        if (!file || disabled) return;

        // We can preview images. For anything else, we just show file info.
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setData(prev => ({ ...prev, schematicFile: file, schematicPreview: reader.result as string }));
            };
            reader.readAsDataURL(file);
        } else {
            setData(prev => ({ ...prev, schematicFile: file, schematicPreview: null }));
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        processFile(event.target.files?.[0] ?? null);
    };

    const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
    };

    const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        processFile(event.dataTransfer.files?.[0] ?? null);
    };

    return (
        <div className={`bg-secondary p-6 rounded-lg shadow-lg ${disabled ? 'opacity-50' : ''}`}>
            <h3 className="text-lg font-semibold text-text-primary mb-4">1. Circuit Details</h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1">Upload Schematic</label>
                    <label 
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className={`flex flex-col items-center justify-center w-full h-48 border-2 border-border-color border-dashed rounded-lg bg-primary ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gray-800'} transition-colors`}
                    >
                        {data.schematicPreview ? (
                            <img src={data.schematicPreview} alt="Schematic Preview" className="h-full w-full object-contain rounded-lg p-2" />
                        ) : data.schematicFile ? (
                            <div className="flex flex-col items-center justify-center text-center h-full p-2">
                                <DocumentIcon className="w-12 h-12 mb-3 text-text-secondary flex-shrink-0" />
                                <p className="mb-1 text-sm text-text-primary font-semibold truncate w-full px-2" title={data.schematicFile.name}>{data.schematicFile.name}</p>
                                {!disabled && <p className="text-xs text-text-secondary">Click or drop to replace</p>}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                                <UploadIcon className="w-8 h-8 mb-3 text-text-secondary" />
                                <p className="mb-2 text-sm text-text-secondary"><span className="font-semibold text-text-primary">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-text-secondary">Image, PDF, DOCX, etc.</p>
                            </div>
                        )}
                        <input id="dropzone-file" type="file" className="hidden" accept="image/*,.pdf,.doc,.docx" onChange={handleFileChange} disabled={disabled} />
                    </label>
                </div>
                
                <p className="text-center text-sm text-text-secondary">or</p>
                
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-text-secondary mb-1">Describe Circuit / Netlist</label>
                    <textarea
                        id="description"
                        rows={4}
                        value={data.description}
                        onChange={(e) => setData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="e.g., 'A 555 timer in astable configuration' or provide a netlist."
                        className="w-full bg-primary border border-border-color rounded-md p-2 focus:ring-accent focus:border-accent text-sm text-text-primary disabled:cursor-not-allowed disabled:bg-gray-800"
                        disabled={disabled}
                    ></textarea>
                </div>
                
                <div>
                    <label htmlFor="expected-behavior" className="block text-sm font-medium text-text-secondary mb-1">Expected Output Behavior</label>
                    <textarea
                        id="expected-behavior"
                        rows={3}
                        value={data.expectedBehavior}
                        onChange={(e) => setData(prev => ({ ...prev, expectedBehavior: e.target.value }))}
                        placeholder="e.g., 'Generates a square wave at 1kHz with a 50% duty cycle.'"
                        className="w-full bg-primary border border-border-color rounded-md p-2 focus:ring-accent focus:border-accent text-sm text-text-primary disabled:cursor-not-allowed disabled:bg-gray-800"
                        disabled={disabled}
                    ></textarea>
                </div>
            </div>
        </div>
    );
};

export default CircuitInput;