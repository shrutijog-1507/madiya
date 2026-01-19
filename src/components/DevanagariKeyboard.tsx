"use client";

import React from 'react';
import { X, Delete } from 'lucide-react';

interface DevanagariKeyboardProps {
    onKeyPress: (char: string) => void;
    onDelete: () => void;
    onClose: () => void;
}

const DevanagariKeyboard: React.FC<DevanagariKeyboardProps> = ({ onKeyPress, onDelete, onClose }) => {
    const vowels = ["अ", "आ", "इ", "ई", "उ", "ऊ", "ए", "ऐ", "ओ", "औ", "अं", "अः"];

    // Consonants in a single flat array for a dense grid
    const allConsonants = [
        "क", "ख", "ग", "घ", "ङ",
        "च", "छ", "ज", "झ", "ञ",
        "ट", "ठ", "ड", "ढ", "ण",
        "त", "थ", "द", "ध", "न",
        "प", "फ", "ब", "भ", "म",
        "य", "र", "ल", "व", "श",
        "ष", "स", "ह", "ळ", "क्ष", "ज्ञ"
    ];

    const matras = ["ा", "ि", "ी", "ु", "ू", "े", "ै", "ो", "ौ", "ं", "ः", "ॅ", "ॉ", "्"];

    return (
        <div className="bg-white border border-gray-200 rounded-3xl shadow-2xl flex flex-col w-full max-w-2xl max-h-[42vh] md:max-h-[45vh] animate-in fade-in zoom-in duration-200 overflow-hidden">
            {/* Fixed Header */}
            <div className="flex justify-between items-center px-6 py-3 border-b border-gray-100 bg-white z-10 shrink-0">
                <h3 className="text-sm font-bold text-gray-800">देवनागरी कीबोर्ड</h3>

                <div className="flex items-center gap-2">
                    <button
                        onClick={onDelete}
                        className="h-9 px-3 bg-gray-50 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg border border-gray-200 hover:border-red-100 transition-all flex items-center gap-1.5 font-bold text-[10px] shadow-sm"
                        title="Backspace"
                    >
                        <Delete size={14} /> BACKSPACE
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                        title="Close Keyboard"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                {/* Vowels */}
                <div>
                    <p className="text-[9px] uppercase font-bold text-gray-400 mb-2 tracking-widest px-1">Vowels / स्वर</p>
                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                        {vowels.map((char) => (
                            <KeyButton key={char} char={char} onClick={onKeyPress} />
                        ))}
                    </div>
                </div>

                {/* Consonants - DENSE GRID */}
                <div>
                    <p className="text-[9px] uppercase font-bold text-gray-400 mb-2 tracking-widest px-1">Consonants / व्यंजने</p>
                    <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-12 gap-1.5">
                        {allConsonants.map((char) => (
                            <KeyButton key={char} char={char} onClick={onKeyPress} />
                        ))}
                    </div>
                </div>

                {/* Matras - SMALL BUTTONS GRID */}
                <div>
                    <p className="text-[9px] uppercase font-bold text-gray-400 mb-2 tracking-widest px-1">Matras / मात्रा</p>
                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                        {matras.map((char) => (
                            <KeyButton key={char} char={char} onClick={onKeyPress} isMatra />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const KeyButton = ({ char, onClick, isMatra = false }: { char: string, onClick: (c: string) => void, isMatra?: boolean }) => (
    <button
        onClick={() => onClick(char)}
        className={`
      h-10 w-full flex items-center justify-center rounded-xl border transition-all text-lg font-medium
      ${isMatra
                ? 'bg-blue-50/30 border-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 shadow-sm'
                : 'bg-white border-gray-100 text-gray-800 hover:border-blue-400 hover:text-blue-600 hover:shadow-md'
            }
    `}
    >
        {char}
    </button>
);

export default DevanagariKeyboard;
