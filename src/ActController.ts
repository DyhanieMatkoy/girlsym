/**
 * ActController Component
 * 
 * Manages act progression, node generation, and threshold checks.
 * Controls the flow through the 5 acts of the game.
 * 
 * Requirements: 2.1, 2.2, 2.3, 5.2, 5.3, 9.1, 9.2, 9.4, 9.5
 */

import * as fs from 'fs';
import * as path from 'path';
import { GAME_CONFIG } from './config';
import {
  Node,
  NodeId,
  GameState,
  Shadow
} from './types';
import { ConditionEvaluator } from './ConditionEvaluator';
import { ResourceManager } from './ResourceManager';
import { ShadowSystem } from './ShadowSystem';

/**
 * Result of a threshold check
 */
export interface ThresholdResult {
  result: 'continue' | 'defeat';
  reason?: string;
  appliedShadows?: Shadow[];
}

/**
 * ActController manages act progression and threshold checks
 */
export class ActController {
  private nodes: Map<NodeId, Node>;
  private conditionEvaluator: ConditionEvaluator;
  private shadowSystem: ShadowSystem;

  /**
   * Creates a new ActController
   * @param nodesPath - Path to the nodes data directory
   * @param shadowsPath - Path to the shadows data directory
   */
  constructor(
    nodesPath: string = GAME_CONFIG.paths.nodes,
    shadowsPath: string = GAME_CONFIG.paths.shadows
  ) {
    this.nodes = new Map();
    this.conditionEvaluator = new ConditionEvaluator();
    this.shadowSystem = new ShadowSystem(shadowsPath);
    this.loadNodes(nodesPath);
  }

  /**
   * Loads node data from JSON files in the specified directory
   * @param nodesPath - Path to the nodes directory
   */
  private loadNodes(nodesPath: string): void {
    if (!fs.existsSync(nodesPath)) {
      console.warn(`Nodes directory not found: ${nodesPath}, creating empty node pool`);
      return;
    }

    // Load nodes from all act subdirectories
    const actDirs = fs.readdirSync(nodesPath).filter(dir => {
      const fullPath = path.join(nodesPath, dir);
      return fs.statSync(fullPath).isDirectory();
    });

    for (const actDir of actDirs) {
      const actPath = path.join(nodesPath, actDir);
      const files = fs.readdirSync(actPath);
      const jsonFiles = files.filter(file => file.endsWith('.json'));

      for (const file of jsonFiles) {
        const filePath = path.join(actPath, file);
        try {
          const fileContent = fs.readFileSync(filePath, 'utf-8');
          const node = JSON.parse(fileContent) as Node;
          
          // Basic validation
          this.validateNode(node);
          
          this.nodes.set(node.id, node);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          throw new Error(`Failed to load node from ${file}: ${errorMessage}`);
        }
      }
    }
  }

  /**
   * Validates a node object
   * @param node - The node to validate
   * @throws Error if node is invalid
   */
  private validateNode(node: Node): void {
    if (!node.id) {
      throw new Error('Node missing required field: id');
    }
    if (!node.title) {
      throw new Error(`Node ${node.id} missing required field: title`);
    }
    if (!Array.isArray(node.choices)) {
      throw new Error(`Node ${node.id} missing required field: choices`);
    }
    if (!Array.isArray(node.validActs)) {
      throw new Error(`Node ${node.id} missing required field: validActs`);
    }
  }

