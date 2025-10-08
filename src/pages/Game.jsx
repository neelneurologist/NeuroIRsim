
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trophy, Home, BarChart3 } from "lucide-react";
import GameCanvas from "../components/game/GameCanvas";
import ControlPanel from "../components/game/ControlPanel";
import MetricsDisplay from "../components/game/MetricsDisplay";
import LevelSelector from "../components/game/LevelSelector";
import CompletionModal from "../components/game/CompletionModal";
import { GameSession } from "@/api/entities";

const LEVELS = {
  ICA: { name: "Internal Carotid", target: "ICA", color: "#3b82f6", difficulty: 1 },
  MCA: { name: "Middle Cerebral", target: "MCA M1", color: "#8b5cf6", difficulty: 2 },
  ACA: { name: "Anterior Cerebral", target: "ACA A1", color: "#f59e0b", difficulty: 3 },
  basilar: { name: "Basilar Artery", target: "Basilar Tip", color: "#ef4444", difficulty: 4, underConstruction: true },
  expert: { name: "Expert Challenge", target: "MCA M3", color: "#dc2626", difficulty: 5, underConstruction: true },
  thrombectomy: { name: "Thrombectomy", target: "MCA Occlusion", color: "#ec4899", difficulty: 6, underConstruction: true },
  embolization: { name: "Embolization", target: "AVM Target", color: "#14b8a6", difficulty: 7, underConstruction: true }
};

export default function Game() {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [gameState, setGameState] = useState("menu");
  const [metrics, setMetrics] = useState({
    time: 0,
    wallContacts: 0,
    smoothness: 100,
    progress: 0
  });
  const [showCompletion, setShowCompletion] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const hasCalledCompleteRef = useRef(false); // Fixed declaration
  const metricsRef = useRef(metrics);

  // Keep metricsRef up to date with current metrics
  useEffect(() => {
    metricsRef.current = metrics;
  }, [metrics]);

  useEffect(() => {
    let interval;
    if (gameState === "playing") {
      interval = setInterval(() => {
        setMetrics(prev => ({ ...prev, time: prev.time + 0.1 }));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  const handleStartLevel = (levelKey) => {
    setSelectedLevel(levelKey);
    setGameState("playing");
    setMetrics({ time: 0, wallContacts: 0, smoothness: 100, progress: 0 });
    setSaveError(null);
    hasCalledCompleteRef.current = false;
  };

  const handleLevelComplete = useCallback(async (success) => {
    // Prevent multiple calls
    if (hasCalledCompleteRef.current) return;
    hasCalledCompleteRef.current = true;

    setGameState("completed");
    
    // Use metricsRef.current to get the latest values without depending on metrics state
    const currentMetrics = metricsRef.current;
    
    const totalScore = Math.round(
      (success ? 50 : 0) +
      Math.max(0, 30 - currentMetrics.time) +
      Math.max(0, 20 - currentMetrics.wallContacts * 2) +
      (currentMetrics.smoothness * 0.3)
    );

    // Try to save with error handling
    try {
      await GameSession.create({
        level: selectedLevel,
        completion_time: parseFloat(currentMetrics.time.toFixed(2)),
        wall_contacts: currentMetrics.wallContacts,
        smoothness_score: currentMetrics.smoothness,
        success: success,
        total_score: totalScore
      });
      setSaveError(null);
    } catch (error) {
      console.error("Error saving session:", error);
      // Check if it's a rate limit error
      if (error.response?.status === 429 || error.message?.includes("Rate limit")) {
        setSaveError("Session completed but not saved due to rate limit. Your progress is shown below.");
      } else {
        setSaveError("Session completed but couldn't be saved. Your progress is shown below.");
      }
    }

    setShowCompletion(true);
  }, [selectedLevel]); // Removed metrics from dependencies, using metricsRef.current instead

  const handleReturnToMenu = () => {
    setGameState("menu");
    setSelectedLevel(null);
    setShowCompletion(false);
    setSaveError(null);
    hasCalledCompleteRef.current = false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2 L12 12 M12 12 L20 8 M12 12 L8 20" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">NeuroSim Pro</h1>
                <p className="text-xs text-cyan-400">Interventional Skills Training</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to={createPageUrl("Leaderboard")}>
                <Button variant="ghost" className="text-white hover:bg-white/10 gap-2">
                  <BarChart3 className="w-4 h-4" />
                  <span className="hidden sm:inline">Stats</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {gameState === "menu" && (
          <div className="space-y-8">
            <div className="text-center space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-white">
                Select Your Challenge
              </h2>
              <p className="text-cyan-400 text-lg">
                Master catheter navigation through cerebral vasculature
              </p>
            </div>
            <LevelSelector levels={LEVELS} onSelectLevel={handleStartLevel} />
          </div>
        )}

        {gameState === "playing" && selectedLevel && (
          <div className="space-y-4">
            <ControlPanel 
              level={LEVELS[selectedLevel]}
              onExit={handleReturnToMenu}
            />
            <div className="grid lg:grid-cols-4 gap-4">
              <div className="lg:col-span-3">
                <GameCanvas
                  level={selectedLevel}
                  onMetricsUpdate={setMetrics}
                  onComplete={handleLevelComplete}
                />
              </div>
              <div>
                <MetricsDisplay metrics={metrics} />
              </div>
            </div>
          </div>
        )}
      </div>

      {showCompletion && (
        <CompletionModal
          level={LEVELS[selectedLevel]}
          metrics={metrics}
          saveError={saveError}
          onClose={handleReturnToMenu}
          onRetry={() => {
            setShowCompletion(false);
            handleStartLevel(selectedLevel);
          }}
        />
      )}
    </div>
  );
}
