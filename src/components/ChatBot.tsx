import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, ExternalLink, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ragApiService } from '@/services/ragApi';
import { useNavigate } from 'react-router-dom';
import { SatisfactionRequest } from '@/types/api';

interface Message {
  id: number;
  text: string;
  isBot: boolean;
  timestamp: Date;
  response_id?: string;
  satisfaction?: boolean | null;
}

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Bonjour ! Je suis l'assistant virtuel de la CSS-IPRES. Comment puis-je vous aider aujourd'hui ?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (inputValue.trim() === '') return;

    const userQuestion = inputValue;
    const newMessage: Message = {
      id: messages.length + 1,
      text: userQuestion,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');

    // Add loading message
    const loadingMessageId = messages.length + 2;
    const loadingMessage: Message = {
      id: loadingMessageId,
      text: "LOADING_ANIMATION",
      isBot: true,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      // Call RAG API with streaming
      const questionRequest = {
        question: userQuestion,
        document_types: ['document'],
        include_metadata: false,
        model: 'openai',
        top_k: 5,
        temperature: 0.7,
        max_tokens: 1000
      };

      await ragApiService.askQuestionStreamUltra(
        questionRequest,
        (chunk) => {
          if (chunk.content) {
            setMessages(prev => prev.map(msg => 
              msg.id === loadingMessageId 
                ? { 
                    ...msg, 
                    text: msg.text === "LOADING_ANIMATION" ? chunk.content : msg.text + chunk.content, 
                    response_id: chunk.metadata?.id || msg.response_id 
                  }
                : msg
            ));
          }
          
          // Capturer le response_id dès le chunk init
          if (chunk.type === 'init' && chunk.metadata?.id) {
            setMessages(prev => prev.map(msg => 
              msg.id === loadingMessageId 
                ? { ...msg, response_id: chunk.metadata.id }
                : msg
            ));
          }
        }
      );
    } catch (error) {
      console.error('Erreur lors de l\'appel à l\'API RAG:', error);
      // Replace loading message with error response
      setMessages(prev => prev.map(msg => 
        msg.id === loadingMessageId 
          ? {
              ...msg,
              text: "Désolé, je rencontre des difficultés techniques. Veuillez réessayer plus tard."
            }
          : msg
      ));
    }
  };

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('pension') || lowerMessage.includes('retraite')) {
      return "Pour les questions sur les pensions de retraite, vous pouvez consulter votre espace allocataire ou contacter nos services au 33 889 23 00.";
    }
    if (lowerMessage.includes('employeur') || lowerMessage.includes('cotisation')) {
      return "Les employeurs peuvent accéder à leur espace dédié pour gérer les cotisations et déclarations. Besoin d'aide pour la connexion ?";
    }
    if (lowerMessage.includes('salarié') || lowerMessage.includes('bulletin')) {
      return "Les salariés peuvent consulter leurs bulletins de paie et informations dans l'espace salarié. Souhaitez-vous de l'aide pour y accéder ?";
    }
    if (lowerMessage.includes('contact') || lowerMessage.includes('téléphone')) {
      return "Vous pouvez nous contacter au 33 889 23 00 ou par email à info@secusociale.sn. Nos bureaux sont ouverts du lundi au vendredi de 8h à 17h.";
    }
    
    return "Je suis là pour vous aider avec vos questions sur la CSS-IPRES. Pouvez-vous préciser votre demande concernant les pensions, cotisations, ou services en ligne ?";
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleSatisfaction = async (messageId: number, isSatisfied: boolean) => {
    const message = messages.find(msg => msg.id === messageId);
    if (!message || !message.response_id) {
      console.error('Message ou response_id introuvable');
      return;
    }

    try {
      const request: SatisfactionRequest = {
        response_id: message.response_id,
        is_satisfied: isSatisfied
      };
      
      await ragApiService.recordSatisfaction(request);
      
      // Mettre à jour l'état local
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, satisfaction: isSatisfied }
          : msg
      ));
      
      console.log('Satisfaction enregistrée avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement de la satisfaction:', error);
    }
  };

  return (
    <>
      {/* Chat Button */}
      <Button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl transition-all duration-300 z-50 ${
          isOpen ? 'scale-0' : 'scale-100 hover:scale-110'
        } bg-gradient-to-r from-css-orange to-css-orange-light border-2 border-white/20`}
        size="icon"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 h-[500px] shadow-2xl z-50 animate-scale-in border-css-orange/20">
          <CardHeader className="bg-gradient-to-r from-css-orange to-css-orange-light text-white rounded-t-lg pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                <CardTitle className="text-lg font-semibold">Assistant CSS-IPRES</CardTitle>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate('/chat')}
                  className="h-8 w-8 text-white hover:bg-white/20"
                  title="Ouvrir le chat avancé"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm text-white/90">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              En ligne
            </div>
          </CardHeader>
          
          <CardContent className="p-0 flex flex-col h-[calc(500px-120px)]">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    {message.isBot && (
                      <div className="flex-shrink-0 w-8 h-8 bg-css-orange rounded-full flex items-center justify-center">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[260px] p-3 rounded-lg ${
                        message.isBot
                          ? 'bg-muted text-foreground'
                          : 'bg-css-orange text-white ml-auto'
                      }`}
                    >
                      {message.text === "LOADING_ANIMATION" ? (
                         <div className="flex items-center justify-center py-2">
                           <div className="flex space-x-1">
                             <div className="w-2 h-2 bg-css-orange rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                             <div className="w-2 h-2 bg-css-orange rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                             <div className="w-2 h-2 bg-css-orange rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                           </div>
                           {/* <span className="ml-2 text-xs text-muted-foreground animate-pulse"></span> */}
                           <span className="ml-2 text-xs text-muted-foreground animate-pulse"></span>
                         </div>
                       ) : (
                         <div className="text-sm leading-relaxed whitespace-pre-wrap">
                           {message.text.split('\n').map((line, index) => (
                             <div key={index} className="mb-1">
                               {line.includes('**') ? (
                                 line.split('**').map((part, partIndex) => (
                                   partIndex % 2 === 1 ? (
                                     <strong key={partIndex}>{part}</strong>
                                   ) : (
                                     <span key={partIndex}>{part}</span>
                                   )
                                 ))
                               ) : (
                                 line
                               )}
                             </div>
                           ))}
                         </div>
                       )}
                      <div className={`flex justify-between items-center text-xs mt-1 ${
                        message.isBot ? 'text-muted-foreground' : 'text-white/70'
                      }`}>
                        <div>
                          {message.timestamp.toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                        {message.isBot && (
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={`h-6 w-6 rounded-full ${message.satisfaction === true ? 'bg-green-100 text-green-600' : ''}`}
                              onClick={() => handleSatisfaction(message.id, true)}
                            >
                              <ThumbsUp className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={`h-6 w-6 rounded-full ${message.satisfaction === false ? 'bg-red-100 text-red-600' : ''}`}
                              onClick={() => handleSatisfaction(message.id, false)}
                            >
                              <ThumbsDown className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    {!message.isBot && (
                      <div className="flex-shrink-0 w-8 h-8 bg-css-blue rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
            
            <div className="p-4 border-t bg-background">
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Tapez votre message..."
                  className="flex-1 border-css-orange/20 focus:border-css-orange"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={inputValue.trim() === ''}
                  className="bg-css-orange hover:bg-css-orange-dark text-white px-3"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
                <span>Assistant automatique - Réponses instantanées</span>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => navigate('/chat')}
                  className="h-auto p-0 text-xs text-css-orange hover:text-css-orange-dark"
                >
                  Chat avancé
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default ChatBot;