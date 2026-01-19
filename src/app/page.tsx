"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import Fuse from 'fuse.js';
import { useRouter } from 'next/navigation';
import dictionaryData from '@/data/dictionary.json';
import { Search, Keyboard as KeyboardIcon, Languages } from 'lucide-react';
import DevanagariKeyboard from '@/components/DevanagariKeyboard';
import { transliterate } from '@/utils/transliteration';

// Define the type for our dictionary entry
type DictionaryEntry = {
    id: number | string;
    sheet?: string;
    original_sr_no?: number | string;
    letter?: string | null;
    audioId?: number | string | null;
    marathi_word?: string | null;
    marathi_meaning?: string | null;
    ipa?: string | null;
    iast?: string | null;
    english_meaning?: string | null;
    part_of_speech?: string | null;
    domain?: string | null;
    photoId?: string | null;
};

export default function Home() {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<DictionaryEntry[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
    const [isTransliterationEnabled, setIsTransliterationEnabled] = useState(true);
    const router = useRouter();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Configure Fuse.js for fuzzy search
    const fuse = useMemo(() => {
        return new Fuse<DictionaryEntry>(dictionaryData, {
            keys: ['marathi_word', 'english_meaning', 'marathi_meaning'],
            threshold: 0.3,
            ignoreLocation: true,
        });
    }, []);

    // Update suggestions on query change
    useEffect(() => {
        if (!query.trim()) {
            setSuggestions([]);
            return;
        }
        const results = fuse.search(query).map(result => result.item).slice(0, 10);
        setSuggestions(results);
        setIsOpen(true);
    }, [query, fuse]);

    // Handle outside click to close dropdown
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const handleSelect = (id: string | number) => {
        router.push(`/word/${id}`);
    };

    // Handle virtual keyboard input
    const handleKeyboardPress = (char: string) => {
        setQuery(prev => prev + char);
        inputRef.current?.focus();
    };

    const handleKeyboardDelete = () => {
        setQuery(prev => prev.slice(0, -1));
        inputRef.current?.focus();
    };

    const handleInputChange = (value: string) => {
        if (isTransliterationEnabled) {
            // Check if the last character typed was space or if it's a complete word
            // For a better experience, we transliterate the whole string
            const transliterated = transliterate(value);
            setQuery(transliterated);
        } else {
            setQuery(value);
        }
    };

    return (
        <main className="h-screen w-screen bg-gray-50 flex items-center justify-center overflow-hidden font-sans relative">
            {/* 1. Dead-Center Search Area */}
            <div className="w-full max-w-4xl flex flex-col items-center px-4 z-10">
                <div className="w-full max-w-2xl text-center mb-12">
                    <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-8 tracking-tight">
                        Madiya Dictionary
                    </h1>

                    <div className="relative" ref={wrapperRef}>
                        <div className="relative shadow-lg rounded-full overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow bg-white z-50 flex items-center">
                            <Search className="absolute left-4 text-gray-400 pointer-events-none" size={24} />
                            <input
                                ref={inputRef}
                                type="text"
                                className="w-full p-4 pl-12 pr-28 text-lg outline-none text-gray-800"
                                placeholder={isTransliterationEnabled ? "Type phonetically (e.g. namaskar)..." : "Search in Marathi or English..."}
                                value={query}
                                onChange={(e) => handleInputChange(e.target.value)}
                                onFocus={() => setIsOpen(true)}
                            />
                            <div className="absolute right-4 flex items-center gap-2">
                                <button
                                    onClick={() => setIsTransliterationEnabled(!isTransliterationEnabled)}
                                    className={`p-1.5 rounded-md transition-all flex items-center gap-1.5 text-[10px] font-bold tracking-tight uppercase ${isTransliterationEnabled ? 'text-blue-600 bg-blue-50 border border-blue-100' : 'text-gray-400 hover:text-gray-600 bg-gray-50 border border-transparent'}`}
                                    title={isTransliterationEnabled ? "Disable Transliteration" : "Enable Transliteration"}
                                >
                                    <Languages size={18} />
                                    <span className="hidden sm:inline">A→अ</span>
                                </button>
                                <button
                                    onClick={() => setIsKeyboardOpen(!isKeyboardOpen)}
                                    className={`p-1.5 rounded-md transition-all ${isKeyboardOpen ? 'text-blue-600 bg-blue-50 border border-blue-100' : 'text-gray-400 hover:text-blue-600 hover:bg-gray-50 border border-transparent'}`}
                                    title="Open Marathi Keyboard"
                                >
                                    <KeyboardIcon size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Suggestions Dropdown */}
                        {isOpen && suggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-40 max-h-[40vh] overflow-y-auto">
                                {suggestions.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => handleSelect(item.id)}
                                        className="w-full text-left px-5 py-3 hover:bg-gray-50 flex items-center justify-between group border-b border-gray-50 last:border-none"
                                    >
                                        <div>
                                            <span className="text-base font-medium text-gray-900 block group-hover:text-blue-600">
                                                {item.marathi_word}
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                {item.english_meaning}
                                            </span>
                                        </div>
                                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-md whitespace-nowrap ml-2">
                                            {item.part_of_speech}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Virtual Keyboard (Positioned Above Search Bar) */}
                        {isKeyboardOpen && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-[5px] w-[95vw] max-w-2xl z-[60]">
                                <DevanagariKeyboard
                                    onKeyPress={handleKeyboardPress}
                                    onDelete={handleKeyboardDelete}
                                    onClose={() => setIsKeyboardOpen(false)}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. Bottom Cards Section (Absolute Positioning) */}
            <div className="absolute bottom-16 w-full max-w-5xl px-6 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards] [animation-delay:200ms]" style={{ animationFillMode: 'forwards' }}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Heritage</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">
                            Preserving the rich linguistic heritage of the Madiya community.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Dialects</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">
                            Exploring distinct phonetic variations and vocabulary.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Community</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">
                            A collaborative platform designed to bridge language barriers.
                        </p>
                    </div>
                </div>
            </div>

            <p className="absolute bottom-6 text-gray-400 text-xs font-medium tracking-wide">
                © 2026 Dictionary Portal • Madiya-Marathi-English
            </p>
        </main>
    );
}
