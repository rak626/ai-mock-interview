import { db } from "~/server/db";
import { questions } from "~/server/db/schema";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

export async function POST() {
  await requireSession();

  const sampleQuestions = [
    {
      title: "Two Sum",
      description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
      difficulty: "easy" as const,
      topic: "Arrays",
      constraints: "2 <= nums.length <= 10^4",
      testCases: JSON.stringify([
        { input: { nums: [2, 7, 11, 15], target: 9 }, output: [0, 1] },
      ]),
      starterCode: JSON.stringify({ 
        python: "def two_sum(nums, target):\n    pass", 
        javascript: "function twoSum(nums, target) {}" 
      }),
      timeEstimate: 15,
      sourceCompanies: JSON.stringify(["Google", "Amazon", "Apple"]),
    },
    {
      title: "Valid Parentheses",
      description: "Given a string s containing just the characters open and close brackets, determine if the input string is valid.",
      difficulty: "easy" as const,
      topic: "Stacks",
      constraints: "1 <= s.length <= 10^4",
      testCases: JSON.stringify([
        { input: { s: "()" }, output: true },
      ]),
      starterCode: JSON.stringify({ 
        python: "def is_valid(s):\n    pass", 
        javascript: "function isValid(s) {}" 
      }),
      timeEstimate: 10,
      sourceCompanies: JSON.stringify(["Amazon", "Microsoft"]),
    },
    {
      title: "Maximum Subarray",
      description: "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
      difficulty: "medium" as const,
      topic: "Dynamic Programming",
      constraints: "1 <= nums.length <= 10^5",
      testCases: JSON.stringify([
        { input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, output: 6 },
      ]),
      starterCode: JSON.stringify({ 
        python: "def max_subarray(nums):\n    pass", 
        javascript: "function maxSubarray(nums) {}" 
      }),
      timeEstimate: 20,
      sourceCompanies: JSON.stringify(["Amazon", "Microsoft"]),
    },
    {
      title: "LRU Cache",
      description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.",
      difficulty: "medium" as const,
      topic: "Design",
      constraints: "1 <= capacity <= 10^4",
      testCases: JSON.stringify([
        { input: { capacity: 2 }, output: "initialized" },
      ]),
      starterCode: JSON.stringify({ 
        python: "class LRUCache:\n    def __init__(self, capacity):\n        pass", 
        javascript: "class LRUCache {\n  constructor(capacity) {}\n}" 
      }),
      timeEstimate: 30,
      sourceCompanies: JSON.stringify(["Google", "Amazon"]),
    },
    {
      title: "Trapping Rain Water",
      description: "Given n non-negative integers representing an elevation map, compute how much water it can trap after raining.",
      difficulty: "hard" as const,
      topic: "Two Pointers",
      constraints: "n == height.length",
      testCases: JSON.stringify([
        { input: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }, output: 6 },
      ]),
      starterCode: JSON.stringify({ 
        python: "def trap(height):\n    pass", 
        javascript: "function trap(height) {}" 
      }),
      timeEstimate: 30,
      sourceCompanies: JSON.stringify(["Amazon", "Google"]),
    },
    {
      title: "Median of Two Sorted Arrays",
      description: "Given two sorted arrays nums1 and nums2, return the median of the two sorted arrays.",
      difficulty: "hard" as const,
      topic: "Binary Search",
      constraints: "0 <= m <= 1000",
      testCases: JSON.stringify([
        { input: { nums1: [1, 3], nums2: [2] }, output: 2.0 },
      ]),
      starterCode: JSON.stringify({ 
        python: "def find_median(nums1, nums2):\n    pass", 
        javascript: "function findMedian(nums1, nums2) {}" 
      }),
      timeEstimate: 45,
      sourceCompanies: JSON.stringify(["Google", "Apple"]),
    },
  ];

  for (const q of sampleQuestions) {
    await db.insert(questions).values(q).onConflictDoNothing();
  }

  return jsonSuccess({ seeded: sampleQuestions.length });
}