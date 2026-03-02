/**
 * GameSystem Component
 * 
 * Main coordinator class that orchestrates all game systems together.
 * Manages game flow, victory/defeat conditions, and system integration.
 * 
 * Requirements: 5.1, 5.2, 6.1, 6.2, 6.3
 */

import { randomUUID } from 'crypto';
import {
  GameState,
  PlayerProfile,
  StrategyId,
  ChoiceId,
  Choice,
  Node
} from './types';
import { ResourceManager } from './ResourceManager';
import { NodeSystem } from './NodeSystem';
import { ActController } from './ActController';
import { StrategySystem } from './StrategySystem';
import { MetaProgressionSystem } from './MetaProgressionSystem';
import { GAME_CONFIG } from './config';

/**
 * GameSystem orchestrates all game components and manages game flow
 */
export class GameSystem {
  private resourceManager: ResourceManager | null = null;
  private nodeSystem: NodeSystem;
  private actController: ActController;
  private strategySystem: StrategySystem;
  private metaProgressionSystem: MetaProgressionSystem;
  private currentNodes: Node[] = [];

  /**
   * Creates a new GameSystem
   * @param nodesPath - Path to nodes data directory
   * @param strategiesPath - Path to strategies data directory
   * @param shadowsPath - Path to shadows data directory
   * @param understandingsPath - Path to understandings data directory
   * @param profilePath - Path to player profile file
   */
  constructor(
    nodesPath: string = GAME_CONFIG.paths.nodes,
    strategiesPath: string = GAME_CONFIG.paths.strategies,
    shadowsPath: string = GAME_CONFIG.paths.shadows,
    understandingsPath: string = GAME_CONFIG.paths.understandings,
    profilePath: string = GAME_CONFIG.paths.playerProfile
  ) {
    this.nodeSystem = new NodeSystem();
    this.actController = new ActController(nodesPath, shadowsPath);
    this.strategySystem = new StrategySystem(strategiesPath);
    this.metaProgressionSystem = new MetaProgressionSystem(understandingsPath, profilePath);
  }

  /**
   * Starts a new run with the selected strategy
   * 
   * Algorithm:
   * 1. Generate unique run ID
   * 2. Apply selected strategy
   * 3. Initialize game state with Act 1
   * 4. Apply understanding effects from player profile
   * 
   * @param strategyId - The strategy to use for this run
   * @param playerProfile - The player's profile with unlocked understandings
   * @returns Initialized game state
   */
  startNewRun(strategyId: StrategyId, playerProfile: PlayerProfile): GameState {
    // Step 1: Generate unique run ID
    const runId = randomUUID();

    // Step 2: Initialize game state
    const gameState: GameState = {
      runId,
      startTimestamp: Date.now(),
      selectedStrategy: strategyId,
      currentAct: 1,
      currentNodeIndex: 0,
      completedNodes: [],
      resources: {
        selfRelationship: GAME_CONFIG.resources.initialValue,
        worldRelationship: GAME_CONFIG.resources.initialValue,
        love: GAME_CONFIG.resources.initialValue,
        freedom: GAME_CONFIG.resources.initialValue,
        safety: GAME_CONFIG.resources.initialValue
      },
      activeShadows: [],
      unlockedUnderstandings: [...playerProfile.unlockedUnderstandings],
      choiceHistory: []
    };

    // Step 3: Apply selected strategy
    this.strategySystem.applyStrategy(strategyId, gameState);

    // Step 4: Initialize ResourceManager with strategy's initial resources
    this.resourceManager = new ResourceManager(gameState.resources);

    // Step 5: Apply understanding effects from player profile
    for (const understandingId of playerProfile.unlockedUnderstandings) {
      this.metaProgressionSystem.applyUnderstandingEffects(understandingId, gameState);
    }

    // Step 6: Generate nodes for Act 1
    this.currentNodes = this.actController.generateNodesForAct(1, gameState);

    return gameState;
  }

  /**
   * Gets the current node for the player
   * 
   * @param gameState - Current game state
   * @returns The current node or null if no nodes available
   */
  getCurrentNode(gameState: GameState): Node | null {
    if (this.currentNodes.length === 0) {
      return null;
    }

    if (gameState.currentNodeIndex >= this.currentNodes.length) {
      return null;
    }

    return this.currentNodes[gameState.currentNodeIndex];
  }

  /**
   * Gets available choices for the current node
   * @param gameState Current game state
   * @returns Array of available choices
   */
  getAvailableChoices(gameState: GameState): Choice[] {
    const node = this.getCurrentNode(gameState);
    if (!node) return [];
    
    return this.nodeSystem.getAvailableChoices(node, gameState);
  }

  /**
   * Selects a choice and applies it to the game state
   * 
   * Algorithm:
   * 1. Apply choice through NodeSystem
   * 2. Check defeat conditions (resource at zero)
   * 3. Advance node index
   * 4. Check if act is complete
   * 
   * @param choiceId - The ID of the choice to select
   * @param gameState - Current game state (modified in place)
   * @returns Status: 'continue', 'act_complete', or 'defeat'
   */
  selectChoice(choiceId: ChoiceId, gameState: GameState): 'continue' | 'act_complete' | 'defeat' {
    if (!this.resourceManager) {
      throw new Error('ResourceManager not initialized. Call startNewRun first.');
    }

    // Get current node
    const currentNode = this.getCurrentNode(gameState);
    if (!currentNode) {
      throw new Error('No current node available');
    }

    // Find the choice
    const choice = currentNode.choices.find(c => c.id === choiceId);
    if (!choice) {
      throw new Error(`Choice not found: ${choiceId}`);
    }

    // Step 1: Apply choice through NodeSystem
    this.nodeSystem.applyChoice(choice, gameState, this.resourceManager);

    // Step 2: Check defeat conditions (resource at zero)
    if (this.resourceManager.hasResourceAtZero()) {
      return 'defeat';
    }

    // Mark node as completed
    gameState.completedNodes.push(currentNode.id);

    // Step 3: Advance node index
    gameState.currentNodeIndex += 1;

    // Step 4: Check if act is complete
    if (gameState.currentNodeIndex >= this.currentNodes.length) {
      return 'act_complete';
    }

    return 'continue';
  }

