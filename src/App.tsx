/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import RCSEmulator from './components/RCSEmulator';
import { RCSPayload } from './types';
import { LayoutTemplate, Code, FileText, Copy, Maximize2, Minimize2, AlertCircle, Info, CheckCircle, Wand2, Undo2, Loader2, Upload } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

const defaultPayload: RCSPayload = {
  senderName: "Acme Corp",
  verified: true,
  avatarUrl: "https://picsum.photos/seed/acme/100/100",
  type: "Carousel",
  cards: [
    {
      title: "Exclusive Summer Collection: Premium Quality for Everyone",
      description: "Explore our widest range of sustainable fashion. Our new collection combines style with comfort, ensuring you look your best while supporting the planet. Sign up today and get an instant discount code for your first purchase!",
      mediaUrl: "https://picsum.photos/seed/promo1/800/600",
      suggestions: [
        { text: "Browse Collection ➡️", action: "url" },
        { text: "Find a Store", action: "url" },
        { text: "Help", action: "url" }
      ]
    },
    {
      title: "Sustainable Organic Cotton T-Shirts for Everyday Wear",
      description: "Discover our new line of organic cotton t-shirts. Available in multiple colors and sizes. Perfect for any casual occasion.",
      mediaUrl: "https://picsum.photos/seed/promo2/800/600",
      suggestions: [
        { text: "Shop T-Shirts", action: "url" }
      ]
    },
    {
      title: "Eco-Friendly Denim Jeans",
      description: "Our new denim collection uses 80% less water in production. Look good and feel good about your impact on the environment.",
      mediaUrl: "https://picsum.photos/seed/promo3/800/600",
      suggestions: [
        { text: "Shop Denim", action: "url" }
      ]
    },
    {
      title: "Recycled Material Accessories",
      description: "Complete your look with our range of accessories made entirely from recycled materials. From belts to bags, we have it all.",
      mediaUrl: "https://picsum.photos/seed/promo4/800/600",
      suggestions: [
        { text: "Shop Accessories", action: "url" }
      ]
    }
  ],
  globalSuggestions: [
    { text: "Contact Support", action: "url" },
    { text: "Unsubscribe", action: "url" }
  ]
};

