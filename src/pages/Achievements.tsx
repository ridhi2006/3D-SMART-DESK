// import React, { useEffect, useMemo, useRef, useState } from "react";
// import {
//   Trophy, Award, Flame, Target, Clock, Star, Crown, Gift, Rocket,
//   Sparkles, Timer, Sword, Share2, CheckCircle2, Copy, Coins, Repeat2
// } from "lucide-react";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
// import { Switch } from "@/components/ui/switch";
// import { Input } from "@/components/ui/input";

// /** -----------------------------
//  * Types & Local Storage Helpers
//  * ----------------------------- */
// type Stats = {
//   xp: number;
//   level: number;
//   tasksCompleted: number;
//   focusMinutesToday: number; // resets daily
//   goalsDoneToday: number;    // resets daily
//   earlyBirdUnlocked: boolean;
//   streakDays: number;        // 0..28 (4 weeks)
//   streakGrid: boolean[];     // length 28 (oldest->latest)
//   lastResetISO: string;      // track day resets
//   points: number;
// };
// const STORAGE_KEY = "smartdesk:achievements:v3";

// const defaultStats: Stats = {
//   xp: 420,
//   level: 7,
//   tasksCompleted: 67,
//   focusMinutesToday: 90,
//   goalsDoneToday: 2,
//   earlyBirdUnlocked: false,
//   streakDays: 9,
//   streakGrid: Array(28).fill(false).map((_,i)=> i<9),
//   lastResetISO: new Date().toISOString(),
//   points: 120,
// };

// const loadStats = (): Stats => {
//   try {
//     const raw = localStorage.getItem(STORAGE_KEY);
//     if (!raw) return defaultStats;
//     const parsed = JSON.parse(raw) as Stats;
//     return { ...defaultStats, ...parsed };
//   } catch {
//     return defaultStats;
//   }
// };
// const saveStats = (s: Stats) => localStorage.setItem(STORAGE_KEY, JSON.stringify(s));

// /** -----------------------------
//  * Small UI helpers
//  * ----------------------------- */
// const Ring: React.FC<{ value: number; size?: number; stroke?: number; label?: string }> = ({ value, size=88, stroke=10, label }) => {
//   const r = (size - stroke) / 2;
//   const c = 2 * Math.PI * r;
//   const dash = (value/100) * c;
//   return (
//     <svg width={size} height={size} className="shrink-0">
//       <circle cx={size/2} cy={size/2} r={r} stroke="hsl(var(--muted))" strokeWidth={stroke} fill="none" />
//       <circle
//         cx={size/2} cy={size/2} r={r}
//         stroke="hsl(var(--primary))" strokeWidth={stroke} fill="none"
//         strokeLinecap="round"
//         strokeDasharray={`${dash} ${c - dash}`}
//         transform={`rotate(-90 ${size/2} ${size/2})`}
//       />
//       <text x="50%" y="52%" textAnchor="middle" className="fill-foreground text-sm font-bold">{Math.round(value)}%</text>
//       {label && <text x="50%" y="68%" textAnchor="middle" className="fill-muted-foreground text-[10px]">{label}</text>}
//     </svg>
//   );
// };

// const Confetti: React.FC<{ fire: boolean }> = ({ fire }) => {
//   // ultra-light confetti using emojis, no deps
//   const ref = useRef<HTMLDivElement>(null);
//   useEffect(() => {
//     if (!fire || !ref.current) return;
//     const host = ref.current;
//     const particles: HTMLSpanElement[] = [];
//     const EMOJIS = ["🎉","✨","🎊","⭐","🥳","🏆"];
//     for (let i=0;i<24;i++){
//       const s = document.createElement("span");
//       s.textContent = EMOJIS[i%EMOJIS.length];
//       s.style.position = "fixed";
//       s.style.left = Math.random()*100 + "vw";
//       s.style.top = "-10px";
//       s.style.fontSize = (16 + Math.random()*12) + "px";
//       s.style.transition = "transform 1.2s ease-out, opacity 1.2s";
//       s.style.zIndex = "9999";
//       host.appendChild(s);
//       particles.push(s);
//       requestAnimationFrame(()=>{
//         s.style.transform = `translateY(${80 + Math.random()*100}vh) rotate(${(Math.random()*360)|0}deg)`;
//         s.style.opacity = "0";
//       });
//     }
//     const t = setTimeout(()=>{particles.forEach(p=>p.remove());}, 1400);
//     return () => clearTimeout(t);
//   }, [fire]);
//   return <div ref={ref} />;
// };

// /** -----------------------------
//  * Core Component
//  * ----------------------------- */
// const AchievementsPage: React.FC = () => {
//   const [stats, setStats] = useState<Stats>(defaultStats);
//   const [justUnlocked, setJustUnlocked] = useState<string | null>(null);
//   const [confetti, setConfetti] = useState(false);
//   const [shareOpen, setShareOpen] = useState(false);
//   const [autoReset, setAutoReset] = useState(true);