  /**
   * Completes the current act and performs threshold check
   * 
   * Algorithm:
   * 1. Perform threshold check through ActController
   * 2. Check defeat conditions (3+ critical resources)
   * 3. Advance to next act or trigger victory
   * 
   * @param gameState - Current game state (modified in place)
   * @returns Status: 'continue', 'victory', or 'defeat'
   */
  completeAct(gameState: GameState): { status: 'continue' | 'victory' | 'defeat'; reason?: string } {
    if (!this.resourceManager) {
      throw new Error('ResourceManager not initialized. Call startNewRun first.');
    }

    // Step 1: Perform threshold check through ActController
    const thresholdResult = this.actController.performThresholdCheck(gameState);

    // Step 2: Check defeat conditions (3+ critical resources)
    if (thresholdResult.result === 'defeat') {
      return {
        status: 'defeat',
        reason: thresholdResult.reason
      };
    }

    // Step 3: Check if this was Act 5 (victory condition)
    if (gameState.currentAct === 5) {
      // Check victory conditions
      if (this.checkVictoryConditions(gameState)) {
        return { status: 'victory' };
      } else {
        return {
          status: 'defeat',
          reason: 'failed_victory_conditions'
        };
      }
    }

    // Step 4: Advance to next act
    this.actController.advanceToNextAct(gameState);

    // Step 5: Generate nodes for the new act
    this.currentNodes = this.actController.generateNodesForAct(gameState.currentAct, gameState);

    return { status: 'continue' };
  }

  /**
   * Checks if victory conditions are met
   * 
   * Victory conditions:
   * - Act 5 is complete
   * - All resources > 0
   * - Fewer than 3 resources are critical
   * 
   * @param gameState - Current game state
   * @returns true if victory conditions are met
   */
  checkVictoryConditions(gameState: GameState): boolean {
    // Check if Act 5 is complete (caller should ensure this)
    if (gameState.currentAct !== 5) {
      return false;
    }

    // Create a temporary ResourceManager with current game state resources
    // to check victory conditions
    const tempResourceManager = new ResourceManager(gameState.resources);

    // Check if all resources > 0
    if (tempResourceManager.hasResourceAtZero()) {
      return false;
    }

    // Check if fewer than 3 resources are critical
    const criticalCount = tempResourceManager.countCriticalResources();
    if (criticalCount >= 3) {
      return false;
    }

    return true;
  }

  /**
   * Triggers victory and unlocks understandings
   * 
   * @param gameState - Current game state
   * @param playerProfile - Player profile to update
   * @returns Array of newly unlocked understanding IDs
   */
  triggerVictory(gameState: GameState, playerProfile: PlayerProfile): string[] {
    // Unlock understandings through MetaProgressionSystem
    const newUnderstandings = this.metaProgressionSystem.unlockUnderstandings(
      gameState,
      playerProfile
    );

    // Update player profile statistics
    if (playerProfile.totalRuns !== undefined) {
      playerProfile.totalRuns += 1;
    }
    if (playerProfile.victories !== undefined) {
      playerProfile.victories += 1;
    }

    // Save player profile
    this.metaProgressionSystem.savePlayerProfile(playerProfile);

    return newUnderstandings;
  }

  /**
   * Triggers defeat
   * 
   * @param gameState - Current game state
   * @param playerProfile - Player profile to update
   * @param reason - Reason for defeat
   */
  triggerDefeat(gameState: GameState, playerProfile: PlayerProfile, reason: string): void {
    // Update player profile statistics
    if (playerProfile.totalRuns !== undefined) {
      playerProfile.totalRuns += 1;
    }
    if (playerProfile.defeats !== undefined) {
      playerProfile.defeats += 1;
    }

    // Save player profile
    this.metaProgressionSystem.savePlayerProfile(playerProfile);

    // Log defeat for debugging
    console.log(`Defeat triggered: ${reason}`);
    console.log(`Run ID: ${gameState.runId}`);
    console.log(`Act: ${gameState.currentAct}`);
    console.log(`Resources:`, gameState.resources);
  }

  /**
   * Gets the MetaProgressionSystem instance
   * @returns MetaProgressionSystem instance
   */
  getMetaProgressionSystem(): MetaProgressionSystem {
    return this.metaProgressionSystem;
  }

  /**
   * Gets the StrategySystem instance
   * @returns StrategySystem instance
   */
  getStrategySystem(): StrategySystem {
    return this.strategySystem;
  }

  /**
   * Gets the current ResourceManager instance
   * @returns ResourceManager instance or null if not initialized
   */
  getResourceManager(): ResourceManager | null {
    return this.resourceManager;
  }

  /**
   * Gets the current nodes for the act
   * @returns Array of current nodes
   */
  getCurrentNodes(): Node[] {
    return this.currentNodes;
  }
}
