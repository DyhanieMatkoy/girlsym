import { GameSystem } from './GameSystem';
import { CLI } from './CLI';

async function main() {
  const cli = new CLI();
  const gameSystem = new GameSystem();
  
  cli.displayWelcome();
  
  try {
    // Load strategies
    const strategies = Array.from(gameSystem.getStrategySystem().getAllStrategies().values());
    const strategyOptions = strategies.map(s => ({
      id: s.id,
      name: s.name,
      description: s.description
    }));
    
    // Select strategy
    const strategyId = await cli.promptStrategySelection(strategyOptions);
    
    // Start game
    const playerProfile = gameSystem.getMetaProgressionSystem().loadPlayerProfile();
    const gameState = gameSystem.startNewRun(strategyId, playerProfile);
    
    let isRunning = true;
    while (isRunning) {
      const currentNode = gameSystem.getCurrentNode(gameState);
      
      if (!currentNode) {
        // Act complete or error?
        // Check if act is complete
        const result = gameSystem.completeAct(gameState);
        
        if (result.status === 'defeat') {
          cli.displayDefeat(gameState, result.reason || 'Unknown');
          isRunning = false;
        } else if (result.status === 'victory') {
          const understandings = gameSystem.triggerVictory(gameState, playerProfile);
          cli.displayVictory(gameState, understandings);
          isRunning = false;
        } else {
          // Continue to next act
          cli.displayActTransition(gameState.currentAct);
          continue;
        }
      } else {
        // Display node
        cli.displayNode(currentNode);
        cli.displayResources(gameState.resources);
        cli.displayShadows(gameState.activeShadows);
        
        // Get choices
        const choices = gameSystem.getAvailableChoices(gameState);
        if (choices.length === 0) {
          console.error("No choices available! This should be handled by fallback logic.");
          // Emergency exit or fallback
          isRunning = false; 
          break;
        }
        
        cli.displayChoices(choices);
        
        // Prompt choice
        const choiceId = await cli.promptChoiceSelection(choices);
        
        // Apply choice
        const result = gameSystem.selectChoice(choiceId, gameState);
        
        if (result === 'defeat') {
           cli.displayDefeat(gameState, "Resource depleted to zero.");
           isRunning = false;
        } else if (result === 'act_complete') {
           // Loop will handle completeAct in next iteration
           // If act is complete, currentNode will be null next loop
        }
      }
    }
  } catch (error) {
    console.error("An unexpected error occurred:", error);
  } finally {
    cli.close();
  }
}

main().catch(console.error);