//   // Day reset (focus/goals) if day changed
//   useEffect(() => {
//     const now = new Date();
//     const last = new Date(stats.lastResetISO);
//     const changedDay = last.toDateString() !== now.toDateString();
//     if (changedDay && autoReset) {
//       const updated: Stats = {
//         ...stats,
//         focusMinutesToday: 0,
//         goalsDoneToday: 0,
//         lastResetISO: now.toISOString(),
//         // push new streak cell (false by default), drop oldest
//         streakGrid: [...stats.streakGrid.slice(1), false],
//       };
//       setStats(updated);
//       saveStats(updated);
//     }
//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Derived values
//   const levelCap = 10;
//   const xpForNext = 100;
//   const levelProgress = useMemo(() => Math.min(100, (stats.xp % xpForNext) / xpForNext * 100), [stats.xp]);
//   const focus3h = Math.min(180, stats.focusMinutesToday);
//   const goalsTarget = 10;
//   const tasksTarget = 100;

//   // Confetti pulse
//   useEffect(() => {
//     if (!justUnlocked) return;
//     setConfetti(true);
//     const t = setTimeout(()=> setConfetti(false), 900);
//     return () => clearTimeout(t);
//   }, [justUnlocked]);

//   /** -----------------------------
//    * Actions (simulate real progress)
//    * ----------------------------- */
//   const gainXP = (amount: number) => {
//     let { xp, level } = stats;
//     xp += amount;
//     let unlocked: string | null = null;
//     while (xp >= xpForNext && level < levelCap) {
//       xp -= xpForNext;
//       level += 1;
//       unlocked = `Level ${level}`;
//     }
//     const updated = { ...stats, xp, level, points: stats.points + Math.floor(amount/5) };
//     setStats(updated); saveStats(updated);
//     if (unlocked) setJustUnlocked(unlocked);
//   };

//   const completeTask = () => {
//     const updated = {
//       ...stats,
//       tasksCompleted: stats.tasksCompleted + 1,
//       goalsDoneToday: stats.goalsDoneToday + 1,
//       points: stats.points + 5
//     };
//     setStats(updated); saveStats(updated);
//     gainXP(12);
//     if (updated.tasksCompleted === 100) setJustUnlocked("Grand Master");
//     if (updated.goalsDoneToday >= goalsTarget) setJustUnlocked("Task Slayer");
//     // mark streak cell today as true
//     bumpStreak(true);
//   };

//   const focus25m = () => {
//     const updated = { ...stats, focusMinutesToday: stats.focusMinutesToday + 25, points: stats.points + 8 };
//     setStats(updated); saveStats(updated);
//     gainXP(15);
//     if (updated.focusMinutesToday >= 180) setJustUnlocked("Focus Master");
//     bumpStreak(true);
//   };

//   const earlyStart = () => {
//     const updated = { ...stats, earlyBirdUnlocked: true, points: stats.points + 10 };
//     setStats(updated); saveStats(updated);
//     setJustUnlocked("Early Bird");
//     bumpStreak(true);
//   };

//   const bumpStreak = (productive: boolean) => {
//     const grid = [...stats.streakGrid];
//     grid[27] = productive || grid[27]; // mark today
//     const days = grid.filter(Boolean).length;
//     const updated = { ...stats, streakGrid: grid, streakDays: days };
//     setStats(updated); saveStats(updated);
//   };

//   const claimReward = (cost: number, label: string) => {
//     if (stats.points < cost) return;
//     const updated = { ...stats, points: stats.points - cost };
//     setStats(updated); saveStats(updated);
//     setJustUnlocked(`Claimed: ${label}`);
//   };

//   /** -----------------------------
//    * Mini components
//    * ----------------------------- */
//   const BadgePill: React.FC<{label: string; icon: React.ReactNode; ok?: boolean}> = ({ label, icon, ok }) => (
//     <div className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs ${ok ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-muted/30 border-muted/40 text-muted-foreground"}`}>
//       {icon}{label}
//     </div>
//   );

//   const StatChip: React.FC<{icon: React.ReactNode; label: string; value: string}> = ({ icon, label, value }) => (
//     <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
//       {icon}
//       <div>
//         <div className="text-xs text-muted-foreground">{label}</div>
//         <div className="font-semibold">{value}</div>
//       </div>
//     </div>
//   );

//   const LeaderboardRow: React.FC<{n:number; name:string; score:number; you?:boolean}> = ({n,name,score,you}) => (
//     <div className={`flex items-center justify-between rounded-lg px-3 py-2 ${you ? "bg-primary/10 border border-primary/30" : "bg-muted/20"}`}>
//       <div className="flex items-center gap-3">
//         <Badge variant={you ? "default" : "outline"}>#{n}</Badge>
//         <span className={`font-medium ${you ? "text-primary" : ""}`}>{name}</span>
//       </div>
//       <div className="flex items-center gap-2">
//         <Coins className="h-4 w-4 opacity-70" />
//         <span className="font-semibold">{score}</span>
//       </div>
//     </div>
//   );

//   const shareText = `🏆 My SmartDesk stats — Level ${stats.level}, ${stats.tasksCompleted} tasks, ${stats.streakDays}-day streak! #Productivity`;

