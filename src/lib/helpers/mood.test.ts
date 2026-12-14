import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateAverageMood,
  computeMoodStats,
  getCardStyle,
  getMoodEmoji,
  prepareChartData,
} from "./mood";

describe("mood helpers", () => {
  it("returns appropriate emojis for mood thresholds", () => {
    assert.equal(getMoodEmoji(9), "🤩");
    assert.equal(getMoodEmoji(6), "😌");
    assert.equal(getMoodEmoji(3), "🥀");
  });

  it("returns distinct styles for null, low, neutral, and high mood", () => {
    assert.match(getCardStyle(null), /bg-white/);
    assert.match(getCardStyle(2), /bg-rose-50/);
    assert.match(getCardStyle(6), /bg-indigo-50/);
    assert.match(getCardStyle(8), /bg-teal-50/);
  });

  it("groups entries per day and uses null for days without entries", () => {
    const ref = new Date(2026, 11, 14, 12, 0, 0); // 14 Dec 2026
    const entries = [
      { createdAt: new Date(2026, 11, 14, 8, 0, 0), moodScore: 8 },
      { createdAt: new Date(2026, 11, 14, 20, 0, 0), moodScore: 6 },
      { createdAt: new Date(2026, 11, 12, 10, 0, 0), moodScore: 9 },
      { createdAt: new Date(2026, 11, 11, 10, 0, 0), moodScore: null },
    ];

    const chart = prepareChartData(entries, 7, ref);
    assert.equal(chart.length, 7);

    const today = chart[6];
    assert.equal(today.score, 7);
    assert.equal(today.entryCount, 2);

    const twoDaysAgo = chart[4];
    assert.equal(twoDaysAgo.score, 9);
    assert.equal(twoDaysAgo.entryCount, 1);

    const unanalyzedDay = chart[3];
    assert.equal(unanalyzedDay.score, null);
    assert.equal(unanalyzedDay.entryCount, 0);

    assert.equal(calculateAverageMood(chart), 8);
  });

  it("computes mood stats and top emotion labels", () => {
    const stats = computeMoodStats([
      { moodScore: 9, moodLabel: "Semangat" },
      { moodScore: 8, moodLabel: "Lega" },
      { moodScore: 6, moodLabel: "Lega" },
      { moodScore: 3, moodLabel: "Capek" },
      { moodScore: null, moodLabel: null },
    ]);

    assert.equal(stats.totalEntries, 5);
    assert.equal(stats.analyzedCount, 4);
    assert.equal(stats.averageMood, 6.5);
    assert.equal(stats.highestMood, 9);
    assert.equal(stats.lowestMood, 3);
    assert.deepEqual(stats.distribution, { high: 2, neutral: 1, low: 1 });
    assert.deepEqual(stats.topLabels[0], { label: "Lega", count: 2 });
  });
});
