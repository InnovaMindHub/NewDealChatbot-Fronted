import { Chat, ChatMessage, ChatStorage } from '../types/api';

class ChatStorageService {
  private readonly STORAGE_KEY = 'cssipres_chats';
  private readonly MAX_CHATS = 50; // Limite pour éviter de surcharger le localStorage

  /**
   * Récupère tous les chats depuis le localStorage
   */
  getChats(): Chat[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return [];
      
      const chatStorage: ChatStorage = JSON.parse(stored);
      
      // Convertir les dates string en objets Date
      return chatStorage.chats.map(chat => ({
        ...chat,
        createdAt: new Date(chat.createdAt),
        updatedAt: new Date(chat.updatedAt),
        messages: chat.messages.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des chats:', error);
      return [];
    }
  }

  /**
   * Sauvegarde tous les chats dans le localStorage
   */
  saveChats(chats: Chat[]): void {
    try {
      // Limiter le nombre de chats
      const limitedChats = chats.slice(0, this.MAX_CHATS);
      
      const chatStorage: ChatStorage = {
        chats: limitedChats,
        activeChat: this.getActiveChat(),
        lastUpdated: new Date().toISOString()
      };
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(chatStorage));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des chats:', error);
    }
  }

  /**
   * Crée un nouveau chat
   */
  createChat(title?: string): Chat {
    const newChat: Chat = {
      id: this.generateId(),
      title: title || `Chat ${new Date().toLocaleDateString('fr-FR')}`,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const chats = this.getChats();
    chats.unshift(newChat); // Ajouter en premier
    this.saveChats(chats);
    this.setActiveChat(newChat.id);

    return newChat;
  }

  /**
   * Récupère un chat par son ID
   */
  getChat(chatId: string): Chat | null {
    const chats = this.getChats();
    return chats.find(chat => chat.id === chatId) || null;
  }

  /**
   * Met à jour un chat existant
   */
  updateChat(chatId: string, updates: Partial<Chat>): void {
    const chats = this.getChats();
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    
    if (chatIndex !== -1) {
      chats[chatIndex] = {
        ...chats[chatIndex],
        ...updates,
        updatedAt: new Date()
      };
      this.saveChats(chats);
    }
  }

  /**
   * Supprime un chat
   */
  deleteChat(chatId: string): void {
    const chats = this.getChats();
    const filteredChats = chats.filter(chat => chat.id !== chatId);
    this.saveChats(filteredChats);

    // Si le chat supprimé était actif, sélectionner le premier chat disponible
    if (this.getActiveChat() === chatId) {
      const newActiveChat = filteredChats.length > 0 ? filteredChats[0].id : null;
      this.setActiveChat(newActiveChat);
    }
  }

  /**
   * Ajoute un message à un chat
   */
  addMessage(chatId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage {
    const newMessage: ChatMessage = {
      ...message,
      id: this.generateId(),
      timestamp: new Date()
    };

    const chats = this.getChats();
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    
    if (chatIndex !== -1) {
      chats[chatIndex].messages.push(newMessage);
      chats[chatIndex].updatedAt = new Date();
      
      // Mettre à jour le titre du chat si c'est le premier message utilisateur
      if (chats[chatIndex].messages.filter(m => m.sender === 'user').length === 1 && message.sender === 'user') {
        chats[chatIndex].title = this.generateChatTitle(message.content);
      }
      
      this.saveChats(chats);
    }

    return newMessage;
  }

  /**
   * Met à jour un message existant
   */
  updateMessage(chatId: string, messageId: string, updates: Partial<ChatMessage>): void {
    const chats = this.getChats();
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    
    if (chatIndex !== -1) {
      const messageIndex = chats[chatIndex].messages.findIndex(msg => msg.id === messageId);
      if (messageIndex !== -1) {
        chats[chatIndex].messages[messageIndex] = {
          ...chats[chatIndex].messages[messageIndex],
          ...updates
        };
        chats[chatIndex].updatedAt = new Date();
        this.saveChats(chats);
      }
    }
  }

  /**
   * Récupère l'ID du chat actif
   */
  getActiveChat(): string | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return null;
      
      const chatStorage: ChatStorage = JSON.parse(stored);
      return chatStorage.activeChat;
    } catch (error) {
      return null;
    }
  }

  /**
   * Définit le chat actif
   */
  setActiveChat(chatId: string | null): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      const chatStorage: ChatStorage = stored ? JSON.parse(stored) : {
        chats: [],
        activeChat: null,
        lastUpdated: new Date().toISOString()
      };
      
      chatStorage.activeChat = chatId;
      chatStorage.lastUpdated = new Date().toISOString();
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(chatStorage));
    } catch (error) {
      console.error('Erreur lors de la définition du chat actif:', error);
    }
  }

  /**
   * Nettoie les anciens chats (garde les 20 plus récents)
   */
  cleanupOldChats(): void {
    const chats = this.getChats();
    if (chats.length > 20) {
      const sortedChats = chats.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
      const recentChats = sortedChats.slice(0, 20);
      this.saveChats(recentChats);
    }
  }

  /**
   * Exporte tous les chats (pour sauvegarde)
   */
  exportChats(): string {
    const chats = this.getChats();
    return JSON.stringify(chats, null, 2);
  }

  /**
   * Importe des chats depuis un JSON
   */
  importChats(jsonData: string): boolean {
    try {
      const importedChats: Chat[] = JSON.parse(jsonData);
      
      // Validation basique
      if (!Array.isArray(importedChats)) {
        throw new Error('Format invalide');
      }
      
      // Fusionner avec les chats existants
      const existingChats = this.getChats();
      const allChats = [...importedChats, ...existingChats];
      
      // Supprimer les doublons par ID
      const uniqueChats = allChats.filter((chat, index, self) => 
        index === self.findIndex(c => c.id === chat.id)
      );
      
      this.saveChats(uniqueChats);
      return true;
    } catch (error) {
      console.error('Erreur lors de l\'importation:', error);
      return false;
    }
  }

  /**
   * Vide tous les chats
   */
  clearAllChats(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Génère un ID unique
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Génère un titre de chat basé sur le premier message
   */
  private generateChatTitle(firstMessage: string): string {
    const maxLength = 50;
    const cleaned = firstMessage.trim().replace(/\n/g, ' ');
    
    if (cleaned.length <= maxLength) {
      return cleaned;
    }
    
    return cleaned.substring(0, maxLength - 3) + '...';
  }
}

// Instance singleton
export const chatStorageService = new ChatStorageService();
export default chatStorageService;