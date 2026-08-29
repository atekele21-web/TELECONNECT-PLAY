/**
 * Game Registry for TelePlay Ethiopia
 * Houses the catalog of 6 independent modular games with metadata, tags, and category routing.
 */

import { GameDefinition, GameCategory } from '../types';
import { SIX_MODULAR_GAMES } from '../services/demoData';

export const GameRegistry = {
  getAllGames(): GameDefinition[] {
    return SIX_MODULAR_GAMES;
  },

  getGameById(id: string): GameDefinition | undefined {
    return SIX_MODULAR_GAMES.find((g) => g.id === id);
  },

  getFeaturedGames(): GameDefinition[] {
    return SIX_MODULAR_GAMES.filter((g) => g.featured);
  },

  getGamesByCategory(category: GameCategory): GameDefinition[] {
    if (category === 'all') return SIX_MODULAR_GAMES;
    return SIX_MODULAR_GAMES.filter((g) => g.category === category);
  },

  searchGames(query: string): GameDefinition[] {
    if (!query.trim()) return SIX_MODULAR_GAMES;
    const lower = query.toLowerCase();
    return SIX_MODULAR_GAMES.filter(
      (g) =>
        g.title.toLowerCase().includes(lower) ||
        g.titleAmharic.includes(query) ||
        g.tagline.toLowerCase().includes(lower) ||
        g.category.toLowerCase().includes(lower)
    );
  },
};
