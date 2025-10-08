import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Target } from "lucide-react";

export default function ControlPanel({ level, onExit }) {
  return (
    <Card className="bg-gradient-to-r from-slate-900/90 to-blue-900/50 border-cyan-500/30 backdrop-blur">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onExit}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                {level.name}
                <span 
                  className="w-3 h-3 rounded-full animate-pulse" 
                  style={{ backgroundColor: level.color }}
                />
              </h2>
              <p className="text-cyan-400 text-sm mt-1">
                <Target className="w-3 h-3 inline mr-1" />
                Target: {level.target}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-slate-800/50 rounded-lg border border-cyan-500/20">
              <p className="text-xs text-cyan-400 mb-1">Difficulty</p>
              <div className="flex gap-1">
                {Array.from({ length: level.difficulty }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-2 h-4 rounded-sm"
                    style={{ backgroundColor: level.color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-800/30 rounded-lg border border-cyan-500/10">
          <div className="text-center">
            <p className="text-xs text-gray-400">Technique</p>
            <p className="text-sm font-semibold text-white mt-1">Smooth Advance</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">Tip Control</p>
            <p className="text-sm font-semibold text-white mt-1">Precise</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">Wall Contact</p>
            <p className="text-sm font-semibold text-yellow-400 mt-1">Minimize</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400">Goal</p>
            <p className="text-sm font-semibold text-green-400 mt-1">Reach Target</p>
          </div>
        </div>
      </div>
    </Card>
  );
}