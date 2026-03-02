/**
 * StrategySystem Component
 * 
 * Manages strategy-archetypes that define starting conditions and unique content.
 * Handles strategy loading, selection, and application to game state.
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */

import * as fs from 'fs';
import * as path from 'path';
import { GAME_CONFIG } from './config';
import { Strategy, StrategyId, GameState } from './types';

/**
 * StrategySystem handles all strategy-related operations
 */
export class StrategySystem {
  private strategies: Map<StrategyId, Strategy>;

  /**
   * Creates a new StrategySystem
   * @param strategiesPath - Path to the strategies data directory
   */
  constructor(strategiesPath: string = GAME_CONFIG.paths.strategies) {
    this.strategies = new Map();
    this.loadStrategies(strategiesPath);
  }

  /**
   * Loads strategy data from JSON files in the specified directory
   * @param strategiesPath - Path to the strategies directory
   */
  private loadStrategies(strategiesPath: string): void {
    if (!fs.existsSync(strategiesPath)) {
      throw new Error(`Strategies directory not found: ${strategiesPath}`);
    }

    const files = fs.readdirSync(strategiesPath);
    const jsonFiles = files.filter(file => file.endsWith('.json'));

    if (jsonFiles.length === 0) {
      console.warn(`No strategy files found in ${strategiesPath}`);
      return;
    }

    for (const file of jsonFiles) {
      const filePath = path.join(strategiesPath, file);
      try {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const strategy = JSON.parse(fileContent) as Strategy;
        
        // Basic validation
        this.validateStrategy(strategy);
        
        this.strategies.set(strategy.id, strategy);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to load strategy from ${file}: ${errorMessage}`);
      }
    }
  }

  /**
   * Validates a strategy object
   * @param strategy - The strategy to validate
   * @throws Error if strategy is invalid
   */
  private validateStrategy(strategy: Strategy): void {
    if (!strategy.id) {
      throw new Error('Strategy missing required field: id');
    }
    if (!strategy.name) {
      throw new Error(`Strategy ${strategy.id} missing required field: name`);
    }
    if (!strategy.initialResources) {
      throw new Error(`Strategy ${strategy.id} missing required field: initialResources`);
    }

    // Validate initial resource values are within bounds
    const resources = strategy.initialResources;
    const resourceKeys = ['selfRelationship', 'worldRelationship', 'love', 'freedom', 'safety'] as const;
    const { min, max } = GAME_CONFIG.resources.bounds;
    
    for (const key of resourceKeys) {
      const value = resources[key];
      if (typeof value !== 'number' || value < min || value > max) {
        throw new Error(
          `Strategy ${strategy.id} has invalid initial resource value for ${key}: ${value} (must be ${min}-${max})`
        );
      }
    }

    // Ensure arrays exist (can be empty)
    if (!Array.isArray(strategy.uniqueNodes)) {
      strategy.uniqueNodes = [];
    }
    if (!Array.isArray(strategy.associatedShadows)) {
      strategy.associatedShadows = [];
    }
  }

  /**
   * Gets a strategy by ID
   * @param id - The strategy ID
   * @returns The strategy object
   * @throws Error if strategy not found
   */
  getStrategy(id: StrategyId): Strategy {
    const strategy = this.strategies.get(id);
    if (!strategy) {
      throw new Error(`Strategy not found: ${id}`);
    }
    return strategy;
  }

  /**
   * Gets all loaded strategies
   * @returns Map of all strategies
   */
  getAllStrategies(): Map<StrategyId, Strategy> {
    return this.strategies;
  }

  /**
   * Applies a strategy to the game state
   * Sets initial resources, links unique nodes, and links associated shadows
   * 
   * @param strategyId - The ID of the strategy to apply
   * @param gameState - The game state to modify
   * @throws Error if strategy not found
   */
  applyStrategy(strategyId: StrategyId, gameState: GameState): void {
    const strategy = this.getStrategy(strategyId);

    // Set initial resources from strategy configuration
    gameState.resources = { ...strategy.initialResources };

    // Link unique nodes to game state (stored for later filtering)
    // Note: The actual node filtering happens in ActController/NodeSystem
    // We just record which strategy is selected
    gameState.selectedStrategy = strategyId;

    // Link associated shadows to game state
    // Note: Shadows are activated during threshold checks based on the strategy
    // The strategy's associatedShadows are used by ShadowSystem to determine
    // which shadows can be activated
  }
}
