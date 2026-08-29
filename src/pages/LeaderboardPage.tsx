/**
 * Leaderboard & Competitive Hub for TelePlay Ethiopia
 * 
 * Features:
 * - Period tabs: Weekly, Monthly, All Time
 * - Game-specific leaderboards with dynamic selector
 * - Columns: Rank, Masked MSISDN / Player Identifier, Score, Reward
 * - Highlight Current Player ("My Rank", "My Best Score")
 * - Top 3 Podium visualization
 * - Tournament Hub with Daily, Weekly, Monthly filters & status (Upcoming, Live, Ended)
 * - Expired tournament entry protection & duplicate submission prevention
 * - Reward audit log viewer with idempotent records
 * - Transparent DEMO DATA notice
 */

import React, { useState } from 'react';
import { 
  LeaderboardPeriod, 
  TournamentCycle, 
  TournamentStatus, 
  UserProfile, 
  GameDefinition, 
  Tournament, 
  RewardTransaction 
} from '../types';
import { CompetitiveService } from '../services/competitiveService';
import { PodiumTopThree } from '../components/PodiumTopThree';
import { TournamentCard } from '../components/TournamentCard';
import { RewardAuditModal } from '../components/RewardAuditModal';
import { 
  Trophy, 
  Crown, 
  Flame, 
  MapPin, 
  ShieldCheck, 
  Filter, 
  Info,
  ChevronRight,
  FileCheck
} from 'lucide-react';
import { getRankBadgeColor } from '../utils/formatters';

