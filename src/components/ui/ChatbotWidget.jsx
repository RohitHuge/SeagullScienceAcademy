import React, { useState, useRef, useEffect } from 'react';
import { askBot } from '../../data/chatbot';
import ReactMarkdown from 'react-markdown';

const MAX_LEN = 500;
const COUNTER_AT = 400;
const COOLDOWN_SECONDS = 60;

const SUGGESTIONS = [
  'What are the fees?',
  'How do I apply?',
  'Tell me about NEET course',
  '2026 toppers',
  'Contact & timings',
];

// Safe defaults: react-markdown does not render raw HTML. Links open in a new tab.
const mdComponents = {
  p: (props) => <p className="mb-2 last:mb-0" {...props} />,
  ul: (props) => <ul className="list-disc pl-5 mb-2 last:mb-0 space-y-0.5" {...props} />,
  ol: (props) => <ol className="list-decimal pl-5 mb-2 last:mb-0 space-y-0.5" {...props} />,
  li: (props) => <li className="break-words" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  a: ({ href, ...rest }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline text-grape break-all" {...rest} />
  ),
  h1: (props) => <p className="font-bold mb-1" {...props} />,
  h2: (props) => <p className="font-bold mb-1" {...props} />,
  h3: (props) => <p className="font-semibold mb-1" {...props} />,
};

const ChatbotWidget = () => {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      canned: true,
      text: 'Hello 👋 I am Seagull Academy\'s assistant. How can I help you?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const cooldownTimer = useRef(null);

  const hasUserMessage = messages.some((m) => m.role === 'user');
  const blocked = isLoading || cooldown > 0;

  // Auto-scroll to the newest message / typing indicator
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  // Auto-grow textarea (up to a few lines)
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 110) + 'px';
    el.style.overflowY = el.scrollHeight > 110 ? 'auto' : 'hidden';
  }, [inputMessage]);

  useEffect(() => () => clearInterval(cooldownTimer.current), []);

  const startCooldown = () => {
    clearInterval(cooldownTimer.current);
    setCooldown(COOLDOWN_SECONDS);
    cooldownTimer.current = setInterval(() => {
      setCooldown((c) => {
        if (c <= 1) {
          clearInterval(cooldownTimer.current);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const send = async (raw) => {
    const userMessage = (raw ?? inputMessage).trim().slice(0, MAX_LEN);
    if (!userMessage || blocked) return;

    setInputMessage('');
    const history = messages;
    setMessages((prev) => [...prev, { role: 'user', text: userMessage, timestamp: new Date() }]);
    setIsLoading(true);

    try {
      const botResponse = await askBot(userMessage, history);
      setMessages((prev) => [...prev, botResponse]);
      if (botResponse.error === 'RATE_LIMITED') startCooldown();
    } catch (err) {
      console.error('Chatbot error:', err);
      setMessages((prev) => [...prev, {
        role: 'model',
        error: 'NETWORK_ERROR',
        text: 'Sorry, something went wrong. Please try again, or call us on +91 9096705353.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const formatTime = (timestamp) =>
    timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const placeholder = cooldown > 0 ? `Please wait ${cooldown}s` : 'Type your message...';

  return (
    <div className="bg-white z-50 rounded-2xl shadow-lg p-4 sm:p-6 flex flex-col h-fit max-h-[80vh] lg:max-h-[785px] border border-gray-100 border-b-4 border-b-gold sm:max-h-[500px]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
        <div className="w-10 h-10 bg-gradient-to-br from-grape to-eminence rounded-full flex items-center justify-center">
          <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
        <div>
          <h3 className="font-bold text-grape">Seagull Assistant</h3>
          <p className="text-xs text-jet/60">Online • Ready to help</p>
        </div>
      </div>

      {/* Chat Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-[200px] overflow-y-auto space-y-4 mb-4 pr-2"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db #f3f4f6' }}
        aria-live="polite"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-4 py-2 rounded-2xl ${
                message.role === 'user'
                  ? 'bg-grape text-white rounded-br-md'
                  : message.error
                    ? 'bg-amber-50 text-gray-800 rounded-bl-md border border-amber-200'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md border border-gray-200'
              }`}
            >
              {message.role === 'user' ? (
                <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.text}</p>
              ) : (
                <div className="text-sm leading-relaxed break-words">
                  <ReactMarkdown components={mdComponents}>{message.text}</ReactMarkdown>
                </div>
              )}
              <p className={`text-xs mt-1 opacity-70 ${
                message.role === 'user' ? 'text-white' : 'text-gray-600'
              }`}>
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}

        {/* Suggested questions until the first user message */}
        {!hasUserMessage && !isLoading && (
          <div className="flex gap-2 overflow-x-auto pb-1 -mr-2 pr-2 flex-nowrap sm:flex-wrap" style={{ scrollbarWidth: 'none' }}>
            {SUGGESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => send(q)}
                disabled={blocked}
                className="shrink-0 whitespace-nowrap min-h-[40px] px-3 text-sm rounded-full border border-grape/40 text-grape bg-white hover:bg-grape hover:text-white transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-2xl rounded-bl-md border border-gray-200">
              <div className="flex items-center gap-1" role="status" aria-label="Assistant is typing">
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cooldown / counter */}
      {cooldown > 0 && (
        <p className="mb-2 text-xs text-amber-700 text-center" role="status">Please wait {cooldown}s before sending another message.</p>
      )}
      {inputMessage.length >= COUNTER_AT && (
        <p className={`mb-1 text-xs text-right ${inputMessage.length >= MAX_LEN ? 'text-red-600' : 'text-gray-500'}`}>
          {inputMessage.length}/{MAX_LEN}
        </p>
      )}

      {/* Input Bar */}
      <div className="flex gap-2 mt-auto items-end">
        <textarea
          ref={inputRef}
          rows={1}
          value={inputMessage}
          maxLength={MAX_LEN}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={blocked}
          aria-label="Type your message"
          className="flex-1 min-w-0 resize-none px-4 py-2.5 text-base leading-normal border border-gray-300 rounded-lg focus:ring-2 focus:ring-african_violet focus:border-transparent transition-all duration-300 hover:border-african_violet/50 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          onClick={() => send()}
          disabled={!inputMessage.trim() || blocked}
          aria-label="Send message"
          className="bg-grape hover:bg-eminence focus:ring-2 focus:ring-african_violet text-white px-4 py-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChatbotWidget;
