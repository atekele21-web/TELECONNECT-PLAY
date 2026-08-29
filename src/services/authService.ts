/**
 * EthioTelecom Authentication Service
 * Supports Mobile Station International Subscriber Directory Number (MSISDN) login,
 * SMS OTP verification, and TeleBirr Direct Connect.
 */

import { UserProfile } from '../types';
import { StorageService } from './storageService';

export interface AuthResponse {
  success: boolean;
  message: string;
  profile?: UserProfile;
}

export const AuthService = {
  /**
   * Request OTP code via EthioTelecom SMS gateway
   */
  async requestOtp(phoneNumber: string): Promise<{ success: boolean; message: string; demoOtp: string }> {
    // Validate Ethiopian phone format
    const cleaned = phoneNumber.replace(/\D/g, '');
    const isEthio = cleaned.startsWith('2519') || cleaned.startsWith('2517') || cleaned.startsWith('09') || cleaned.startsWith('07') || cleaned.length === 9 || cleaned.length === 10 || cleaned.length === 12;
    
    if (!isEthio) {
      return {
        success: false,
        message: 'Please enter a valid EthioTelecom phone number starting with 09 or 07.',
        demoOtp: '',
      };
    }

    // Generate fixed/demo OTP for developer convenience
    const demoOtp = '1234';
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: `SMS Verification code sent to ${phoneNumber}. [Demo OTP: 1234]`,
          demoOtp,
        });
      }, 600);
    });
  },

  /**
   * Verify OTP and log in / register account
   */
  async verifyOtp(phoneNumber: string, otp: string): Promise<AuthResponse> {
    if (otp !== '1234' && otp.length !== 4) {
      return {
        success: false,
        message: 'Invalid verification code. Use demo code 1234.',
      };
    }

    const current = StorageService.getProfile();
    const updated: UserProfile = {
      ...current,
      phoneNumber: phoneNumber,
      isRegistered: true,
      displayName: current.displayName === 'Guest Player' ? `Player_${phoneNumber.slice(-4)}` : current.displayName,
      telebirrLinked: true,
    };

    StorageService.saveProfile(updated);

    return {
      success: true,
      message: 'Successfully logged in to EthioTelecom TelePlay Hub.',
      profile: updated,
    };
  },

  /**
   * Fast TeleBirr One-Click Authenticator
   */
  async loginWithTeleBirr(): Promise<AuthResponse> {
    const current = StorageService.getProfile();
    const updated: UserProfile = {
      ...current,
      phoneNumber: '+251 91 142 8890',
      displayName: 'Abebe_TeleBirr',
      isRegistered: true,
      telebirrLinked: true,
      telebirrBalance: Math.max(current.telebirrBalance, 250),
    };

    StorageService.saveProfile(updated);

    return {
      success: true,
      message: 'Connected with TeleBirr SuperApp successfully.',
      profile: updated,
    };
  },

  /**
   * Sign out and revert to guest profile
   */
  signOut(): UserProfile {
    const guest: UserProfile = {
      id: 'usr_guest_' + Math.random().toString(36).substring(2, 7),
      phoneNumber: '',
      displayName: 'Guest Player',
      avatarId: 'avatar_runner',
      isRegistered: false,
      telebirrLinked: false,
      telebirrBalance: 0,
      coins: 100,
      xp: 0,
      level: 1,
      energy: 5,
      maxEnergy: 5,
      lastEnergyRefillTimestamp: Date.now(),
      subscription: {
        plan: 'free',
        isActive: false,
        autoRenew: false,
      },
      streak: {
        current: 1,
        lastClaimedDate: '',
        hasClaimedToday: false,
      },
      highScores: {},
      achievements: [],
      matchesPlayed: 0,
      trophiesCount: 0,
    };

    StorageService.saveProfile(guest);
    return guest;
  }
};
