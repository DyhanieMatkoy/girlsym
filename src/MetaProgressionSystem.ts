/**
 * MetaProgressionSystem Component
 * 
 * Manages meta progression through "Understandings" that persist across runs.
 * Handles understanding unlocking, persistence, and effect application.
 * 
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6
 */

import * as fs from 'fs';
import * as path from 'path';
import { GAME_CONFIG } from './config';
import { 
  Understanding, 
  UnderstandingId, 
  GameState, 
  PlayerProfile,
  UnlockCondition,
  UnderstandingEffect,
  UnlockChoices,
  MitigateShadow,
  ExpandNodePool
} from './types';

import { SaveSystem } from './SaveSystem';

/**
 * MetaProgressionSystem handles understanding unlocking and persistence
 */
export class MetaProgressionSystem {
  private understandings: Map<UnderstandingId, Understanding>;
  private profilePath: string;
  private saveSystem: SaveSystem;

  /**
   * Creates a new MetaProgressionSystem
   * @param understandingsPath - Path to the understandings data directory
   * @param profilePath - Path to the player profile file
   */
  constructor(
    understandingsPath: string = GAME_CONFIG.paths.understandings,
    profilePath: string = GAME_CONFIG.paths.playerProfile
  ) {
    this.understandings = new Map();
    this.profilePath = profilePath;
    this.saveSystem = new SaveSystem();
    this.loadUnderstandings(understandingsPath);
  }