export default function App() {
  const [jsonInput, setJsonInput] = useState(JSON.stringify(defaultPayload, null, 2));
  const [payload, setPayload] = useState<RCSPayload>(defaultPayload);
  const [error, setError] = useState<string | null>(null);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [editorMode, setEditorMode] = useState<'form' | 'json'>('form');
  const [isExpanded, setIsExpanded] = useState(false);
  const [previousPayload, setPreviousPayload] = useState<RCSPayload | null>(null);
  const [isOptimizing, setIsOptimizing] = useState<number | 'all' | null>(null);
  const [showUndoToast, setShowUndoToast] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [restartKey, setRestartKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        setPayload(parsed);
        setJsonInput(JSON.stringify(parsed, null, 2));
        setError(null);
      } catch (err) {
        setError("Invalid JSON file");
      }
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setJsonInput(value);
    try {
      const parsed = JSON.parse(value);
      setPayload(parsed);
      setError(null);
    } catch (err) {
      setError("Invalid JSON format");
    }
  };

  const handleFormChange = (cardIndex: number, field: 'title' | 'description', value: string) => {
    const newPayload = { ...payload };
    newPayload.cards[cardIndex] = { ...newPayload.cards[cardIndex], [field]: value };
    setPayload(newPayload);
    setJsonInput(JSON.stringify(newPayload, null, 2));
  };

  const copyJson = () => {
    navigator.clipboard.writeText(jsonInput);
  };

  const getValidationStatus = () => {
    let hasHardLimitExceeded = false;
    let hasIosTruncation = false;

    payload.cards.forEach(card => {
      if ((card.title && card.title.length > 80) || (card.description && card.description.length > 2000)) {
        hasHardLimitExceeded = true;
      }
      if ((card.title && card.title.length > 40) || (card.description && card.description.length > 140)) {
        hasIosTruncation = true;
      }
    });

    if (hasHardLimitExceeded) return 'red';
    if (hasIosTruncation) return 'yellow';
    return 'green';
  };

  const systemInstruction = `You are the "RCS Copywriter AI" integrated into Messaging Studio. When the "Optimize for iOS" function is triggered, rewrite the input using these strict rules:
- Language Support: Detect the input language and respond in the same language (e.g., Greek in = Greek out).
- Title: Strictly maximum 40 characters.
- Description: Strictly maximum 140 characters.
- Tone: Maintain the professional marketing tone of the input.
- Zero Hallucination: Do not add new offers, percentages, or facts. Only condense existing information provided by the user.
- Clarity: Front-load the most important information for lock-screen visibility.
- Output: Return ONLY a valid JSON object: {"title": "...", "description": "..."}.

Examples:
Example 1 (English):
Input: "Welcome to our brand new store in the city center! Come visit us today and get a special 20% discount on all spring collections for the next 48 hours."
Output: {"title": "Welcome to our new store! ✨", "description": "Visit us today for a 20% discount on all spring collections. Offer valid for 48 hours!"}

Example 2 (Multilingual/Greek):
Input: "Η παραγγελία σας με αριθμό #987654321 έχει παραδοθεί επιτυχώς στο σημείο παραλαβής που επιλέξατε. Παρακαλούμε παραλάβετε εντός 3 εργάσιμων ημερών."
Output: {"title": "Η παραγγελία σας παραδόθηκε! 📦", "description": "Η παραγγελία #987654321 είναι στο σημείο παραλαβής. Παρακαλούμε παραλάβετε εντός 3 ημερών."}

Example 3 (Marketing Intent):
Input: "Flash Sale Alert: We are clearing out our warehouse. Everything must go. Buy two items and get the third one for free. This deal ends at midnight tonight!"
Output: {"title": "Flash Sale: Buy 2 Get 1 FREE! 🚨", "description": "Warehouse clearance! Buy two items, get the third for free. Deal ends at midnight tonight."}`;

  const optimizeForIos = async () => {
    setPreviousPayload(JSON.parse(JSON.stringify(payload)));
    setIsOptimizing('all');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const newPayload = JSON.parse(JSON.stringify(payload));
      
      await Promise.all(newPayload.cards.map(async (card: any, idx: number) => {
        if ((card.title && card.title.length > 40) || (card.description && card.description.length > 140)) {
          const prompt = `Input: Title: "${card.title || ''}", Description: "${card.description || ''}"`;
          const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            }
          });
          
          if (response.text) {
            const result = JSON.parse(response.text);
            if (result.title && result.description) {
              newPayload.cards[idx].title = result.title;
              newPayload.cards[idx].description = result.description;
            }
          }
        }
      }));
      
      setPayload(newPayload);
      setJsonInput(JSON.stringify(newPayload, null, 2));
    } catch (err) {
      console.error("AI Optimization failed:", err);
      setAiError("System busy, please try again in a few seconds.");
      setTimeout(() => setAiError(null), 5000);
    } finally {
      setIsOptimizing(null);
    }
  };

  const optimizeCard = async (idx: number) => {
    setPreviousPayload(JSON.parse(JSON.stringify(payload)));
    setIsOptimizing(idx);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const card = payload.cards[idx];
      const prompt = `Input: Title: "${card.title || ''}", Description: "${card.description || ''}"`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["title", "description"]
          }
        }
      });
      
      if (response.text) {
        const result = JSON.parse(response.text);
        if (result.title && result.description) {
          const newPayload = JSON.parse(JSON.stringify(payload));
          newPayload.cards[idx].title = result.title;
          newPayload.cards[idx].description = result.description;
          setPayload(newPayload);
          setJsonInput(JSON.stringify(newPayload, null, 2));
        }
      }
    } catch (err) {
      console.error("AI Optimization failed:", err);
      setAiError("System busy, please try again in a few seconds.");
      setTimeout(() => setAiError(null), 5000);
    } finally {
      setIsOptimizing(null);
    }
  };

  const handleUndo = () => {
    if (previousPayload) {
      setPayload(previousPayload);
      setJsonInput(JSON.stringify(previousPayload, null, 2));
      setPreviousPayload(null);
      setShowUndoToast(true);
      setTimeout(() => setShowUndoToast(false), 3000);
    }
  };

  const status = getValidationStatus();

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans">
      <div className="max-w-[1600px] mx-auto flex flex-col xl:flex-row gap-12">
        {/* Editor */}
        <div className={`flex flex-col gap-6 w-full ${isExpanded ? 'xl:w-[600px]' : 'xl:w-[400px]'} shrink-0 transition-all duration-300`}>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Messaging Studio Emulator</h1>
            <p className="text-gray-600 mt-2">Edit the RCS payload below to see real-time updates in the dual-OS emulator.</p>
          </div>
          
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <LayoutTemplate className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Safe Zone Overlay</h3>
                <p className="text-xs text-gray-500">Highlight 4:3 center area</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={showSafeZone} onChange={() => setShowSafeZone(!showSafeZone)} />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Validation Status Bar */}
          <div className={`p-4 rounded-2xl flex items-center justify-between border shadow-sm ${
            status === 'red' ? 'bg-red-50 border-red-200 text-red-800' :
            status === 'yellow' ? 'bg-amber-50 border-amber-200 text-amber-800' :
            'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            <div className="flex items-center gap-3">
              {status === 'red' && <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />}
              {status === 'yellow' && <Info className="w-5 h-5 text-amber-600 shrink-0" />}
              {status === 'green' && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />}
              <div>
                <h3 className="text-sm font-semibold">
                  {status === 'red' ? 'Protocol Error: Character Limit Exceeded (Android/Global)' :
                   status === 'yellow' ? 'iOS Truncation Detected (Optimize with AI? ✨)' :
                   'Perfect Fit'}
                </h3>
              </div>
            </div>
            {status === 'yellow' && (
              <button
                onClick={optimizeForIos}
                disabled={isOptimizing === 'all'}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-medium rounded-lg transition-colors shrink-0 ml-2 disabled:opacity-50"
              >
                {isOptimizing === 'all' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                Optimize for iOS ✨
              </button>
            )}
          </div>

          {/* Editor Tabs */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col flex-1 min-h-[600px]">
            <div className="flex border-b border-gray-200 bg-gray-50/50">
              <button
                onClick={() => setEditorMode('form')}
                className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${editorMode === 'form' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
              >
                <FileText className="w-4 h-4" />
                Edit Content
              </button>
              <button
                onClick={() => setEditorMode('json')}
                className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${editorMode === 'json' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
              >
                <Code className="w-4 h-4" />
                Edit JSON
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors border-l border-gray-200"
                title="Load JSON File"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Load JSON</span>
              </button>
              <input 
                type="file" 
                accept=".json" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
              />
            </div>

            {editorMode === 'form' ? (
              <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-6">
                {payload.cards.map((card, idx) => (
                  <div key={idx} className="flex flex-col gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-gray-700 text-sm">Card {idx + 1}</h4>
                      <div className="flex items-center gap-2">
                        {previousPayload && (
                          <button
                            onClick={handleUndo}
                            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
                            title="Undo"
                          >
                            <Undo2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => optimizeCard(idx)}
                          disabled={isOptimizing === idx}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-md transition-colors text-xs font-medium disabled:opacity-50"
                        >
                          {isOptimizing === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                          AI Optimize ✨
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-medium text-gray-500">Title</label>
                        <span className={`text-xs ${card.title && card.title.length > 80 ? 'text-red-500 font-bold' : card.title && card.title.length > 40 ? 'text-amber-500' : 'text-gray-400'}`}>
                          {card.title?.length || 0}/80
                        </span>
                      </div>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => handleFormChange(idx, 'title', e.target.value)}
                        className={`w-full px-3 py-2 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${card.title && card.title.length > 80 ? 'border-red-300 focus:ring-red-500/50' : 'border-gray-200'}`}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-medium text-gray-500">Description</label>
                        <span className={`text-xs ${card.description && card.description.length > 2000 ? 'text-red-500 font-bold' : card.description && card.description.length > 140 ? 'text-amber-500' : 'text-gray-400'}`}>
                          {card.description?.length || 0}/2000
                        </span>
                      </div>
                      <textarea
                        value={card.description || ''}
                        onChange={(e) => handleFormChange(idx, 'description', e.target.value)}
                        rows={3}
                        className={`w-full px-3 py-2 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none ${card.description && card.description.length > 2000 ? 'border-red-300 focus:ring-red-500/50' : 'border-gray-200'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col relative bg-gray-900">
                <div className="bg-gray-800 text-gray-400 text-xs px-4 py-2 flex justify-between items-center">
                  <span>payload.json</span>
                  <div className="flex items-center gap-2">
                    {error && <span className="text-red-400 font-medium mr-2">{error}</span>}
                    <button onClick={copyJson} className="p-1.5 hover:bg-gray-700 rounded-md transition-colors" title="Copy JSON">
                      <Copy className="w-4 h-4 text-gray-300" />
                    </button>
                    <button onClick={() => setIsExpanded(!isExpanded)} className="p-1.5 hover:bg-gray-700 rounded-md transition-colors" title={isExpanded ? "Collapse" : "Expand"}>
                      {isExpanded ? <Minimize2 className="w-4 h-4 text-gray-300" /> : <Maximize2 className="w-4 h-4 text-gray-300" />}
                    </button>
                  </div>
                </div>
                <textarea
                  value={jsonInput}
                  onChange={handleJsonChange}
                  className="w-full flex-1 p-4 font-mono text-sm bg-gray-900 text-gray-100 focus:outline-none resize-none"
                  spellCheck={false}
                />
              </div>
            )}
          </div>
        </div>

        {/* Emulator */}
        <div className="flex-1 flex justify-center items-start bg-gray-100/50 rounded-[40px] p-8 border border-gray-200 shadow-inner overflow-x-auto sticky top-8 h-[calc(100vh-4rem)]">
          <RCSEmulator key={restartKey} payload={payload} showSafeZone={showSafeZone} onRestart={() => setRestartKey(prev => prev + 1)} />
        </div>
      </div>

      {/* Undo Success Toast */}
      {showUndoToast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 z-50 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">Undo successful</span>
        </div>
      )}

      {/* AI Error Toast */}
      {aiError && (
        <div className="fixed bottom-6 right-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 z-50 animate-in fade-in slide-in-from-bottom-4">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-sm font-medium">{aiError}</span>
        </div>
      )}
    </div>
  );
}
