import { useState, useEffect } from 'react';
import { AchievementService, Achievement } from '../lib/achievements';

export function useAchievements() {
  const [uncelebrated, setUncelebrated] = useState<Achievement[]>([]);
  const [currentCelebration, setCurrentCelebration] = useState<Achievement | null>(null);

  useEffect(() => {
    loadUncelebrated().catch(err => {
      console.error('Failed to load achievements:', err);
    });
  }, []);

  useEffect(() => {
    if (uncelebrated.length > 0 && !currentCelebration) {
      setCurrentCelebration(uncelebrated[0]);
    }
  }, [uncelebrated, currentCelebration]);

  async function loadUncelebrated() {
    try {
      const achievements = await AchievementService.getUncelebratedAchievements();
      setUncelebrated(achievements);
    } catch (error) {
      console.error('Error loading uncelebrated achievements:', error);
      setUncelebrated([]);
    }
  }

  async function handleCelebrationComplete() {
    if (!currentCelebration) return;

    try {
      await AchievementService.markAsCelebrated(currentCelebration.type);
      setUncelebrated((prev) => prev.filter((a) => a.type !== currentCelebration.type));
      setCurrentCelebration(null);
    } catch (error) {
      console.error('Error completing celebration:', error);
    }
  }

  async function checkAchievement(type: string) {
    try {
      const achievement = await AchievementService.checkAndAwardAchievement(type);
      if (achievement) {
        setUncelebrated((prev) => [...prev, achievement]);
      }
    } catch (error) {
      console.error('Error checking achievement:', error);
    }
  }

  return {
    currentCelebration,
    handleCelebrationComplete,
    checkAchievement,
    hasUncelebrated: uncelebrated.length > 0
  };
}