  /**
   * Loads understanding data from JSON files in the specified directory
   * @param understandingsPath - Path to the understandings directory
   */
  private loadUnderstandings(understandingsPath: string): void {
    if (!fs.existsSync(understandingsPath)) {
      console.warn(`Understandings directory not found: ${understandingsPath}, creating empty meta progression system`);
      return;
    }

    const files = fs.readdirSync(understandingsPath);
    const jsonFiles = files.filter(file => file.endsWith('.json'));

    if (jsonFiles.length === 0) {
      console.warn(`No understanding files found in ${understandingsPath}`);
      return;
    }

    for (const file of jsonFiles) {
      const filePath = path.join(understandingsPath, file);
      try {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const understanding = JSON.parse(fileContent) as Understanding;
        
        // Basic validation
        this.validateUnderstanding(understanding);
        
        this.understandings.set(understanding.id, understanding);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to load understanding from ${file}: ${errorMessage}`);
      }
    }
  }

  /**
   * Validates an understanding object
   * @param understanding - The understanding to validate
   * @throws Error if understanding is invalid
   */
  private validateUnderstanding(understanding: Understanding): void {
    if (!understanding.id) {
      throw new Error('Understanding missing required field: id');
    }
    if (!understanding.name) {
      throw new Error(`Understanding ${understanding.id} missing required field: name`);
    }
    if (!Array.isArray(understanding.unlockConditions)) {
      throw new Error(`Understanding ${understanding.id} missing required field: unlockConditions`);
    }
    if (!Array.isArray(understanding.effects)) {
      throw new Error(`Understanding ${understanding.id} missing required field: effects`);
    }
  }

  /**
   * Unlocks understandings based on game state and updates player profile
   * 
   * Algorithm:
   * 1. Iterate through all understandings
   * 2. Skip already unlocked understandings
   * 3. Check unlock conditions for each understanding
   * 4. Add newly unlocked understandings to player profile
   * 5. Return list of newly unlocked understandings
   * 
   * @param gameState - Current game state (typically at victory)
   * @param playerProfile - Player profile to update
   * @returns Array of newly unlocked understanding IDs
   */
  unlockUnderstandings(gameState: GameState, playerProfile: PlayerProfile): UnderstandingId[] {
    const newUnderstandings: UnderstandingId[] = [];
    
    for (const understanding of this.understandings.values()) {
      // Skip if already unlocked
      if (playerProfile.unlockedUnderstandings.includes(understanding.id)) {
        continue;
      }
      
      // Check unlock conditions
      if (this.meetsUnlockConditions(understanding.unlockConditions, gameState)) {
        newUnderstandings.push(understanding.id);
        playerProfile.unlockedUnderstandings.push(understanding.id);
      }
    }
    
    return newUnderstandings;
  }

  /**
   * Checks if unlock conditions are met
   * 
   * @param unlockConditions - Conditions to check
   * @param gameState - Current game state
   * @returns true if all conditions are met
   */
  private meetsUnlockConditions(
    unlockConditions: UnlockCondition[],
    gameState: GameState
  ): boolean {
    // All conditions must be met (AND logic)
    return unlockConditions.every(condition => 
      this.meetsUnlockCondition(condition, gameState)
    );
  }

  /**
   * Checks if a single unlock condition is met
   * 
   * @param condition - Condition to check
   * @param gameState - Current game state
   * @returns true if the condition is met
   */
  private meetsUnlockCondition(
    condition: UnlockCondition,
    gameState: GameState
  ): boolean {
    switch (condition.type) {
      case 'victory':
        // Victory condition is met if we're checking at the end of Act 5
        // The caller should only call this after victory is confirmed
        return gameState.currentAct === 5;
      
      case 'specific_ending':
        // Check if specific choices were made or specific state was reached
        // Details should contain choiceIds or other criteria
        if (condition.details.choiceIds && Array.isArray(condition.details.choiceIds)) {
          const requiredChoices = condition.details.choiceIds as string[];
          return requiredChoices.every(choiceId =>
            gameState.choiceHistory.some(record => record.choiceId === choiceId)
          );
        }
        return false;
      
      case 'resource_threshold':
        // Check if resources meet specific thresholds
        // Details should contain resource name and threshold value
        if (condition.details.resource && typeof condition.details.threshold === 'number') {
          const resource = condition.details.resource as keyof typeof gameState.resources;
          const threshold = condition.details.threshold;
          const operator = (condition.details.operator || 'gte') as string;
          
          const value = gameState.resources[resource];
          switch (operator) {
            case 'gt': return value > threshold;
            case 'lt': return value < threshold;
            case 'gte': return value >= threshold;
            case 'lte': return value <= threshold;
            case 'eq': return value === threshold;
            default: return false;
          }
        }
        return false;
      
      default:
        return false;
    }
  }

  /**
   * Applies understanding effects to the game state
   * 
   * This method modifies:
   * - Available choices (UnlockChoices)
   * - Shadow strength (MitigateShadow)
   * - Node pool (ExpandNodePool)
   * 
   * Note: This should be called at the start of a new run to apply
   * all unlocked understandings from the player profile
   * 
   * @param understandingId - The understanding to apply
   * @param gameState - Current game state to modify
   */
  applyUnderstandingEffects(understandingId: UnderstandingId, gameState: GameState): void {
    const understanding = this.understandings.get(understandingId);
    if (!understanding) {
      console.warn(`Understanding not found: ${understandingId}`);
      return;
    }

    for (const effect of understanding.effects) {
      this.applyEffect(effect, gameState);
    }
  }

  /**
   * Applies a single understanding effect
   * 
   * @param effect - The effect to apply
   * @param gameState - Current game state to modify
   */
  private applyEffect(effect: UnderstandingEffect, gameState: GameState): void {
    switch (effect.type) {
      case 'unlock_choices':
        this.applyUnlockChoices(effect, gameState);
        break;
      case 'mitigate_shadow':
        this.applyMitigateShadow(effect, gameState);
        break;
      case 'expand_pool':
        this.applyExpandNodePool(effect, gameState);
        break;
    }
  }

  /**
   * Applies UnlockChoices effect
   * Makes specified choices available in relevant nodes
   * 
   * Note: The actual choice availability is checked by NodeSystem
   * We just record the understanding in the game state
   * 
   * @param effect - The unlock choices effect
   * @param gameState - Current game state
   */
  private applyUnlockChoices(_effect: UnlockChoices, _gameState: GameState): void {
    // The understanding is already in gameState.unlockedUnderstandings
    // NodeSystem will check choice.requiresUnderstandings when filtering choices
    // No additional state modification needed here
  }

  /**
   * Applies MitigateShadow effect
   * Reduces the strength of specified shadow effects
   * 
   * Note: The actual mitigation is applied by ShadowSystem
   * We modify the shadow's effects based on the mitigation factor
   * 
   * @param effect - The mitigate shadow effect
   * @param gameState - Current game state
   */
  private applyMitigateShadow(effect: MitigateShadow, gameState: GameState): void {
    // Find the shadow in active shadows and reduce its effect strength
    for (const shadow of gameState.activeShadows) {
      if (shadow.id === effect.shadowId) {
        // Reduce shadow effect strength by mitigation factor
        for (const shadowEffect of shadow.effects) {
          if (shadowEffect.type === 'modify_consequences') {
            // Reduce the magnitude of additional consequences
            for (const consequence of shadowEffect.additionalConsequences) {
              consequence.delta = Math.floor(consequence.delta * (1 - effect.mitigationFactor));
            }
          } else if (shadowEffect.type === 'add_risk') {
            // Reduce the consequence multiplier
            shadowEffect.consequenceMultiplier = 
              1 + (shadowEffect.consequenceMultiplier - 1) * (1 - effect.mitigationFactor);
          }
        }
      }
    }
  }

  /**
   * Applies ExpandNodePool effect
   * Adds additional nodes to the available node pool
   * 
   * Note: The actual node filtering happens in ActController
   * We just record the understanding in the game state
   * 
   * @param effect - The expand node pool effect
   * @param gameState - Current game state
   */
  private applyExpandNodePool(_effect: ExpandNodePool, _gameState: GameState): void {
    // The understanding is already in gameState.unlockedUnderstandings
    // ActController/NodeSystem will check for unlocked understandings
    // when determining available nodes
    // No additional state modification needed here
  }

  /**
   * Saves player profile to disk
   * 
   * @param profile - Player profile to save
   */
  savePlayerProfile(profile: PlayerProfile): void {
    this.saveSystem.savePlayerProfile(profile, this.profilePath);
  }

  /**
   * Loads player profile from disk
   * Creates a new profile if none exists
   * 
   * @returns Player profile
   */
  loadPlayerProfile(): PlayerProfile {
    return this.saveSystem.loadPlayerProfile(this.profilePath);
  }

  /**
   * Gets an understanding by ID
   * @param id - The understanding ID
   * @returns The understanding object or undefined if not found
   */
  getUnderstanding(id: UnderstandingId): Understanding | undefined {
    return this.understandings.get(id);
  }

  /**
   * Gets all loaded understandings
   * @returns Array of all understandings
   */
  getAllUnderstandings(): Understanding[] {
    return Array.from(this.understandings.values());
  }
}