  /**
   * Generates nodes for a specific act
   * 
   * Algorithm:
   * 1. Filter node pool by validActs (contains current act)
   * 2. Filter by availabilityConditions using ConditionEvaluator
   * 3. Filter by strategyExclusive (must match if specified)
   * 4. Randomly select 6-8 nodes without repetition
   * 
   * @param actNumber - The act number (1-5)
   * @param gameState - Current game state
   * @returns Array of 6-8 nodes for the act
   */
  generateNodesForAct(actNumber: number, gameState: GameState): Node[] {
    // Step 1: Filter by validActs
    let availableNodes = Array.from(this.nodes.values()).filter(node =>
      node.validActs.includes(actNumber)
    );

    // Step 2: Filter by availabilityConditions
    availableNodes = availableNodes.filter(node => {
      // If node has no conditions, it's always available
      if (!node.availabilityConditions || node.availabilityConditions.length === 0) {
        return true;
      }
      
      // All conditions must be met
      return node.availabilityConditions.every(condition =>
        this.conditionEvaluator.evaluateCondition(condition, gameState)
      );
    });

    // Step 3: Filter by strategyExclusive
    availableNodes = availableNodes.filter(node => {
      // If node has no strategy restriction, it's available
      if (!node.strategyExclusive) {
        return true;
      }
      
      // Node must match the current strategy
      return node.strategyExclusive === gameState.selectedStrategy;
    });

    // Step 4: Randomly select nodes without repetition
    const { min, max } = GAME_CONFIG.acts.nodesPerAct;
    const nodeCount = Math.floor(Math.random() * (max - min + 1)) + min;
    const selectedNodes: Node[] = [];
    const availableNodesCopy = [...availableNodes];

    // Ensure we don't try to select more nodes than available
    const actualNodeCount = Math.min(nodeCount, availableNodesCopy.length);
    
    // If we have fewer than min nodes available, return what we have
    if (availableNodesCopy.length < min) {
      return availableNodesCopy;
    }

    // Shuffle and select
    for (let i = 0; i < actualNodeCount; i++) {
      const randomIndex = Math.floor(Math.random() * availableNodesCopy.length);
      selectedNodes.push(availableNodesCopy[randomIndex]);
      availableNodesCopy.splice(randomIndex, 1);
    }

    return selectedNodes;
  }

  /**
   * Performs a threshold check between acts
   * 
   * Algorithm:
   * 1. Count critical resources (≤ 20)
   * 2. Check defeat condition (3+ critical resources)
   * 3. Analyze imbalances using ShadowSystem
   * 4. Apply shadow effects
   * 5. Advance to next act if not defeated
   * 
   * @param gameState - Current game state
   * @returns Result of the threshold check
   */
  performThresholdCheck(gameState: GameState): ThresholdResult {
    // Step 1: Count critical resources
    const resourceManager = new ResourceManager(gameState.resources);
    const criticalCount = resourceManager.countCriticalResources();

    // Step 2: Check defeat condition (3+ critical resources)
    if (criticalCount >= 3) {
      return {
        result: 'defeat',
        reason: 'too_many_critical_resources'
      };
    }

    // Step 3: Analyze imbalances using ShadowSystem
    const imbalances = this.shadowSystem.analyzeResourceImbalances(gameState.resources);

    // Step 4: Determine and apply shadow effects
    const newShadows = this.shadowSystem.determineShadows(
      imbalances,
      gameState.selectedStrategy
    );

    // Add new shadows to game state (avoiding duplicates)
    for (const shadow of newShadows) {
      const alreadyActive = gameState.activeShadows.some(s => s.id === shadow.id);
      if (!alreadyActive) {
        gameState.activeShadows.push(shadow);
      }
    }

    // Step 5: Return continue result with applied shadows
    return {
      result: 'continue',
      appliedShadows: newShadows
    };
  }

  /**
   * Advances to the next act
   * 
   * @param gameState - Current game state
   */
  advanceToNextAct(gameState: GameState): void {
    gameState.currentAct += 1;
    gameState.currentNodeIndex = 0;
    // Note: completedNodes is not reset - it tracks all nodes completed in the run
  }

  /**
   * Gets a node by ID
   * @param id - The node ID
   * @returns The node object or undefined if not found
   */
  getNode(id: NodeId): Node | undefined {
    return this.nodes.get(id);
  }

  /**
   * Gets all loaded nodes
   * @returns Array of all nodes
   */
  getAllNodes(): Node[] {
    return Array.from(this.nodes.values());
  }
}
