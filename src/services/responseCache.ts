// Service de cache persistant pour les response_id
// Utilise localStorage pour la persistance des données entre les sessions

interface CachedResponse {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
  provider_used: string;
  model_used: string;
}

class ResponseCacheService {
  private readonly STORAGE_KEY = 'cssipres_response_cache';
  private readonly MAX_CACHE_SIZE = 100; // Limite pour éviter la surcharge localStorage

  /**
   * Charge le cache depuis localStorage
   */
  private loadCache(): Map<string, CachedResponse> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        return new Map(Object.entries(data));
      }
    } catch (error) {
      console.warn('⚠️ [Response Cache] Erreur lors du chargement du cache:', error);
    }
    return new Map();
  }

  /**
   * Sauvegarde le cache dans localStorage
   */
  private saveCache(cache: Map<string, CachedResponse>): void {
    try {
      const data = Object.fromEntries(cache);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('💥 [Response Cache] Erreur lors de la sauvegarde:', error);
      // Si quota dépassé, nettoyer et réessayer
      if (error.name === 'QuotaExceededError') {
        this.clearCache();
        console.log('🧹 [Response Cache] Cache vidé à cause du quota localStorage');
      }
    }
  }

  /**
   * Ajoute une réponse au cache
   */
  addResponse(responseData: {
    id: string;
    question: string;
    answer: string;
    timestamp?: string;
    provider_used?: string;
    model_used?: string;
  }): void {
    const cachedResponse: CachedResponse = {
      id: responseData.id,
      question: responseData.question,
      answer: responseData.answer,
      timestamp: responseData.timestamp || new Date().toISOString(),
      provider_used: responseData.provider_used || 'unknown',
      model_used: responseData.model_used || 'unknown'
    };

    // Charger le cache actuel
    const cache = this.loadCache();
    
    // Ajouter la nouvelle réponse
    cache.set(responseData.id, cachedResponse);

    // Nettoyer si nécessaire
    this.cleanupCache(cache);

    // Sauvegarder
    this.saveCache(cache);

    console.log('📦 [Response Cache] Réponse ajoutée au localStorage:', responseData.id);
  }

  /**
   * Récupère une réponse du cache
   */
  getResponse(responseId: string): CachedResponse | null {
    const cache = this.loadCache();
    const response = cache.get(responseId);
    
    if (response) {
      console.log('✅ [Response Cache] Réponse trouvée dans le localStorage:', responseId);
      return response;
    }
    
    console.log('❌ [Response Cache] Réponse non trouvée dans le localStorage:', responseId);
    return null;
  }

  /**
   * Vérifie si un response_id existe dans le cache
   */
  hasResponse(responseId: string): boolean {
    const cache = this.loadCache();
    return cache.has(responseId);
  }

  /**
   * Nettoie le cache en gardant seulement les entrées les plus récentes
   */
  private cleanupCache(cache: Map<string, CachedResponse>): void {
    if (cache.size > this.MAX_CACHE_SIZE) {
      // Convertir en array, trier par timestamp, garder les plus récents
      const entries = Array.from(cache.entries())
        .sort((a, b) => new Date(b[1].timestamp).getTime() - new Date(a[1].timestamp).getTime())
        .slice(0, this.MAX_CACHE_SIZE);
      
      // Recréer le cache avec les entrées conservées
      cache.clear();
      entries.forEach(([id, response]) => {
        cache.set(id, response);
      });
      
      console.log('🧹 [Response Cache] Cache nettoyé, taille actuelle:', cache.size);
    }
  }

  /**
   * Vide complètement le cache
   */
  clearCache(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      console.log('🗑️ [Response Cache] Cache localStorage vidé complètement');
    } catch (error) {
      console.error('💥 [Response Cache] Erreur lors du vidage du cache:', error);
    }
  }

  /**
   * Retourne la taille actuelle du cache
   */
  getCacheSize(): number {
    const cache = this.loadCache();
    return cache.size;
  }

  /**
   * Retourne toutes les entrées du cache (pour debug)
   */
  getAllEntries(): CachedResponse[] {
    const cache = this.loadCache();
    return Array.from(cache.values());
  }

  /**
   * Retourne des statistiques sur le cache
   */
  getCacheStats(): { size: number; oldestEntry: string | null; newestEntry: string | null } {
    const cache = this.loadCache();
    const entries = Array.from(cache.values());
    
    if (entries.length === 0) {
      return { size: 0, oldestEntry: null, newestEntry: null };
    }

    const sorted = entries.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    return {
      size: entries.length,
      oldestEntry: sorted[0].timestamp,
      newestEntry: sorted[sorted.length - 1].timestamp
    };
  }
}

// Instance singleton
export const responseCacheService = new ResponseCacheService();
export default responseCacheService;