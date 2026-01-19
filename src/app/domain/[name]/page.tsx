"use client";

import { use, useMemo } from 'react';
import domainsData from '@/data/domains.json';
import Link from 'next/link';
import { ArrowLeft, Tag, Link as LinkIcon, AlertCircle } from 'lucide-react';

// Type for our domain data items
type DomainItem = {
    english: string;
    madiya_latin: string;
    marathi: string;
    madiya_dev: string;
    linkId: number | null;
};

export default function DomainPage({ params }: { params: Promise<{ name: string }> }) {
    const resolvedParams = use(params);
    const domainName = decodeURIComponent(resolvedParams.name);

    // Get all available domains from the keys of our data object
    const allDomains = useMemo(() => {
        return Object.keys(domainsData).sort();
    }, []);

    // Get the words for the current domain
    const domainWords: DomainItem[] = useMemo(() => {
        const data = (domainsData as Record<string, DomainItem[]>)[domainName];
        return data || [];
    }, [domainName]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
            {/* Mobile Navigation (Horizontal Scroll) */}
            <div className="md:hidden bg-white border-b border-gray-200 sticky top-0 z-40 overflow-x-auto no-scrollbar py-3 px-4 flex gap-2">
                <Link href="/" className="flex-none p-2 bg-gray-100 rounded-full text-gray-600 mr-2">
                    <ArrowLeft size={20} />
                </Link>
                {allDomains.map(d => (
                    <Link
                        key={d}
                        href={`/domain/${encodeURIComponent(d)}`}
                        className={`flex-none px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${d === domainName
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        {d}
                    </Link>
                ))}
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden md:flex flex-col w-72 bg-white border-r border-gray-200 h-screen sticky top-0 overflow-y-auto z-40">
                <div className="p-6 border-b border-gray-100 bg-white sticky top-0 z-10">
                    <Link href="/" className="flex items-center text-gray-500 hover:text-blue-600 transition-colors gap-2 mb-4 group">
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="font-semibold">Back to Search</span>
                    </Link>
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight">Browse Domains</h2>
                    <p className="text-xs text-gray-500 mt-1">{allDomains.length} categories available</p>
                </div>
                <div className="flex-1 p-3 space-y-1">
                    {allDomains.map(d => (
                        <Link
                            key={d}
                            href={`/domain/${encodeURIComponent(d)}`}
                            className={`block px-4 py-3 rounded-xl text-sm font-medium transition-all ${d === domainName
                                ? 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            {d}
                        </Link>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-screen overflow-y-auto">
                {/* Desktop Header (Sticky) */}
                <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-30 hidden md:block">
                    <div className="max-w-5xl mx-auto px-8 py-6">
                        <div className="flex items-center gap-2 text-blue-600 text-sm font-bold uppercase tracking-wider mb-2">
                            <Tag size={18} />
                            <span>Selected Domain</span>
                        </div>
                        <h1 className="text-4xl font-extrabold text-gray-900 leading-none tracking-tight">
                            {domainName}
                        </h1>
                    </div>
                </div>

                {/* Mobile Header (Static) */}
                <div className="md:hidden p-6 bg-white border-b border-gray-100">
                    <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
                        <Tag size={14} />
                        <span>Selected Domain</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {domainName}
                    </h1>
                </div>

                {/* Content Grid */}
                <div className="max-w-5xl w-full mx-auto p-4 md:p-8 pb-20">
                    <p className="text-sm text-gray-500 mb-8 font-medium bg-gray-100/50 inline-block px-3 py-1 rounded-lg">
                        Found {domainWords.length} words
                    </p>

                    {domainWords.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {domainWords.map((word, idx) => {
                                const CardContent = (
                                    <>
                                        <div className="flex justify-between items-start mb-3">
                                            <h2 className={`text-xl font-bold transition-colors ${word.linkId ? 'text-gray-900 group-hover:text-blue-600' : 'text-gray-800'}`}>
                                                {word.madiya_dev}
                                            </h2>
                                            {word.linkId && (
                                                <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-full uppercase tracking-wider border border-blue-100 flex items-center gap-1">
                                                    Details <LinkIcon size={10} />
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            {word.marathi && (
                                                <p className="text-sm text-gray-600 line-clamp-2">
                                                    <span className="text-xs font-bold text-gray-400 uppercase mr-1.5 tracking-wide">MR</span>
                                                    <span className="font-medium text-gray-700">{word.marathi}</span>
                                                </p>
                                            )}
                                            {word.english && (
                                                <p className="text-sm text-gray-600 line-clamp-2">
                                                    <span className="text-xs font-bold text-gray-400 uppercase mr-1.5 tracking-wide">EN</span>
                                                    <span className="font-medium text-gray-700">{word.english}</span>
                                                </p>
                                            )}
                                            {word.madiya_latin && (
                                                <p className="text-sm text-gray-400 italic font-medium">
                                                    /{word.madiya_latin}/
                                                </p>
                                            )}
                                        </div>
                                    </>
                                );

                                if (word.linkId) {
                                    return (
                                        <Link
                                            key={idx}
                                            href={`/word/${word.linkId}`}
                                            className="block bg-white p-6 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 group ring-1 ring-gray-50"
                                        >
                                            {CardContent}
                                        </Link>
                                    );
                                }

                                return (
                                    <div
                                        key={idx}
                                        className="block bg-white p-6 rounded-2xl border border-gray-200 opacity-80 hover:opacity-100 transition-opacity"
                                    >
                                        {CardContent}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 border-dashed">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                <AlertCircle size={32} />
                            </div>
                            <p className="text-gray-900 font-medium mb-1">No words found in this domain</p>
                            <p className="text-sm text-gray-500">Check back later or try another category.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
