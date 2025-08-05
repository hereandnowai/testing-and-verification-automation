import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { createChat } from '../services/geminiService';
import type { Chat } from '@google/genai';
import type { ChatMessage } from '../types';
import { ChatBubbleLeftRightIcon, XMarkIcon, PaperAirplaneIcon } from './Icons';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const textareaRef = useRef<null | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!chatRef.current) {
      try {
        chatRef.current = createChat();
        setMessages([{ role: 'model', text: 'I’m Michael, your circuit assistant. How can I help you today?' }]);
      } catch (e) {
        console.error("Failed to create chat session:", e);
        setMessages([{ role: 'model', text: 'Sorry, I am unable to connect right now.' }]);
      }
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !chatRef.current) return;

    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: input }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
        const stream = await chatRef.current.sendMessageStream({ message: input });
        
        let modelResponse = '';
        setMessages(prev => [...prev, { role: 'model', text: '' }]);

        for await (const chunk of stream) {
            modelResponse += chunk.text;
            setMessages(prev => {
                const updatedMessages = [...prev];
                updatedMessages[updatedMessages.length - 1].text = modelResponse;
                return updatedMessages;
            });
        }
    } catch (error) {
        console.error("Error sending message:", error);
        setMessages(prev => [...prev, { role: 'model', text: 'Sorry, something went wrong. Please try again.' }]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-accent rounded-full text-gray-900 flex items-center justify-center shadow-lg hover:bg-accent-hover transition-transform transform hover:scale-110 z-50"
        aria-label="Toggle Chat"
      >
        {isOpen ? <XMarkIcon className="w-8 h-8"/> : <ChatBubbleLeftRightIcon className="w-8 h-8"/> }
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[calc(100vw-48px)] max-w-sm h-[60vh] max-h-[500px] bg-secondary shadow-2xl rounded-lg flex flex-col z-40 border border-border-color overflow-hidden">
          {/* Header */}
          <header className="bg-border-color p-4 text-text-primary font-bold text-lg">
            Chat with Michael
          </header>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-sm px-4 py-2 rounded-xl whitespace-pre-wrap ${msg.role === 'user' ? 'bg-accent text-gray-900 rounded-br-none' : 'bg-primary text-text-primary rounded-bl-none'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                  <div className="max-w-xs lg:max-w-sm px-4 py-2 rounded-xl bg-primary text-text-primary rounded-bl-none">
                      <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-text-secondary rounded-full animate-pulse"></div>
                          <div className="w-2 h-2 bg-text-secondary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                          <div className="w-2 h-2 bg-text-secondary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                      </div>
                  </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-border-color bg-secondary flex items-start gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                }
              }}
              placeholder="Ask Michael anything..."
              rows={1}
              className="flex-1 bg-primary border border-border-color rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent resize-none overflow-y-auto max-h-24"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 flex-shrink-0 bg-accent text-gray-900 rounded-full flex items-center justify-center hover:bg-accent-hover disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
              aria-label="Send Message"
            >
              <PaperAirplaneIcon className="w-5 h-5"/>
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
