import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, AlertTriangle, Activity, Target } from "lucide-react";

export default function MetricsDisplay({ metrics }) {
  const getSmoothnessColor = (value) => {
    if (value >= 80) return "text-green-400";
    if (value >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getContactColor = (count) => {
    if (count === 0) return "text-green-400";
    if (count <= 3) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-cyan-500/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-white text-lg flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Live Metrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Time */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Time
              </span>
              <span className="text-xl font-bold text-white">
                {metrics.time.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* Wall Contacts */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Wall Contacts
              </span>
              <span className={`text-xl font-bold ${getContactColor(metrics.wallContacts)}`}>
                {metrics.wallContacts}
              </span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded ${
                    i < metrics.wallContacts ? "bg-red-500" : "bg-slate-700"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Smoothness */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Smoothness
              </span>
              <span className={`text-xl font-bold ${getSmoothnessColor(metrics.smoothness)}`}>
                {metrics.smoothness}%
              </span>
            </div>
            <Progress 
              value={metrics.smoothness} 
              className="h-2 bg-slate-700"
            />
          </div>

          {/* Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Progress
              </span>
              <span className="text-xl font-bold text-cyan-400">
                {metrics.progress}%
              </span>
            </div>
            <Progress 
              value={metrics.progress} 
              className="h-2 bg-slate-700"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/20 border-cyan-500/30">
        <CardContent className="p-4">
          <h3 className="text-sm font-semibold text-cyan-400 mb-2">💡 Pro Tips</h3>
          <ul className="text-xs text-gray-300 space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-0.5">•</span>
              <span>Move slowly and steadily for better control</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-0.5">•</span>
              <span>Avoid vessel walls to prevent complications</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-0.5">•</span>
              <span>Follow the natural curvature of vessels</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-0.5">•</span>
              <span>The catheter tip (gold) should reach the target (green)</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}