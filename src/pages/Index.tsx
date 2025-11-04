import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/StatsCard";
import { Sparkles, Play, Zap, Users, CheckCircle2 } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-6 glass-strong border-primary/30 px-4 py-2">
            <Sparkles className="w-4 h-4 mr-2" />
            NEXT-GEN PRODUCTIVITY
          </Badge>

          <h1 className="text-7xl md:text-8xl font-bold mb-6">
            <span className="text-glow-cyan bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
              SmartDesk
            </span>
          </h1>

          <h2 className="text-4xl md:text-5xl font-bold text-foreground/80 mb-8">
            AI-Powered Future Workspace
          </h2>

          <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
            Step into the future of productivity. Gamify your tasks, harness AI
            intelligence, and work in a fully immersive 3D holographic environment.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link to="/workspace">
              <Button size="lg" className="glow-cyan text-lg px-8 py-6 h-auto">
                <Zap className="mr-2 h-5 w-5" />
                Launch Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <StatsCard 
            value="99.9%" 
            label="UPTIME" 
            icon={CheckCircle2}
            gradient="cyan"
          />
          <StatsCard 
            value="10k+" 
            label="ACTIVE USERS" 
            icon={Users}
            gradient="magenta"
          />
          <StatsCard 
            value="50M+" 
            label="TASKS COMPLETED" 
            icon={Zap}
            gradient="orange"
          />
        </div>
      </section>

      {/* Features Preview */}
      <section className="container mx-auto px-4 pb-32">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="glass-strong rounded-3xl p-8 border-primary/30">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-glow-cyan">3D Holographic Desk</h3>
            <p className="text-muted-foreground">
              Customize your virtual workspace with movable 3D objects. Each item represents
              a productivity tool that comes alive when you interact with it.
            </p>
          </div>

          <div className="glass-strong rounded-3xl p-8 border-secondary/30">
            <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center mb-4">
              <Zap className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-glow-magenta">Gamified Experience</h3>
            <p className="text-muted-foreground">
              Earn XP, level up, and unlock achievements. Transform productivity into an
              engaging game that motivates you to accomplish more every day.
            </p>
          </div>

          <div className="glass-strong rounded-3xl p-8 border-accent/30">
            <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center mb-4">
              <Play className="h-6 w-6 text-accent" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-glow-orange">AI Task Assistant</h3>
            <p className="text-muted-foreground">
              Your floating AI orb helps prioritize tasks, suggests breaks, and even
              reorganizes your desk automatically based on your workflow.
            </p>
          </div>

          <div className="glass-strong rounded-3xl p-8 border-primary/30">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-glow-cyan">Visual Progress</h3>
            <p className="text-muted-foreground">
              Watch your productivity grow as visual gardens and energy meters. Every
              completed task adds light to your workspace.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
