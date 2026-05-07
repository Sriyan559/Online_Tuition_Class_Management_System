import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, Clock, Mic, MicOff } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const SmartChatbot = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef(null);
    const recognitionRef = useRef(null);
    const isOpenRef = useRef(isOpen);
    const sendMessageRef = useRef(null);

    // Keep refs updated for stale closures in Speech API
    useEffect(() => { isOpenRef.current = isOpen; }, [isOpen]);
    // sendMessage defined below, we'll assign the ref down there

    // Initial greeting and proactive alerts
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            const greetingName = user?.username ? user.username.split(' ')[0] : 'there';
            setMessages([
                { sender: 'bot', text: `Welcome to EduManage Support, ${greetingName}! \uD83D\uDC4B How can I assist you today?` }
            ]);
            checkProactiveAlerts();
        }
    }, [isOpen, user]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    useEffect(scrollToBottom, [messages, loading]);

    const checkProactiveAlerts = async () => {
        try {
            const res = await api.get('/chat/proactive');
            if (res.data?.alert) {
                setTimeout(() => {
                    setMessages(prev => [...prev, { 
                        sender: 'bot', 
                        text: `\uD83D\uDEA8 Quick Alert: ${res.data.alert}`,
                        quickReplies: res.data.suggestedActions
                    }]);
                }, 1000);
            }
        } catch (e) { /* silent fail for background checks */ }
    };

    // --- Voice Recognition (Wake Word & Voice Typing) ---
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Speech recognition is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
            console.log("Voice Heard:", transcript);
            
            // Remove punctuation to securely match 'hi edu' even if OS adds commas
            const cleanTranscript = transcript.replace(/[^a-z0-9 ]/g, '');

            if (!isOpenRef.current) {
                // Wake Word Detection
                if (cleanTranscript.includes('hi edu') || cleanTranscript.includes('hey edu') || cleanTranscript.includes('hello edu')) {
                    setIsOpen(true);
                }
            } else {
                // Auto-Send Message to Chatbot
                if (sendMessageRef.current && transcript) {
                    sendMessageRef.current(transcript);
                }
            }
        };

        recognition.onerror = (e) => {
            console.error("Mic error:", e.error);
            if (e.error === 'not-allowed') setIsListening(false);
        };

        recognition.onend = () => {
            // Automatically restart if user hasn't explicitly disabled the mic
            if (recognitionRef.current && isListening) {
                try { recognitionRef.current.start(); } catch (e) {}
            }
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    // Toggle Microphone state
    useEffect(() => {
        if (isListening && recognitionRef.current) {
            try { recognitionRef.current.start(); } catch (e) {}
        } else if (!isListening && recognitionRef.current) {
            recognitionRef.current.stop();
        }
    }, [isListening]);

    const toggleMic = (e) => {
        if (e) e.stopPropagation();
        setIsListening(!isListening);
    };

    const sendMessage = async (textOverride) => {
        const text = typeof textOverride === 'string' ? textOverride : input;
        if (!text.trim()) return;

        setMessages(prev => [...prev, { sender: 'user', text, time: new Date() }]);
        if (typeof textOverride !== 'string') setInput('');
        else setInput(''); // Always clear input after voice send too
        setLoading(true);

        try {
            const res = await api.post('/chat', { query: text, username: user?.username });
            setMessages(prev => [...prev, { 
                sender: 'bot', 
                text: res.data.answer || "I'm sorry, I don't have an answer for that.", 
                quickReplies: res.data.quickReplies || [],
                time: new Date()
            }]);
        } catch (error) {
            setMessages(prev => [...prev, { 
                sender: 'bot', 
                text: "Something went wrong communicating with the server. Please try again or contact administration.",
                quickReplies: ["Contact Admin"]
            }]);
        } finally {
            setLoading(false);
            scrollToBottom();
        }
    };
    
    // Assign sendMessage to ref so the Speech API listener can call it
    useEffect(() => {
        sendMessageRef.current = sendMessage;
    }, [input, messages, isOpen]);
    const QuickReplies = ({ replies }) => (
        <div className="mt-3 flex flex-wrap gap-2">
            {replies.map((reply, idx) => (
                <button 
                    key={idx} 
                    onClick={() => sendMessage(reply)} 
                    className="text-xs px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full hover:bg-indigo-100 font-medium border border-indigo-100 transition-colors"
                >
                    {reply}
                </button>
            ))}
        </div>
    );

    return (
        <div className="fixed bottom-6 right-6 z-[9999] font-sans">
            {isOpen && (
                <div className="bg-white w-[350px] h-[520px] rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex flex-col border border-slate-100 mb-4 overflow-hidden transform transition-all">
                    {/* Header */}
                    <div className="bg-indigo-600 p-4 flex justify-between items-center text-white">
                        <div className="flex items-center gap-2">
                            <Bot size={20} />
                            <div>
                                <h3 className="font-bold text-sm">EduManage AI</h3>
                                <div className="flex items-center gap-1 text-[10px] text-indigo-200">
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span> Online
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={toggleMic} className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold ${isListening ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-indigo-100'}`} title={isListening ? "Stop Listening" : "Start Voice Assistant"}>
                                {isListening ? <Mic size={14} className="animate-pulse" /> : <MicOff size={14} />}
                            </button>
                            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors"><X size={18} /></button>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-4">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
                                    msg.sender === 'user' 
                                        ? 'bg-indigo-600 text-white rounded-br-sm' 
                                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                                }`}>
                                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                    {msg.time && (
                                        <div className={`mt-1 flex items-center gap-1 text-[10px] ${msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                                            <Clock size={10} /> {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    )}
                                    {msg.quickReplies && msg.quickReplies.length > 0 && <QuickReplies replies={msg.quickReplies} />}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-slate-200 rounded-2xl p-3 rounded-bl-sm shadow-sm flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Field */}
                    <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="p-3 bg-white border-t border-slate-100 flex gap-2">
                        <button 
                            type="button"
                            onClick={toggleMic} 
                            className={`p-2 rounded-full transition-colors flex-shrink-0 border ${isListening ? 'bg-rose-50 text-rose-500 border-rose-200' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 hover:border-indigo-200'}`}
                            title={isListening ? "Voice Typing Active..." : "Enable Voice Typing"}
                        >
                            <Mic size={18} className={isListening ? "animate-pulse" : ""} />
                        </button>
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isListening ? "Listening..." : "Ask me anything..."} 
                            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-shadow"
                        />
                        <button type="submit" disabled={!input.trim() || loading} className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:opacity-50 transition-colors flex-shrink-0">
                            <Send size={18} className="-ml-0.5 mt-0.5" />
                        </button>
                    </form>
                </div>
            )}
            
            {/* FAB Trigger */}
            {!isOpen && (
                <div className="flex flex-col items-end gap-3">
                    {/* Background Voice Listener Bubble */}
                    {isListening && (
                        <div className="bg-slate-800 text-slate-100 text-xs px-3 py-1.5 rounded-full shadow-lg border border-slate-700 font-medium flex items-center gap-2 animate-pulse">
                            <Mic size={12} className="text-emerald-400" /> Say "Hi Edu"
                        </div>
                    )}
                    
                    <button 
                        onClick={() => setIsOpen(true)}
                        className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-[0_8px_30px_rgb(79,70,229,0.3)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-indigo-200 relative group"
                    >
                        <MessageSquare size={24} />
                        
                        {/* Mic Status Indicator over FAB */}
                        <div 
                            onClick={toggleMic}
                            className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white cursor-pointer hover:scale-110 transition-transform ${isListening ? 'bg-emerald-500' : 'bg-slate-400'}`}
                            title={isListening ? "Listening for 'Hi Edu'" : "Enable Voice Wake Word"}
                        >
                            <Mic size={10} className="text-white" />
                        </div>
                    </button>
                </div>
            )}
        </div>
    );
};
export default SmartChatbot;
