/**
 * Game Bridge Service for TelePlay Ethiopia
 * Orchestrates game launching, energy verification, score submission, reward calculations,
 * and leaderboard synchronization.
 */

import { GameDefinition, GameSessionResult, UserProfile, RewardTransaction } from '../types';
import { StorageService } from './storageService';
import { CompetitiveService } from './competitiveService';

export const GameBridgeService = {
  /**
   * Check if user is eligible to launch a game (Energy check or VIP)
   */
  canLaunchGame(
    game: GameDefinition, 
    profile: UserProfile
  ): { 
    allowed: boolean; 
    reason?: string; 
    requiresEnergy?: boolean; 
    requiresAuth?: boolean; 
    requiresSubscription?: boolean 
  } {
    if (profile.subscription?.isActive) {
      return { allowed: true };
    }

    if (profile.energy >= game.energyCost) {
      return { allowed: true };
    }

    return {
      allowed: false,
      requiresEnergy: true,
      reason: `You need ${game.energyCost} Energy to play ${game.title}. Your current energy is ${profile.energy}. Refill or activate VIP Pass for unlimited plays!`,
    };
  },

  /**
   * Deducts energy and increments match stats
   */
  consumeEnergyForLaunch(game: GameDefinition, profile: UserProfile): UserProfile {
    // If VIP, no energy consumed
    if (profile.subscription?.isActive) {
      const updated: UserProfile = {
        ...profile,
        matchesPlayed: profile.matchesPlayed + 1,
      };
      StorageService.saveProfile(updated);
      return updated;
    }

    const newEnergy = Math.max(0, profile.energy - game.energyCost);
    const updated: UserProfile = {
      ...profile,
      energy: newEnergy,
      matchesPlayed: profile.matchesPlayed + 1,
      lastEnergyRefillTimestamp: profile.energy === profile.maxEnergy ? Date.now() : profile.lastEnergyRefillTimestamp,
    };
    StorageService.saveProfile(updated);
    return updated;
  },

  /**
   * Processes game session completion, computes rewards, updates high scores and leaderboard
   */
  submitScore(
    gameId: string,
    score: number,
    durationSeconds: number,
    profile: UserProfile,
    tournamentId?: string
  ): { result: GameSessionResult; updatedProfile: UserProfile; transaction?: RewardTransaction } {
    const currentHighScore = profile.highScores[gameId] || 0;
    const isNewHighScore = score > currentHighScore;
    const updatedHighScores = {
      ...profile.highScores,
      [gameId]: Math.max(currentHighScore, score),
    };

    // Calculate coin and XP earnings
    const baseCoins = Math.max(10, Math.floor(score / 50));
    const baseXP = Math.max(25, Math.floor(score / 25));

    // Multiplier for VIP
    let multiplier = 1.0;
    if (profile.subscription?.isActive) {
      if (profile.subscription.plan === 'daily') multiplier = 1.5;
      else if (profile.subscription.plan === 'weekly') multiplier = 2.0;
      else if (profile.subscription.plan === 'monthly') multiplier = 3.0;
    }

    const coinsEarned = Math.round(baseCoins * multiplier);
    const xpEarned = Math.round(baseXP * multiplier);

    const newCoins = profile.coins + coinsEarned;
    const newXP = profile.xp + xpEarned;
    const newLevel = 1 + Math.floor(newXP / 1000);

    const updatedProfile: UserProfile = {
      ...profile,
      highScores: updatedHighScores,
      coins: newCoins,
      xp: newXP,
      level: newLevel,
      trophiesCount: isNewHighScore ? profile.trophiesCount + 1 : profile.trophiesCount,
    };

    StorageService.saveProfile(updatedProfile);

    // If tournament was attached, submit score to competitive system with duplicate submission prevention
    let tournamentTx: RewardTransaction | undefined = undefined;
    if (tournamentId) {
      const tourneyResult = CompetitiveService.submitTournamentScore(tournamentId, score, updatedProfile);
      tournamentTx = tourneyResult.transaction;
    }

    const result: GameSessionResult = {
      gameId,
      score,
      coinsEarned,
      xpEarned,
      isNewHighScore,
      durationSeconds,
    };

    return { result, updatedProfile, transaction: tournamentTx };
  },
};