//   /** -----------------------------
//    * UI
//    * ----------------------------- */
//   return (
//     <div className="min-h-screen pb-20 pt-8">
//       <Confetti fire={!!justUnlocked} />
//       <div className="container mx-auto px-4 max-w-6xl">
//         {/* Header */}
//         <div className="mb-6">
//           <div className="flex items-center gap-3">
//             <Trophy className="h-8 w-8 text-secondary" />
//             <h1 className="text-4xl font-bold text-glow-magenta">Achievements</h1>
//           </div>
//           <p className="text-muted-foreground">Track milestones, unlock rewards, and flex your focus.</p>
//         </div>

//         {/* Top: Level & Quick Stats */}
//         <div className="grid md:grid-cols-3 gap-4 mb-6">
//           <Card className="p-6 flex items-center gap-6">
//             <Ring value={levelProgress} label={`Level ${stats.level}/${levelCap}`} />
//             <div className="flex-1">
//               <div className="flex items-center gap-2 mb-2">
//                 <Crown className="h-4 w-4 text-primary" />
//                 <div className="font-semibold">XP Progress</div>
//               </div>
//               <Progress value={levelProgress} />
//               <div className="text-xs text-muted-foreground mt-1">{stats.xp % 100}/100 XP to next level</div>
//               <div className="mt-3 flex gap-2">
//                 <Button size="sm" onClick={()=>gainXP(8)} variant="outline"><Sparkles className="h-4 w-4 mr-1" />Gain 8 XP</Button>
//                 <Button size="sm" onClick={()=>gainXP(25)}><Rocket className="h-4 w-4 mr-1" />Boost +25 XP</Button>
//               </div>
//             </div>
//           </Card>

//           <Card className="p-6">
//             <div className="flex items-center gap-2 mb-3">
//               <Flame className="h-4 w-4 text-secondary" />
//               <div className="font-semibold">Streak (last 4 weeks)</div>
//             </div>
//             <div className="grid grid-cols-7 gap-1">
//               {stats.streakGrid.map((on, i) => (
//                 <div key={i} className={`h-6 rounded ${on ? "bg-emerald-500/80" : "bg-emerald-500/15"}`} />
//               ))}
//             </div>
//             <div className="text-xs text-muted-foreground mt-2">{stats.streakDays} active days</div>
//             <div className="mt-3 flex items-center justify-between">
//               <BadgePill label="7-day" icon={<CheckCircle2 className="h-3 w-3" />} ok={stats.streakDays>=7} />
//               <BadgePill label="14-day" icon={<CheckCircle2 className="h-3 w-3" />} ok={stats.streakDays>=14} />
//               <BadgePill label="28-day" icon={<CheckCircle2 className="h-3 w-3" />} ok={stats.streakDays>=28} />
//               <div className="flex items-center gap-2">
//                 <span className="text-xs text-muted-foreground">Auto reset</span>
//                 <Switch checked={autoReset} onCheckedChange={setAutoReset}/>
//               </div>
//             </div>
//           </Card>

//           <Card className="p-6">
//             <div className="flex items-center justify-between">
//               <div className="font-semibold flex items-center gap-2"><Coins className="h-4 w-4" />Points Store</div>
//               <div className="text-sm">Balance: <span className="font-semibold">{stats.points}</span></div>
//             </div>
//             <div className="mt-3 space-y-2">
//               <div className="flex items-center justify-between rounded-lg border p-2">
//                 <div className="flex items-center gap-2"><Gift className="h-4 w-4"/><span>Theme Voucher</span></div>
//                 <Button size="sm" variant="outline" onClick={()=>claimReward(50,"Theme Voucher")} disabled={stats.points<50}>50</Button>
//               </div>
//               <div className="flex items-center justify-between rounded-lg border p-2">
//                 <div className="flex items-center gap-2"><Rocket className="h-4 w-4"/><span>Focus Booster</span></div>
//                 <Button size="sm" variant="outline" onClick={()=>claimReward(80,"Focus Booster")} disabled={stats.points<80}>80</Button>
//               </div>
//               <div className="flex items-center justify-between rounded-lg border p-2">
//                 <div className="flex items-center gap-2"><Crown className="h-4 w-4"/><span>Pro Badge</span></div>
//                 <Button size="sm" variant="outline" onClick={()=>claimReward(120,"Pro Badge")} disabled={stats.points<120}>120</Button>
//               </div>
//             </div>
//           </Card>
//         </div>

//         {/* Achievements Grid */}
//         <div className="grid lg:grid-cols-3 gap-4 mb-8">
//           {/* Early Bird */}
//           <Card className={`p-5 ${stats.earlyBirdUnlocked ? "ring-1 ring-emerald-500/40" : ""}`}>
//             <div className="flex items-start justify-between">
//               <div className="flex items-center gap-3">
//                 <Clock className="h-6 w-6 text-secondary" />
//                 <div>
//                   <div className="font-bold">Early Bird</div>
//                   <div className="text-sm text-muted-foreground">Start before 8 AM</div>
//                 </div>
//               </div>
//               <Badge variant={stats.earlyBirdUnlocked ? "default" : "outline"}>{stats.earlyBirdUnlocked ? "Unlocked" : "Locked"}</Badge>
//             </div>
//             <div className="mt-4">
//               <Button disabled={stats.earlyBirdUnlocked} onClick={earlyStart} className="w-full">
//                 <Timer className="h-4 w-4 mr-2" /> Mark Early Start
//               </Button>
//             </div>
//           </Card>

