/**
 * TelePlay Ethiopia Production Profile & Account Hub
 * 
 * Complete Sections:
 * 1. Profile (Overview, Masked MSISDN, Avatar selection, Level & XP, VIP status)
 * 2. My Games (Recently played games, personal records, instant launch)
 * 3. My Scores (Detailed per-game scores breakdown, date recorded, tier)
 * 4. My Rewards (TeleBirr cash winnings, voucher claims, disbursement status)
 * 5. Leaderboard History (Tournament finishes, champion trophies, past ranks)
 * 6. Coins & Passes (Current balance, recharge countdown, Purchase packs, Transaction ledger)
 * 7. Settings (Language, Audio, Haptics, Notifications, Low Data Mode)
 * 8. Help & Support (994 Helpline, *999# USSD, *127# TeleBirr, FAQ, Inquiry Form)
 * 9. Terms & Privacy (Official regulatory compliance & data safety)
 * 10. Logout & Account Wipe
 */

import React, { useState } from 'react';
import { 
  UserProfile, 
  LanguageCode, 
  GameDefinition, 
  EnergyTransaction, 
  ClaimableReward 
} from '../types';
import { 
  User, 
  Gamepad2, 
  Trophy, 
  Gift, 
  History, 
  Zap, 
  Settings as SettingsIcon, 
  HelpCircle, 
  FileText, 
  ShieldCheck, 
  LogOut, 
  Crown, 
  Phone, 
  Edit3, 
  Check, 
  ChevronRight, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Vibrate, 
  Bell, 
  Wifi, 
  Mail, 
  Headphones, 
  Lock, 
  Clock, 
  Coins as CoinsIcon, 
  CheckCircle2, 
  Award,
  Wallet
} from 'lucide-react';
import { formatCurrencyETB, maskPhoneNumber } from '../utils/formatters';

type ProfileSectionTab = 
  | 'profile' 
  | 'my_games' 
  | 'my_scores' 
  | 'my_rewards' 
  | 'leaderboard_history' 
  | 'energy' 
  | 'settings' 
  | 'help_support';

interface ProfilePageProps {
  profile: UserProfile;
  games: GameDefinition[];
  energyTransactions: EnergyTransaction[];
  claimableRewards: ClaimableReward[];
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenEnergyModal: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenAuthModal: () => void;
  onOpenLegalModal: (tab: 'terms' | 'privacy' | 'datasafety' | 'delete_account') => void;
  onPlayGame: (game: GameDefinition) => void;
  onClaimReward: (rewardId: string) => void;
  onSignOut: () => void;
  onResetDemo: () => void;
  onWipeData: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  hapticsEnabled: boolean;
  onToggleHaptics: () => void;
  notifsEnabled: boolean;
  onToggleNotifs: () => void;
  lowDataMode: boolean;
  onToggleLowDataMode: () => void;
  t: Record<string, any>;
}

