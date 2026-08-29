/**
 * TelePlay Ethiopia - Official EthioTelecom Gaming Hub
 * Main Application Orchestrator
 */

import React from 'react';
import { usePortalState } from './hooks/usePortalState';
import { GameRegistry } from './games/registry';
import { DemoDataBadge } from './components/DemoDataBadge';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { NotificationToast } from './components/NotificationToast';

// Modals
import { GameLauncherModal } from './components/GameLauncherModal';
import { EnergyModal } from './components/EnergyModal';
import { AuthModal } from './components/AuthModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { AdMobRewardedModal } from './components/AdMobRewardedModal';
import { AdMobInterstitialModal } from './components/AdMobInterstitialModal';
import { AdMobBanner } from './components/AdMobBanner';
import { TermsAndPrivacyModal } from './components/TermsAndPrivacyModal';
import { TournamentModal } from './components/TournamentModal';
import { DailyRewardModal } from './components/DailyRewardModal';

// Pages
import { HomePage } from './pages/HomePage';
import { GamesPage } from './pages/GamesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  const {
    activeTab,
    setActiveTab,
    profile,
    setProfile,
    language,
    changeLanguage,
    t,
    // Game Launcher State
    activeGameToLaunch,
    launchGame,
    closeGameLauncher,
    handleGameFinished,
    lastGameSessionResult,
    // Modals
    isEnergyModalOpen,
    setIsEnergyModalOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isSubscriptionModalOpen,
    setIsSubscriptionModalOpen,
    isDailyRewardModalOpen,
    setIsDailyRewardModalOpen,
    selectedTournament,
    setSelectedTournament,
    rewardedAdState,
    triggerRewardedAd,
    setRewardedAdState,
    interstitialAdState,
    setInterstitialAdState,
    isLegalModalOpen,
    setIsLegalModalOpen,
    legalModalTab,
    openLegalModal,
    // Actions & Ledgers
    energyTransactions,
    claimableRewards,
    handleClaimReward,
    purchaseEnergyPackage,
    refillEnergyViaTelebirr,
    claimDailyStreak,
    handleSubscribe,
    resetDemoState,
    wipeAccountData,
    signOut,
    // Settings & Toasts
    audioEnabled,
    toggleAudio,
    hapticsEnabled,
    toggleHaptics,
    notifsEnabled,
    toggleNotifs,
    lowDataMode,
    toggleLowDataMode,
    toasts,
    showToast,
    dismissToast,
  } = usePortalState();

  const allGames = GameRegistry.getAllGames();

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-[#78BE20] selection:text-white">
      {/* 1. Clear Demo Data Warning / Status Banner */}
      <DemoDataBadge onResetDemo={resetDemoState} />

      {/* 2. Global Header */}
      <Header
        profile={profile}
        language={language}
        onLanguageChange={changeLanguage}
        onOpenEnergyModal={() => setIsEnergyModalOpen(true)}
        onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
        onOpenDailyRewardModal={() => setIsDailyRewardModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenProfileTab={() => setActiveTab('profile')}
      />

      {/* 3. Main Dynamic Content Area (4 Navigation Tabs) */}
      <main className="flex-1 w-full">
        {activeTab === 'home' && (
          <>
            <HomePage
              games={allGames}
              profile={profile}
              onLaunchGame={(g, tourneyId) => launchGame(g, tourneyId)}
              onOpenTournament={(tourney) => setSelectedTournament(tourney)}
              onOpenEnergyModal={() => setIsEnergyModalOpen(true)}
              onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
              onOpenDailyRewardModal={() => setIsDailyRewardModalOpen(true)}
              onWatchAd={() =>
                triggerRewardedAd('energy', 2, () => {
                  showToast('energy', '+2 Energy Restored', 'EthioTelecom Partner Ad Completed');
                })
              }
              onNavigateToGames={() => setActiveTab('games')}
              onNavigateToLeaderboard={() => setActiveTab('leaderboard')}
            />
            {/* Non-intrusive AdMob Banner placement on Home */}
            <div className="px-3 pb-24">
              <AdMobBanner placementId="home_footer" />
            </div>
          </>
        )}

        {activeTab === 'games' && (
          <>
            <GamesPage
              games={allGames}
              profile={profile}
              onLaunchGame={(g) => launchGame(g)}
              categoryLabels={t.categories}
              onNavigateToLeaderboard={() => setActiveTab('leaderboard')}
            />
            <div className="px-3 pb-24">
              <AdMobBanner placementId="games_footer" />
            </div>
          </>
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardPage
            profile={profile}
            games={allGames}
            onPlayGame={(g, tourneyId) => launchGame(g, tourneyId)}
            periodLabels={t.leaderboardTabs}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            profile={profile}
            games={allGames}
            energyTransactions={energyTransactions}
            claimableRewards={claimableRewards}
            language={language}
            onLanguageChange={changeLanguage}
            onOpenEnergyModal={() => setIsEnergyModalOpen(true)}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onOpenLegalModal={openLegalModal}
            onPlayGame={(g) => launchGame(g)}
            onClaimReward={handleClaimReward}
            onSignOut={signOut}
            onResetDemo={resetDemoState}
            onWipeData={wipeAccountData}
            audioEnabled={audioEnabled}
            onToggleAudio={toggleAudio}
            hapticsEnabled={hapticsEnabled}
            onToggleHaptics={toggleHaptics}
            notifsEnabled={notifsEnabled}
            onToggleNotifs={toggleNotifs}
            lowDataMode={lowDataMode}
            onToggleLowDataMode={toggleLowDataMode}
            t={t}
          />
        )}
      </main>

      {/* 4. Mobile-First Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        labels={{
          home: t.home,
          games: t.games,
          leaderboard: t.leaderboard,
          profile: t.profile,
        }}
      />

      {/* 5. Fullscreen Game Launcher / Session Bridge Modal */}
      {activeGameToLaunch && (
        <GameLauncherModal
          game={activeGameToLaunch}
          profile={profile}
          lastResult={lastGameSessionResult}
          onClose={closeGameLauncher}
          onGameOver={handleGameFinished}
          onPlayAgain={() => {
            const currentGame = activeGameToLaunch;
            closeGameLauncher();
            setTimeout(() => launchGame(currentGame), 100);
          }}
          onWatchAdForDouble={() => {
            triggerRewardedAd('coins', 150, () => {
              showToast('success', '+150 Bonus Coins & +2 Energy', 'Rewarded Ad Bonus Claimed!');
            });
          }}
          isAudioEnabled={audioEnabled}
        />
      )}

      {/* 6. Energy Refill Modal */}
      {isEnergyModalOpen && (
        <EnergyModal
          profile={profile}
          onClose={() => setIsEnergyModalOpen(false)}
          onWatchAd={() => {
            setIsEnergyModalOpen(false);
            triggerRewardedAd('energy', 2, () => {});
          }}
          onPurchasePackage={purchaseEnergyPackage}
          onOpenVIP={() => {
            setIsEnergyModalOpen(false);
            setIsSubscriptionModalOpen(true);
          }}
          onOpenAuth={() => {
            setIsEnergyModalOpen(false);
            setIsAuthModalOpen(true);
          }}
        />
      )}

      {/* 7. EthioTelecom SMS OTP Auth Modal */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={(upd) => setProfile(upd)}
          showToast={showToast}
        />
      )}

      {/* 8. VIP Subscription Pass Modal */}
      {isSubscriptionModalOpen && (
        <SubscriptionModal
          profile={profile}
          onClose={() => setIsSubscriptionModalOpen(false)}
          onSubscribe={(plan) => handleSubscribe(plan)}
        />
      )}

      {/* 9. Rewarded Ad Modal */}
      {rewardedAdState.isOpen && (
        <AdMobRewardedModal
          adState={rewardedAdState}
          onClose={() => setRewardedAdState((s) => ({ ...s, isOpen: false }))}
        />
      )}

      {/* 10. Interstitial Ad Modal */}
      {interstitialAdState.isOpen && (
        <AdMobInterstitialModal
          adState={interstitialAdState}
          onClose={() => setInterstitialAdState((s) => ({ ...s, isOpen: false }))}
        />
      )}

      {/* 11. Legal, Privacy & Account Wipe Modal */}
      {isLegalModalOpen && (
        <TermsAndPrivacyModal
          initialTab={legalModalTab}
          onClose={() => setIsLegalModalOpen(false)}
          onConfirmDeleteAccount={wipeAccountData}
        />
      )}

      {/* 12. Tournament Registration Modal */}
      {selectedTournament && (
        <TournamentModal
          tournament={selectedTournament}
          game={allGames.find((g) => g.id === selectedTournament.gameId)}
          onClose={() => setSelectedTournament(null)}
          onEnterTournament={(game, tourneyId) => {
            setSelectedTournament(null);
            launchGame(game, tourneyId);
          }}
        />
      )}

      {/* 13. 7-Day Daily Login Streak Modal */}
      {isDailyRewardModalOpen && (
        <DailyRewardModal
          profile={profile}
          onClose={() => setIsDailyRewardModalOpen(false)}
          onClaim={claimDailyStreak}
        />
      )}

      {/* 14. Floating Toast System */}
      <NotificationToast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