//           {/* Focus Master */}
//           <Card className="p-5">
//             <div className="flex items-start justify-between">
//               <div className="flex items-center gap-3">
//                 <Target className="h-6 w-6 text-secondary" />
//                 <div>
//                   <div className="font-bold">Focus Master</div>
//                   <div className="text-sm text-muted-foreground">3h uninterrupted work</div>
//                 </div>
//               </div>
//               <Badge variant={focus3h>=180 ? "default" : "outline"}>{focus3h>=180 ? "Unlocked" : "In progress"}</Badge>
//             </div>
//             <div className="mt-4">
//               <Progress value={(focus3h/180)*100}/>
//               <div className="text-xs text-muted-foreground mt-1">{focus3h} / 180 min</div>
//               <Button onClick={focus25m} variant="outline" className="w-full mt-3"><Repeat2 className="h-4 w-4 mr-2" /> +25m Focus</Button>
//             </div>
//           </Card>

//           {/* Task Slayer */}
//           <Card className="p-5">
//             <div className="flex items-start justify-between">
//               <div className="flex items-center gap-3">
//                 <Sword className="h-6 w-6 text-secondary" />
//                 <div>
//                   <div className="font-bold">Task Slayer</div>
//                   <div className="text-sm text-muted-foreground">10 goals/day</div>
//                 </div>
//               </div>
//               <Badge variant={stats.goalsDoneToday>=10 ? "default" : "outline"}>{stats.goalsDoneToday>=10 ? "Unlocked" : "In progress"}</Badge>
//             </div>
//             <div className="mt-4">
//               <Progress value={(stats.goalsDoneToday/goalsTarget)*100}/>
//               <div className="text-xs text-muted-foreground mt-1">{stats.goalsDoneToday} / {goalsTarget} today</div>
//               <Button onClick={completeTask} className="w-full mt-3"><CheckCircle2 className="h-4 w-4 mr-2" /> Complete Task</Button>
//             </div>
//           </Card>

//           {/* Productivity Streak */}
//           <Card className="p-5">
//             <div className="flex items-start justify-between">
//               <div className="flex items-center gap-3">
//                 <Flame className="h-6 w-6 text-secondary" />
//                 <div>
//                   <div className="font-bold">Productivity Streak</div>
//                   <div className="text-sm text-muted-foreground">7 days consistent</div>
//                 </div>
//               </div>
//               <Badge variant={stats.streakDays>=7 ? "default" : "outline"}>{stats.streakDays>=7 ? "Unlocked" : "In progress"}</Badge>
//             </div>
//             <div className="mt-4">
//               <Progress value={Math.min(100,(stats.streakDays/7)*100)}/>
//               <div className="text-xs text-muted-foreground mt-1">{Math.min(stats.streakDays,7)} / 7</div>
//             </div>
//           </Card>

//           {/* Level 10 Warrior */}
//           <Card className="p-5">
//             <div className="flex items-start justify-between">
//               <div className="flex items-center gap-3">
//                 <Award className="h-6 w-6 text-secondary" />
//                 <div>
//                   <div className="font-bold">Level 10 Warrior</div>
//                   <div className="text-sm text-muted-foreground">Reach level 10</div>
//                 </div>
//               </div>
//               <Badge variant={stats.level>=10 ? "default" : "outline"}>{stats.level>=10 ? "Unlocked" : "In progress"}</Badge>
//             </div>
//             <div className="mt-4">
//               <Ring value={Math.min(100,(stats.level/10)*100)} label={`Lv ${stats.level}`} />
//             </div>
//           </Card>

//           {/* Grand Master */}
//           <Card className="p-5">
//             <div className="flex items-start justify-between">
//               <div className="flex items-center gap-3">
//                 <Crown className="h-6 w-6 text-secondary" />
//                 <div>
//                   <div className="font-bold">Grand Master</div>
//                   <div className="text-sm text-muted-foreground">100 tasks total</div>
//                 </div>
//               </div>
//               <Badge variant={stats.tasksCompleted>=tasksTarget ? "default" : "outline"}>{stats.tasksCompleted>=tasksTarget ? "Unlocked" : "In progress"}</Badge>
//             </div>
//             <div className="mt-4">
//               <Progress value={Math.min(100,(stats.tasksCompleted/tasksTarget)*100)} />
//               <div className="text-xs text-muted-foreground mt-1">{stats.tasksCompleted} / {tasksTarget}</div>
//             </div>
//           </Card>
//         </div>

