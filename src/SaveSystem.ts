/**
 * SaveSystem Component
 * 
 * Handles saving and loading of game state and player profile.
 * 
 * Requirements: 8.2
 */

import * as fs from 'fs';
import * as path from 'path';
import { GameState, PlayerProfile } from './types';
import { SchemaValidator } from './SchemaValidator';

export class SaveSystem {
  /**
   * Save game state to file
   * @param gameState Game state to save
   * @param filePath Path to save file
   */
  saveGameState(gameState: GameState, filePath: string): void {
    try {
      this.ensureDirectoryExists(filePath);
      this.createBackup(filePath);
      
      const json = JSON.stringify(gameState, null, 2);
      fs.writeFileSync(filePath, json, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to save game state: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Load game state from file
   * @param filePath Path to load file from
   * @returns Loaded GameState
   */
  loadGameState(filePath: string): GameState {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error(`Save file not found: ${filePath}`);
      }

      const content = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(content);
      
      SchemaValidator.validateGameState(data);
      
      return data;
    } catch (error) {
      throw new Error(`Failed to load game state: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Save player profile to file
   * @param profile Player profile to save
   * @param filePath Path to save file
   */
  savePlayerProfile(profile: PlayerProfile, filePath: string): void {
    try {
      this.ensureDirectoryExists(filePath);
      this.createBackup(filePath);
      
      const json = JSON.stringify(profile, null, 2);
      fs.writeFileSync(filePath, json, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to save player profile: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Load player profile from file
   * @param filePath Path to load file from
   * @returns Loaded PlayerProfile or new profile if not found
   */
  loadPlayerProfile(filePath: string): PlayerProfile {
    try {
      if (!fs.existsSync(filePath)) {
        return this.createNewProfile();
      }

      const content = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(content);
      
      SchemaValidator.validatePlayerProfile(data);
      
      return data;
    } catch (error) {
      console.warn(`Failed to load player profile: ${error instanceof Error ? error.message : String(error)}`);
      
      // Try backup
      const backupPath = `${filePath}.backup`;
      if (fs.existsSync(backupPath)) {
        try {
          console.log('Attempting to recover from backup...');
          const content = fs.readFileSync(backupPath, 'utf-8');
          const data = JSON.parse(content);
          SchemaValidator.validatePlayerProfile(data);
          return data;
        } catch (backupError) {
          console.warn(`Failed to recover from backup: ${backupError instanceof Error ? backupError.message : String(backupError)}`);
        }
      }
      
      console.log('Creating new player profile');
      return this.createNewProfile();
    }
  }

  private ensureDirectoryExists(filePath: string): void {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private createBackup(filePath: string): void {
    if (fs.existsSync(filePath)) {
      fs.copyFileSync(filePath, `${filePath}.backup`);
    }
  }

  private createNewProfile(): PlayerProfile {
    return {
      playerId: `player_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      unlockedUnderstandings: [],
      totalRuns: 0,
      victories: 0,
      defeats: 0
    };
  }
}
