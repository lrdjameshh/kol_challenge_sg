import { calculatePostPoints } from './points-calculator';

async function main() {
  console.log('Starting points recalculation for all posts...');
  try {
    await calculatePostPoints();
    console.log('Points calculation completed successfully!');
  } catch (error) {
    console.error('Error during points calculation:', error);
    process.exit(1);
  }
}

main();