//         {/* Quests + Leaderboard + Share */}
//         <div className="grid lg:grid-cols-3 gap-4">
//           {/* Daily/Weekly Quests */}
//           <Card className="p-5">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="h-5 w-5 text-secondary" />
//               <div className="font-semibold">Quests</div>
//             </div>
//             <div className="space-y-3">
//               <Quest
//                 title="Daily: 2 Pomodoros"
//                 reward="+15 XP • +10 pts"
//                 action={() => { focus25m(); focus25m(); }}
//               />
//               <Quest
//                 title="Daily: Finish 3 tasks"
//                 reward="+18 XP • +12 pts"
//                 action={() => { completeTask(); completeTask(); completeTask(); }}
//               />
//               <Quest
//                 title="Weekly: 10 Tasks"
//                 reward="+30 XP • +20 pts"
//                 action={() => { for(let i=0;i<10;i++) completeTask(); }}
//               />
//             </div>
//           </Card>

//           {/* Leaderboard */}
//           <Card className="p-5">
//             <div className="flex items-center gap-2 mb-3">
//               <Trophy className="h-5 w-5 text-secondary" />
//               <div className="font-semibold">Leaderboard</div>
//             </div>
//             <div className="space-y-2">
//               <LeaderboardRow n={1} name="Aarav" score={260} />
//               <LeaderboardRow n={2} name="Ishita" score={220} />
//               <LeaderboardRow n={3} name="Rahul" score={205} />
//               <LeaderboardRow n={4} name="You" score={stats.points} you />
//             </div>
//           </Card>

//           {/* Share / Export */}
//           <Card className="p-5">
//             <div className="flex items-center gap-2 mb-3">
//               <Share2 className="h-5 w-5 text-secondary" />
//               <div className="font-semibold">Share your progress</div>
//             </div>
//             <Dialog open={shareOpen} onOpenChange={setShareOpen}>
//               <div className="flex gap-2">
//                 <Input readOnly value={shareText} />
//                 <Button variant="outline" onClick={() => { navigator.clipboard.writeText(shareText); setShareOpen(true); }}>
//                   <Copy className="h-4 w-4" />
//                 </Button>
//                 <DialogTrigger asChild>
//                   <Button><Share2 className="h-4 w-4 mr-1" />Preview</Button>
//                 </DialogTrigger>
//               </div>
//               <DialogContent>
//                 <DialogHeader>
//                   <DialogTitle>Post Preview</DialogTitle>
//                 </DialogHeader>
//                 <div className="rounded-xl border p-4 bg-card">
//                   <div className="flex items-center gap-2 mb-2">
//                     <Trophy className="h-4 w-4 text-yellow-500" />
//                     <span className="font-semibold">SmartDesk</span>
//                   </div>
//                   <p className="whitespace-pre-wrap">{shareText}</p>
//                 </div>
//               </DialogContent>
//             </Dialog>
//           </Card>
//         </div>

//         {/* Actions Sandbox (demo controls) */}
//         <Card className="p-5 mt-6">
//           <div className="flex items-center gap-2 mb-3">
//             <Rocket className="h-5 w-5 text-secondary" />
//             <div className="font-semibold">Demo Controls (for mentor live)</div>
//           </div>
//           <div className="flex flex-wrap gap-2">
//             <Button variant="outline" onClick={completeTask}><CheckCircle2 className="h-4 w-4 mr-1" />Complete Task</Button>
//             <Button variant="outline" onClick={focus25m}><Clock className="h-4 w-4 mr-1" />+25m Focus</Button>
//             <Button variant="outline" onClick={()=>gainXP(50)}><Sparkles className="h-4 w-4 mr-1" />+50 XP</Button>
//             <Button variant="outline" onClick={earlyStart}><Timer className="h-4 w-4 mr-1" />Early Start</Button>
//           </div>
//           {justUnlocked && (
//             <div className="mt-3 text-sm">
//               🎉 <span className="font-semibold">{justUnlocked}</span> unlocked!
//             </div>
//           )}
//         </Card>

//         {/* Footer tips */}
//         <div className="text-xs text-muted-foreground mt-6">
//           Tip: All progress is saved locally (no server). Wire real data later by mapping your task/focus events to the action handlers.
//         </div>
//       </div>
//     </div>
//   );
// };

// /** Quest item */
// const Quest: React.FC<{ title: string; reward: string; action: () => void }> = ({ title, reward, action }) => {
//   const [done, setDone] = useState(false);
//   return (
//     <div className={`rounded-lg border p-3 ${done ? "bg-emerald-500/10 border-emerald-500/40" : "bg-muted/20"}`}>
//       <div className="flex items-center justify-between">
//         <div>
//           <div className="font-medium">{title}</div>
//           <div className="text-xs text-muted-foreground">{reward}</div>
//         </div>
//         <Button size="sm" onClick={()=>{ if(!done){ action(); setDone(true);} }} disabled={done}>
//           {done ? "Claimed" : "Start"}
//         </Button>
//       </div>
//     </div>
//   );
// };

// export default Achievements;

// src/components/Achievements.tsx

// src/pages/Achievements.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  auth,
  db,
  ensureUser,
  doc,
  getDoc,
  setDoc,
  runTransaction,
  serverTimestamp,
  collection,
  query,
  orderBy,
  onSnapshot,
  limit,
} from "@/firebase";

