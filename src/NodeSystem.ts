/**
 * NodeSystem Component
 * 
 * Manages node events and choice selection.
 * Handles choice availability filtering, consequence application, and narrative branching.
 * 
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1
 */

import { Node, Choice, GameState, ChoiceRecord } from './types';
import { ConditionEvaluator } from './ConditionEvaluator';
import { ResourceManager } from './ResourceManager';

/**
 * NodeSystem handles node presentation and choice application
 */
export class NodeSystem {
  private conditionEvaluator: ConditionEvaluator;

  constructor() {
    this.conditionEvaluator = new ConditionEvaluator();
  }

  /**
   * Gets available choices for a node based on current game state
   * Filters by availability conditions and understanding requirements
   * Ensures at least one choice is always available (emergency fallback)
   * 
   * @param node - The node to get choices from
   * @param gameState - The current game state
   * @returns Array of available choices (minimum 1)
   * 
   * Validates: Requirements 3.1, 3.3, 3.5
   */
  getAvailableChoices(node: Node, gameState: GameState): Choice[] {
    const availableChoices = node.choices.filter(choice => {
      // Check availability conditions
      const conditionsMet = choice.availabilityConditions.every(condition =>
        this.conditionEvaluator.evaluateCondition(condition, gameState)
      );

      if (!conditionsMet) {
        return false;
      }

      // Check understanding requirements
      const understandingsMet = choice.requiresUnderstandings.every(
        understandingId => gameState.unlockedUnderstandings.includes(understandingId)
      );

      return understandingsMet;
    });

    // Emergency fallback: if no choices available, return the first choice
    // This should never happen if data is correct, but prevents game from breaking
    if (availableChoices.length === 0) {
      console.warn(
        `No available choices for node ${node.id}. Using emergency fallback.`
      );
      return [node.choices[0]];
    }

    return availableChoices;
  }

  /**
   * Applies a choice to the game state
   * - Applies base consequences to resources
   * - Records choice in history
   * - Unlocks narrative branches
   * - Checks immediate defeat condition (resource at zero)
   * 
   * @param choice - The choice to apply
   * @param gameState - The current game state (modified in place)
   * @param resourceManager - The resource manager to apply modifications
   * 
   * Validates: Requirements 3.2, 3.4, 5.1
   */
  applyChoice(
    choice: Choice,
    gameState: GameState,
    resourceManager: ResourceManager
  ): void {
    // Record resources before modification
    const resourcesBefore = { ...resourceManager.getResources() };

    // Apply base consequences to ResourceManager
    for (const consequence of choice.consequences) {
      resourceManager.applyModification(consequence);
    }

    // Get resources after modification
    const resourcesAfter = { ...resourceManager.getResources() };

    // Record choice in history
    const choiceRecord: ChoiceRecord = {
      choiceId: choice.id,
      timestamp: Date.now(),
      resourcesBefore,
      resourcesAfter
    };
    gameState.choiceHistory.push(choiceRecord);

    // Unlock narrative branches (mark nodes available)
    // Note: In this implementation, unlocked nodes are tracked implicitly through choice history
    // The actual filtering happens in ActController when generating nodes for acts
    // Nodes check their own unlock conditions via the choice history in their availabilityConditions

    // Update game state resources to match resource manager
    gameState.resources = resourcesAfter;

    // Check immediate defeat condition (resource at zero)
    if (resourceManager.hasResourceAtZero()) {
      // Note: The actual defeat handling is done by GameSystem
      // This method just applies the choice and updates state
      // The caller (GameSystem) will check for defeat conditions
    }
  }
}
