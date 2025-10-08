import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, Lock } from "lucide-react";

export default function LevelSelector({ levels, onSelectLevel }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Object.entries(levels).map(([key, level]) => (
        <Card
          key={key}
          className={`group transition-all duration-300 bg-gradient-to-br from-slate-900/50 to-slate-800/30 border-cyan-500/20 overflow-hidden ${
            level.underConstruction 
              ? 'opacity-60 cursor-not-allowed' 
              : 'hover:scale-105 hover:border-cyan-400/50 cursor-pointer'
          }`}
          onClick={() => !level.underConstruction && onSelectLevel(key)}
        >
          <div 
            className="h-2 w-full"
            style={{ backgroundColor: level.color }}
          />
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                  {level.name}
                  {level.underConstruction && (
                    <Lock className="w-4 h-4 text-yellow-400" />
                  )}
                </h3>
                <p className="text-sm text-cyan-400 flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  {level.target}
                </p>
              </div>
              <Badge 
                variant="outline" 
                className="border-cyan-500/30 text-cyan-400"
              >
                Level {level.difficulty}
              </Badge>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <div className="flex gap-1">
                  {Array.from({ length: level.difficulty }).map((_, i) => (
                    <div 
                      key={i}
                      className="w-1.5 h-6 rounded-sm"
                      style={{ backgroundColor: level.color }}
                    />
                  ))}
                  {Array.from({ length: 6 - level.difficulty }).map((_, i) => (
                    <div 
                      key={i}
                      className="w-1.5 h-6 rounded-sm bg-slate-700"
                    />
                  ))}
                </div>
                <span>Difficulty</span>
              </div>
            </div>

            <Button 
              disabled={level.underConstruction}
              className={`w-full ${
                level.underConstruction
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 group-hover:shadow-lg group-hover:shadow-cyan-500/50'
              } transition-all duration-300`}
            >
              {level.underConstruction ? (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Under Construction
                </>
              ) : (
                'Start Procedure'
              )}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}