// Build a per-account identifier: google provider UID or email if present, otherwise Firebase uid.
const getAccountId = () => {
  const u = auth.currentUser;
  if (!u) return undefined;

  // Prefer a non-anonymous provider (e.g., Google)
  const primary = u.providerData.find(p => p.providerId !== "anonymous");
  // Use provider UID first (unique per Google account), else email, else Firebase uid
  return primary?.uid || u.email || u.uid;
};

/* -------------------- Utils -------------------- */
const todayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const hash = (s: string) => {
  // lightweight deterministic hash
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return h >>> 0;
};

/* -------------------- Puzzles -------------------- */
type Puzzle = { id: string; q: string; options: string[]; correctIndex: number };

const ALL_PUZZLES: Puzzle[] = [
  { id: "seq_3_6_12", q: "Next number? 3, 6, 12, 24, ?", options: ["28", "36", "48", "44"], correctIndex: 2 },
  { id: "square_series", q: "Next? 1, 4, 9, 16, ?", options: ["20", "25", "27", "36"], correctIndex: 1 },
  { id: "emoji_math", q: "🍎=2, 🍌=3, 🍇=4 ⇒ 🍎 + 🍌 × 🍇 = ?", options: ["14", "18", "20", "24"], correctIndex: 0 },
  { id: "binary_10110", q: "Binary 10110 (decimal)?", options: ["20", "22", "24", "26"], correctIndex: 1 },
  { id: "clock_230", q: "Angle at 2:30 (°)?", options: ["45", "75", "90", "105"], correctIndex: 1 },
  { id: "nxn1", q: "2→6, 3→12, 4→20, 5→?", options: ["25", "28", "30", "35"], correctIndex: 2 },
  { id: "reverse_shift", q: "Reverse 'SMART' & shift each letter +1 ⇒ ?", options: ["USBNT", "TRZQU", "URNBU", "UTNRU"], correctIndex: 0 },
  { id: "anagram_tool", q: "From 'SMARTDESK' a 4-letter productivity tool:", options: ["MASK", "TASK", "STEM", "DESK"], correctIndex: 1 },
];

// shuffle the puzzles randomly on every load
const PUZZLES = ALL_PUZZLES.sort(() => Math.random() - 0.5);


/* -------------------- Rewards -------------------- */
const REWARDS = [
  { label: "+25 XP", value: 25, weight: 35 },
  { label: "+50 XP", value: 50, weight: 28 },
  { label: "+75 XP", value: 75, weight: 15 },
  { label: "Nothing 😢", value: 0, weight: 12 },
  { label: "+100 XP (rare)", value: 100, weight: 10 },
];
const pickWeighted = <T extends { weight: number }>(arr: T[]) => {
  const total = arr.reduce((a, b) => a + b.weight, 0);
  let r = Math.random() * total;
  for (const it of arr) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return arr[arr.length - 1];
};

/* -------------------- Types -------------------- */
type DailyState = {
  puzzleId: string;
  attemptsUsed: number;
  solved: boolean;
  spinUnlocked: boolean;
  spinUsed: boolean;
  createdAt?: any;
};
type Leader = { uid: string; displayName: string; email?: string | null; photoURL?: string | null; xp: number };

/* -------------------- UI helpers -------------------- */
const neonCard =
  "bg-[#0c0f17]/70 backdrop-blur border border-[#46f0cf]/20 shadow-[0_0_40px_rgba(108,99,255,0.15)] rounded-2xl";

