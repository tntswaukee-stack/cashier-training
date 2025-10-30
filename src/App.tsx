
import React, { useEffect, useMemo, useState } from "react";

type Lesson =
  | { id: string; title: string; type: "text"; content: string }
  | { id: string; title: string; type: "steps"; steps: string[] }
  | { id: string; title: string; type: "flashcards"; cards: { front: string; back: string }[] };

type QuizQuestion =
  | { id: string; type: "mc"; prompt: string; choices: string[]; correctIndex: number; feedback?: string }
  | { id: string; type: "tf"; prompt: string; answerTrue: boolean; feedback?: string };

type Quiz = { id: string; passingScore: number; questions: QuizQuestion[] };

type TrainingModule = {
  id: string;
  title: string;
  estMinutes: number;
  objectives: string[];
  lessons: Lesson[];
  quiz: Quiz;
};

type StoredProgress = {
  traineeName?: string;
  completedLessons: Record<string, boolean>;
  quizScores: Record<string, number>;
  unlockedModules: string[];
  trainerNotes: string;
};

const MODULES: TrainingModule[] = [
  {
    id: "welcome-orientation",
    title: "Welcome & Orientation",
    estMinutes: 10,
    objectives: [
      "Understand TNT’s mission, values, and culture",
      "Know the store layout and key staff",
      "Follow uniform & hygiene standards",
      "Use the training portal effectively"
    ],
    lessons: [
      { id: "mission-values", title: "TNT’s Mission, Values, Culture", type: "text", content: "Welcome to TNT’s Tacos N’ Tortas! Our guests come first. We serve fast, friendly, accurate orders with pride and hospitality." },
      { id: "store-layout-staff", title: "Store Layout & Key Staff", type: "text", content: "Front counter, POS (Square), beverage station, expo, pickup/drive-thru, restrooms. Meet your manager, shift leads, expo/kitchen leads." },
      { id: "uniform-hygiene", title: "Uniform & Hygiene", type: "steps", steps: ["Clean uniform & name tag", "Hair tied/hat", "Handwashing every 30 min or as needed", "No jewelry near food", "Gloves when handling ready-to-eat items"] },
      { id: "using-portal", title: "Using the Training Portal", type: "text", content: "Complete modules in order. Pass each quiz (≥ 80%) to unlock the next. Trainer may unlock modules as needed." }
    ],
    quiz: {
      id: "quiz-welcome-orientation",
      passingScore: 80,
      questions: [
        { id: "q1", type: "tf", prompt: "Handwashing should happen at least every 30 minutes or as needed.", answerTrue: true, feedback: "Hand hygiene is a core standard." },
        { id: "q2", type: "mc", prompt: "What unlocks the next module?", choices: ["Time spent in lessons", "Passing the quiz", "Manager approval only", "Finishing orientation"], correctIndex: 1, feedback: "Pass each quiz to unlock the next module." }
      ]
    }
  },
  {
    id: "menu",
    title: "Menu Knowledge",
    estMinutes: 15,
    objectives: [
      "Learn core menu categories and best-sellers",
      "Understand modifiers (salsa heat, add-ons)",
      "Confidently recommend items"
    ],
    lessons: [
      { id: "menu-overview", title: "Menu Overview", type: "text", content: "Tacos, tortas, bowls, sides, beverages. Note best-sellers and seasonal items." },
      { id: "modifiers", title: "Modifiers & Add-ons", type: "text", content: "Salsa (mild/medium/hot), extra protein, cheese, guac, combo options." },
      { id: "flashcards-menu", title: "Flashcards: Menu & Prices", type: "flashcards", cards: [
        { front: "Best-seller taco?", back: "Carnitas Taco (example—edit to your best seller)" },
        { front: "Combo upcharge includes…", back: "Fountain drink + side (edit to your policy)" }
      ]}
    ],
    quiz: {
      id: "quiz-menu",
      passingScore: 80,
      questions: [
        { id: "q1", type: "mc", prompt: "Which is a common add-on?", choices: ["Extra guac", "Caviar", "Foie gras", "Gold leaf"], correctIndex: 0, feedback: "Update choices to match your menu." },
        { id: "q2", type: "tf", prompt: "Salsa heat level should be confirmed during order-taking.", answerTrue: true }
      ]
    }
  },
  {
    id: "pos-square",
    title: "Square POS Basics & Order Flow",
    estMinutes: 20,
    objectives: [
      "Sign in/out with employee passcode",
      "Start tickets and select order types (dine-in, takeout, drive-thru)",
      "Add items & modifiers correctly",
      "Use voids/refunds with manager approval"
    ],
    lessons: [
      { id: "square-login", title: "Sign In / Out (Square)", type: "steps", steps: ["Tap 'Sign In' on Square Register/Stand", "Enter your employee passcode", "Confirm your name appears on the till", "Sign out when leaving the station"] },
      { id: "square-order-types", title: "Order Types", type: "text", content: "Choose the correct order type (dine-in, takeout, drive-thru) so tickets route correctly and reports stay accurate." },
      { id: "square-add-items", title: "Adding Items & Modifiers", type: "steps", steps: ["Tap item category", "Select item", "Choose modifiers (salsa heat, add-ons)", "Review cart before payment"] },
      { id: "square-voids-refunds", title: "Voids vs Refunds (Square)", type: "text", content: "Voids remove items before payment is captured. Refunds return money after payment. Both require manager approval per TNT policy." }
    ],
    quiz: {
      id: "quiz-pos-square",
      passingScore: 80,
      questions: [
        { id: "q1", type: "mc", prompt: "You sign in to Square using…", choices: ["Email + password", "FaceID", "Employee passcode", "Manager swipe only"], correctIndex: 2 },
        { id: "q2", type: "tf", prompt: "Refunds happen after a payment, while voids are before payment.", answerTrue: true },
        { id: "q3", type: "mc", prompt: "Why select the correct order type?", choices: ["It looks nice", "Routes tickets & reporting correctly", "It changes prices", "No reason"], correctIndex: 1 }
      ]
    }
  },
  {
    id: "payments-square",
    title: "Cash Handling & Payments (Square)",
    estMinutes: 15,
    objectives: [
      "Open/close drawer counts",
      "Accept tap/dip/swipe, cash, tips",
      "Use tip & receipt screens correctly",
      "Prevent shortages/overages"
    ],
    lessons: [
      { id: "drawer-counts", title: "Drawer Counts (Open/Close)", type: "steps", steps: ["Count with trainer/manager", "Log opening amount", "Record drops as needed", "Reconcile at close"] },
      { id: "square-take-payment", title: "Taking Payment on Square", type: "steps", steps: ["Tap 'Charge'", "Present card reader (tap/dip/swipe)", "For cash: enter amount received", "Have guest choose tip on screen if enabled", "Offer receipt: print, text, or email"] },
      { id: "change-receipts", title: "Change & Receipts", type: "text", content: "Announce bill received, leave it visible, count back change verbally, attach/deliver receipt." },
      { id: "prevent-variance", title: "Preventing Variance", type: "text", content: "One transaction at a time; avoid distractions; if interrupted, restart the count." }
    ],
    quiz: {
      id: "quiz-payments-square",
      passingScore: 80,
      questions: [
        { id: "q1", type: "mc", prompt: "Square accepts which card methods?", choices: ["Tap", "Dip", "Swipe", "All of the above"], correctIndex: 3 },
        { id: "q2", type: "tf", prompt: "Offer printed, texted, or emailed receipts after payment.", answerTrue: true }
      ]
    }
  },
  {
    id: "guest-service",
    title: "Guest Service Excellence",
    estMinutes: 15,
    objectives: [
      "Greet within 5 seconds",
      "Take accurate orders",
      "Handle complaints professionally",
      "Upsell appropriately"
    ],
    lessons: [
      { id: "greeting", title: "5-Second Greeting", type: "text", content: "Make eye contact and welcome the guest within five seconds." },
      { id: "accuracy", title: "Taking Accurate Orders", type: "text", content: "Clarify, repeat back, and confirm modifiers." },
      { id: "recovery", title: "Service Recovery", type: "steps", steps: ["Listen fully", "Apologize & empathize", "Offer solution choices", "Thank the guest"] },
      { id: "upsell", title: "Upselling & Recommendations", type: "text", content: "Suggest popular sides, drinks, or combos based on the order." }
    ],
    quiz: {
      id: "quiz-guest-service",
      passingScore: 80,
      questions: [
        { id: "q1", type: "mc", prompt: "If the line grows while you’re on a large order, you should…", choices: ["Ignore it", "Acknowledge with 'I’ll be right with you'", "Ask them to leave", "Pause current order"], correctIndex: 1 },
        { id: "q2", type: "tf", prompt: "Using the guest’s name is recommended when possible.", answerTrue: true }
      ]
    }
  },
  {
    id: "food-safety",
    title: "Food Safety & Cleanliness",
    estMinutes: 15,
    objectives: [
      "Handwashing & gloves",
      "Cross-contamination prevention",
      "Daily cleaning routines",
      "Chemical safety around food",
      "FIFO basics"
    ],
    lessons: [
      { id: "handwashing", title: "Handwashing & Gloves", type: "text", content: "Wash hands regularly and change gloves between tasks." },
      { id: "cross-contam", title: "Cross-Contamination Prevention", type: "text", content: "Separate raw/ready-to-eat, clean/sanitize surfaces." },
      { id: "cleaning-routines", title: "Daily Cleaning Routines", type: "steps", steps: ["Wipe & sanitize counters", "Clean POS & screens", "Spot mop as needed", "End-of-day deeper clean"] },
      { id: "chemicals", title: "Chemicals Around Food", type: "text", content: "Store and use chemicals per label; never near food/utensils." },
      { id: "fifo", title: "FIFO", type: "text", content: "First-In, First-Out rotation ensures freshness and safety." }
    ],
    quiz: {
      id: "quiz-food-safety",
      passingScore: 80,
      questions: [
        { id: "q1", type: "tf", prompt: "Chemicals should be stored away from food areas.", answerTrue: true },
        { id: "q2", type: "mc", prompt: "FIFO means…", choices: ["Fast In Fast Out", "First In First Out", "Food In Fridge Only", "Find It, File Out"], correctIndex: 1 }
      ]
    }
  },
  {
    id: "team-communication",
    title: "Team Communication",
    estMinutes: 10,
    objectives: [
      "Call out orders clearly",
      "Coordinate with kitchen & expo",
      "Capture shift notes"
    ],
    lessons: [
      { id: "call-outs", title: "Calling Out Orders", type: "text", content: "Announce names/items clearly and confirm with expo." },
      { id: "kitchen-expo", title: "Working with Kitchen & Expo", type: "text", content: "Keep tickets flowing; update when items change." },
      { id: "shift-notes", title: "Shift Change & Notes", type: "text", content: "Share key info for next shift: specials, outages, unresolved issues." }
    ],
    quiz: {
      id: "quiz-team-comms",
      passingScore: 80,
      questions: [
        { id: "q1", type: "tf", prompt: "Shift notes help the next team avoid mistakes.", answerTrue: true }
      ]
    }
  },
  {
    id: "end-of-shift",
    title: "End-of-Shift Procedures",
    estMinutes: 10,
    objectives: [
      "Reconcile drawer",
      "Complete cleaning & closing tasks",
      "Report issues to manager"
    ],
    lessons: [
      { id: "reconcile", title: "Drawer Reconciliation", type: "steps", steps: ["Count with manager", "Complete cash log", "Note discrepancies"] },
      { id: "closing-checklist", title: "Cleaning & Closing Checklist", type: "text", content: "Follow the closing checklist for register area, counters, and floors." },
      { id: "reporting", title: "Reporting Issues", type: "text", content: "Escalate equipment, safety, or guest issues to manager." }
    ],
    quiz: {
      id: "quiz-end-of-shift",
      passingScore: 80,
      questions: [
        { id: "q1", type: "mc", prompt: "When should discrepancies be reported?", choices: ["Next week", "Immediately to manager", "Never", "Only if over $20"], correctIndex: 1 }
      ]
    }
  },
  {
    id: "final-quiz",
    title: "Quiz & Certification",
    estMinutes: 10,
    objectives: [
      "Pass final quiz covering all modules",
      "Complete printable sign-off"
    ],
    lessons: [
      { id: "cert-note", title: "Certification Note", type: "text", content: "Pass the final quiz to complete training, then fill out the sign-off." }
    ],
    quiz: {
      id: "quiz-final",
      passingScore: 80,
      questions: [
        { id: "q1", type: "mc", prompt: "Voids vs Refunds: which happens after payment?", choices: ["Void", "Refund"], correctIndex: 1 },
        { id: "q2", type: "tf", prompt: "Selecting the correct order type affects ticket routing and reports.", answerTrue: true },
        { id: "q3", type: "mc", prompt: "Which receipt options can Square offer?", choices: ["Print", "Text", "Email", "All of the above"], correctIndex: 3 }
      ]
    }
  }
];

