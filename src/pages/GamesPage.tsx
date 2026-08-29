/**
 * Games Catalog Page for TelePlay Ethiopia (EthioTelecom)
 * Displays the 6 modular games with professional filtering across:
 * All, Puzzle, Reaction, Knowledge, Music, Racing, Sports.
 * Supports smooth transition into Game Detail Page with full controls, difficulty,
 * best score, coin requirement, and direct play actions.
 */

import React, { useState, useMemo } from 'react';
import { GameDefinition, GameCategory, UserProfile } from '../types';
import { GameCard } from '../components/GameCard';
import { GameDetailPage } from './GameDetailPage';
import { 
  Search, 
  Sparkles, 
  Gamepad2, 
  Filter, 
  X, 
  Puzzle, 
  Activity, 
  BookOpen, 
  Music, 
  Car, 
  Target, 
  Layers 
} from 'lucide-react';

interface GamesPageProps {
  games: GameDefinition[];
  profile: UserProfile;
  onLaunchGame: (game: GameDefinition) => void;
  categoryLabels?: Record<string, string>;
  onNavigateToLeaderboard?: () => void;
}

export const GamesPage: React.FC<GamesPageProps> = ({
  games,
  profile,
  onLaunchGame,
  categoryLabels,
  onNavigateToLeaderboard,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GameCategory>('all');
  const [activeDetailGame, setActiveDetailGame] = useState<GameDefinition | null>(null);

  // Professional Category Filter System as specified
  const filterCategories: { id: GameCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'puzzle', label: 'Puzzle', icon: <Puzzle className="w-3.5 h-3.5" /> },
    { id: 'reaction', label: 'Reaction', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'knowledge', label: 'Knowledge', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'music', label: 'Music', icon: <Music className="w-3.5 h-3.5" /> },
    { id: 'racing', label: 'Racing', icon: <Car className="w-3.5 h-3.5" /> },
    { id: 'sports', label: 'Sports', icon: <Target className="w-3.5 h-3.5" /> },
  ];

  // Dynamic filter matching
  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      // Category Match
      const matchesCat = 
        selectedCategory === 'all' || 
        game.category.toLowerCase() === selectedCategory.toLowerCase() ||
        game.genre.toLowerCase().includes(selectedCategory.toLowerCase());

      // Search Query Match
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        (game.titleAmharic && game.titleAmharic.includes(q)) ||
        (game.genre && game.genre.toLowerCase().includes(q)) ||
        (game.tagline && game.tagline.toLowerCase().includes(q)) ||
        (game.description && game.description.toLowerCase().includes(q)) ||
        (game.difficulty && game.difficulty.toLowerCase().includes(q));

      return matchesCat && matchesQuery;
    });
  }, [games, selectedCategory, searchQuery]);

  // If a game detail page is currently open, display GameDetailPage view
  if (activeDetailGame) {
    return (
      <GameDetailPage
        game={activeDetailGame}
        profile={profile}
        onBack={() => setActiveDetailGame(null)}
        onPlay={(g) => onLaunchGame(g)}
        onViewLeaderboard={(g) => {
          if (onNavigateToLeaderboard) {
            onNavigateToLeaderboard();
          }
        }}
      />
    );
  }

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto px-3 sm:px-6 pt-3">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0057A8] p-4 sm:p-5 rounded-2xl text-white shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Official Games Catalog
            </h1>
          </div>
          <p className="text-xs text-blue-100">
            Play 6 original high-performance mobile web titles with live rankings & ETB rewards.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="games-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, genre, difficulty..."
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200 focus:border-[#78BE20] rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              title="Clear Search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filters Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#0057A8]" />
            <span>Filter by Category:</span>
          </div>
          <span className="text-[11px] text-[#0057A8] font-mono font-bold">
            Showing {filteredGames.length} of {games.length} Games
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {filterCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`filter-cat-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 shadow-xs ${
                  isSelected
                    ? 'bg-[#78BE20] text-white'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Games Catalog Grid */}
      {filteredGames.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              onClickCard={(g) => setActiveDetailGame(g)}
              onPlay={(g) => onLaunchGame(g)}
              userHighScore={profile.highScores[game.id]}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <Gamepad2 className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-black text-slate-900 mb-1">No Games Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
            No titles matched "{searchQuery}" in the selected category.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-bold text-xs uppercase tracking-wider shadow-sm"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Footer Info Pill */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#78BE20]" />
          <span>Tap any game card to preview rules, controls, and requirements.</span>
        </div>
        <div className="text-[11px] text-slate-500">
          Powered by EthioTelecom 4G/5G Network
        </div>
      </div>
    </div>
  );
};

