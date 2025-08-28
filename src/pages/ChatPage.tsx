import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Send, ArrowLeft, Bot, User, Sparkles, MessageSquare, Plus, Menu, X, Mic, MicOff, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import cssIpresIcon from '@/assets/css-ipres-icon.svg';
import { RAGApiService } from '../services/ragApi';
import { getChatConfig, ChatConfig, CHAT_PRESETS } from '../config/chatConfig';
import { Provider } from '../types/api';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

const ChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Bonjour ! Je suis l\'assistant IA de CSS-IPRES. Comment puis-je vous aider aujourd\'hui ?',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatConfig, setChatConfig] = useState<ChatConfig>(getChatConfig('default'));
  const [ragApiService] = useState(() => new RAGApiService());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();

  const conversationHistory = [
    { id: 1, title: 'Questions sur les pensions', preview: 'Comment calculer ma pension...', date: 'Aujourd\'hui' },
    { id: 2, title: 'Droits des employés', preview: 'Quels sont mes droits en tant...', date: 'Hier' },
    { id: 3, title: 'Cotisations employeur', preview: 'Comment déclarer les cotisations...', date: 'Il y a 2 jours' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fonction pour ajuster automatiquement la hauteur du textarea
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      const currentHeight = textarea.offsetHeight;
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 120; // Maximum 5 lignes environ
      const minHeight = 32; // Hauteur minimale
      
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      
      // Animation fluide si la hauteur change
      if (currentHeight !== newHeight) {
        textarea.style.transition = 'height 0.2s ease-out';
        textarea.style.height = `${newHeight}px`;
        
        // Ajouter une classe d'animation temporaire
        textarea.classList.add('textarea-expanding');
        setTimeout(() => {
          textarea.classList.remove('textarea-expanding');
        }, 200);
      } else {
        textarea.style.height = `${newHeight}px`;
      }
    }
  };

  // Effect pour ajuster la hauteur quand le contenu change
  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Generate AI response using RAG API
  const generateAIResponse = async (userMessage: string): Promise<string> => {
    try {
      let response;
      
      switch (chatConfig.endpoint) {
        case 'ask-multimodal-question':
           response = await ragApiService.askMultimodalQuestion(
             userMessage,
             chatConfig.contentTypes,
             chatConfig.includeImages,
             chatConfig.provider,
             chatConfig.topK,
             chatConfig.temperature,
             chatConfig.maxTokens
           );
           return response.answer || 'Désolé, je n\'ai pas pu générer une réponse.';
          
        case 'ask-question-ultra':
            response = await ragApiService.askQuestionUltra({
              question: userMessage,
              ...(chatConfig.provider && { provider: chatConfig.provider as Provider }),
              top_k: chatConfig.topK,
              temperature: chatConfig.temperature,
              max_tokens: chatConfig.maxTokens
            });
            return response.answer || 'Désolé, je n\'ai pas pu générer une réponse.';
            
          case 'ask-question-stream-ultra':
            // Pour le streaming, on utilise la version non-streaming pour l'instant
            // TODO: Implémenter le streaming dans une future version
            response = await ragApiService.askQuestionUltra({
              question: userMessage,
              ...(chatConfig.provider && { provider: chatConfig.provider as Provider }),
              top_k: chatConfig.topK,
              temperature: chatConfig.temperature,
              max_tokens: chatConfig.maxTokens
            });
            return response.answer || 'Désolé, je n\'ai pas pu générer une réponse.';
          
        default:
          throw new Error(`Endpoint non supporté: ${chatConfig.endpoint}`);
      }
    } catch (error) {
      console.error('Erreur lors de la génération de la réponse IA:', error);
      return 'Désolé, une erreur s\'est produite lors de la génération de la réponse. Veuillez réessayer.';
    }
  };

  const handleSendMessage = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput) return;

    // Clean and validate input
    const cleanedInput = trimmedInput.replace(/[^\w\s\u00C0-\u017F\u0100-\u024F\u1E00-\u1EFF.,!?;:()\-'"]/g, '').substring(0, 500);
    if (!cleanedInput) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: cleanedInput,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Generate AI response
    try {
      const aiContent = await generateAIResponse(cleanedInput);
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: aiContent,
        sender: 'ai',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    } catch (error) {
      console.error('Erreur lors de la génération de la réponse:', error);
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
        sender: 'ai',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorResponse]);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Shift + Enter : nouvelle ligne (comportement par défaut)
        return;
      } else {
        // Enter seul : envoyer le message
        e.preventDefault();
        if (!isTyping && inputValue.trim()) {
          handleSendMessage();
        }
      }
    }
  };

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      {/* Sidebar - Indépendante */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:static md:translate-x-0 md:z-auto`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={cssIpresIcon} alt="CSS-IPRES" className="w-6 h-6" />
                <span className="font-semibold text-gray-900">CSS-IPRES IA</span>
              </div>
              <Button
                onClick={() => setSidebarOpen(false)}
                variant="ghost"
                size="sm"
                className="lg:hidden p-1 h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <Button className="w-full mt-3 bg-css-blue hover:bg-blue-600 text-white rounded-lg py-2 text-sm font-medium transition-colors">
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle conversation
            </Button>
          </div>
          
          {/* Conversation History */}
          <ScrollArea className="flex-1 p-2">
            <div className="space-y-1">
              <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Conversations récentes
              </div>
              {conversationHistory.map((conversation) => (
                <div
                  key={conversation.id}
                  className="group flex items-start gap-3 p-3 rounded-lg hover:bg-white cursor-pointer transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {conversation.title}
                    </div>
                    <div className="text-xs text-gray-500 truncate mt-1">
                      {conversation.preview}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {conversation.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          
          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200">
            <Button
              onClick={() => navigate('/')}
              variant="ghost"
              className="w-full justify-start text-gray-600 hover:text-gray-800 hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à l'accueil
            </Button>
          </div>
        </div>
      </div>
      
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Configuration Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/20" onClick={() => setSidebarOpen(false)} />
          <div className="fixed left-0 top-0 h-full w-80 bg-white shadow-lg">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-semibold text-gray-900">Configuration Chat</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="p-4 space-y-4">
              <Button
                variant="ghost"
                className="w-full justify-start mb-4"
                onClick={() => navigate('/')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à l'accueil
              </Button>
              
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900">Mode de Chat</h3>
                {Object.entries(CHAT_PRESETS).map(([key, preset]) => (
                  <Button
                    key={key}
                    variant={chatConfig.endpoint === preset.endpoint ? "default" : "outline"}
                    className="w-full justify-start text-sm"
                    onClick={() => setChatConfig(preset)}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    {key === 'default' && 'Par défaut'}
                    {key === 'ultra' && 'Ultra Performance'}
                    {key === 'streaming' && 'Streaming'}
                    {key === 'multimodal' && 'Multimodal'}
                  </Button>
                ))}
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="font-medium text-gray-700 mb-2">Configuration actuelle:</h4>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>Endpoint: {chatConfig.endpoint}</div>
                  <div>Types: {chatConfig.contentTypes.join(', ')}</div>
                  <div>Images: {chatConfig.includeImages ? 'Oui' : 'Non'}</div>
                  <div>Top-K: {chatConfig.topK}</div>
                  <div>Temperature: {chatConfig.temperature}</div>
                </div>
              </div>
            </nav>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen bg-gray-50 md:ml-0">
        {/* Header Fixe */}
        <div className={`fixed top-0 right-0 z-40 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between shadow-sm transition-all duration-300 ${
          sidebarOpen ? 'left-64' : 'left-0'
        } md:left-64`}>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-gray-100 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-css-orange to-css-red flex items-center justify-center shadow-sm">
                <img src={cssIpresIcon} alt="CSS-IPRES IA" className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">CSS-IPRES Assistant</h1>
                <p className="text-xs text-gray-500">Intelligence Artificielle</p>
              </div>
            </div>
          </div>
          
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 hover:bg-gray-50 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
        </div>

        {/* Zone de Chat Scrollable */}
        <div className="flex-1 overflow-hidden pt-20 pb-24">
          <ScrollArea className="h-full px-4">
            <div className="max-w-4xl mx-auto py-6">
            <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`group flex gap-4 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} transition-all duration-300 animate-in fade-in slide-in-from-bottom-2`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex-shrink-0">
                  {message.sender === 'ai' ? (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-css-orange to-css-red flex items-center justify-center shadow-sm">
                      <img src={cssIpresIcon} alt="IA" className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                
                <div className={`flex-1 ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block max-w-[85%] transform transition-all duration-200 hover:scale-[1.02] ${
                    message.sender === 'user' 
                      ? 'bg-css-blue text-white rounded-2xl rounded-tr-md px-4 py-3 shadow-sm hover:shadow-md' 
                      : 'bg-gray-100 text-gray-900 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm'
                  }`}>
                    <p className={`text-[15px] leading-relaxed break-words ${
                      message.sender === 'user' ? 'text-white' : 'text-gray-900'
                    }`} style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                      {message.content}
                    </p>
                  </div>
                  <p className={`text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                    message.sender === 'user' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    {message.timestamp.toLocaleTimeString('fr-FR', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="group flex gap-3 flex-row hover:bg-gray-50/50 -mx-4 px-4 py-3 rounded-lg transition-all duration-300 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-css-orange to-css-red flex items-center justify-center shadow-sm animate-pulse">
                    <img src={cssIpresIcon} alt="IA" className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex-1 text-left">
                  <div className="inline-block py-2">
                    <div className="flex items-center gap-3 text-gray-500">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-sm text-gray-400 animate-pulse">CSS-IPRES Assistant réfléchit...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
              <div ref={messagesEndRef} />
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Zone de Saisie Fixe */}
           <div className={`fixed bottom-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 backdrop-blur-sm border-t border-gray-200/80 transition-all duration-300 ${
             sidebarOpen ? 'left-64' : 'left-0'
           } md:left-64`}>
             <div className="max-w-4xl mx-auto px-6 py-6">
             <div className="relative">
              <div className={`input-container flex items-end gap-4 bg-gradient-to-r from-gray-50 to-white rounded-3xl p-5 border-2 transition-all duration-300 transform ${
                 isInputFocused 
                   ? 'border-css-blue ring-4 ring-css-blue/10 shadow-xl scale-[1.02]' 
                   : 'border-gray-200/60 shadow-lg hover:shadow-xl hover:scale-[1.01]'
               }`}>
                 <div className="flex-1 relative">

                   <Textarea
                     ref={textareaRef}
                     value={inputValue}
                     onChange={(e) => {
                       setInputValue(e.target.value);
                     }}
                     onKeyPress={handleKeyPress}
                     onFocus={() => setIsInputFocused(true)}
                     onBlur={() => setIsInputFocused(false)}
                     placeholder={inputValue.includes('\n') ? '' : 'Écrivez votre message... (Shift+Enter pour nouvelle ligne)'}
                     className="auto-resize-textarea border-0 bg-transparent text-base placeholder:text-gray-500 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto min-h-[32px] max-h-[120px] resize-none transition-all duration-300 focus:placeholder-gray-300 font-medium overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent"
                     disabled={isTyping}
                     maxLength={500}
                     rows={1}
                     style={{ height: '32px' }}
                   />
                   {/* Indicateur de caractères avec animation */}
                    <div className={`char-counter absolute -bottom-1 right-0 text-xs font-medium ${
                      inputValue.length > 450 ? 'text-red-500 warning' : inputValue.length > 400 ? 'text-orange-500' : 'text-gray-400'
                    }`}>
                      {inputValue.length}/500
                    </div>
                    
                    {/* Éléments d'accessibilité */}
                    <div className="sr-only" aria-live="polite" aria-atomic="true">
                      {inputValue.length > 450 && `Attention: ${500 - inputValue.length} caractères restants`}
                      {inputValue.length === 500 && "Limite de caractères atteinte"}
                    </div>
                 </div>
              <Button
                 onClick={handleSendMessage}
                 disabled={!inputValue.trim() || isTyping}
                 size="sm"
                 className={`rounded-2xl h-10 w-10 p-0 transition-all duration-300 transform hover:scale-110 active:scale-95 ${
                   inputValue.trim() && !isTyping
                     ? 'bg-gradient-to-r from-css-blue to-blue-600 hover:from-css-blue/90 hover:to-blue-500 text-white shadow-lg hover:shadow-xl'
                     : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                 }`}
               >
                 {isTyping ? (
                   <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                 ) : (
                   <Send className={`w-4 h-4 transition-transform duration-200 ${
                     inputValue.trim() && !isTyping ? 'hover:translate-x-0.5' : ''
                   }`} />
                 )}
               </Button>
            </div>
          </div>
            <p className="text-xs text-gray-400 mt-3 text-center">
              CSS-IPRES Assistant peut faire des erreurs. Vérifiez les informations importantes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;