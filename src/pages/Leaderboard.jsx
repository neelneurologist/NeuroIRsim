import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { GameSession } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Trophy, TrendingUp, Target, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const LEVEL_NAMES = {
  tutorial: "Tutorial",
  ICA: "Internal Carotid",
  MCA: "Middle Cerebral",
  ACA: "Anterior Cerebral",
  basilar: "Basilar Artery",
  expert: "Expert Challenge"
};

export default function Leaderboard() {
  const [sessions, setSessions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const user = await User.me();
      setCurrentUser(user);
      
      const allSessions = await GameSession.list("-total_score");
      setSessions(allSessions);
    } catch (err) {
      console.error("Error loading data:", err);
      setError("Could not load session data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSessions = selectedLevel === "all" 
    ? sessions 
    : sessions.filter(s => s.level === selectedLevel);

  const userStats = {
    totalSessions: sessions.filter(s => s.created_by === currentUser?.email).length,
    bestScore: Math.max(...sessions.filter(s => s.created_by === currentUser?.email).map(s => s.total_score || 0), 0),
    avgScore: sessions.filter(s => s.created_by === currentUser?.email).length > 0
      ? Math.round(sessions.filter(s => s.created_by === currentUser?.email).reduce((sum, s) => sum + (s.total_score || 0), 0) / sessions.filter(s => s.created_by === currentUser?.email).length)
      : 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Game")}>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Performance Analytics</h1>
              <p className="text-xs text-cyan-400">Track your progress and rankings</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Personal Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/20 border-cyan-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-cyan-400 mb-1">Total Sessions</p>
                  <p className="text-3xl font-bold text-white">{userStats.totalSessions}</p>
                </div>
                <Target className="w-10 h-10 text-cyan-400 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-900/30 to-orange-900/20 border-yellow-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-400 mb-1">Best Score</p>
                  <p className="text-3xl font-bold text-white">{userStats.bestScore}</p>
                </div>
                <Trophy className="w-10 h-10 text-yellow-400 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/20 border-green-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-400 mb-1">Average Score</p>
                  <p className="text-3xl font-bold text-white">{userStats.avgScore}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-400 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Session History */}
        <Card className="bg-slate-900/50 border-cyan-500/20">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle className="text-white">Session History</CardTitle>
              <Tabs value={selectedLevel} onValueChange={setSelectedLevel}>
                <TabsList className="bg-slate-800">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="ICA">ICA</TabsTrigger>
                  <TabsTrigger value="MCA">MCA</TabsTrigger>
                  <TabsTrigger value="basilar">Basilar</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredSessions.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No sessions yet. Start practicing!</p>
              ) : (
                filteredSessions.map((session, index) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-cyan-500/10 hover:border-cyan-500/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[40px]">
                        {index === 0 && <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-1" />}
                        {index === 1 && <Trophy className="w-5 h-5 text-gray-400 mx-auto mb-1" />}
                        {index === 2 && <Trophy className="w-4 h-4 text-orange-600 mx-auto mb-1" />}
                        <span className="text-xs text-gray-500">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-white">{LEVEL_NAMES[session.level]}</p>
                        <p className="text-xs text-gray-400">
                          {session.completion_time?.toFixed(1)}s • {session.wall_contacts} contacts • {session.smoothness_score}% smooth
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 mb-1">
                        Score: {session.total_score}
                      </Badge>
                      {session.success && (
                        <p className="text-xs text-green-400">✓ Success</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}