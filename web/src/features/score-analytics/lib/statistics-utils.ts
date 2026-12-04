/**
 * Statistical calculation utilities for score comparison analytics
 * Provides functions for calculating Cohen's Kappa, F1 Score, Overall Agreement,
 * and interpretation functions for various statistical metrics.
 */

// ============================================================================
// Type Definitions
// ============================================================================

export interface ConfusionMatrixRow {
  rowCategory: string;
  colCategory: string;
  count: number;
}

export interface InterpretationResult {
  strength: string;
  color: string;
  description: string;
}

// ============================================================================
// Categorical Statistics Calculations
// ============================================================================

/**
 * Calculate Cohen's Kappa for inter-rater agreement
 * Cohen's Kappa measures agreement between two raters while accounting for
 * chance agreement. Range: [-1, 1] where 1 = perfect agreement.
 *
 * Formula: κ = (Po - Pe) / (1 - Pe)
 * Where Po = observed agreement, Pe = expected agreement by chance
 *
 * @param confusionMatrix - Array of confusion matrix cells
 * @returns Cohen's Kappa coefficient or null if calculation not possible
 */
export function calculateCohensKappa(
  confusionMatrix: ConfusionMatrixRow[],
): number | null {
  if (!confusionMatrix || confusionMatrix.length === 0) {
    return null;
  }

  // Calculate total count
  const total = confusionMatrix.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) {
    return null;
  }

  // Build set of all categories
  const categories = Array.from(
    new Set([
      ...confusionMatrix.map((r) => r.rowCategory),
      ...confusionMatrix.map((r) => r.colCategory),
    ]),
  ).sort();

  // Calculate observed agreement (Po)
  const observedAgreement =
    confusionMatrix
      .filter((r) => r.rowCategory === r.colCategory)
      .reduce((sum, r) => sum + r.count, 0) / total;

  // Calculate marginal totals for expected agreement
  const score1Totals: Record<string, number> = {};
  const score2Totals: Record<string, number> = {};

  confusionMatrix.forEach((r) => {
    score1Totals[r.rowCategory] = (score1Totals[r.rowCategory] || 0) + r.count;
    score2Totals[r.colCategory] = (score2Totals[r.colCategory] || 0) + r.count;
  });

  // Calculate expected agreement (Pe)
  const expectedAgreement = categories.reduce((sum, cat) => {
    const p1 = (score1Totals[cat] || 0) / total;
    const p2 = (score2Totals[cat] || 0) / total;
    return sum + p1 * p2;
  }, 0);

  // Calculate Kappa
  const denominator = 1 - expectedAgreement;
  if (Math.abs(denominator) < 1e-10) {
    // Perfect expected agreement - return 1 if observed is also perfect
    return observedAgreement === 1 ? 1 : null;
  }

  const kappa = (observedAgreement - expectedAgreement) / denominator;

  // Round to 3 decimal places
  return Math.round(kappa * 1000) / 1000;
}

/**
 * Calculate weighted F1 score for multi-class classification
 * F1 is the harmonic mean of precision and recall, weighted by support.
 * Range: [0, 1] where 1 = perfect classification.
 *
 * @param confusionMatrix - Array of confusion matrix cells
 * @returns Weighted F1 score or null if calculation not possible
 */
export function calculateWeightedF1Score(
  confusionMatrix: ConfusionMatrixRow[],
): number | null {
  if (!confusionMatrix || confusionMatrix.length === 0) {
    return null;
  }

  const total = confusionMatrix.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) {
    return null;
  }

  // Get all unique categories
  const categories = Array.from(
    new Set(confusionMatrix.flatMap((r) => [r.rowCategory, r.colCategory])),
  ).sort();

  // Calculate F1 score for each category
  const f1Scores = categories.map((cat) => {
    // True Positives: both scores match this category
    const tp =
      confusionMatrix.find(
        (r) => r.rowCategory === cat && r.colCategory === cat,
      )?.count || 0;

    // False Positives: score2 is this category but score1 is not
    const fp = confusionMatrix
      .filter((r) => r.colCategory === cat && r.rowCategory !== cat)
      .reduce((sum, r) => sum + r.count, 0);

    // False Negatives: score1 is this category but score2 is not
    const fn = confusionMatrix
      .filter((r) => r.rowCategory === cat && r.colCategory !== cat)
      .reduce((sum, r) => sum + r.count, 0);

    // Calculate precision and recall
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;

    // Calculate F1 score
    const f1 =
      precision + recall > 0
        ? (2 * precision * recall) / (precision + recall)
        : 0;

    // Support is the number of actual instances of this category
    const support = tp + fn;

    return { f1, support };
  });

  // Calculate weighted average F1 score
  const weightedF1 =
    f1Scores.reduce((sum, { f1, support }) => sum + f1 * support, 0) / total;

  // Round to 3 decimal places
  return Math.round(weightedF1 * 1000) / 1000;
}

