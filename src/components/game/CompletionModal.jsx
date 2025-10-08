import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Trophy, RefreshCw, Home, Clock, AlertTriangle, Activity, AlertCircle } from "lucide-react";

export default function CompletionModal({ level, metrics, saveError, onClose, onRetry }) {
  const totalScore = Math.round(
    50 + 
    Math.max(0, 30 - metrics.time) +
    Math.max(0, 20 - metrics.wallContacts * 2) +
    (metrics.smoothness * 0.3)
  );

  const getRank = (score) => {
    if (score >= 90) return { rank: "Expert", color: "text-yellow-400", emoji: "🏆" };
    if (score >= 75) return { rank: "Proficient", color: "text-blue-400", emoji: "⭐" };
    if (score >= 60) return { rank: "Competent", color: "text-green-400", emoji: "✅" };
    return { rank: "Developing", color: "text-gray-400", emoji: "📚" };
  };

  const rankInfo = getRank(totalScore);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-slate-900 to-blue-900 border-cyan-500/30 text-white">
        <DialogHeader>
          <DialogTitle className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-3xl">
                {rankInfo.emoji}
              </div>
            </div>
            <div className="text-2xl font-bold">Procedure Complete!</div>
            <div className={`text-xl ${rankInfo.color}`}>{rankInfo.rank}</div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Error Alert */}
          {saveError && (
            <Alert variant="destructive" className="bg-yellow-900/20 border-yellow-500/30">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-yellow-200 text-xs">
                {saveError}
              </AlertDescription>
            </Alert>
          )}

          {/* Score */}
          <div className="text-center p-4 bg-slate-800/50 rounded-lg border border-cyan-500/20">
            <p className="text-sm text-gray-400 mb-1">Total Score</p>
            <p className="text-4xl font-bold text-cyan-400">{totalScore}</p>
            <p className="text-xs text-gray-500 mt-1">out of 100</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-slate-800/30 rounded-lg">
              <Clock className="w-5 h-5 mx-auto mb-2 text-blue-400" />
              <p className="text-xs text-gray-400">Time</p>
              <p className="text-lg font-bold text-white">{metrics.time.toFixed(1)}s</p>
            </div>
            <div className="text-center p-3 bg-slate-800/30 rounded-lg">
              <AlertTriangle className="w-5 h-5 mx-auto mb-2 text-yellow-400" />
              <p className="text-xs text-gray-400">Contacts</p>
              <p className="text-lg font-bold text-white">{metrics.wallContacts}</p>
            </div>
            <div className="text-center p-3 bg-slate-800/30 rounded-lg">
              <Activity className="w-5 h-5 mx-auto mb-2 text-green-400" />
              <p className="text-xs text-gray-400">Smooth</p>
              <p className="text-lg font-bold text-white">{metrics.smoothness}%</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1 border-cyan-500/30 hover:bg-cyan-500/10"
              onClick={onRetry}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500"
              onClick={onClose}
            >
              <Home className="w-4 h-4 mr-2" />
              Menu
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}