import { GameSystem } from '../src/GameSystem';
import { PlayerProfile } from '../src/types';

async function main() {
  const gameSystem = new GameSystem();

  // Mock profile
  const profile: PlayerProfile = {
    playerId: 'test',
    unlockedUnderstandings: [],
    totalRuns: 0,
    victories: 0,
    defeats: 0
  };

  // Start run
  console.log("Starting run with strategy_balanced...");
  const gameState = gameSystem.startNewRun('strategy_balanced', profile);

  let steps = 0;
  while (true) {
    steps++;
    const node = gameSystem.getCurrentNode(gameState);
    
    if (!node) {
      console.log(`Act ${gameState.currentAct} completed.`);
      const result = gameSystem.completeAct(gameState);
      
      if (result.status !== 'continue') {
        console.log(`Run finished: ${result.status} ${result.reason || ''}`);
        break;
      }
      continue;
    }
    
    console.log(`Act ${gameState.currentAct}, Step ${steps}: Node ${node.id} - ${node.title}`);
    
    const choices = gameSystem.getAvailableChoices(gameState);
    if (choices.length === 0) {
      console.error("No choices available!");
      break;
    }
    
    // Pick first choice
    const choice = choices[0];
    console.log(`  Selected: ${choice.text}`);
    
    const choiceResult = gameSystem.selectChoice(choice.id, gameState);
    if (choiceResult === 'defeat') {
      console.log("Defeat by resource depletion.");
      break;
    }
  }
}

main().catch(console.error);
