import models from './addiction_models.json';

/**
 * Traverses a single serialized decision tree recursively.
 * @param {Object} node - The current node in the tree.
 * @param {Object} inputs - The input features map (e.g., { frequency_use: 5, ... }).
 * @returns {Array|number} The leaf value (class distribution array for classifier, float value for regressor).
 */
function evaluateTree(node, inputs) {
  // If the node has a feature key, it is an internal decision node
  if (node.feature !== undefined) {
    const value = inputs[node.feature];
    if (value <= node.threshold) {
      return evaluateTree(node.left, inputs);
    } else {
      return evaluateTree(node.right, inputs);
    }
  }
  // Otherwise, it's a leaf node containing the value
  return node.value;
}

/**
 * Runs inference on the Random Forest Classifier (severity level).
 * @param {Object} inputs - The feature dictionary.
 * @returns {Object} { severityClass: string, probabilities: number[] }
 */
export function predictSeverity(inputs) {
  const trees = models.classifier;
  const numClasses = models.classes.length;
  const totalVotes = new Array(numClasses).fill(0);
  
  // Sum votes from each tree
  trees.forEach(tree => {
    const vote = evaluateTree(tree, inputs);
    // vote is an array representing class counts, e.g. [12.0, 0.0, 1.0]
    for (let i = 0; i < numClasses; i++) {
      totalVotes[i] += vote[i];
    }
  });
  
  // Calculate probabilities
  const sumVotes = totalVotes.reduce((a, b) => a + b, 0);
  const probabilities = totalVotes.map(v => (sumVotes > 0 ? v / sumVotes : 0));
  
  // Get class with maximum probability
  let maxIdx = 0;
  let maxVal = -1;
  for (let i = 0; i < numClasses; i++) {
    if (probabilities[i] > maxVal) {
      maxVal = probabilities[i];
      maxIdx = i;
    }
  }
  
  return {
    severityIndex: maxIdx,
    severityClass: models.classes[maxIdx],
    probabilities: probabilities
  };
}

/**
 * Runs inference on the Random Forest Regressor (recovery time in weeks).
 * @param {Object} inputs - The feature dictionary.
 * @returns {number} The estimated recovery time in weeks.
 */
export function predictRecoveryTime(inputs) {
  const trees = models.regressor;
  let totalPrediction = 0;
  
  // Average predictions from each tree
  trees.forEach(tree => {
    const pred = evaluateTree(tree, inputs); // returns a float
    totalPrediction += pred;
  });
  
  const averagePrediction = totalPrediction / trees.length;
  // Round to nearest integer and ensure at least 1 week
  return Math.max(1, Math.round(averagePrediction));
}

/**
 * Maps frontend user responses to the input feature vector.
 * @param {Object} response - The response object from frontend form.
 * @returns {Object} Fully structured feature dictionary.
 */
export function prepareMLInputs(response) {
  const addictionMapping = {
    'Nicotine': 0,
    'Alcohol': 1,
    'Gaming': 2,
    'Screen Time': 3,
    'Caffeine': 4,
    'Sugar': 5
  };
  
  return {
    addiction_type: addictionMapping[response.addictionType] ?? 0,
    frequency_use: Number(response.frequencyUse),
    impact_sleep: Number(response.impactSleep),
    financial_cost: Number(response.financialCost),
    social_withdrawal: Number(response.socialWithdrawal),
    work_academic_impact: Number(response.workAcademicImpact),
    craving_intensity: Number(response.cravingIntensity),
    failed_quit_attempts: Number(response.failedQuitAttempts),
    tolerance_level: Number(response.toleranceLevel),
    withdrawal_symptoms: Number(response.withdrawalSymptoms)
  };
}