/* -------------------- Component -------------------- */
export default function Achievements() {
  const [uid, setUid] = useState<string>();
  const [accountId, setAccountId] = useState<string | undefined>(undefined);

  const [me, setMe] = useState<Leader>();
  const [xp, setXp] = useState<number>(0);

  const [daily, setDaily] = useState<DailyState>();
  const [loadingDaily, setLoadingDaily] = useState(true);

  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ label: string; value: number } | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  const dayKey = useMemo(todayKey, []);
  const puzzle = useMemo(
    () => (daily ? PUZZLES.find((p) => p.id === daily.puzzleId) || PUZZLES[0] : PUZZLES[0]),
    [daily]
  );

  /* ---------- Auth + bootstrap (realtime listeners) ---------- */
  useEffect(() => {
  (async () => {
    const user = await ensureUser();              // you already have this
    const accId = getAccountId();                 // <- new
    setAccountId(accId);
    if (!accId) return;

    // ---- Profile (realtime) ----
    onSnapshot(doc(db, "users", accId), (snap) => {
      const d = snap.data() as any;
      if (d) {
        setMe({
          uid: accId,
          displayName: d.displayName || "Player",
          email: d.email || user.email || null,
          photoURL: d.photoURL || user.photoURL || null,
          xp: d.xp || 0,
        });
        setXp(d.xp || 0);
      } else {
        // create minimal profile if missing
        setDoc(doc(db, "users", accId), {
          displayName: user.displayName || "Player",
          email: user.email || null,
          photoURL: user.photoURL || null,
          xp: 0,
          createdAt: serverTimestamp(),
        }, { merge: true });
      }
    });

    // ---- Daily doc (per account + day) ----
    const dref = doc(db, "users", accId, "daily", dayKey);
    const dSnap = await getDoc(dref);
    if (!dSnap.exists()) {
      // Pick puzzle index *deterministically per account per day*
      const idx = (hash(`${accId}_${dayKey}`) % ALL_PUZZLES.length + ALL_PUZZLES.length) % ALL_PUZZLES.length;
      await setDoc(dref, {
        puzzleId: ALL_PUZZLES[idx].id,
        attemptsUsed: 0,
        solved: false,
        spinUnlocked: false,
        spinUsed: false,
        createdAt: serverTimestamp(),
      } as DailyState);
    }
    onSnapshot(dref, (dd) => {
      setDaily(dd.data() as DailyState);
      setLoadingDaily(false);
    });

    // ---- Leaderboard (top 10 by XP) ----
    const qy = query(collection(db, "users"), orderBy("xp", "desc"), limit(10));
    onSnapshot(qy, (qs) => {
      const arr: Leader[] = [];
      qs.forEach((d) => {
        const v = d.data() as any;
        arr.push({
          uid: d.id,
          displayName: v.displayName || "Player",
          email: v.email || null,
          photoURL: v.photoURL || null,
          xp: v.xp || 0,
        });
      });
      setLeaders(arr);
    });
  })();
}, [dayKey]);


  /* ---------- Answer (2 attempts) with transaction ---------- */
  const answer = async (choice: number) => {
  if (!accountId || !daily) return;
  const dref = doc(db, "users", accountId, "daily", dayKey);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(dref);
    const cur = snap.data() as DailyState | undefined;
    if (!cur) return;
    if (cur.solved || cur.attemptsUsed >= 2) return;

    const correct = (ALL_PUZZLES.find((p) => p.id === cur.puzzleId)?.correctIndex ?? -1) === choice;
    const next: Partial<DailyState> = { attemptsUsed: cur.attemptsUsed + 1 };
    if (correct) {
      next.solved = true;
      next.spinUnlocked = true;
    }
    tx.update(dref, next);
  });

  if ((ALL_PUZZLES.find((p) => p.id === daily.puzzleId)?.correctIndex ?? -1) === choice) {
    confetti({ particleCount: 120, spread: 70 });
  }
};


  /* ---------- Spin (xp + mark used) with transaction ---------- */
  const spin = async () => {
  if (!accountId || !daily || spinning || !daily.spinUnlocked || daily.spinUsed) return;
  setSpinning(true);
  setResult(null);

  const turns = 5 + Math.random() * 3;
  if (wheelRef.current) {
    wheelRef.current.style.transition = "transform 2.4s cubic-bezier(0.22, 1, 0.36, 1)";
    wheelRef.current.style.transform = `rotate(${turns * 360}deg)`;
  }

  setTimeout(async () => {
    const reward = pickWeighted(REWARDS);
    await runTransaction(db, async (tx) => {
      const dref = doc(db, "users", accountId, "daily", dayKey);
      const uref = doc(db, "users", accountId);
      const d = await tx.get(dref);
      const u = await tx.get(uref);
      const ds = d.data() as DailyState | undefined;
      const us = u.data() as any;

      if (!ds || ds.spinUsed || !ds.spinUnlocked) return;
      tx.update(dref, { spinUsed: true });
      tx.set(uref, { xp: (us?.xp || 0) + reward.value, updatedAt: serverTimestamp() }, { merge: true });
    });

    if (reward.value > 0) confetti({ particleCount: 160, spread: 60 });
    setResult(reward);
    setSpinning(false);
  }, 2500);
};


  /* ---------- Derived ---------- */
  const attemptsLeft = Math.max(0, 2 - (daily?.attemptsUsed ?? 0));
  const canAnswer = !!daily && !daily.solved && attemptsLeft > 0;
  const spinState = daily?.spinUnlocked ? (daily.spinUsed ? "Used today" : "Unlocked") : "Locked";

  /* -------------------- UI -------------------- */
  return (
    <div className="min-h-screen w-full bg-[#0c0f17] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className={`${neonCard} p-6`}>
          <div className="text-sm opacity-80 mb-2">Profile</div>
          <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#46f0cf] to-[#8a5cff]">
            {me?.displayName || "Player"}
          </div>
          <div className="mt-3 text-lg">
            XP: <span className="font-semibold">{xp}</span>
          </div>
          <div className="text-xs opacity-70 break-all">{me?.email || "anonymous"}</div>
          <div className="text-[11px] opacity-60 mt-1">Day: {dayKey}</div>
        </div>

        {/* Daily Puzzle + Spin */}
        <div className={`${neonCard} p-6 lg:col-span-2`}>
          <div className="text-sm opacity-80 mb-1">🎯 Daily Puzzle</div>
          {loadingDaily || !daily ? (
            <div className="opacity-70">Loading...</div>
          ) : (
            <>
              <div className="text-lg font-semibold mb-3">{puzzle.q}</div>
              <div className="grid sm:grid-cols-2 gap-2">
                {puzzle.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => answer(i)}
                    disabled={!canAnswer}
                    className={`p-3 rounded-lg border bg-[#11182a] text-left hover:shadow-[0_0_18px_rgba(70,240,207,.25)]
                    ${
                      canAnswer
                        ? "border-[#46f0cf55] hover:border-[#46f0cfaa]"
                        : "opacity-60 cursor-not-allowed border-white/10"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="text-sm">
                  Attempts left: <span className="font-semibold">{attemptsLeft}</span>
                </div>
                <div className="text-sm">{daily.solved ? "✅ Solved" : "Solve to unlock Spin"}</div>
              </div>
            </>
          )}

          {/* Spin wheel */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm opacity-80">🎡 Spin Wheel</div>
              <div className="text-xs opacity-70">{spinState}</div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="relative w-60 h-60">
                <div
                  ref={wheelRef}
                  className="absolute inset-0 rounded-full border-4 border-[#46f0cf55]"
                  style={{ transform: "rotate(0deg)" }}
                >
                  <div className="absolute inset-2 rounded-full grid grid-cols-2 grid-rows-2 overflow-hidden text-xs">
                    <div className="bg-[#162034] flex items-center justify-center">+25 XP</div>
                    <div className="bg-[#1a2440] flex items-center justify-center">+50 XP</div>
                    <div className="bg-[#162034] flex items-center justify-center">+75 XP</div>
                    <div className="bg-[#1a2440] flex items-center justify-center">Nothing 😢</div>
                  </div>
                </div>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-[16px] border-l-transparent border-r-transparent border-b-[#ffd66b]" />
              </div>

              <div className="flex-1">
                <button
                  onClick={spin}
                  disabled={!daily?.spinUnlocked || daily?.spinUsed || spinning}
                  className={`px-5 py-3 rounded-lg border
                    ${
                      !daily?.spinUnlocked || daily?.spinUsed || spinning
                        ? "border-white/10 bg-[#0f1424] opacity-60 cursor-not-allowed"
                        : "border-[#46f0cf55] bg-[#11182a] hover:shadow-[0_0_18px_rgba(70,240,207,.25)]"
                    }`}
                >
                  {spinning ? "Spinning..." : daily?.spinUsed ? "Come back tomorrow" : "Spin"}
                </button>

                {result && (
                  <div className="mt-3 text-lg">
                    Result:{" "}
                    <span className={result.value > 0 ? "text-emerald-300" : "text-white/70"}>
                      {result.label}
                    </span>
                  </div>
                )}
                <div className="mt-2 text-xs opacity-70">Solve the puzzle to unlock the spin. One spin per day.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard full width */}
      <div className="max-w-7xl mx-auto mt-6">
        <div className={`${neonCard} p-6`}>
          <div className="text-lg font-semibold mb-4">🏆 Leaderboard</div>
          <div className="grid md:grid-cols-12 gap-4">
            {/* top 3 medal cards */}
            <div className="md:col-span-3 flex flex-col gap-3">
              {leaders.slice(0, 3).map((u, idx) => (
                <div
                  key={u.uid}
                  className={`rounded-xl p-4 border flex items-center justify-between
                    ${
                      idx === 0
                        ? "bg-[#1b1530] border-yellow-400/40 shadow-[0_0_28px_rgba(251,191,36,.25)]"
                        : idx === 1
                        ? "bg-[#121a2c] border-gray-300/40 shadow-[0_0_28px_rgba(209,213,219,.2)]"
                        : "bg-[#1b1712] border-amber-700/40 shadow-[0_0_28px_rgba(180,83,9,.2)]"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}</div>
                    <div>
                      <div className="font-semibold">{u.displayName}</div>
                      <div className="text-xs opacity-70">{u.email || "anonymous"}</div>
                    </div>
                  </div>
                  <div className="text-emerald-300 font-bold">{u.xp} XP</div>
                </div>
              ))}
            </div>

            {/* rest table */}
            <div className="md:col-span-9">
              <div className="rounded-xl border border-white/10 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-white/5 text-left">
                    <tr>
                      <th className="px-4 py-2">#</th>
                      <th className="px-4 py-2">Player</th>
                      <th className="px-4 py-2">Email</th>
                      <th className="px-4 py-2 text-right">XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaders.map((u, i) => (
                      <tr
                        key={u.uid}
                        className={`border-t border-white/10 ${
                          u.uid === uid ? "bg-[#132026]" : "bg-transparent"
                        }`}
                      >
                        <td className="px-4 py-2">{i + 1}</td>
                        <td className="px-4 py-2 font-medium">{u.displayName}</td>
                        <td className="px-4 py-2 opacity-70">{u.email || "—"}</td>
                        <td className="px-4 py-2 text-right font-semibold">{u.xp}</td>
                      </tr>
                    ))}
                    {leaders.length === 0 && (
                      <tr>
                        <td className="px-4 py-3 opacity-70" colSpan={4}>
                          No players yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="text-xs opacity-60 mt-2">Top 10 updates in real time.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
