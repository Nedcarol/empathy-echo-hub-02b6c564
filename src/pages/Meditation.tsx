import { useState, useRef, useEffect } from "react";
import { Play, Pause, RotateCcw, Wind, Moon, Sun, Waves, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

interface MeditationSession {
  id: string;
  name: string;
  duration: number;
  description: string;
  icon: React.ElementType;
  color: string;
  breatheIn: number;
  hold: number;
  breatheOut: number;
}

const sessions: MeditationSession[] = [
  {
    id: "calm",
    name: "Calming Breath",
    duration: 300,
    description: "A gentle 5-minute session to ease anxiety and find peace",
    icon: Wind,
    color: "from-blue-500 to-cyan-400",
    breatheIn: 4,
    hold: 4,
    breatheOut: 6,
  },
  {
    id: "sleep",
    name: "Sleep Preparation",
    duration: 600,
    description: "10-minute relaxation to prepare your mind and body for rest",
    icon: Moon,
    color: "from-indigo-500 to-purple-500",
    breatheIn: 4,
    hold: 7,
    breatheOut: 8,
  },
  {
    id: "energy",
    name: "Morning Energy",
    duration: 180,
    description: "3-minute energizing breathwork to start your day right",
    icon: Sun,
    color: "from-orange-500 to-yellow-400",
    breatheIn: 4,
    hold: 2,
    breatheOut: 4,
  },
  {
    id: "focus",
    name: "Deep Focus",
    duration: 420,
    description: "7-minute session to sharpen concentration and clarity",
    icon: Waves,
    color: "from-teal-500 to-emerald-400",
    breatheIn: 5,
    hold: 5,
    breatheOut: 5,
  },
  {
    id: "heart",
    name: "Heart Opening",
    duration: 480,
    description: "8-minute practice for emotional healing and self-love",
    icon: Heart,
    color: "from-pink-500 to-rose-400",
    breatheIn: 4,
    hold: 4,
    breatheOut: 6,
  },
];

const MeditationPage = () => {
  const [selectedSession, setSelectedSession] = useState<MeditationSession | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [breathPhase, setBreathPhase] = useState<"in" | "hold" | "out">("in");
  const [breathCount, setBreathCount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const breathIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    };
  }, []);

  const startSession = (session: MeditationSession) => {
    setSelectedSession(session);
    setTimeRemaining(session.duration);
    setBreathPhase("in");
    setBreathCount(session.breatheIn);
    setIsPlaying(true);
    
    // Start main timer
    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          stopSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Start breath cycle
    runBreathCycle(session);
  };

  const runBreathCycle = (session: MeditationSession) => {
    let phase: "in" | "hold" | "out" = "in";
    let count = session.breatheIn;

    breathIntervalRef.current = setInterval(() => {
      count--;
      setBreathCount(count);

      if (count <= 0) {
        if (phase === "in") {
          phase = "hold";
          count = session.hold;
        } else if (phase === "hold") {
          phase = "out";
          count = session.breatheOut;
        } else {
          phase = "in";
          count = session.breatheIn;
        }
        setBreathPhase(phase);
        setBreathCount(count);
      }
    }, 1000);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
      setIsPlaying(false);
    } else if (selectedSession) {
      setIsPlaying(true);
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            stopSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      runBreathCycle(selectedSession);
    }
  };

  const stopSession = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    setIsPlaying(false);
    setSelectedSession(null);
    setTimeRemaining(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getBreathInstruction = () => {
    switch (breathPhase) {
      case "in":
        return "Breathe In";
      case "hold":
        return "Hold";
      case "out":
        return "Breathe Out";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-gradient-hero py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
                Guided Meditation
              </p>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                Find Your <span className="text-gradient">Inner Peace</span>
              </h1>
              <p className="text-muted-foreground text-lg">
                Breathe deeply, release tension, and reconnect with yourself through 
                guided meditation sessions designed for African women.
              </p>
            </div>
          </div>
        </section>

        {/* Active Session */}
        {selectedSession && (
          <section className="py-12">
            <div className="container mx-auto px-4">
              <div className={`max-w-lg mx-auto rounded-3xl bg-gradient-to-br ${selectedSession.color} p-8 text-white text-center`}>
                <h2 className="font-display text-2xl font-bold mb-2">{selectedSession.name}</h2>
                <p className="text-white/80 mb-8">{formatTime(timeRemaining)} remaining</p>

                {/* Breathing Circle */}
                <div className="relative w-64 h-64 mx-auto mb-8">
                  <div
                    className={`absolute inset-0 rounded-full bg-white/20 transition-transform duration-1000 ${
                      breathPhase === "in"
                        ? "scale-100"
                        : breathPhase === "hold"
                        ? "scale-100"
                        : "scale-75"
                    }`}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-3xl font-bold mb-2">{breathCount}</p>
                    <p className="text-xl font-medium">{getBreathInstruction()}</p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-4">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-14 w-14 rounded-full bg-white/20 hover:bg-white/30 border-0"
                    onClick={stopSession}
                  >
                    <RotateCcw className="w-6 h-6" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-20 w-20 rounded-full bg-white hover:bg-white/90 text-gray-900 border-0"
                    onClick={togglePlayPause}
                  >
                    {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Session Selection */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-8">
              Choose Your Session
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {sessions.map((session) => {
                const Icon = session.icon;
                const isActive = selectedSession?.id === session.id;
                return (
                  <button
                    key={session.id}
                    onClick={() => !isActive && startSession(session)}
                    disabled={isActive}
                    className={`group p-6 rounded-2xl text-left transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-br " + session.color + " text-white scale-105"
                        : "bg-card border border-border hover:shadow-elevated"
                    }`}
                  >
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${
                        isActive
                          ? "bg-white/20"
                          : "bg-gradient-to-br " + session.color
                      }`}
                    >
                      <Icon className={`w-7 h-7 ${isActive ? "text-white" : "text-white"}`} />
                    </div>
                    <h3 className={`font-display text-xl font-semibold mb-2 ${!isActive && "group-hover:text-primary"}`}>
                      {session.name}
                    </h3>
                    <p className={`text-sm mb-3 ${isActive ? "text-white/80" : "text-muted-foreground"}`}>
                      {session.description}
                    </p>
                    <p className={`text-sm font-medium ${isActive ? "text-white/90" : "text-primary"}`}>
                      {Math.floor(session.duration / 60)} minutes
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tips Section */}
        <section className="py-12 md:py-16 bg-card">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">
                Tips for Your Practice
              </h2>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div className="p-4 rounded-xl bg-background">
                  <p className="font-semibold mb-2">🪑 Find Comfort</p>
                  <p className="text-sm text-muted-foreground">
                    Sit or lie in a comfortable position where you won't be disturbed.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-background">
                  <p className="font-semibold mb-2">👃 Breathe Naturally</p>
                  <p className="text-sm text-muted-foreground">
                    Follow the guided rhythm but don't force your breath.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-background">
                  <p className="font-semibold mb-2">🧠 Let Go</p>
                  <p className="text-sm text-muted-foreground">
                    When thoughts arise, gently return focus to your breath.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default MeditationPage;