const STORAGE_KEY = "tnt-cashier-training";
const defaultProgress: StoredProgress = { traineeName: "", completedLessons: {}, quizScores: {}, unlockedModules: [MODULES[0].id], trainerNotes: "" };

function loadProgress(): StoredProgress {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return defaultProgress; const parsed = JSON.parse(raw); return { ...defaultProgress, ...parsed }; }
  catch { return defaultProgress; }
}
function saveProgress(p: StoredProgress){ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-neutral-50 text-neutral-900">
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-neutral-900 text-white grid place-items-center font-bold">TNT</div>
          <div><h1 className="text-lg font-semibold">Cashier Training Portal</h1><p className="text-xs text-neutral-500">Square Edition • TNT's Tacos N' Tortas</p></div>
        </div>
        <div className="text-xs text-neutral-500">Progress saves automatically</div>
      </div>
    </header>
    <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    <footer className="max-w-6xl mx-auto px-4 py-8 text-sm text-neutral-500">© {new Date().getFullYear()} TNT's Tacos N' Tortas</footer>
  </div>
);
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (<div className={`bg-white rounded-2xl shadow-sm border p-4 ${className || ""}`}>{children}</div>);
const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (<span className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 border">{children}</span>);

function QuizView({ quiz, onComplete }: { quiz: Quiz; onComplete: (scorePct: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, number | boolean | null>>(() => { const init: any = {}; quiz.questions.forEach(q=>init[q.id]=null); return init; });
  const [submitted, setSubmitted] = useState(false);
  const scorePct = useMemo(() => { let correct=0; quiz.questions.forEach(q=>{ const a=answers[q.id]; if(q.type==="mc"&&typeof a==="number"&&a===q.correctIndex) correct++; if(q.type==="tf"&&typeof a==="boolean"&&a===(q as any).answerTrue) correct++;}); return Math.round((correct/quiz.questions.length)*100); }, [answers, quiz.questions]);
  function submit(){ setSubmitted(true); onComplete(scorePct); }
  function reset(){ const init: any={}; quiz.questions.forEach(q=>init[q.id]=null); setAnswers(init); setSubmitted(false); }
  return (
    <Card className="mt-4">
      <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">Knowledge Check</h3><div className="text-sm">Score: <span className="font-semibold">{scorePct}%</span> {submitted && <Pill>{scorePct>=quiz.passingScore?"Pass":"Try again"}</Pill>}</div></div>
      <div className="mt-4 space-y-6">
        {quiz.questions.map((q, idx)=>(
          <div key={q.id} className="border rounded-xl p-4">
            <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-neutral-900 text-white text-xs grid place-items-center">{idx+1}</div><p className="font-medium">{q.prompt}</p></div>
            {q.type==="mc" && (
              <div className="mt-3 grid gap-2">
                {(q as any).choices.map((c: string, i: number)=>{
                  const selected = answers[q.id]===i; const correct=submitted&&i===(q as any).correctIndex; const wrong=submitted&&selected&&i!==(q as any).correctIndex;
                  return <button key={i} onClick={()=>setAnswers((s:any)=>({...s,[q.id]:i}))} className={`text-left border rounded-xl px-3 py-2 transition ${selected?"ring-2 ring-neutral-900":""} ${correct?"bg-green-50 border-green-300":""} ${wrong?"bg-red-50 border-red-300":""}`}>{c}</button>
                })}
              </div>
            )}
            {q.type==="tf" && (
              <div className="mt-3 flex gap-2">
                {[true,false].map(val=>{
                  const selected=answers[q.id]===val; const correct=submitted&&val===(q as any).answerTrue; const wrong=submitted&&selected&&val!==(q as any).answerTrue;
                  return <button key={String(val)} onClick={()=>setAnswers((s:any)=>({...s,[q.id]:val}))} className={`border rounded-xl px-3 py-2 min-w-[100px] ${selected?"ring-2 ring-neutral-900":""} ${correct?"bg-green-50 border-green-300":""} ${wrong?"bg-red-50 border-red-300":""}`}>{val?"True":"False"}</button>
                })}
              </div>
            )}
            {submitted && (q as any).feedback && <p className="mt-2 text-sm text-neutral-600">{(q as any).feedback}</p>}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2">{!submitted ? <button onClick={submit} className="bg-neutral-900 text-white rounded-xl px-4 py-2">Submit</button> : <><button onClick={reset} className="rounded-xl px-4 py-2 border">Retake</button><div className="text-sm text-neutral-600">Passing score: {quiz.passingScore}%</div></>}</div>
    </Card>
  );
}

function LessonView({ lesson, onComplete, completed }: { lesson: Lesson; onComplete: () => void; completed: boolean }) {
  return (
    <Card>
      <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">{lesson.title}</h3><Pill>{completed?"Completed":"In progress"}</Pill></div>
      <div className="mt-3">
        {lesson.type==="text" && <p className="leading-7">{(lesson as any).content}</p>}
        {lesson.type==="steps" && <ol className="list-decimal pl-6 space-y-2">{(lesson as any).steps.map((s: string,i:number)=>(<li key={i}>{s}</li>))}</ol>}
        {lesson.type==="flashcards" && <Flashcards cards={(lesson as any).cards} />}
      </div>
      <div className="mt-4"><button onClick={onComplete} className="rounded-xl px-4 py-2 border">Mark lesson complete</button></div>
    </Card>
  );
}
function Flashcards({ cards }: { cards: { front: string; back: string }[] }) {
  const [i,setI]=useState(0); const [flipped,setFlipped]=useState(false);
  function next(){ setFlipped(false); setI(v=>(v+1)%cards.length); }
  return (<div className="mt-2">
    <div className={`rounded-2xl border p-8 text-center cursor-pointer select-none ${flipped?"bg-neutral-900 text-white":"bg-neutral-50"}`} onClick={()=>setFlipped(f=>!f)}>
      <div className="text-sm text-neutral-500 mb-2">{flipped?"Answer":"Question"}</div>
      <div className="text-xl font-semibold">{flipped?cards[i].back:cards[i].front}</div>
    </div>
    <div className="mt-3 flex items-center justify-between"><div className="text-sm text-neutral-500">Tap card to flip</div><button onClick={next} className="rounded-xl px-3 py-1.5 border">Next</button></div>
  </div>);
}

function TrainerPanel({ progress, setProgress, modules }: { progress: StoredProgress; setProgress: (p: StoredProgress) => void; modules: TrainingModule[] }) {
  const [open, setOpen] = useState(true);
  function toggleModuleUnlock(id: string, checked: boolean){
    const set=new Set(progress.unlockedModules); checked?set.add(id):set.delete(id);
    const next={...progress, unlockedModules:Array.from(set)}; setProgress(next); saveProgress(next);
  }
  return (
    <Card className="border-dashed">
      <div className="flex items-center justify-between"><h3 className="font-semibold">Trainer Controls</h3><button onClick={()=>setOpen(o=>!o)} className="text-sm underline">{open?"Hide":"Show"}</button></div>
      {open && (<div className="mt-3 grid md:grid-cols-2 gap-4">
        <div>
          <h4 className="font-medium">Unlock Modules</h4>
          <div className="mt-2 space-y-2">
            {modules.map(m=>(<label key={m.id} className="flex items-center gap-2">
              <input type="checkbox" checked={progress.unlockedModules.includes(m.id)} onChange={e=>toggleModuleUnlock(m.id,(e.target as HTMLInputElement).checked)} />
              <span>{m.title}</span></label>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-medium">Trainer Notes</h4>
          <textarea className="w-full h-28 border rounded-xl p-2" placeholder="Observations, coaching notes, sign-offs…"
            value={progress.trainerNotes} onChange={e=>{ const next={...progress, trainerNotes:(e.target as HTMLTextAreaElement).value}; setProgress(next); saveProgress(next); }} />
          <div className="text-xs text-neutral-500 mt-1">Saved locally</div>
        </div>
      </div>)}
    </Card>
  );
}

export default function App(){
  const [progress,setProgress]=useState<StoredProgress>({ traineeName:"", completedLessons:{}, quizScores:{}, unlockedModules:[MODULES[0].id], trainerNotes:"" });
  const [activeModuleId,setActiveModuleId]=useState<string>(MODULES[0].id);
  const [trainerMode,setTrainerMode]=useState(false);

  useEffect(()=>{ try{ const p=JSON.parse(localStorage.getItem("tnt-cashier-training")||"null")||{ traineeName:"", completedLessons:{}, quizScores:{}, unlockedModules:[MODULES[0].id], trainerNotes:"" }; setProgress(p); if(!p.unlockedModules.includes(MODULES[0].id)){ /* noop */ } } catch{} },[]);
  useEffect(()=>{ localStorage.setItem("tnt-cashier-training", JSON.stringify(progress)); },[progress]);

  const activeModule = useMemo(()=>MODULES.find(m=>m.id===activeModuleId)!,[activeModuleId]);
  function completeLesson(id:string){ const next={...progress, completedLessons:{...progress.completedLessons,[id]:true}}; setProgress(next); }
  function handleQuizComplete(quizId:string, scorePct:number){
    const next={...progress, quizScores:{...progress.quizScores,[quizId]:scorePct}}; setProgress(next);
    const currentModule = MODULES.find(m=>m.quiz.id===quizId)!;
    const passed=scorePct>=currentModule.quiz.passingScore;
    if(passed){ const idx=MODULES.findIndex(m=>m.id===currentModule.id); const nextModule=MODULES[idx+1]; if(nextModule){ const unlocked=new Set(next.unlockedModules); unlocked.add(nextModule.id); const withUnlock={...next, unlockedModules:Array.from(unlocked)}; setProgress(withUnlock);} }
  }
  const completion=useMemo(()=>{
    const totalLessons=MODULES.reduce((a,m)=>a+m.lessons.length,0);
    const doneLessons=Object.values(progress.completedLessons).filter(Boolean).length;
    const totalQuizzes=MODULES.length;
    const passedQuizzes=Object.entries(progress.quizScores).filter(([id,s])=>s>=(MODULES.find(m=>m.quiz.id===id)?.quiz.passingScore||100)).length;
    const pct=Math.round(((doneLessons+passedQuizzes)/(totalLessons+totalQuizzes))*100);
    return { pct, doneLessons, totalLessons, passedQuizzes, totalQuizzes };
  },[progress]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-neutral-900 text-white grid place-items-center font-bold">TNT</div>
            <div><h1 className="text-lg font-semibold">Cashier Training Portal</h1><p className="text-xs text-neutral-500">Square Edition • TNT's Tacos N' Tortas</p></div>
          </div>
          <div className="text-right">
            <div className="text-xs text-neutral-500">Overall</div>
            <div className="text-lg font-semibold">{completion.pct}%</div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          <aside className="md:w-72 shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-neutral-500">Trainee</div>
                  <input className="w-full border rounded-xl px-2 py-1 mt-1" placeholder="Enter your name" value={progress.traineeName||""} onChange={e=>setProgress({...progress, traineeName:(e.target as HTMLInputElement).value})} />
                </div>
                <div className="text-right">
                  <div className="text-xs text-neutral-500">Progress</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2"><input type="checkbox" checked={trainerMode} onChange={e=>setTrainerMode((e.target as HTMLInputElement).checked)} /><span>Trainer Mode</span></label>
                <button onClick={()=>{ if(confirm("Reset all local progress?")){ const d={ traineeName:"", completedLessons:{}, quizScores:{}, unlockedModules:[MODULES[0].id], trainerNotes:"" }; setProgress(d);} }} className="text-sm underline">Reset</button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border p-4 mt-4">
              <h3 className="font-semibold">Modules</h3>
              <div className="mt-2 grid gap-2">
                {MODULES.map(m=>{
                  const unlocked=progress.unlockedModules.includes(m.id);
                  const passed=(progress.quizScores[m.quiz.id]||0)>=m.quiz.passingScore;
                  return (
                    <button key={m.id} disabled={!unlocked} onClick={()=>setActiveModuleId(m.id)} className={`text-left border rounded-xl p-3 ${activeModuleId===m.id?"ring-2 ring-neutral-900":""} ${unlocked?"bg-white":"bg-neutral-100 opacity-60"}`}>
                      <div className="flex items-center justify-between"><div className="font-medium">{m.title}</div><div className="text-xs text-neutral-500">{m.estMinutes}m</div></div>
                      <div className="mt-1 flex items-center gap-2"><span className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 border">{unlocked?"Unlocked":"Locked"}</span>{passed&&<span className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 border">Quiz Passed</span>}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {trainerMode && (
              <div className="mt-4">
                <div className="bg-white rounded-2xl shadow-sm border p-4">
                  <div className="flex items-center justify-between"><h3 className="font-semibold">Trainer Controls</h3></div>
                  <div className="mt-3">
                    <h4 className="font-medium">Unlock Modules</h4>
                    <div className="mt-2 space-y-2">
                      {MODULES.map(m=>(<label key={m.id} className="flex items-center gap-2">
                        <input type="checkbox" checked={progress.unlockedModules.includes(m.id)} onChange={e=>{
                          const set=new Set(progress.unlockedModules);
                          if((e.target as HTMLInputElement).checked) set.add(m.id); else set.delete(m.id);
                          setProgress({...progress, unlockedModules:Array.from(set)});
                        }} />
                        <span>{m.title}</span>
                      </label>))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </aside>

          <section className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border p-4">
              <div className="flex items-center justify-between">
                <div><h2 className="text-xl font-semibold">{MODULES.find(m=>m.id===activeModuleId)?.title}</h2><p className="text-sm text-neutral-600">Objectives:</p></div>
                <div className="text-right"><div className="text-xs text-neutral-500">Est. time</div><div className="font-medium">{MODULES.find(m=>m.id===activeModuleId)?.estMinutes} minutes</div></div>
              </div>
              <ul className="mt-2 list-disc pl-6 space-y-1">{MODULES.find(m=>m.id===activeModuleId)?.objectives.map((o,i)=>(<li key={i}>{o}</li>))}</ul>
            </div>

            <div className="mt-4 grid gap-4">
              {MODULES.find(m=>m.id===activeModuleId)?.lessons.map(lesson=>(
                <div key={lesson.id} className="bg-white rounded-2xl shadow-sm border p-4">
                  <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">{lesson.title}</h3><span className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 border">{(progress.completedLessons[lesson.id])?"Completed":"In progress"}</span></div>
                  <div className="mt-3">
                    {lesson.type==="text" && <p className="leading-7">{(lesson as any).content}</p>}
                    {lesson.type==="steps" && <ol className="list-decimal pl-6 space-y-2">{(lesson as any).steps.map((s:string,i:number)=>(<li key={i}>{s}</li>))}</ol>}
                    {lesson.type==="flashcards" && (
                      <div className="mt-2">
                        <div className="rounded-2xl border p-8 text-center cursor-pointer select-none bg-neutral-50">Use the arrow to rotate through card prompts during training.</div>
                      </div>
                    )}
                  </div>
                  <div className="mt-4"><button onClick={()=>setProgress({...progress, completedLessons:{...progress.completedLessons,[lesson.id]:true}})} className="rounded-xl px-4 py-2 border">Mark lesson complete</button></div>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <QuizView quiz={MODULES.find(m=>m.id===activeModuleId)!.quiz} onComplete={score=>{
                const quizId = MODULES.find(m=>m.id===activeModuleId)!.quiz.id;
                handleQuizComplete(quizId, score);
              }} />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border p-4 mt-4">
              <h3 className="font-semibold">Final Sign-Off</h3>
              <div className="grid md:grid-cols-2 gap-4 mt-2">
                <div><label className="text-sm text-neutral-600">Trainee signature (type name)</label><input className="w-full border rounded-xl px-3 py-2" placeholder="Full name" /></div>
                <div><label className="text-sm text-neutral-600">Trainer signature (type name)</label><input className="w-full border rounded-xl px-3 py-2" placeholder="Full name" /></div>
              </div>
              <div className="mt-3 text-xs text-neutral-500">Tip: Print or export this page to PDF for records.</div>
            </div>
          </section>
        </div>
      </main>
      <footer className="max-w-6xl mx-auto px-4 py-8 text-sm text-neutral-500">© {new Date().getFullYear()} TNT's Tacos N' Tortas</footer>
    </div>
  );
}