interface LeaderboardPageProps {
  profile: UserProfile;
  games: GameDefinition[];
  onPlayGame: (game: GameDefinition, tournamentId?: string) => void;
  periodLabels?: Record<string, string>;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({
  profile,
  games,
  onPlayGame,
}) => {
  // Navigation sub-view: 'leaderboard' or 'tournaments'
  const [activeMainSection, setActiveMainSection] = useState<'leaderboard' | 'tournaments'>('leaderboard');
  
  // Leaderboard filters
  const [selectedPeriod, setSelectedPeriod] = useState<LeaderboardPeriod>('weekly');
  const [selectedGameFilter, setSelectedGameFilter] = useState<string>('all');

  // Tournament cycle filter
  const [selectedCycleFilter, setSelectedCycleFilter] = useState<'all' | TournamentCycle>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'all' | TournamentStatus>('all');

  // Reward Audit Modal state
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [rewardTransactions, setRewardTransactions] = useState<RewardTransaction[]>(() =>
    CompetitiveService.getRewardTransactions()
  );

  // Fetch leaderboard data
  const leaderboardData = CompetitiveService.getLeaderboard(selectedPeriod, selectedGameFilter, profile);
  const { entries, userRank, userBestScore, isDemoData } = leaderboardData;

  const topThree = entries.slice(0, 3);

  // Fetch tournaments data
  const allTournaments = CompetitiveService.getTournaments(profile);
  const filteredTournaments = allTournaments.filter((t) => {
    if (selectedCycleFilter !== 'all' && t.cycle !== selectedCycleFilter) return false;
    if (selectedStatusFilter !== 'all' && t.status !== selectedStatusFilter) return false;
    return true;
  });

  const handleEnterTournament = (tournament: Tournament) => {
    const check = CompetitiveService.canEnterTournament(tournament, profile);
    if (!check.allowed) {
      alert(check.reason);
      return;
    }

    const game = games.find((g) => g.id === tournament.gameId) || games[0];
    onPlayGame(game, tournament.id);
  };

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto px-3 sm:px-6 pt-3 bg-white text-slate-900">
      {/* 1. Competitive Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#0057A8] p-5 rounded-2xl text-white shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-6 h-6 text-amber-300" />
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Leaderboard & Tournaments
            </h2>
          </div>
          <p className="text-xs text-blue-100">
            Standings across all games and official EthioTelecom tournaments.
          </p>
        </div>

        {/* Audit Log / Verification Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setRewardTransactions(CompetitiveService.getRewardTransactions());
              setIsAuditModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white transition-colors flex items-center gap-1.5"
          >
            <FileCheck className="w-4 h-4 text-emerald-300" />
            <span>Reward Audit Log</span>
          </button>
        </div>
      </div>

      {/* 2. DEMO DATA INTERNAL NOTICE BANNER */}
      {isDemoData && (
        <div
          id="demo-data-notice"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs text-slate-700 shadow-sm"
        >
          <Info className="w-4 h-4 text-[#0057A8] shrink-0" />
          <span className="leading-snug">
            <strong>Internal Notice:</strong> Leaderboard entries currently display <strong>DEMO DATA</strong> for interface simulation. Real customer records bind upon live production deployment.
          </span>
        </div>
      )}

      {/* 3. Main Hub Tabs: Standings vs Tournaments */}
      <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
        <button
          onClick={() => setActiveMainSection('leaderboard')}
          className={`py-2 rounded-lg text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeMainSection === 'leaderboard'
              ? 'bg-[#0057A8] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Game Leaderboards</span>
        </button>

        <button
          onClick={() => setActiveMainSection('tournaments')}
          className={`py-2 rounded-lg text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeMainSection === 'tournaments'
              ? 'bg-[#0057A8] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Tournaments (Daily / Weekly / Monthly)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SECTION A: LEADERBOARDS VIEW */}
      {/* ========================================================================= */}
      {activeMainSection === 'leaderboard' && (
        <div className="space-y-6">
          {/* Controls Bar: Period Tabs (Weekly, Monthly, All Time) + Game Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
            {/* Period Tabs */}
            <div className="flex items-center gap-1.5">
              {[
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
                { id: 'alltime', label: 'All Time' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedPeriod(tab.id as LeaderboardPeriod)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedPeriod === tab.id
                      ? 'bg-[#78BE20] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Game Selector Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#0057A8]" />
              <span className="text-xs text-slate-600 font-bold">Game:</span>
              <select
                value={selectedGameFilter}
                onChange={(e) => setSelectedGameFilter(e.target.value)}
                className="bg-white border border-slate-300 text-slate-900 text-xs font-bold rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0057A8] min-w-[170px]"
              >
                <option value="all">🏆 All 6 Games</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Current Player Standings Card ("My Rank" & "My Best Score") */}
          <div
            id="current-player-highlight"
            className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-[#78BE20] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#78BE20] text-white font-black text-lg font-mono flex items-center justify-center shadow-sm">
                {userRank ? `#${userRank}` : '#--'}
              </div>
              <div>
                <div className="text-[10px] text-[#0057A8] font-black uppercase tracking-wider">
                  My Rank ({selectedPeriod.toUpperCase()})
                </div>
                <div className="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <span>{profile.displayName || 'You'}</span>
                  {profile.subscription?.isActive && (
                    <Crown className="w-4 h-4 text-amber-500 fill-amber-500" />
                  )}
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  {profile.phoneNumber ? profile.phoneNumber : 'Guest Contender'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 sm:gap-8 justify-between sm:justify-end border-t sm:border-t-0 border-slate-200 pt-2 sm:pt-0">
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">My Best Score</div>
                <div className="text-xl sm:text-2xl font-black text-[#0057A8] font-mono leading-tight">
                  {userBestScore > 0 ? userBestScore.toLocaleString() : '--'}
                </div>
              </div>

              <button
                onClick={() => {
                  const target = selectedGameFilter === 'all' ? games[0] : games.find((g) => g.id === selectedGameFilter) || games[0];
                  onPlayGame(target);
                }}
                className="px-4 py-2 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm flex items-center gap-1 uppercase tracking-wider"
              >
                <span>PLAY NOW</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Top 3 Podium Visualization */}
          {topThree.length >= 3 && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-center mb-2">
                <span className="px-3 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-black uppercase tracking-wider border border-amber-200 inline-flex items-center gap-1">
                  <Crown className="w-3 h-3 fill-current text-amber-500" /> Top 3 Champions Podium
                </span>
              </div>
              <PodiumTopThree entries={topThree} currentUserId={profile.id} />
            </div>
          )}

          {/* Complete Standings Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {/* Table Header */}
            <div className="px-4 py-3 bg-[#0057A8] text-white grid grid-cols-12 text-[11px] font-bold uppercase tracking-wider">
              <div className="col-span-2 sm:col-span-1 text-center">Rank</div>
              <div className="col-span-5 sm:col-span-5">Masked MSISDN / Player</div>
              <div className="col-span-2 sm:col-span-3 text-right">Score</div>
              <div className="col-span-3 sm:col-span-3 text-right">Prize / Reward</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-slate-200">
              {entries.map((entry) => {
                const badge = getRankBadgeColor(entry.rank);
                const isSelf = entry.userId === profile.id;

                return (
                  <div
                    key={entry.id}
                    className={`px-4 py-3 grid grid-cols-12 items-center hover:bg-slate-50 transition-colors ${
                      isSelf ? 'bg-emerald-50 border-l-4 border-l-[#78BE20]' : ''
                    }`}
                  >
                    {/* Rank Badge */}
                    <div className="col-span-2 sm:col-span-1 flex justify-center">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs font-mono border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {entry.rank}
                      </span>
                    </div>

                    {/* Masked MSISDN / Identifier */}
                    <div className="col-span-5 sm:col-span-5 pl-2">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5 truncate">
                        <span>{entry.displayName}</span>
                        {entry.isVip && <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                        {isSelf && (
                          <span className="px-1.5 py-0.2 rounded bg-[#78BE20] text-white text-[9px] font-black">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-slate-500 flex items-center gap-1.5 font-mono">
                        <span>{entry.phoneNumberMasked}</span>
                        <span>•</span>
                        <span className="text-[#0057A8] font-sans flex items-center gap-0.5">
                          <MapPin className="w-2.5 h-2.5" />
                          {entry.region}
                        </span>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="col-span-2 sm:col-span-3 text-right">
                      <div className="text-xs sm:text-sm font-black text-slate-900 font-mono">
                        {entry.score.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{entry.gameTitle}</div>
                    </div>

                    {/* Reward */}
                    <div className="col-span-3 sm:col-span-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] sm:text-[11px] font-bold text-emerald-800 truncate max-w-full">
                        {entry.reward || '--'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION B: TOURNAMENTS VIEW (Daily, Weekly, Monthly) */}
      {/* ========================================================================= */}
      {activeMainSection === 'tournaments' && (
        <div className="space-y-6">
          {/* Tournament Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
            {/* Cycle Filters */}
            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'All Cups' },
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ].map((cycle) => (
                <button
                  key={cycle.id}
                  onClick={() => setSelectedCycleFilter(cycle.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedCycleFilter === cycle.id
                      ? 'bg-[#78BE20] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cycle.label}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-600 font-bold">Status:</span>
              {(['all', 'Live', 'Upcoming', 'Ended'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatusFilter(status as any)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    selectedStatusFilter === status
                      ? 'bg-[#0057A8] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          {/* Tournament Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTournaments.map((tourney) => (
              <TournamentCard
                key={tourney.id}
                tournament={tourney}
                game={games.find((g) => g.id === tourney.gameId)}
                onEnter={handleEnterTournament}
              />
            ))}
          </div>

          {/* Security & Idempotent Rewards Notice */}
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-slate-700 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#0057A8] shrink-0" />
              <span>
                <strong>EthioTelecom FairPlay Guarantee:</strong> Duplicate entries are prevented, expired tournaments are locked, and Airtime & tournament prizes are verified server-side.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Reward Audit Modal */}
      {isAuditModalOpen && (
        <RewardAuditModal
          transactions={rewardTransactions}
          onClose={() => setIsAuditModalOpen(false)}
        />
      )}
    </div>
  );
};

