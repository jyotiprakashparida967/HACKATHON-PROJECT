export interface ReferenceIteration {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  comparison: string;
  update: string;
}

export const CONCEPT_CARD = {
  id: 'binary-search',
  title: 'Binary Search',
  learningObjective:
    'The learner must be able to explain Binary Search on a sorted array, trace changes to search boundaries and identify the target position.',
  conceptNotes: {
    summary:
      'Binary Search is an efficient searching algorithm used to find an element in a sorted collection. It repeatedly divides the search range into two halves.',
    algorithm: [
      'Initialise low to the first index and high to the last index.',
      'Calculate mid = floor((low + high) / 2).',
      'Compare array[mid] with target.',
      'If equal, the target is found.',
      'If array[mid] is smaller, update low = mid + 1.',
      'If array[mid] is greater, update high = mid - 1.',
      'Repeat while low <= high.',
      'If low > high, the target is not present.',
    ],
    importantPoints: [
      'Input must be sorted in ascending order.',
      'Indexing starts from zero.',
      'Each iteration eliminates approximately half the search range.',
      'Time complexity: O(log n).',
      'Iterative auxiliary space: O(1).',
      'This exercise assumes distinct array elements.',
    ],
  },
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    requirements: [
      'Initial low and high.',
      'Mid index and corresponding element in every iteration.',
      'How low or high changes.',
      'Final index.',
      'Number of middle elements inspected.',
    ],
  },
} as const;

export interface ReferenceSolution {
  iterations: ReferenceIteration[];
  finalSummary: {
    target: number;
    index: number;
    middleElementsInspected: number;
    searchSuccessful: 'Yes';
  };
  formattedText: string;
}

export const REFERENCE_SOLUTION: ReferenceSolution = {
  iterations: [
    {
      iteration: 1,
      low: 0,
      high: 8,
      mid: 4,
      midValue: 23,
      comparison: '31 is greater.',
      update: 'Update low = 5.',
    },
    {
      iteration: 2,
      low: 5,
      high: 8,
      mid: 6,
      midValue: 38,
      comparison: '31 is smaller.',
      update: 'Update high = 5.',
    },
    {
      iteration: 3,
      low: 5,
      high: 5,
      mid: 5,
      midValue: 31,
      comparison: 'Target found.',
      update: 'Search completes at index 5.',
    },
  ],
  finalSummary: {
    target: 31,
    index: 5,
    middleElementsInspected: 3,
    searchSuccessful: 'Yes',
  },
  formattedText: [
    'Iteration 1:',
    'low = 0, high = 8',
    'mid = 4',
    'array[4] = 23',
    '31 is greater.',
    'Update low = 5.',
    '',
    'Iteration 2:',
    'low = 5, high = 8',
    'mid = 6',
    'array[6] = 38',
    '31 is smaller.',
    'Update high = 5.',
    '',
    'Iteration 3:',
    'low = 5, high = 5',
    'mid = 5',
    'array[5] = 31',
    'Target found.',
    '',
    'Final:',
    '- Target = 31',
    '- Index = 5',
    '- Middle elements inspected = 3',
    '- Search successful = Yes.',
  ].join('\n'),
};
