import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Send, ArrowLeft, Bot, User, Sparkles, MessageSquare, Plus, Menu, X, Mic, MicOff, Settings, Copy, ThumbsUp, ThumbsDown, MoreVertical, Zap, Brain, Lightbulb, Trash2, Edit3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import cssIpresIcon from '@/assets/css-ipres-icon.svg';
import { RAGApiService } from '../services/ragApi';
import { getChatConfig, ChatConfig, CHAT_PRESETS } from '../config/chatConfig';
import { Provider, SatisfactionRequest, Chat, ChatMessage } from '../types/api';
import ragApiService from '../services/ragApi';
import chatStorageService from '../services/chatStorage';

// Utilisation des types du service de chat
type Message = ChatMessage;

const ChatPage = () => {
  // États pour la gestion des chats multiples
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatConfig, setChatConfig] = useState<ChatConfig>(getChatConfig('default'));
  const [ragApiService] = useState(() => new RAGApiService());
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();

  // Fermer le dropdown quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = () => {
        setDropdownOpen(null);
      };
    
    if (dropdownOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [dropdownOpen]);

  // Chargement initial des chats depuis localStorage
  useEffect(() => {
    let loadedChats = chatStorageService.getChats();
    
    // Créer des chats de test si aucun chat n'existe
    if (loadedChats.length === 0) {
      const testChat1 = chatStorageService.createChat('Comment calculer ma pension ?');
      chatStorageService.addMessage(testChat1.id, {
        sender: 'user',
        role: 'user',
        content: 'Comment calculer ma pension de retraite ?'
      });
      chatStorageService.addMessage(testChat1.id, {
        sender: 'ai',
        role: 'assistant',
        content: 'Pour calculer votre pension de retraite, vous devez prendre en compte plusieurs éléments...'
      });
      
      const testChat2 = chatStorageService.createChat('Documents nécessaires');
      chatStorageService.addMessage(testChat2.id, {
        sender: 'user',
        role: 'user',
        content: 'Quels documents dois-je fournir pour ma demande de retraite ?'
      });
      
      const testChat3 = chatStorageService.createChat('Âge de départ');
      
      loadedChats = chatStorageService.getChats();
    }
    
    setChats(loadedChats);
    
    const activeChatId = chatStorageService.getActiveChat();
    if (activeChatId && loadedChats.length > 0) {
      const activeChat = loadedChats.find(chat => chat.id === activeChatId);
      if (activeChat) {
        setActiveChat(activeChat);
        setMessages(activeChat.messages);
        setShowSuggestions(activeChat.messages.length === 0);
      }
    } else if (loadedChats.length > 0) {
      // Sélectionner le premier chat si aucun chat actif
      const firstChat = loadedChats[0];
      setActiveChat(firstChat);
      setMessages(firstChat.messages);
      setShowSuggestions(firstChat.messages.length === 0);
      chatStorageService.setActiveChat(firstChat.id);
    }
  }, []);

  const quickSuggestions = [
    { icon: '💰', text: 'Comment calculer ma pension ?', category: 'Pension' },
    { icon: '📋', text: 'Quels documents pour ma retraite ?', category: 'Documents' },
    { icon: '⏰', text: 'Âge de départ à la retraite', category: 'Âge' },
    { icon: '🏢', text: 'Cotisations employeur', category: 'Cotisations' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 120;
      const minHeight = 44;
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      textarea.style.height = `${newHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (messages.length > 1) {
      setShowSuggestions(false);
    }
  }, [messages]);

  // Fonctions de gestion des chats
  const createNewChat = () => {
    const newChat = chatStorageService.createChat();
    setChats(chatStorageService.getChats());
    selectChat(newChat.id);
  };

  const selectChat = (chatId: string) => {
    const chat = chatStorageService.getChat(chatId);
    if (chat) {
      setActiveChat(chat);
      setMessages(chat.messages);
      setShowSuggestions(chat.messages.length === 0);
      chatStorageService.setActiveChat(chatId);
    }
  };

  const deleteChat = (chatId: string) => {
    if (chats.length <= 1) {
      // Ne pas supprimer le dernier chat, créer un nouveau à la place
      const newChat = chatStorageService.createChat();
      chatStorageService.deleteChat(chatId);
      setChats(chatStorageService.getChats());
      selectChat(newChat.id);
    } else {
      chatStorageService.deleteChat(chatId);
      const updatedChats = chatStorageService.getChats();
      setChats(updatedChats);
      
      // Si le chat supprimé était actif, sélectionner un autre
      if (activeChat?.id === chatId && updatedChats.length > 0) {
        selectChat(updatedChats[0].id);
      }
    }
  };

  const startEditingTitle = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId);
    setEditingTitle(currentTitle);
  };

  const saveEditedTitle = () => {
    if (editingChatId && editingTitle.trim()) {
      chatStorageService.updateChat(editingChatId, { title: editingTitle.trim() });
      setChats(chatStorageService.getChats());
      if (activeChat?.id === editingChatId) {
        setActiveChat({ ...activeChat, title: editingTitle.trim() });
      }
    }
    setEditingChatId(null);
    setEditingTitle('');
  };

  const cancelEditingTitle = () => {
    setEditingChatId(null);
    setEditingTitle('');
  };

  const generateAIResponseStream = async (userMessage: string, messageId: string, chatId: string): Promise<void> => {
    let streamedContent = '';
    let finalResponseId = '';
    
    try {
      await ragApiService.askQuestionStreamUltra(
        {
          question: userMessage,
          ...(chatConfig.provider && { provider: chatConfig.provider as Provider }),
          top_k: chatConfig.topK,
          temperature: chatConfig.temperature,
          max_tokens: chatConfig.maxTokens
        },
        (chunk) => {
          if (chunk.content) {
            streamedContent += chunk.content;
            
            // Mettre à jour le message en temps réel
            setMessages(prev => prev.map(msg => 
              msg.id === messageId 
                ? { ...msg, content: streamedContent }
                : msg
            ));
            
            // Mettre à jour dans le stockage local
            chatStorageService.updateMessage(chatId, messageId, {
              content: streamedContent
            });
          }
          
          if (chunk.metadata?.id) {
            finalResponseId = chunk.metadata.id;
          }
        }
      );
      
      // Mettre à jour avec l'ID de réponse final
      if (finalResponseId) {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, response_id: finalResponseId }
            : msg
        ));
        
        chatStorageService.updateMessage(chatId, messageId, {
          response_id: finalResponseId
        });
      }
      
    } catch (error) {
      console.error('Erreur lors du streaming:', error);
      // En cas d'erreur, afficher un message d'erreur
      const errorMessage = '⚠️ Désolé, une erreur s\'est produite lors de la génération de la réponse. Veuillez réessayer.';
      
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, content: errorMessage }
          : msg
      ));
      
      chatStorageService.updateMessage(chatId, messageId, {
        content: errorMessage
      });
    }
  };

  const generateAIResponse = async (userMessage: string): Promise<{ answer: string; response_id: string }> => {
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
           return { 
             answer: response.answer || 'Désolé, je n\'ai pas pu générer une réponse.',
             response_id: response.id || Date.now().toString()
           };
          
        case 'ask-question-ultra':
            response = await ragApiService.askQuestionUltra({
              question: userMessage,
              ...(chatConfig.provider && { provider: chatConfig.provider as Provider }),
              top_k: chatConfig.topK,
              temperature: chatConfig.temperature,
              max_tokens: chatConfig.maxTokens
            });
            return { 
              answer: response.answer || 'Désolé, je n\'ai pas pu générer une réponse.',
              response_id: response.id || Date.now().toString()
            };
            
          case 'ask-question-stream-ultra':
            // Pour le streaming, nous devons gérer différemment
            let streamedAnswer = '';
            let streamResponseId = '';
            
            await ragApiService.askQuestionStreamUltra(
              {
                question: userMessage,
                ...(chatConfig.provider && { provider: chatConfig.provider as Provider }),
                top_k: chatConfig.topK,
                temperature: chatConfig.temperature,
                max_tokens: chatConfig.maxTokens
              },
              (chunk) => {
                 if (chunk.content) {
                   streamedAnswer += chunk.content;
                 }
                 if (chunk.metadata?.id) {
                   streamResponseId = chunk.metadata.id;
                 }
               }
            );
            
            return { 
              answer: streamedAnswer || 'Désolé, je n\'ai pas pu générer une réponse.',
              response_id: streamResponseId || Date.now().toString()
            };
          
        default:
          throw new Error(`Endpoint non supporté: ${chatConfig.endpoint}`);
      }
    } catch (error) {
      console.error('Erreur lors de la génération de la réponse IA:', error);
      return {
        answer: '⚠️ Désolé, une erreur s\'est produite lors de la génération de la réponse. Veuillez réessayer.',
        response_id: `error_${Date.now()}`
      };
    }
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputValue.trim();
    if (!textToSend) return;

    const cleanedInput = textToSend.replace(/[^\w\s\u00C0-\u017F\u0100-\u024F\u1E00-\u1EFF.,!?;:()\-'"]/g, '').substring(0, 500);
    if (!cleanedInput) return;

    // S'assurer qu'il y a un chat actif
    let currentChat = activeChat;
    if (!currentChat) {
      currentChat = chatStorageService.createChat();
      setChats(chatStorageService.getChats());
      setActiveChat(currentChat);
      chatStorageService.setActiveChat(currentChat.id);
    }

    // Ajouter le message utilisateur
    const userMessage = chatStorageService.addMessage(currentChat.id, {
      content: cleanedInput,
      sender: 'user'
    });

    // Mettre à jour l'état local
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);
    setShowSuggestions(false);

    try {
      // Pour le streaming, créer immédiatement un message AI vide
      if (chatConfig.enableStreaming && chatConfig.endpoint === 'ask-question-stream-ultra') {
        const aiMessage = chatStorageService.addMessage(currentChat.id, {
          content: '',
          sender: 'ai',
          response_id: `temp_${Date.now()}`,
          satisfaction: null
        });
        
        // Mettre à jour l'état local avec le message vide
        setMessages(prev => [...prev, aiMessage]);
        
        // Démarrer le streaming
        await generateAIResponseStream(cleanedInput, aiMessage.id, currentChat.id);
      } else {
        // Mode non-streaming (ancien comportement)
        const aiResponse = await generateAIResponse(cleanedInput);
        
        // Ajouter la réponse IA
        const aiMessage = chatStorageService.addMessage(currentChat.id, {
          content: aiResponse.answer,
          sender: 'ai',
          response_id: aiResponse.response_id,
          satisfaction: null
        });

        // Mettre à jour l'état local
        setMessages(prev => [...prev, aiMessage]);
      }
      
      // Mettre à jour la liste des chats
      setChats(chatStorageService.getChats());
      
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const addReaction = (messageId: string, type: 'like' | 'dislike') => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        const reactions = msg.reactions || [];
        const existingReaction = reactions.find(r => r.type === type);
        if (existingReaction) {
          return { ...msg, reactions: reactions.filter(r => r.type !== type) };
        } else {
          return { ...msg, reactions: [...reactions.filter(r => r.type !== type), { type, timestamp: new Date() }] };
        }
      }
      return msg;
    }));
  };

  const recordSatisfaction = async (messageId: string, isSatisfied: boolean) => {
    console.log('🔍 [recordSatisfaction] Début - messageId:', messageId, 'isSatisfied:', isSatisfied);
    
    const message = messages.find(msg => msg.id === messageId);
    console.log('🔍 [recordSatisfaction] Message trouvé:', message);
    
    if (!message) {
      console.error('❌ [recordSatisfaction] Message introuvable pour l\'ID:', messageId);
      return;
    }
    
    if (!activeChat) {
      console.error('❌ [recordSatisfaction] Aucun chat actif');
      return;
    }
    
    if (!message.response_id) {
      console.warn('⚠️ [recordSatisfaction] response_id manquant, utilisation d\'un ID temporaire');
      // Créer un response_id temporaire basé sur l'ID du message
      message.response_id = `temp_${messageId}_${Date.now()}`;
    }

    try {
      console.log('📤 [recordSatisfaction] Envoi de la requête avec response_id:', message.response_id);
      
      const request: SatisfactionRequest = {
        response_id: message.response_id,
        is_satisfied: isSatisfied
      };
      
      await ragApiService.recordSatisfaction(request);
      console.log('✅ [recordSatisfaction] Requête API réussie');
      
      // Mettre à jour dans localStorage
      chatStorageService.updateMessage(activeChat.id, messageId, {
        satisfaction: isSatisfied
      });
      console.log('✅ [recordSatisfaction] localStorage mis à jour');
      
      // Mettre à jour l'état local
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, satisfaction: isSatisfied }
          : msg
      ));
      console.log('✅ [recordSatisfaction] État local mis à jour');
      
      // Mettre à jour la liste des chats
      setChats(chatStorageService.getChats());
      
      console.log('🎉 [recordSatisfaction] Satisfaction enregistrée avec succès');
    } catch (error) {
      console.error('❌ [recordSatisfaction] Erreur lors de l\'enregistrement:', error);
      
      // Même en cas d'erreur API, mettre à jour localement
      try {
        chatStorageService.updateMessage(activeChat.id, messageId, {
          satisfaction: isSatisfied
        });
        
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, satisfaction: isSatisfied }
            : msg
        ));
        
        setChats(chatStorageService.getChats());
        console.log('✅ [recordSatisfaction] Mise à jour locale effectuée malgré l\'erreur API');
      } catch (localError) {
        console.error('❌ [recordSatisfaction] Erreur lors de la mise à jour locale:', localError);
      }
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-85 bg-white/95 backdrop-blur-xl border-r border-gray-200/60 shadow-2xl transform transition-all duration-300 ease-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:static md:translate-x-0 md:z-auto`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-gray-200/60 bg-gradient-to-r from-css-blue/5 to-indigo-50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-css-orange via-css-red to-pink-500 flex items-center justify-center shadow-lg">
                  <img src={cssIpresIcon} alt="CSS-IPRES" className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 text-lg">CSS-IPRES</span>
                  <p className="text-xs text-gray-500 font-medium">Assistant IA</p>
                </div>
              </div>
              <Button
                onClick={() => setSidebarOpen(false)}
                variant="ghost"
                size="sm"
                className="md:hidden p-2 h-9 w-9 rounded-xl hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <Button 
              onClick={createNewChat}
              className="w-full bg-gradient-to-r from-css-blue to-blue-600 hover:from-css-blue/90 hover:to-blue-500 text-white rounded-2xl py-3 text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle conversation
            </Button>
          </div>
          
          {/* Conversation History */}
          <ScrollArea className="flex-1 p-4 overflow-visible">
            <div className="space-y-2 overflow-visible">
              <div className="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                Conversations ({chats.length})
              </div>
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`group flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md border ${
                    activeChat?.id === chat.id 
                      ? 'bg-gradient-to-r from-css-blue/10 to-indigo-50 border-css-blue/30 shadow-sm' 
                      : 'hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 border-transparent hover:border-blue-100'
                  }`}
                  onClick={() => selectChat(chat.id)}
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className={`w-4 h-4 ${
                      activeChat?.id === chat.id ? 'text-css-blue' : 'text-blue-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 pr-2">
                        {editingChatId === chat.id ? (
                          <Input
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={saveEditedTitle}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEditedTitle();
                              if (e.key === 'Escape') cancelEditingTitle();
                            }}
                            className="h-6 text-sm font-semibold w-full"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <div className={`text-sm font-semibold truncate ${
                            activeChat?.id === chat.id ? 'text-gray-900' : 'text-gray-800'
                          }`} title={chat.title}>
                            {chat.title}
                          </div>
                        )}
                      </div>
                      <div className="relative ml-1 flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity overflow-visible">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-gray-600 hover:bg-gray-100 rounded-md transition-all"
                          onClick={(e) => {
                            e.stopPropagation();
                            // Stocker la position Y du clic dans une variable CSS
                            document.documentElement.style.setProperty('--click-y', `${e.clientY}px`);
                            setDropdownOpen(dropdownOpen === chat.id ? null : chat.id);
                          }}
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                        {dropdownOpen === chat.id && (
                          <div className="fixed right-4 top-auto z-[9999] bg-white border border-gray-200 rounded-lg shadow-xl py-1 min-w-[140px]" style={{ top: 'calc(var(--click-y, 50px) + 10px)' }}>
                            <button
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditingTitle(chat.id, chat.title);
                                setDropdownOpen(null);
                              }}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Modifier
                            </button>
                            <button
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteChat(chat.id);
                                setDropdownOpen(null);
                              }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Supprimer
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mb-2 overflow-hidden">
                      {/* <div className="truncate">
                        {chat.messages.length > 0 
                          ? chat.messages[chat.messages.length - 1].content.substring(0, 50) + '...'
                          : 'Aucun message'
                        }
                      </div> */}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-400">
                        {new Date(chat.updatedAt).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium">
                        {chat.messages.length} msg
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {chats.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Aucune conversation</p>
                  <p className="text-xs">Créez votre première conversation</p>
                </div>
              )}
            </div>
          </ScrollArea>
          
          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200/60 bg-gray-50/50">
            <Button
              onClick={() => navigate('/')}
              variant="ghost"
              className="w-full justify-start text-gray-600 hover:text-gray-800 hover:bg-white rounded-xl py-3 transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-3" />
              Retour à l'accueil
            </Button>
          </div>
        </div>
      </div>
      
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-xl border-b border-gray-200/60 px-6 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-css-orange via-css-red to-pink-500 flex items-center justify-center shadow-lg">
                <img src={cssIpresIcon} alt="CSS-IPRES IA" className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">CSS-IPRES Assistant</h1>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-gray-500 font-medium">En ligne • IA Avancée</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-xl hover:bg-gray-100 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-gray-50 transition-all duration-200 rounded-xl border-gray-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </Button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="max-w-4xl mx-auto px-6 py-8">
              {/* Welcome Message & Suggestions */}
              {showSuggestions && messages.length === 0 && (
                <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-css-orange via-css-red to-pink-500 flex items-center justify-center shadow-2xl">
                      <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Bienvenue sur CSS-IPRES Assistant</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">Votre assistant IA spécialisé dans les questions de pension, retraite et cotisations sociales. Posez-moi vos questions !</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {quickSuggestions.map((suggestion, index) => (
                      <Card 
                        key={index}
                        className="p-4 cursor-pointer hover:shadow-lg transition-all duration-200 border-gray-200/60 hover:border-blue-200 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/30 group"
                        onClick={() => handleSendMessage(suggestion.text)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{suggestion.icon}</div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 group-hover:text-blue-700 transition-colors">{suggestion.text}</p>
                            <p className="text-xs text-gray-500 mt-1">{suggestion.category}</p>
                          </div>
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Send className="w-4 h-4 text-blue-600" />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="space-y-6">
                {messages.filter(message => message.sender === 'user' || message.content.trim()).map((message, index) => (
                  <div
                    key={message.id}
                    className={`group flex gap-4 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2 duration-500`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex-shrink-0">
                      {message.sender === 'ai' ? (
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-css-orange via-css-red to-pink-500 flex items-center justify-center shadow-lg">
                          <img src={cssIpresIcon} alt="IA" className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                          <User className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    
                    <div className={`flex-1 ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block max-w-[85%] group/message ${message.sender === 'user' ? 'ml-auto' : 'mr-auto'}`}>
                        <div className={`rounded-3xl px-6 py-4 shadow-lg transition-all duration-200 hover:shadow-xl ${
                          message.sender === 'user' 
                            ? 'bg-gradient-to-r from-css-blue to-blue-600 text-white rounded-tr-lg' 
                            : 'bg-white border border-gray-200/60 text-gray-900 rounded-tl-lg'
                        }`}>
                          {message.sender === 'ai' ? (
                            <div className="text-[15px] leading-relaxed break-words prose prose-sm max-w-none">
                              <ReactMarkdown
                                components={{
                                  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                                  strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                                  ul: ({ children }) => <ul className="list-disc pl-6 mb-3 space-y-1">{children}</ul>,
                                  li: ({ children }) => <li className="text-gray-800">{children}</li>,
                                  h1: ({ children }) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
                                  h2: ({ children }) => <h2 className="text-base font-bold mb-2">{children}</h2>,
                                  h3: ({ children }) => <h3 className="text-sm font-bold mb-1">{children}</h3>,
                                }}
                              >
                                {message.content}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
                              {message.content}
                            </p>
                          )}
                        </div>
                        
                        {/* Message Actions */}
                        <div className={`flex items-center gap-2 mt-2 opacity-100 transition-all duration-200 ${
                          message.sender === 'user' ? 'justify-end' : 'justify-start'
                        }`}>
                          <span className="text-xs text-gray-400">
                            {message.timestamp.toLocaleTimeString('fr-FR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          
                          {message.sender === 'ai' && message.content.trim() && (
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0 hover:bg-gray-100 rounded-lg"
                                onClick={() => copyMessage(message.content)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={`h-8 w-8 p-0 rounded-lg border transition-all duration-200 ${
                                  message.satisfaction === true
                                    ? 'bg-green-100 text-green-600 hover:bg-green-200 border-green-300' 
                                    : 'hover:bg-gray-100 border-gray-200 text-gray-600 hover:text-green-600'
                                }`}
                                onClick={() => recordSatisfaction(message.id, true)}
                                title="Réponse satisfaisante"
                              >
                                <ThumbsUp className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={`h-8 w-8 p-0 rounded-lg border transition-all duration-200 ${
                                  message.satisfaction === false
                                    ? 'bg-red-100 text-red-600 hover:bg-red-200 border-red-300' 
                                    : 'hover:bg-gray-100 border-gray-200 text-gray-600 hover:text-red-600'
                                }`}
                                onClick={() => recordSatisfaction(message.id, false)}
                                title="Réponse non satisfaisante"
                              >
                                <ThumbsDown className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <div className="group flex gap-4 flex-row animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-css-orange via-css-red to-pink-500 flex items-center justify-center shadow-lg">
                        <Lightbulb className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="inline-block bg-white border border-gray-200/60 rounded-3xl rounded-tl-lg px-6 py-4 shadow-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-css-blue rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-css-blue rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-2 h-2 bg-css-blue rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                          {/* <span className="text-sm text-gray-600 font-medium">CSS-IPRES Assistant réfléchit...</span> */}
                          <span className="text-sm text-gray-600 font-medium"></span>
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

        {/* Input Area */}
        <div className="bg-white/80 backdrop-blur-xl border-t border-gray-200/60 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <div className={`flex items-end gap-4 bg-white rounded-3xl p-4 border-2 transition-all duration-300 shadow-lg ${
                isInputFocused 
                  ? 'border-css-blue ring-4 ring-css-blue/10 shadow-xl' 
                  : 'border-gray-200/60 hover:border-gray-300 hover:shadow-xl'
              }`}>
                <div className="flex-1 relative">
                  <Textarea
                    ref={textareaRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    placeholder="Écrivez votre message... (Shift+Enter pour nouvelle ligne)"
                    className="border-0 bg-transparent text-base placeholder:text-gray-500 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto min-h-[44px] max-h-[120px] resize-none transition-all duration-300 font-medium"
                    disabled={isTyping}
                    maxLength={500}
                    rows={1}
                  />
                  
                  {/* Character Counter */}
                  <div className={`absolute -bottom-1 right-0 text-xs font-medium transition-colors ${
                    inputValue.length > 450 ? 'text-red-500' : inputValue.length > 400 ? 'text-orange-500' : 'text-gray-400'
                  }`}>
                    {inputValue.length}/500
                  </div>
                </div>
                
                {/* Voice Recording Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className={`rounded-2xl h-11 w-11 p-0 transition-all duration-200 ${
                    isVoiceRecording ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'hover:bg-gray-100'
                  }`}
                  onClick={() => setIsVoiceRecording(!isVoiceRecording)}
                >
                  {isVoiceRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </Button>
                
                {/* Send Button */}
                <Button
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isTyping}
                  size="sm"
                  className={`rounded-2xl h-11 w-11 p-0 transition-all duration-300 transform hover:scale-110 active:scale-95 ${
                    inputValue.trim() && !isTyping
                      ? 'bg-gradient-to-r from-css-blue to-blue-600 hover:from-css-blue/90 hover:to-blue-500 text-white shadow-lg hover:shadow-xl'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
            
            <p className="text-xs text-gray-500 mt-4 text-center font-medium">
              🔒 CSS-IPRES Assistant peut faire des erreurs. Vérifiez les informations importantes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;