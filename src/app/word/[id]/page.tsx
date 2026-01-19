"use client";

import { use, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dictionaryData from '@/data/dictionary.json';
import { ArrowLeft, Volume2, BookOpen, Globe, Mic, Highlighter } from 'lucide-react';
import Link from 'next/link';

// Helper to handle mixed ID types from JSON vs URL
const normalizeId = (id: string | number) => String(id);

export default function WordDetail({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();

    const word = useMemo(() => {
        return dictionaryData.find(entry => normalizeId(entry.id) === resolvedParams.id);
    }, [resolvedParams.id]);

    if (!word) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">Word Not Found</h1>
                <Link href="/" className="text-blue-600 hover:underline flex items-center gap-2">
                    <ArrowLeft size={16} /> Back to Search
                </Link>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen bg-gray-50 flex flex-col items-center overflow-hidden">
            <div className="w-full max-w-4xl h-full flex flex-col p-4 md:p-6">

                {/* Navbar / Back */}
                <div className="flex-none mb-4">
                    <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors group">
                        <ArrowLeft className="mr-1 group-hover:-translate-x-1 transition-transform" size={16} />
                        Back to Search
                    </Link>
                </div>

                <div className="flex-1 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col min-h-0">
                    {/* Header Banner - Compact */}
                    <div className="flex-none bg-gradient-to-r from-blue-600 to-indigo-600 p-6 md:p-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/10 text-9xl font-black select-none pointer-events-none leading-none">
                            {word.letter}
                        </div>

                        <div className="relative z-10 flex flex-col justify-center h-full">
                            <div className="flex items-center justify-between mb-2">
                                <span className="px-2 py-0.5 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold border border-white/20 uppercase tracking-widest">
                                    {word.part_of_speech || 'Word'}
                                </span>
                                {word.audioId && (
                                    <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm">
                                        <Volume2 size={20} />
                                    </button>
                                )}
                            </div>

                            <h1 className="text-3xl md:text-5xl font-bold mb-2 tracking-tight">
                                {word.marathi_word}
                            </h1>
                        </div>
                    </div>

                    {/* Content Body - Scrollable if needed */}
                    <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
                        {/* Meanings Section */}
                        <div className="grid md:grid-cols-2 gap-8 mb-8">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-blue-600 mb-1">
                                    <Globe size={18} />
                                    <h3 className="font-semibold uppercase tracking-wider text-xs">English Meaning</h3>
                                </div>
                                <p className="text-xl text-gray-800 leading-snug font-medium">
                                    {word.english_meaning || '—'}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-indigo-600 mb-1">
                                    <BookOpen size={18} />
                                    <h3 className="font-semibold uppercase tracking-wider text-xs">Marathi Meaning</h3>
                                </div>
                                <p className="text-xl text-gray-800 leading-snug font-medium">
                                    {word.marathi_meaning || '—'}
                                </p>
                            </div>
                        </div>

                        {/* Additional Info - Compact Grid */}
                        <div className="bg-gray-50/80 rounded-2xl p-5 border border-gray-100">
                            <h3 className="text-gray-400 uppercase tracking-widest text-[10px] font-bold mb-4">Metadata</h3>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {word.ipa && (
                                    <div>
                                        <span className="block text-gray-400 text-xs mb-0.5">IPA</span>
                                        <div className="flex flex-col gap-1">
                                            {word.ipa.split('/').map(s => s.trim()).filter(s => s && s !== ',').map((segment, idx) => (
                                                <span key={idx} className="text-sm font-semibold text-gray-900 font-mono">
                                                    /{segment}/
                                                </span>
                                            ))}
                                            {/* Fallback if split results in empty (e.g. string had no slashes) */}
                                            {!word.ipa.includes('/') && (
                                                <span className="text-sm font-semibold text-gray-900 font-mono">
                                                    /{word.ipa}/
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {word.iast && (
                                    <div>
                                        <span className="block text-gray-400 text-xs mb-0.5">IAST</span>
                                        <span className="text-sm font-semibold text-gray-900 font-mono">
                                            {word.iast.replace(/\s*\(.*?\)/g, "").trim()}
                                        </span>
                                    </div>
                                )}
                                <div>
                                    <span className="block text-gray-400 text-xs mb-0.5">Letter</span>
                                    <span className="text-sm font-semibold text-gray-900">{word.letter || '—'}</span>
                                </div>
                                <div>
                                    <span className="block text-gray-400 text-xs mb-0.5">Domain</span>
                                    {word.domain ? (
                                        <Link
                                            href={`/domain/${encodeURIComponent(word.domain)}`}
                                            className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline truncate block transition-colors"
                                            title={word.domain}
                                        >
                                            {word.domain}
                                        </Link>
                                    ) : (
                                        <span className="text-sm font-semibold text-gray-900 truncate">—</span>
                                    )}
                                </div>
                                <div>
                                    <span className="block text-gray-400 text-xs mb-0.5">Audio ID</span>
                                    <span className="font-mono text-xs text-gray-600">{word.audioId || '—'}</span>
                                </div>
                                <div>
                                    <span className="block text-gray-400 text-xs mb-0.5">Word Type</span>
                                    <span className="text-sm font-semibold text-gray-900">{word.part_of_speech || '—'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