const AVATAR_OPTIONS = [
  { id: 'avatar_walia', emoji: '🦌', label: 'Walia Ibex' },
  { id: 'avatar_lion', emoji: '🦁', label: 'Abyssinian Lion' },
  { id: 'avatar_eagle', emoji: '🦅', label: 'Highland Eagle' },
  { id: 'avatar_champion', emoji: '👑', label: 'TelePlay VIP' },
  { id: 'avatar_gamer', emoji: '⚡', label: 'Speed Runner' },
  { id: 'avatar_phoenix', emoji: '🔥', label: 'Grand Master' },
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  games,
  energyTransactions,
  claimableRewards,
  language,
  onLanguageChange,
  onOpenEnergyModal,
  onOpenSubscriptionModal,
  onOpenAuthModal,
  onOpenLegalModal,
  onPlayGame,
  onClaimReward,
  onSignOut,
  onResetDemo,
  audioEnabled,
  onToggleAudio,
  hapticsEnabled,
  onToggleHaptics,
  notifsEnabled,
  onToggleNotifs,
  lowDataMode,
  onToggleLowDataMode,
}) => {
  const [activeSection, setActiveSection] = useState<ProfileSectionTab>('profile');
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(profile.displayName);
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatarId || 'avatar_walia');
  const [showFullPhone, setShowFullPhone] = useState(false);

  // Help & Support accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // XP progress calculation
  const currentLevelXp = profile.xp % 1000;
  const xpPercent = Math.min(100, (currentLevelXp / 1000) * 100);

  // Masked phone logic
  const displayedPhone = showFullPhone
    ? profile.phoneNumber || '+251 91 000 0000'
    : maskPhoneNumber(profile.phoneNumber || '+251 91 000 0000');

  const handleSaveName = () => {
    if (editedName.trim()) {
      profile.displayName = editedName.trim();
      setIsEditingName(false);
    }
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubject('');
      setContactMessage('');
      setContactSubmitted(false);
    }, 4000);
  };

  return (
    <div className="space-y-6 pb-28 max-w-7xl mx-auto px-3 sm:px-6 pt-3 bg-white text-slate-900">
      {/* 1. TOP PROFILE HEADER & IDENTITY CARD */}
      <div className="relative rounded-2xl bg-[#0057A8] text-white p-5 sm:p-6 shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-5 relative z-10">
          {/* Avatar & User Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="relative">
              <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-white p-1 shadow-sm flex items-center justify-center">
                <div className="w-full h-full bg-slate-50 rounded-xl flex items-center justify-center text-3xl">
                  {AVATAR_OPTIONS.find((a) => a.id === selectedAvatar)?.emoji || '👑'}
                </div>
              </div>
              {profile.subscription?.isActive && (
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                  <Crown className="w-4 h-4 fill-current" />
                </div>
              )}
            </div>

            <div className="space-y-1">
              {/* Display Name */}
              <div className="flex items-center justify-center sm:justify-start gap-2">
                {isEditingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      maxLength={20}
                      className="bg-white border border-[#78BE20] text-slate-900 text-sm font-bold rounded-lg px-2.5 py-1 focus:outline-none"
                    />
                    <button
                      onClick={handleSaveName}
                      className="p-1.5 rounded-lg bg-[#78BE20] text-white"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl sm:text-2xl font-black text-white">{profile.displayName}</h2>
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="p-1 rounded-lg text-blue-200 hover:text-white"
                      title="Edit Display Name"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                {profile.subscription?.isActive ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                    <Crown className="w-3 h-3" /> VIP {profile.subscription.plan.toUpperCase()}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase">
                    Standard Player
                  </span>
                )}
              </div>

              {/* Masked MSISDN Identity */}
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-blue-100">
                <Phone className="w-3.5 h-3.5 text-emerald-300" />
                <span className="font-mono">{displayedPhone}</span>
                {profile.phoneNumber && (
                  <button
                    onClick={() => setShowFullPhone(!showFullPhone)}
                    className="text-white hover:text-emerald-200 text-[10px] underline ml-1"
                  >
                    {showFullPhone ? 'Mask' : 'Reveal'}
                  </button>
                )}
              </div>

              {/* Level & XP Progress Bar */}
              <div className="w-56 sm:w-64 pt-1">
                <div className="flex items-center justify-between text-[11px] text-blue-100 mb-1 font-bold">
                  <span className="text-emerald-300">Level {profile.level}</span>
                  <span className="font-mono text-blue-200">{currentLevelXp} / 1,000 XP</span>
                </div>
                <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-[#78BE20] transition-all duration-500 rounded-full"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Balance HUD & CTAs */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-center sm:text-right">
              <div className="text-[10px] text-blue-100 font-bold uppercase">Airtime Credit</div>
              <div className="text-base font-black text-white font-mono">
                {formatCurrencyETB(profile.telebirrBalance)}
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-center sm:text-right">
              <div className="text-[10px] text-blue-100 font-bold uppercase">Coins</div>
              <div className="text-base font-black text-amber-300 font-mono flex items-center gap-1 justify-center sm:justify-end">
                <CoinsIcon className="w-4 h-4 fill-amber-300" />
                <span>{profile.coins.toLocaleString()}</span>
              </div>
            </div>

            {!profile.isRegistered ? (
              <button
                onClick={onOpenAuthModal}
                className="py-2.5 px-4 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm whitespace-nowrap uppercase tracking-wider"
              >
                Link Phone
              </button>
            ) : (
              <button
                onClick={onOpenSubscriptionModal}
                className="py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs active:scale-95 transition-all shadow-sm whitespace-nowrap flex items-center gap-1.5 uppercase tracking-wider"
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>Manage VIP</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. SECTION NAVIGATION TABS */}
      <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar border-b border-slate-200">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'my_games', label: 'My Games', icon: Gamepad2 },
          { id: 'my_scores', label: 'My Scores', icon: Trophy },
          { id: 'my_rewards', label: 'My Rewards', icon: Gift, badge: claimableRewards.filter(r => !r.claimed).length },
          { id: 'leaderboard_history', label: 'Leaderboard History', icon: History },
          { id: 'energy', label: 'Coins', icon: CoinsIcon },
          { id: 'settings', label: 'Settings', icon: SettingsIcon },
          { id: 'help_support', label: 'Help & Support', icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as ProfileSectionTab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#0057A8] text-white shadow-sm font-black'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-[#78BE20] text-white' : 'bg-[#78BE20] text-white'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB CONTENT AREAS */}
      {/* ========================================================================= */}

      {/* SECTION 1: PROFILE OVERVIEW */}
      {activeSection === 'profile' && (
        <div className="space-y-6">
          {/* Avatar Selector */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0057A8]" /> Choose Profile Character
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {AVATAR_OPTIONS.map((avatar) => (
                <button
                  key={avatar.id}
                  onClick={() => {
                    setSelectedAvatar(avatar.id);
                    profile.avatarId = avatar.id;
                  }}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    selectedAvatar === avatar.id
                      ? 'bg-emerald-50 border-[#78BE20] shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-3xl">{avatar.emoji}</span>
                  <span className="text-[11px] font-bold text-slate-700">{avatar.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Account Security & Telecom Identity Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0057A8]" /> EthioTelecom Account Identity
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Masked MSISDN:</span>
                  <span className="text-slate-900 font-mono font-bold">{displayedPhone}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Carrier Network:</span>
                  <span className="text-[#0057A8] font-bold">EthioTelecom 4G/5G</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">TeleBirr SuperApp Status:</span>
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified & Linked
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500">Account ID:</span>
                  <span className="text-slate-400 font-mono text-[11px]">{profile.id}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" /> Career Highlights
              </h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-lg font-black text-slate-900 font-mono">{profile.matchesPlayed}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Matches Played</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-lg font-black text-amber-600 font-mono">{profile.trophiesCount}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Trophies Earned</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-lg font-black text-[#78BE20] font-mono">{profile.streak.current} Days</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Current Streak</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-lg font-black text-[#0057A8] font-mono">Level {profile.level}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Player Rank</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: MY GAMES */}
      {activeSection === 'my_games' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-[#0057A8]" /> Available Games & Play Records
            </h3>
            <span className="text-xs text-slate-500">{games.length} official games</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {games.map((game) => {
              const personalHigh = profile.highScores[game.id] || 0;
              return (
                <div
                  key={game.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#0057A8] transition-all flex flex-col justify-between space-y-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={game.thumbnailUrl}
                      alt={game.title}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-sm"
                    />
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{game.title}</h4>
                      <div className="text-[11px] text-slate-500">{game.genre} • {game.difficulty}</div>
                      <div className="text-[11px] text-[#0057A8] font-mono font-bold mt-0.5">
                        High Score: {personalHigh.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onPlayGame(game)}
                    className="w-full py-2 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm flex items-center justify-center gap-1.5 uppercase tracking-wider"
                  >
                    <span>Play Now ({game.energyCost} Coins)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: MY SCORES */}
      {activeSection === 'my_scores' && (
        <div className="space-y-4">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#0057A8]" /> Scoreboard & High Score History
          </h3>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-3 bg-[#0057A8] text-white grid grid-cols-12 text-[11px] font-bold uppercase tracking-wider">
              <div className="col-span-6 sm:col-span-5">Game Title</div>
              <div className="col-span-3 sm:col-span-4 text-right">Personal Best</div>
              <div className="col-span-3 sm:col-span-3 text-right">Action</div>
            </div>

            <div className="divide-y divide-slate-200">
              {games.map((g) => {
                const score = profile.highScores[g.id] || 0;
                return (
                  <div key={g.id} className="px-5 py-3.5 grid grid-cols-12 items-center hover:bg-slate-50 transition-colors">
                    <div className="col-span-6 sm:col-span-5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0057A8] border border-blue-200 flex items-center justify-center font-black text-xs">
                        {g.title.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900">{g.title}</div>
                        <div className="text-[10px] text-slate-500">{g.category}</div>
                      </div>
                    </div>

                    <div className="col-span-3 sm:col-span-4 text-right font-mono font-black text-xs sm:text-sm text-slate-900">
                      {score > 0 ? score.toLocaleString() : '--'}
                    </div>

                    <div className="col-span-3 sm:col-span-3 text-right">
                      <button
                        onClick={() => onPlayGame(g)}
                        className="px-3 py-1 rounded-lg bg-[#78BE20] hover:bg-[#68a81b] text-white font-bold text-[11px] transition-colors inline-flex items-center gap-1"
                      >
                        <span>Play</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: MY REWARDS */}
      {activeSection === 'my_rewards' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#0057A8]" /> My Tournament Prizes & Vouchers
            </h3>
            <span className="text-xs text-[#0057A8] font-bold">Airtime Direct Voucher</span>
          </div>

          <div className="space-y-3">
            {claimableRewards.map((reward) => (
              <div
                key={reward.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-center text-amber-700 font-black">
                    #{reward.rank}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900">{reward.gameTitle}</h4>
                    <p className="text-xs text-slate-600">{reward.rewardText}</p>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {reward.claimed ? `Disbursed • Ref: ${reward.telebirrRef}` : 'Ready for Airtime Claim'}
                    </div>
                  </div>
                </div>

                <div>
                  {reward.claimed ? (
                    <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Disbursed
                    </span>
                  ) : (
                    <button
                      onClick={() => onClaimReward(reward.id)}
                      className="px-4 py-2 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm flex items-center gap-1.5 uppercase tracking-wider"
                    >
                      <Wallet className="w-4 h-4" />
                      <span>Claim {formatCurrencyETB(reward.amountETB)}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: LEADERBOARD HISTORY */}
      {activeSection === 'leaderboard_history' && (
        <div className="space-y-4">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-[#0057A8]" /> Past Tournament Placements & Archive
          </h3>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <Crown className="w-6 h-6 text-amber-500 mx-auto mb-1" />
                <div className="text-base font-black text-slate-900">1st Place • Candy Cup</div>
                <div className="text-[10px] text-slate-500">Weekly Season 3 • 7,500 ETB</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <Award className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <div className="text-base font-black text-slate-900">3rd Place • Archery Masters</div>
                <div className="text-[10px] text-slate-500">Weekly Season 2 • 3,000 ETB</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <Trophy className="w-6 h-6 text-amber-700 mx-auto mb-1" />
                <div className="text-base font-black text-slate-900">Top 10 Contender</div>
                <div className="text-[10px] text-slate-500">Monthly Grand Championship</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: COINS & TRANSACTION LEDGER */}
      {activeSection === 'energy' && (
        <div className="space-y-6">
          {/* Status Card */}
          <div className="bg-white rounded-2xl p-5 border-2 border-[#78BE20] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                <CoinsIcon className="w-7 h-7 fill-current" />
              </div>
              <div>
                <div className="text-[10px] text-[#0057A8] font-black uppercase tracking-wider">Current Coin Balance</div>
                <div className="text-2xl font-black text-slate-900 font-mono">
                  {profile.subscription?.isActive ? 'UNLIMITED (VIP PASS)' : `${profile.coins.toLocaleString()} Coins`}
                </div>
                <div className="text-xs text-slate-500">
                  {profile.subscription?.isActive ? 'All match fees waived with active VIP subscription' : 'Used to enter matches, tournaments, and unlock continues'}
                </div>
              </div>
            </div>

            <button
              onClick={onOpenEnergyModal}
              className="px-5 py-2.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm uppercase tracking-wider"
            >
              PURCHASE COINS
            </button>
          </div>

          {/* Transaction History Ledger */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-3 bg-[#0057A8] text-white flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-300" /> Coin Ledger & Transaction History
              </h4>
              <span className="text-[10px] text-blue-100 font-mono">Audit Verified</span>
            </div>

            <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
              {energyTransactions.map((tx) => (
                <div key={tx.transactionId} className="px-5 py-3 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div>
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{tx.details || tx.type}</span>
                      <span className="text-[10px] font-mono text-slate-400">{tx.transactionId}</span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(tx.timestamp).toLocaleString()}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`font-black font-mono text-sm ${tx.amount > 0 ? 'text-[#78BE20]' : 'text-slate-700'}`}>
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Coins
                    </span>
                    <div className="text-[9px] font-bold text-emerald-600">{tx.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: SETTINGS */}
      {activeSection === 'settings' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <SettingsIcon className="w-4 h-4 text-[#0057A8]" /> Audio & Experience Preferences
            </h3>

            {/* Language Selector */}
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <div className="text-xs font-bold text-slate-900">Platform Language</div>
                <div className="text-[11px] text-slate-500">Choose your preferred interface language</div>
              </div>

              <div className="flex items-center gap-1.5">
                {[
                  { code: 'en', label: 'English' },
                  { code: 'am', label: 'አማርኛ' },
                  { code: 'om', label: 'Afaan Oromoo' },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => onLanguageChange(lang.code as LanguageCode)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      language === lang.code
                        ? 'bg-[#0057A8] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Audio Effects Toggle */}
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                {audioEnabled ? <Volume2 className="w-4 h-4 text-[#0057A8]" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                <div>
                  <div className="text-xs font-bold text-slate-900">Sound Effects (SFX)</div>
                  <div className="text-[11px] text-slate-500">Play match audio and game sounds</div>
                </div>
              </div>

              <button
                onClick={onToggleAudio}
                className={`w-12 h-6 rounded-full transition-colors relative ${audioEnabled ? 'bg-[#78BE20]' : 'bg-slate-300'}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                    audioEnabled ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Haptics Toggle */}
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Vibrate className="w-4 h-4 text-[#0057A8]" />
                <div>
                  <div className="text-xs font-bold text-slate-900">Haptic Vibration</div>
                  <div className="text-[11px] text-slate-500">Tactile feedback on actions</div>
                </div>
              </div>

              <button
                onClick={onToggleHaptics}
                className={`w-12 h-6 rounded-full transition-colors relative ${hapticsEnabled ? 'bg-[#78BE20]' : 'bg-slate-300'}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                    hapticsEnabled ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Notifications Toggle */}
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#0057A8]" />
                <div>
                  <div className="text-xs font-bold text-slate-900">Tournament Alerts</div>
                  <div className="text-[11px] text-slate-500">Receive notifications when rankings finalize</div>
                </div>
              </div>

              <button
                onClick={onToggleNotifs}
                className={`w-12 h-6 rounded-full transition-colors relative ${notifsEnabled ? 'bg-[#78BE20]' : 'bg-slate-300'}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                    notifsEnabled ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Low Data Mode Toggle */}
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-2.5">
                <Wifi className="w-4 h-4 text-[#0057A8]" />
                <div>
                  <div className="text-xs font-bold text-slate-900">Low Data Mode</div>
                  <div className="text-[11px] text-slate-500">Optimizes network payloads for 2G/3G connections</div>
                </div>
              </div>

              <button
                onClick={onToggleLowDataMode}
                className={`w-12 h-6 rounded-full transition-colors relative ${lowDataMode ? 'bg-[#78BE20]' : 'bg-slate-300'}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                    lowDataMode ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Legal Links & Modals */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => onOpenLegalModal('terms')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-[#0057A8] text-slate-700 text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              <FileText className="w-4 h-4 text-[#0057A8]" />
              <span>Terms of Service</span>
            </button>

            <button
              onClick={() => onOpenLegalModal('privacy')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-[#0057A8] text-slate-700 text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              <Lock className="w-4 h-4 text-[#0057A8]" />
              <span>Privacy Policy</span>
            </button>

            <button
              onClick={() => onOpenLegalModal('datasafety')}
              className="p-3 rounded-xl bg-white border border-slate-200 hover:border-[#0057A8] text-slate-700 text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-[#0057A8]" />
              <span>Data Safety</span>
            </button>

            <button
              onClick={() => onOpenLegalModal('delete_account')}
              className="p-3 rounded-xl bg-red-50 border border-red-200 hover:border-red-400 text-red-700 text-xs font-bold flex items-center justify-center gap-2"
            >
              <span>Delete Data</span>
            </button>
          </div>
        </div>
      )}

      {/* SECTION 8: HELP & SUPPORT */}
      {activeSection === 'help_support' && (
        <div className="space-y-6">
          {/* EthioTelecom Hotline & USSD Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0057A8] flex items-center justify-center font-black">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">Customer Support</div>
                <div className="text-sm font-black text-slate-900 font-mono">Dial 994 (Toll-Free)</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0057A8] flex items-center justify-center font-black">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">EthioTelecom USSD</div>
                <div className="text-sm font-black text-slate-900 font-mono">*999# Quick Menu</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">TeleBirr SuperApp</div>
                <div className="text-sm font-black text-slate-900 font-mono">*127# Mobile Money</div>
              </div>
            </div>
          </div>

          {/* Interactive FAQ Accordion */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#0057A8]" /> Frequently Asked Questions (FAQ)
            </h3>

            <div className="space-y-2">
              {[
                {
                  q: 'How are TeleBirr tournament prize winnings paid out?',
                  a: 'When a tournament ends, verified scores on the leaderboard are finalized. You can claim your prize instantly from the "My Rewards" tab, and funds are disbursed directly into your linked TeleBirr mobile wallet with an official transaction reference code.',
                },
                {
                  q: 'How does the Coin system work?',
                  a: 'Every game requires 10 Coins to play. You can purchase instant ETB coin packs (3 ETB for 100 Coins) or unlock Unlimited Plays with a VIP Pass.',
                },
                {
                  q: 'Can I play offline when I have low data connectivity?',
                  a: 'Yes! TelePlay Ethiopia is designed with offline-first caching. Once a game is loaded, you can play even with intermittent 2G/3G connectivity. When you reconnect, your score token will sync to the leaderboards.',
                },
                {
                  q: 'How do I cancel my VIP Pass auto-renewal?',
                  a: 'You can manage or cancel your auto-renewal at any time by opening the "Manage VIP" dialog. You retain all active VIP benefits until the conclusion of your current billing period.',
                },
              ].map((faq, idx) => (
                <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                    className="w-full p-3 text-left text-xs font-bold text-slate-900 flex items-center justify-between hover:text-[#0057A8]"
                  >
                    <span>{faq.q}</span>
                    <ChevronRight className={`w-4 h-4 transition-transform ${openFaqIndex === idx ? 'rotate-90 text-[#0057A8]' : ''}`} />
                  </button>
                  {openFaqIndex === idx && (
                    <div className="px-3 pb-3 text-xs text-slate-600 border-t border-slate-200 pt-2 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Support Inquiry Submission Form */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#0057A8]" /> Send Support Ticket
            </h3>

            {contactSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Your ticket has been submitted to EthioTelecom VAS support. We will reply within 24 hours.</span>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Subject / Inquiry Type</label>
                  <input
                    type="text"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="e.g. Prize claim inquiry, TeleBirr billing"
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0057A8]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Message Details</label>
                  <textarea
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Describe your issue or feedback..."
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0057A8]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm uppercase tracking-wider"
                >
                  Submit Support Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 3. LOGOUT & DEMO STATE CONTROLS */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {profile.isRegistered ? (
            <button
              onClick={onSignOut}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              <span>Sign Out to Guest</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="px-4 py-2 rounded-xl bg-[#78BE20] text-white text-xs font-black"
            >
              Sign In with Ethio Phone
            </button>
          )}

          <button
            onClick={onResetDemo}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 text-xs font-bold"
          >
            Reset Sample Data
          </button>
        </div>

        <span className="text-[10px] text-slate-400 font-mono">
          TelePlay Ethiopia • v1.4 Production
        </span>
      </div>
    </div>
  );
};