/**
 * Calculate overall agreement (simple accuracy)
 * This is the percentage of cases where both scores agree.
 * Range: [0, 1] where 1 = 100% agreement.
 *
 * @param confusionMatrix - Array of confusion matrix cells
 * @returns Overall agreement percentage or null if calculation not possible
 */
export function calculateOverallAgreement(
  confusionMatrix: ConfusionMatrixRow[],
): number | null {
  if (!confusionMatrix || confusionMatrix.length === 0) {
    return null;
  }

  const total = confusionMatrix.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) {
    return null;
  }

  // Sum diagonal (matching categories)
  const matching = confusionMatrix
    .filter((r) => r.rowCategory === r.colCategory)
    .reduce((sum, r) => sum + r.count, 0);

  const agreement = matching / total;

  // Round to 3 decimal places
  return Math.round(agreement * 1000) / 1000;
}

// ============================================================================
// Interpretation Functions
// ============================================================================

/**
 * Interpret Pearson correlation coefficient
 * Reference: Cohen, J. (1988). Statistical power analysis for the behavioral sciences.
 *
 * @param r - Pearson correlation coefficient
 * @returns Interpretation with strength, color, and description
 */
export function interpretPearsonCorrelation(
  r: number | null,
): InterpretationResult {
  if (r === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  const abs = Math.abs(r);
  const direction = (() => {
    if (r > 0) {
      return "양의";
    }
    if (r < 0) {
      return "음의";
    }
    return "없는";
  })();

  if (abs >= 0.9) {
    return {
      strength: "매우 강함",
      color: "green",
      description: `매우 강한 ${direction} 직선 상관`,
    };
  }
  if (abs >= 0.7) {
    return {
      strength: "강함",
      color: "blue",
      description: `강한 ${direction} 직선 상관`,
    };
  }
  if (abs >= 0.5) {
    return {
      strength: "보통",
      color: "yellow",
      description: `보통의 ${direction} 직선 상관`,
    };
  }
  if (abs >= 0.3) {
    return {
      strength: "약함",
      color: "orange",
      description: `약한 ${direction} 직선 상관`,
    };
  }
  return {
    strength: "매우 약함",
    color: "red",
    description: `직선 상관이 매우 약하거나 없음`,
  };
}

/**
 * Interpret Spearman rank correlation coefficient
 * Similar interpretation to Pearson but for monotonic relationships
 *
 * @param rho - Spearman's rho coefficient
 * @returns Interpretation with strength, color, and description
 */
export function interpretSpearmanCorrelation(
  rho: number | null,
): InterpretationResult {
  if (rho === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  const abs = Math.abs(rho);
  const direction = (() => {
    if (rho > 0) {
      return "양의";
    }
    if (rho < 0) {
      return "음의";
    }
    return "없는";
  })();

  if (abs >= 0.9) {
    return {
      strength: "매우 강함",
      color: "green",
      description: `매우 강한 ${direction} 단조 관계`,
    };
  }
  if (abs >= 0.7) {
    return {
      strength: "강함",
      color: "blue",
      description: `강한 ${direction} 단조 관계`,
    };
  }
  if (abs >= 0.5) {
    return {
      strength: "보통",
      color: "yellow",
      description: `보통의 ${direction} 단조 관계`,
    };
  }
  if (abs >= 0.3) {
    return {
      strength: "약함",
      color: "orange",
      description: `약한 ${direction} 단조 관계`,
    };
  }
  return {
    strength: "매우 약함",
    color: "red",
    description: `단조 관계가 매우 약하거나 없음`,
  };
}

/**
 * Interpret Cohen's Kappa coefficient
 * Reference: Landis, J. R., & Koch, G. G. (1977). The measurement of observer
 * agreement for categorical data. Biometrics, 159-174.
 *
 * @param kappa - Cohen's Kappa coefficient
 * @returns Interpretation with strength, color, and description
 */
export function interpretCohensKappa(
  kappa: number | null,
): InterpretationResult {
  if (kappa === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  if (kappa >= 1.0) {
    return {
      strength: "완전 일치",
      color: "green",
      description: "점수끼리 완전히 같음",
    };
  }
  if (kappa >= 0.81) {
    return {
      strength: "거의 완전 일치",
      color: "green",
      description: "점수끼리 거의 완전히 같음",
    };
  }
  if (kappa >= 0.61) {
    return {
      strength: "상당함",
      color: "blue",
      description: "점수끼리 상당히 같음",
    };
  }
  if (kappa >= 0.41) {
    return {
      strength: "보통",
      color: "yellow",
      description: "점수끼리 보통 정도로 같음",
    };
  }
  if (kappa >= 0.21) {
    return {
      strength: "어느 정도",
      color: "orange",
      description: "점수끼리 어느 정도 같음",
    };
  }
  if (kappa > 0) {
    return {
      strength: "조금",
      color: "red",
      description: "점수끼리 조금만 같음",
    };
  }
  return {
    strength: "나쁨",
    color: "red",
    description: "거의 같지 않음(우연보다 못함)",
  };
}

/**
 * Interpret F1 score
 * Common thresholds for classification performance
 *
 * @param f1 - F1 score
 * @returns Interpretation with strength, color, and description
 */
export function interpretF1Score(f1: number | null): InterpretationResult {
  if (f1 === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  if (f1 >= 0.9) {
    return {
      strength: "매우 좋음",
      color: "green",
      description: "분류 성능 매우 좋음",
    };
  }
  if (f1 >= 0.8) {
    return {
      strength: "좋음",
      color: "blue",
      description: "분류 성능 좋음",
    };
  }
  if (f1 >= 0.6) {
    return {
      strength: "보통",
      color: "yellow",
      description: "분류 성능 보통",
    };
  }
  if (f1 >= 0.4) {
    return {
      strength: "나쁨",
      color: "orange",
      description: "분류 성능 나쁨",
    };
  }
  return {
    strength: "매우 나쁨",
    color: "red",
    description: "분류 성능 매우 나쁨",
  };
}

/**
 * Interpret overall agreement percentage
 *
 * @param agreement - Overall agreement (0-1)
 * @returns Interpretation with strength, color, and description
 */
export function interpretOverallAgreement(
  agreement: number | null,
): InterpretationResult {
  if (agreement === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  const percentage = Math.round(agreement * 100);

  if (agreement >= 0.9) {
    return {
      strength: "매우 좋음",
      color: "green",
      description: `예측의 ${percentage}%가 같음`,
    };
  }
  if (agreement >= 0.8) {
    return {
      strength: "좋음",
      color: "blue",
      description: `예측의 ${percentage}%가 같음`,
    };
  }
  if (agreement >= 0.6) {
    return {
      strength: "보통",
      color: "yellow",
      description: `예측의 ${percentage}%가 같음`,
    };
  }
  if (agreement >= 0.4) {
    return {
      strength: "나쁨",
      color: "orange",
      description: `예측의 ${percentage}%가 같음`,
    };
  }
  return {
    strength: "매우 나쁨",
    color: "red",
    description: `예측의 ${percentage}%가 같음`,
  };
}

/**
 * Interpret Mean Absolute Error (MAE)
 * Context-dependent interpretation based on scale
 *
 * @param mae - Mean Absolute Error
 * @param scale - Optional scale information {min, max} for contextual interpretation
 * @returns Interpretation with strength, color, and description
 */
export function interpretMAE(
  mae: number | null,
  scale?: { min: number; max: number },
): InterpretationResult {
  if (mae === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  if (scale) {
    const range = scale.max - scale.min;
    const relativeError = mae / range;

    if (relativeError <= 0.05) {
      return {
        strength: "매우 좋음",
        color: "green",
        description: `매우 작은 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    if (relativeError <= 0.1) {
      return {
        strength: "좋음",
        color: "blue",
        description: `작은 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    if (relativeError <= 0.2) {
      return {
        strength: "보통",
        color: "yellow",
        description: `보통의 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    if (relativeError <= 0.3) {
      return {
        strength: "나쁨",
        color: "orange",
        description: `큰 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    return {
      strength: "매우 나쁨",
      color: "red",
      description: `매우 큰 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
    };
  }

  // Without scale context, just report the value
  return {
    strength: "N/A",
    color: "gray",
    description: `평균 오차: ${mae.toFixed(3)}`,
  };
}

/**
 * Interpret Root Mean Squared Error (RMSE)
 * Context-dependent interpretation based on scale
 * RMSE penalizes large errors more than MAE
 *
 * @param rmse - Root Mean Squared Error
 * @param scale - Optional scale information {min, max} for contextual interpretation
 * @returns Interpretation with strength, color, and description
 */
export function interpretRMSE(
  rmse: number | null,
  scale?: { min: number; max: number },
): InterpretationResult {
  if (rmse === null) {
    return {
      strength: "N/A",
      color: "gray",
      description: "자료가 없습니다",
    };
  }

  if (scale) {
    const range = scale.max - scale.min;
    const relativeError = rmse / range;

    if (relativeError <= 0.05) {
      return {
        strength: "매우 좋음",
        color: "green",
        description: `매우 작은 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    if (relativeError <= 0.1) {
      return {
        strength: "좋음",
        color: "blue",
        description: `작은 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    if (relativeError <= 0.2) {
      return {
        strength: "보통",
        color: "yellow",
        description: `보통의 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    if (relativeError <= 0.3) {
      return {
        strength: "나쁨",
        color: "orange",
        description: `큰 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
      };
    }
    return {
      strength: "매우 나쁨",
      color: "red",
      description: `매우 큰 오차(범위의 ${(relativeError * 100).toFixed(1)}%)`,
    };
  }

  // Without scale context, just report the value
  return {
    strength: "N/A",
    color: "gray",
    description: `평균 제곱근 오차: ${rmse.toFixed(3)}`,
  };
}
