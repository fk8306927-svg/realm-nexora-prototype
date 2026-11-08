import { useEffect, useMemo, useState } from 'react';
import '@/styles/nexora.css';
import { AnimatePresence, motion } from 'framer-motion';
import ApperIcon from '@/components/ApperIcon';
import { Button } from '@/components/ui/button';

export const route = {
  path: '/',
  layout: 'public',
  access: 'public',
};

const STORAGE_KEY = 'nexora-prototype-profile';
const PRAYER_KEY = 'nexora-prototype-prayers';
const QUOTE = {
  text: 'My Lord, increase me in knowledge.',
  reference: 'Quran 20:114',
};

const initialTasks = [
  { time: '08:00', title: 'Morning revision', detail: 'Chemistry · 30 min', type: 'study', done: true },
  { time: '09:00', title: 'Physics concepts', detail: 'Motion in a straight line · 50 min', type: 'study', done: false },
  { time: '10:00', title: 'Break', detail: 'Rest and reset · 10 min', type: 'break', done: false },
  { time: '10:15', title: 'Mathematics practice', detail: 'Functions · 45 min', type: 'study', done: false },
];

const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

function Zuno({ mood = 'idle', compact = false, onClick }) {
  const eyeClosed = ['sleeping', 'sad', 'tired'].includes(mood);
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Open ZUNO message"
      className={`zuno-wrap ${compact ? 'zuno-compact' : ''} mood-${mood}`}
      animate={mood === 'sleeping' ? { y: [0, 2, 0] } : mood === 'excited' ? { y: [0, -7, 0] } : { y: [0, -3, 0] }}
      transition={{ duration: mood === 'sleeping' ? 3.8 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <span className="zuno-aura" />
      <svg viewBox="0 0 180 170" className="zuno-art" role="img" aria-label={`ZUNO is ${mood}`}>
        <ellipse cx="90" cy="151" rx="55" ry="9" fill="rgba(0,0,0,.22)" />
        <path d="M48 58 L38 17 Q36 8 45 13 L76 39 Z" fill="#F4F8FF" stroke="#D7E5F4" strokeWidth="3" />
        <path d="M132 58 L142 17 Q144 8 135 13 L104 39 Z" fill="#F4F8FF" stroke="#D7E5F4" strokeWidth="3" />
        <path d="M48 48 L45 25 L65 43 Z" fill="#8BE9F5" opacity=".8" />
        <path d="M132 48 L135 25 L115 43 Z" fill="#8BE9F5" opacity=".8" />
        <ellipse cx="90" cy="91" rx="62" ry="57" fill="#F7FBFF" stroke="#D8E8F5" strokeWidth="3" />
        <path d="M49 109 Q89 136 131 109 Q123 151 90 151 Q57 151 49 109" fill="#EAF4FC" />
        {mood === 'sleeping' ? (
          <g stroke="#52677F" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M57 88 Q66 96 75 88" /><path d="M105 88 Q114 96 123 88" />
          </g>
        ) : (
          <g>
            <ellipse cx="68" cy="87" rx="8" ry={eyeClosed ? 2 : 11} fill="#10263D" />
            <ellipse cx="112" cy="87" rx="8" ry={eyeClosed ? 2 : 11} fill="#10263D" />
            <circle cx="71" cy="83" r="3" fill="#FFFFFF" />
            <circle cx="115" cy="83" r="3" fill="#FFFFFF" />
          </g>
        )}
        <ellipse cx="90" cy="103" rx="4" ry="3" fill="#8BB7CA" />
        {mood === 'sad' ? (
          <g fill="none" stroke="#4AAFD0" strokeWidth="3" strokeLinecap="round">
            <path d="M65 96 Q60 108 67 114 Q74 108 65 96" fill="#8BE9F5" />
            <path d="M78 119 Q90 108 102 119" stroke="#52677F" />
          </g>
        ) : mood === 'sleeping' ? (
          <path d="M80 116 Q90 122 100 116" fill="none" stroke="#71869A" strokeWidth="2.5" strokeLinecap="round" />
        ) : mood === 'excited' || mood === 'happy' || mood === 'welcoming' ? (
          <path d="M77 113 Q90 129 103 113" fill="none" stroke="#52677F" strokeWidth="3" strokeLinecap="round" />
        ) : (
          <path d="M81 116 Q90 120 99 116" fill="none" stroke="#52677F" strokeWidth="2.5" strokeLinecap="round" />
        )}
        <path d="M43 128 Q90 151 137 128 L132 148 Q90 168 48 148 Z" fill="#163B59" />
        <path d="M91 142 L108 161 L119 145" fill="none" stroke="#69E4F3" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="65" r="3" fill="#71E8F7" className="zuno-spark" />
        <circle cx="148" cy="70" r="2.5" fill="#71E8F7" className="zuno-spark delay" />
      </svg>
      {mood === 'sleeping' && <span className="zuno-zzz">Z z z</span>}
    </motion.button>
  );
}

function ProgressRing({ value = 42 }) {
  const circumference = 2 * Math.PI * 42;
  return (
    <div className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r="42" stroke="rgba(130,180,205,.16)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="50" cy="50" r="42" stroke="#62DDEB" strokeWidth="8" fill="none"
          strokeLinecap="round" strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <strong className="text-2xl text-white">{value}%</strong>
        <span className="text-[10px] text-slate-400">completed</span>
      </div>
    </div>
  );
}

function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ name: '', ageRange: '16–17', gender: 'Prefer not to say', goal: 'JEE', level: 'Class 11' });
  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const steps = [
    { title: 'A new teammate!', prompt: 'What should I call you?', hint: 'I’ll use this name when we chat.' },
    { title: 'A little about you', prompt: 'Which age range are you in?', hint: 'This helps us make the experience age-appropriate.' },
    { title: 'Your preference', prompt: 'Would you like to share your gender?', hint: 'Optional. You can skip this.' },
    { title: 'Your mission', prompt: 'What are you preparing for?', hint: 'You can change this later.' },
    { title: 'Your current stage', prompt: 'Where are you in your studies?', hint: 'We’ll use this to shape your dashboard.' },
  ];
  const next = () => {
    if (step === 0 && !profile.name.trim()) return;
    if (step === steps.length - 1) onComplete(profile);
    else setStep((value) => value + 1);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#071321]/95 p-4 backdrop-blur-xl">
      <motion.div initial={{ opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass-panel my-auto w-full max-w-xl rounded-[2rem] p-6 sm:p-9">
        <div className="mb-5 flex items-center justify-between">
          <div className="brand-mark"><span>N</span></div>
          <span className="text-xs font-semibold tracking-[.18em] text-cyan-200">NEXORA SETUP · {step + 1}/5</span>
        </div>
        <div className="mb-4 flex items-center gap-4">
          <Zuno mood={step === 0 ? 'welcoming' : 'curious'} compact />
          <div>
            <p className="mb-1 text-sm text-cyan-200">ZUNO says</p>
            <h2 className="text-xl font-bold text-white sm:text-2xl">{steps[step].title}</h2>
            <p className="mt-1 text-sm text-slate-300">{steps[step].prompt}</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="min-h-28">
            {step === 0 && <input autoFocus value={profile.name} onChange={(event) => update('name', event.target.value)} onKeyDown={(event) => event.key === 'Enter' && next()} placeholder="Your preferred name" maxLength={24} className="nexora-input mt-3" />}
            {step === 1 && <div className="mt-3 grid grid-cols-2 gap-2">{['Under 13', '13–15', '16–17', '18+'].map((item) => <Choice key={item} selected={profile.ageRange === item} onClick={() => update('ageRange', item)}>{item}</Choice>)}</div>}
            {step === 2 && <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">{['Male', 'Female', 'Prefer not to say'].map((item) => <Choice key={item} selected={profile.gender === item} onClick={() => update('gender', item)}>{item}</Choice>)}</div>}
            {step === 3 && <div className="mt-3 grid grid-cols-2 gap-2">{['JEE', 'NEET', 'School exams', 'Other'].map((item) => <Choice key={item} selected={profile.goal === item} onClick={() => update('goal', item)}>{item}</Choice>)}</div>}
            {step === 4 && <div className="mt-3 grid grid-cols-2 gap-2">{['Class 9–10', 'Class 11', 'Class 12', 'Dropper', 'College', 'Other'].map((item) => <Choice key={item} selected={profile.level === item} onClick={() => update('level', item)}>{item}</Choice>)}</div>}
          </motion.div>
        </AnimatePresence>
        <p className="mt-2 text-xs text-slate-400">{steps[step].hint}</p>
        <div className="mt-7 flex items-center justify-between gap-3">
          <button type="button" onClick={() => step === 0 ? null : setStep((value) => value - 1)} className="text-sm text-slate-400 hover:text-white">{step === 0 ? ' ' : 'Back'}</button>
          <Button onClick={next} disabled={step === 0 && !profile.name.trim()} className="rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">{step === 4 ? 'Enter NEXORA' : 'Continue'} <ApperIcon name="ArrowRight" size={16} className="ml-2" /></Button>
        </div>
      </motion.div>
    </div>
  );
}


const CHAPTER_CATALOG = {
  JEE: {
    Physics: ['Units and Measurements', 'Motion in a Straight Line', 'Motion in a Plane', 'Laws of Motion', 'Work, Energy and Power', 'System of Particles', 'Rotational Motion', 'Gravitation', 'Thermodynamics', 'Oscillations and Waves'],
    Chemistry: ['Some Basic Concepts', 'Structure of Atom', 'Periodic Classification', 'Chemical Bonding', 'States of Matter', 'Thermodynamics', 'Equilibrium', 'Redox Reactions', 'Organic Chemistry Basics', 'Hydrocarbons'],
    Mathematics: ['Sets', 'Relations and Functions', 'Trigonometric Functions', 'Complex Numbers', 'Quadratic Equations', 'Permutations and Combinations', 'Binomial Theorem', 'Sequences and Series', 'Straight Lines', 'Conic Sections']
  },
  NEET: {
    Physics: ['Physics and Measurement', 'Kinematics', 'Laws of Motion', 'Work, Energy and Power', 'Rotational Motion', 'Gravitation', 'Thermodynamics', 'Oscillations and Waves'],
    Chemistry: ['Some Basic Concepts', 'Structure of Atom', 'Chemical Bonding', 'Chemical Thermodynamics', 'Equilibrium', 'Redox Reactions', 'Organic Chemistry Basics', 'Hydrocarbons'],
    Biology: ['The Living World', 'Biological Classification', 'Plant Kingdom', 'Animal Kingdom', 'Morphology of Flowering Plants', 'Cell: The Unit of Life', 'Biomolecules', 'Cell Cycle and Division']
  },
  default: {
    Mathematics: ['Number Systems', 'Algebra', 'Geometry', 'Trigonometry', 'Statistics', 'Probability'],
    Science: ['Matter and Its Nature', 'Atoms and Molecules', 'Motion', 'Force and Laws of Motion', 'Energy', 'Life Processes'],
    Other: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4']
  }
};

const STATUS_OPTIONS = ['Not started', 'In progress', 'Completed'];

function makeInitialChapterStatus(goal) {
  const catalog = CHAPTER_CATALOG[goal] || CHAPTER_CATALOG.default;
  return Object.fromEntries(Object.entries(catalog).map(([subject, chapters]) => [
    subject,
    Object.fromEntries(chapters.map((chapter) => [chapter, 'Not started']))
  ]));
}

function buildPersonalTimetable({ chapterStatus, studyHours, startTime, prayers }) {
  const pending = Object.entries(chapterStatus).flatMap(([subject, chapters]) =>
    Object.entries(chapters)
      .filter(([, status]) => status !== 'Completed')
      .map(([chapter]) => ({ subject, chapter }))
  );
  const selected = pending.length ? pending : [{ subject: 'Revision', chapter: 'Review completed chapters' }];
  const [startHour, startMinute] = startTime.split(':').map(Number);
  let cursor = startHour * 60 + startMinute;
  const events = [];
  const format = (minutes) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  const prayerEvents = Object.entries(prayers || {})
    .filter(([, time]) => time)
    .map(([name, time]) => ({ title: name, time, type: 'prayer' }))
    .sort((a, b) => a.time.localeCompare(b.time));
  const blocks = Math.max(1, Math.min(5, Math.ceil(Number(studyHours) / 1.5)));
  const minutesPerBlock = Math.max(35, Math.floor((Number(studyHours) * 60) / blocks));
  for (let i = 0; i < blocks; i += 1) {
    const candidate = selected[i % selected.length];
    const end = cursor + minutesPerBlock;
    events.push({ time: format(cursor), title: `${candidate.subject}: ${candidate.chapter}`, detail: `Study · ${minutesPerBlock} min`, type: 'study', done: false, endTime: format(end) });
    cursor = end + 15;
    if (i < blocks - 1) {
      events.push({ time: format(cursor - 15), title: 'Short break', detail: 'Rest · 15 min', type: 'break', done: false });
    }
  }
  const combined = [...events, ...prayerEvents.map((item) => ({ time: item.time, title: `${item.title} prayer`, detail: 'Your manually entered reminder time', type: 'prayer', done: false }))];
  return combined.sort((a, b) => a.time.localeCompare(b.time));
}

function FirstRunSetup({ profile, onComplete }) {
  const [step, setStep] = useState(0);
  const [chapterStatus, setChapterStatus] = useState(() => makeInitialChapterStatus(profile.goal));
  const [prayers, setPrayers] = useState({ Fajr: '', Dhuhr: '', Asr: '', Maghrib: '', Isha: '' });
  const [studyHours, setStudyHours] = useState('3');
  const [startTime, setStartTime] = useState('08:00');
  const [streakDate, setStreakDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().slice(0, 10);
  });
  const [dailyMinutes, setDailyMinutes] = useState('60');
  const timetable = useMemo(() => buildPersonalTimetable({ chapterStatus, studyHours, startTime, prayers }), [chapterStatus, studyHours, startTime, prayers]);
  const counts = useMemo(() => {
    const all = Object.values(chapterStatus).flatMap((subject) => Object.values(subject));
    return {
      total: all.length,
      completed: all.filter((status) => status === 'Completed').length,
      inProgress: all.filter((status) => status === 'In progress').length,
      notStarted: all.filter((status) => status === 'Not started').length
    };
  }, [chapterStatus]);
  const cycleStatus = (subject, chapter) => {
    setChapterStatus((old) => ({
      ...old,
      [subject]: {
        ...old[subject],
        [chapter]: STATUS_OPTIONS[(STATUS_OPTIONS.indexOf(old[subject][chapter]) + 1) % STATUS_OPTIONS.length]
      }
    }));
  };
  const next = () => setStep((value) => Math.min(3, value + 1));
  const back = () => setStep((value) => Math.max(0, value - 1));
  const finish = () => onComplete({
    chapterStatus,
    prayers,
    tasks: timetable,
    streak: { targetDate: streakDate, dailyMinutes: Number(dailyMinutes), currentDays: 0, bestDays: 0, completedMinutesToday: 0, lastCompletedDate: '', rewardNB: 20 }
  });

  const stepTitles = ['Your chapter map', 'Your Salah reminders', 'Your personal timetable', 'Your streak challenge'];
  const stepMessages = [
    'Let’s map your chapters first. Tap each chapter to change its status.',
    'Would you like to set Salah reminders? Enter the times you follow locally.',
    'I’ve arranged study blocks around your available time. Review the plan before continuing.',
    'Choose a date to stay consistent until. Your reward comes from meeting your study goal.'
  ];

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#071321]/95 p-3 backdrop-blur-xl sm:p-5">
      <div className="mx-auto my-4 w-full max-w-4xl">
        <div className="glass-panel rounded-[2rem] p-5 sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="brand-mark"><span>N</span></div>
            <span className="text-xs font-bold tracking-[.16em] text-cyan-200">ZUNO'S PERSONAL SETUP · {step + 1}/4</span>
          </div>
          <div className="mb-6 flex items-center gap-3">
            <Zuno mood={step === 3 ? 'excited' : 'curious'} compact />
            <div>
              <p className="text-xs font-bold tracking-widest text-cyan-200">ZUNO'S PLAN</p>
              <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">{stepTitles[step]}</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-300">{stepMessages[step]}</p>
            </div>
          </div>

          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <SetupStat label="Completed" value={counts.completed} color="text-emerald-300" />
                <SetupStat label="In progress" value={counts.inProgress} color="text-amber-200" />
                <SetupStat label="Not started" value={counts.notStarted} color="text-slate-300" />
              </div>
              <p className="text-xs text-slate-400">Tap a chapter's status to cycle: Not started → In progress → Completed. These are editable sample chapter lists; add missing chapters later.</p>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(chapterStatus).map(([subject, chapters]) => (
                  <section key={subject} className="rounded-2xl border border-white/10 bg-white/[.025] p-4">
                    <h3 className="mb-3 font-bold text-white">{subject}</h3>
                    <div className="space-y-2">
                      {Object.entries(chapters).map(([chapter, status]) => (
                        <button key={chapter} type="button" onClick={() => cycleStatus(subject, chapter)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[.07] bg-black/10 px-3 py-2.5 text-left text-xs hover:border-cyan-200/40">
                          <span className="text-slate-200">{chapter}</span>
                          <span className={`shrink-0 rounded-full px-2 py-1 font-semibold ${status === 'Completed' ? 'bg-emerald-300/10 text-emerald-200' : status === 'In progress' ? 'bg-amber-300/10 text-amber-100' : 'bg-white/10 text-slate-400'}`}>{status}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="max-w-2xl">
              <p className="mb-4 text-sm text-slate-400">Enter your own local times. NEXORA will use these times as reminders in your sample timetable. You can leave any field blank and edit them later.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {prayerNames.map((name) => (
                  <label key={name} className="text-sm font-semibold text-slate-200">{name}
                    <input type="time" value={prayers[name]} onChange={(event) => setPrayers((old) => ({ ...old, [name]: event.target.value }))} className="nexora-input mt-1" />
                  </label>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">These are manual reminder times, not automatically calculated prayer times. Notifications are not active in this web prototype.</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-200">Available study hours per day
                  <select value={studyHours} onChange={(event) => setStudyHours(event.target.value)} className="nexora-input mt-1">
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((value) => <option key={value} value={value}>{value} hours</option>)}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-200">Preferred study start
                  <input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} className="nexora-input mt-1" />
                </label>
              </div>
              <div className="rounded-2xl border border-cyan-200/15 bg-cyan-200/[.04] p-4">
                <div className="mb-3 flex items-center justify-between"><h3 className="font-bold text-white">Suggested daily plan</h3><span className="text-xs text-cyan-200">{studyHours} study hours</span></div>
                <div className="space-y-2">
                  {timetable.map((task, index) => (
                    <div key={`${task.time}-${index}`} className="flex items-center gap-3 rounded-xl bg-black/15 px-3 py-2.5">
                      <span className="w-14 text-xs font-bold tabular-nums text-cyan-200">{task.time}</span>
                      <span className="min-w-0 flex-1 text-sm text-white">{task.title}<span className="ml-2 text-xs text-slate-500">{task.detail}</span></span>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500">{task.type}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-400">This is a suggested template, not an AI-optimised timetable. Adjust it after setup; keep enough room for school, coaching, meals, rest and travel.</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-xl space-y-4">
              <div className="rounded-2xl border border-cyan-200/15 bg-cyan-200/[.04] p-4">
                <p className="text-xs font-bold tracking-widest text-cyan-200">NEXORA STREAK CHALLENGE</p>
                <h3 className="mt-2 text-xl font-black text-white">Keep your study promise.</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">Meet your daily study target consistently until your chosen date. Earn NexBits for eligible study progress—not for prayer or worship.</p>
              </div>
              <label className="block text-sm font-semibold text-slate-200">Challenge end date
                <input type="date" min={new Date().toISOString().slice(0, 10)} value={streakDate} onChange={(event) => setStreakDate(event.target.value)} className="nexora-input mt-1" />
              </label>
              <label className="block text-sm font-semibold text-slate-200">Daily study target
                <select value={dailyMinutes} onChange={(event) => setDailyMinutes(event.target.value)} className="nexora-input mt-1">
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1 hour 30 minutes</option>
                  <option value="120">2 hours</option>
                  <option value="180">3 hours</option>
                </select>
              </label>
              <div className="rounded-xl border border-white/10 bg-white/[.03] p-3 text-sm text-slate-300">
                Reward: <strong className="text-cyan-200">20 NB</strong> for each day you meet your study target. No punishment for missing a day; your challenge simply tracks your consistency honestly.
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5">
            <button type="button" onClick={back} disabled={step === 0} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:text-white disabled:opacity-30">Back</button>
            {step < 3 ? (
              <Button onClick={next} className="rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">Continue <ApperIcon name="ArrowRight" size={16} className="ml-2" /></Button>
            ) : (
              <Button onClick={finish} disabled={!streakDate} className="rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">Approve my plan <ApperIcon name="Check" size={16} className="ml-2" /></Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupStat({ label, value, color }) {
  return <div className="rounded-xl border border-white/[.07] bg-white/[.03] p-3"><p className={`text-xl font-black ${color}`}>{value}</p><p className="mt-1 text-[10px] text-slate-400">{label}</p></div>;
}

function Choice({ selected, onClick, children }) {
  return <button type="button" onClick={onClick} className={`rounded-xl border px-4 py-3 text-sm font-medium transition-all ${selected ? 'border-cyan-300 bg-cyan-300/15 text-cyan-100 shadow-[0_0_24px_rgba(79,220,238,.10)]' : 'border-white/10 bg-white/[.035] text-slate-300 hover:border-white/25 hover:bg-white/[.07]'}`}>{children}</button>;
}

function PrayerSetup({ onSave, onClose, initial }) {
  const [values, setValues] = useState(initial || { Fajr: '05:00', Dhuhr: '12:30', Asr: '15:45', Maghrib: '17:20', Isha: '19:00' });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between"><div><p className="text-xs tracking-widest text-cyan-200">PERSONALISE</p><h3 className="mt-1 text-xl font-bold text-white">Prayer schedule</h3></div><button onClick={onClose} aria-label="Close"><ApperIcon name="X" /></button></div>
        <p className="mb-4 text-sm text-slate-400">Enter your local prayer times manually for this prototype. These are not calculated automatically.</p>
        <div className="grid grid-cols-2 gap-3">{prayerNames.map((name) => <label key={name} className="text-sm text-slate-300">{name}<input type="time" value={values[name]} onChange={(event) => setValues((old) => ({ ...old, [name]: event.target.value }))} className="nexora-input mt-1" /></label>)}</div>
        <Button onClick={() => onSave(values)} className="mt-5 w-full rounded-xl bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Save prayer times</Button>
      </div>
    </div>
  );
}

export default function Home() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch { return null; }
  });
  const [setupComplete, setSetupComplete] = useState(() => localStorage.getItem('nexora-setup-complete') === 'true');
  const [chapterStatus, setChapterStatus] = useState(null);
  const [streakChallenge, setStreakChallenge] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nexora-streak') || 'null'); } catch { return null; }
  });
  const [nexBits, setNexBits] = useState(() => Number(localStorage.getItem('nexora-nexbits') || 0));
  const [focusSessions, setFocusSessions] = useState(0);
  const [activeTab, setActiveTab] = useState('Overview');
  const [mood, setMood] = useState('idle');
  const [bubble, setBubble] = useState('Your day, your pace. Let’s make it count.');
  const [prayers, setPrayers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PRAYER_KEY) || 'null'); } catch { return null; }
  });
  const [showPrayerSetup, setShowPrayerSetup] = useState(false);
  const [tasks, setTasks] = useState(initialTasks);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [quoteShown, setQuoteShown] = useState(false);
  const [showZunoPanel, setShowZunoPanel] = useState(false);
  const [toast, setToast] = useState('');
  const [focusLength, setFocusLength] = useState(25);
  const [activeQuote, setActiveQuote] = useState(QUOTE);
  const remaining = useMemo(() => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`, [seconds]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (seconds === 60 && running && !quoteShown) {
      setQuoteShown(true);
      setMood('reassuring');
      setBubble(`A little reminder: ${activeQuote.text} — ${activeQuote.reference}`);
    }
    if (seconds === 0 && sessionStarted) {
      setRunning(false);
      setSessionStarted(false);
      setMood('excited');
      setBubble('You completed your focus session. Take a well-earned break!');
      setFocusSessions((value) => value + 1);
      setNexBits((value) => {
        const nextValue = value + 10;
        localStorage.setItem('nexora-nexbits', String(nextValue));
        return nextValue;
      });
      const today = new Date().toISOString().slice(0, 10);
      if (streakChallenge) {
        const minutesAlreadyLogged = streakChallenge.lastCompletedDate === today ? streakChallenge.completedMinutesToday : 0;
        const completedMinutesToday = minutesAlreadyLogged + focusLength;
        const goalReached = completedMinutesToday >= streakChallenge.dailyMinutes && streakChallenge.lastRewardDate !== today;
        const updatedChallenge = {
          ...streakChallenge,
          completedMinutesToday,
          currentDays: goalReached ? (streakChallenge.currentDays || 0) + 1 : (streakChallenge.currentDays || 0),
          bestDays: goalReached ? Math.max(streakChallenge.bestDays || 0, (streakChallenge.currentDays || 0) + 1) : (streakChallenge.bestDays || 0),
          lastCompletedDate: today,
          lastRewardDate: goalReached ? today : streakChallenge.lastRewardDate
        };
        setStreakChallenge(updatedChallenge);
        localStorage.setItem('nexora-streak', JSON.stringify(updatedChallenge));
        if (goalReached) {
          setNexBits((value) => {
            const nextValue = value + streakChallenge.rewardNB;
            localStorage.setItem('nexora-nexbits', String(nextValue));
            return nextValue;
          });
          setToast(`Daily study target reached · +${streakChallenge.rewardNB} NB streak reward`);
        } else {
          setToast('Focus session completed · +10 demo NB');
        }
      } else {
        setToast('Focus session completed · +10 demo NB');
      }
      setMood('happy');
      setBubble('Focus session complete. Take a proper break before the next one.');
    }
  }, [seconds, running, quoteShown, sessionStarted, focusLength, streakChallenge]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const completeOnboarding = (data) => {
    const clean = { ...data, name: data.name.trim() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    setProfile(clean);
  };

  const completeFirstRunSetup = (data) => {
    localStorage.setItem('nexora-chapters', JSON.stringify(data.chapterStatus));
    localStorage.setItem(PRAYER_KEY, JSON.stringify(data.prayers));
    localStorage.setItem('nexora-streak', JSON.stringify(data.streak));
    localStorage.setItem('nexora-setup-complete', 'true');
    setChapterStatus(data.chapterStatus);
    setPrayers(data.prayers);
    setTasks(data.tasks);
    setStreakChallenge(data.streak);
    setSetupComplete(true);
    setMood('excited');
    setBubble(`Your plan is ready, ${profile.name}. Let's take it one day at a time.`);
  };

  const startFocus = () => {
    if (seconds === 0) setSeconds(focusLength * 60);
    setRunning(true);
    setSessionStarted(true);
    setMood('sleeping');
    setBubble('I’ll take a little nap while you focus. You’ve got this.');
    setQuoteShown(false);
    setActiveTab('Focus');
  };

  const pauseFocus = () => {
    setRunning(false);
    setMood('idle');
    setBubble('Paused. Take your time.');
  };

  const quitFocus = () => {
    setRunning(false);
    setSessionStarted(false);
    setSeconds(focusLength * 60);
    setQuoteShown(false);
    setMood('sad');
    setBubble('Oh… leaving already? It’s okay. We can try again later.');
    setToast('Focus session ended early. No penalty.');
    window.setTimeout(() => setMood('idle'), 4200);
  };

  const savePrayerTimes = (values) => {
    localStorage.setItem(PRAYER_KEY, JSON.stringify(values));
    setPrayers(values);
    setTasks((old) => {
      const nonPrayer = old.filter((task) => task.type !== 'prayer');
      const prayerTasks = Object.entries(values).filter(([, time]) => time).map(([name, time]) => ({ time, title: `${name} prayer`, detail: 'Your manually entered reminder time', type: 'prayer', done: false }));
      return [...nonPrayer, ...prayerTasks].sort((a, b) => a.time.localeCompare(b.time));
    });
    setShowPrayerSetup(false);
    setToast('Prayer times saved on this device.');
  };

  const toggleTask = (index) => {
    setTasks((old) => old.map((task, i) => i === index ? { ...task, done: !task.done } : task));
  };

  const handleZunoClick = () => {
    setShowZunoPanel((value) => !value);
    if (mood !== 'sleeping') {
      setMood('happy');
      setBubble(`Hey ${profile?.name || 'there'}! Need a hand with your next step?`);
    }
  };

  if (!profile) return <Onboarding onComplete={completeOnboarding} />;
  if (!setupComplete) return <FirstRunSetup profile={profile} onComplete={completeFirstRunSetup} />;

  const tabs = ['Overview', 'Timetable', 'Focus', 'Progress'];
  const completed = tasks.filter((task) => task.done).length;
  const taskPercent = Math.round((completed / tasks.length) * 100);

  return (
    <div className="min-h-svh overflow-hidden bg-[#081625] text-slate-100">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="relative z-10 border-b border-white/[.07] bg-[#081625]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="brand-mark"><span>N</span></div>
            <div><p className="text-lg font-black tracking-[.16em] text-white">NEXORA</p><p className="text-[10px] tracking-[.22em] text-cyan-200">FOCUS. DISCIPLINE. PROGRESS.</p></div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-xs text-slate-300 sm:flex"><ApperIcon name="CalendarDays" size={14} className="text-cyan-300" /> {new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())}</div>
          <button onClick={() => setShowPrayerSetup(true)} className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-cyan-100 hover:bg-white/[.06]"><ApperIcon name="MoonStar" size={16} /> <span className="hidden sm:inline">Prayer times</span></button>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${activeTab === tab ? 'bg-cyan-300 text-[#082033] shadow-[0_0_22px_rgba(72,220,237,.18)]' : 'text-slate-400 hover:bg-white/[.06] hover:text-white'}`}>{tab}</button>)}</nav>
      </header>

      <main className="relative z-[1] mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 sm:py-9">
        <AnimatePresence mode="wait">
          {activeTab === 'Overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-6">
              <section className="grid gap-5 lg:grid-cols-[1.45fr_.85fr]">
                <div className="hero-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
                  <div className="relative z-10 max-w-xl">
                    <p className="text-xs font-bold tracking-[.22em] text-cyan-200">YOUR PERSONAL COMMAND CENTRE</p>
                    <h1 className="mt-3 text-3xl font-black leading-tight text-white sm:text-4xl">Good day, {profile.name}.</h1>
                    <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">Build a routine that makes room for learning, prayer and rest. One day at a time.</p>
                    <div className="mt-6 flex flex-wrap gap-3"><Button onClick={startFocus} className="rounded-xl bg-cyan-300 px-5 font-bold text-slate-950 hover:bg-cyan-200"><ApperIcon name="Play" size={16} className="mr-2" /> Start focus</Button><Button variant="outline" onClick={() => setActiveTab('Timetable')} className="rounded-xl border-white/20 bg-white/[.04] text-white hover:bg-white/10">View timetable <ApperIcon name="ArrowUpRight" size={15} className="ml-2" /></Button></div>
                  </div>
                  <div className="pointer-events-none absolute -right-4 -bottom-12 opacity-90 sm:right-8 sm:bottom-0"><Zuno mood="welcoming" /></div>
                  <div className="absolute -right-12 -top-20 size-64 rounded-full border border-cyan-100/10" />
                </div>
                <div className="glass-panel flex items-center justify-between gap-3 rounded-[2rem] p-5 sm:p-6">
                  <div><p className="text-xs font-bold tracking-widest text-slate-400">TODAY'S PROGRESS</p><h2 className="mt-2 text-xl font-bold text-white">Keep your rhythm</h2><p className="mt-2 text-xs text-slate-400">{completed} of {tasks.length} planned tasks completed</p><p className="mt-5 text-sm text-cyan-100">Consistency over intensity.</p></div>
                  <ProgressRing value={taskPercent} />
                </div>
              </section>

              <section className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
                <div className="glass-panel rounded-[1.7rem] p-5 sm:p-6">
                  <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold tracking-widest text-cyan-200">UP NEXT</p><h2 className="mt-1 text-xl font-bold text-white">Your daily flow</h2></div><button onClick={() => setActiveTab('Timetable')} className="text-xs font-semibold text-cyan-200 hover:text-white">Full timetable <ApperIcon name="ArrowUpRight" size={13} className="ml-1 inline" /></button></div>
                  <div className="space-y-3">{tasks.slice(0, 3).map((task, index) => <div key={task.title} className="flex items-center gap-3 rounded-2xl border border-white/[.06] bg-white/[.025] p-3"><span className="w-12 text-xs font-bold tabular-nums text-cyan-200">{task.time}</span><span className={`flex size-9 items-center justify-center rounded-xl ${task.type === 'break' ? 'bg-violet-300/10 text-violet-200' : task.type === 'prayer' ? 'bg-emerald-300/10 text-emerald-200' : 'bg-cyan-300/10 text-cyan-200'}`}><ApperIcon name={task.type === 'break' ? 'Coffee' : task.type === 'prayer' ? 'MoonStar' : 'BookOpen'} size={17} /></span><div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${task.done ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</p><p className="text-xs text-slate-400">{task.detail}</p></div><button onClick={() => toggleTask(index)} aria-label={task.done ? 'Mark task incomplete' : 'Complete task'} className={`flex size-8 items-center justify-center rounded-full border ${task.done ? 'border-emerald-300/40 bg-emerald-300/10 text-emerald-200' : 'border-white/15 text-slate-500 hover:border-cyan-200 hover:text-cyan-100'}`}><ApperIcon name="Check" size={15} /></button></div>)}</div>
                </div>
                <div className="glass-panel rounded-[1.7rem] p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold tracking-widest text-cyan-200">SALAH & ROUTINE</p><h2 className="mt-1 text-xl font-bold text-white">Prayer times</h2></div><span className="rounded-full bg-cyan-300/10 px-3 py-1 text-[10px] font-semibold text-cyan-100">{prayers && prayerNames.some((name) => prayers[name]) ? 'Manual schedule' : 'Not set'}</span></div>
                  {prayers && prayerNames.some((name) => prayers[name]) ? <div className="grid grid-cols-2 gap-2">{prayerNames.map((name) => <div key={name} className="rounded-xl border border-white/[.06] bg-white/[.025] p-3"><p className="text-xs text-slate-400">{name}</p><p className="mt-1 text-lg font-bold text-white tabular-nums">{prayers[name]}</p></div>)}</div> : <div className="rounded-2xl border border-dashed border-cyan-200/20 bg-cyan-200/[.035] p-5"><ApperIcon name="MoonStar" size={24} className="text-cyan-200" /><p className="mt-3 text-sm font-semibold text-white">Add your local prayer times</p><p className="mt-1 text-xs leading-5 text-slate-400">Set them manually for this prototype. Automatic calculation comes later.</p><Button onClick={() => setShowPrayerSetup(true)} variant="outline" className="mt-4 rounded-xl border-cyan-200/25 bg-cyan-200/5 text-cyan-100 hover:bg-cyan-200/10">Set prayer times</Button></div>}
                </div>
              </section>

              <section className="glass-panel flex flex-col gap-4 rounded-[1.7rem] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-center gap-4"><div className="flex size-12 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200"><ApperIcon name="BookOpenCheck" size={23} /></div><div><p className="text-xs font-bold tracking-widest text-cyan-200">A REMINDER FOR TODAY</p><p className="mt-1 font-semibold text-white">“{QUOTE.text}”</p><p className="mt-1 text-xs text-slate-400">{QUOTE.reference} · Translation</p></div></div><span className="rounded-full border border-cyan-200/15 px-3 py-2 text-xs text-cyan-100">Text reminder</span>
              </section>
            </motion.div>
          )}

          {activeTab === 'Timetable' && (
            <motion.div key="timetable" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
              <div><p className="text-xs font-bold tracking-[.2em] text-cyan-200">ONE CONNECTED ROUTINE</p><h1 className="mt-2 text-3xl font-black text-white">Your timetable</h1><p className="mt-2 text-sm text-slate-400">A sample day you can interact with. Prayer times are entered manually in this prototype.</p></div>
              <div className="glass-panel rounded-[1.7rem] p-5 sm:p-7"><div className="space-y-3">{tasks.map((task, index) => <div key={task.title} className="flex items-center gap-3 rounded-2xl border border-white/[.06] bg-white/[.025] p-4"><div className="w-14 text-sm font-bold tabular-nums text-cyan-200">{task.time}</div><div className="h-10 w-px bg-cyan-200/20" /><div className="min-w-0 flex-1"><p className={`font-semibold ${task.done ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</p><p className="mt-1 text-xs text-slate-400">{task.detail}</p></div><button onClick={() => toggleTask(index)} className={`rounded-full border px-3 py-2 text-xs ${task.done ? 'border-emerald-300/30 text-emerald-200' : 'border-white/10 text-slate-300 hover:border-cyan-200'}`}>{task.done ? 'Completed' : 'Mark done'}</button></div>)}</div><p className="mt-5 text-xs text-slate-500">Prototype note: editing, recurring schedules and automatic prayer-time calculations are not connected yet.</p></div>
            </motion.div>
          )}

          {activeTab === 'Focus' && (
            <motion.div key="focus" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mx-auto max-w-3xl space-y-5">
              <div className="text-center"><p className="text-xs font-bold tracking-[.2em] text-cyan-200">POMODORO FOCUS</p><h1 className="mt-2 text-3xl font-black text-white">One thing at a time.</h1><p className="mt-2 text-sm text-slate-400">ZUNO will quietly rest while you work.</p></div>
              <div className="glass-panel relative overflow-hidden rounded-[2rem] p-6 text-center sm:p-10">
                <div className="absolute left-1/2 top-0 size-72 -translate-x-1/2 rounded-full bg-cyan-300/[.05] blur-3xl" />
                <div className="relative mx-auto mb-3 flex justify-center"><Zuno mood={running ? 'sleeping' : mood} /></div>
                <div className="relative mx-auto max-w-md rounded-2xl border border-cyan-100/10 bg-[#0A1B2B]/80 px-4 py-3"><p className="text-sm text-cyan-50">{bubble}</p></div>
                <div className="relative mt-7 text-6xl font-black tracking-tight text-white tabular-nums sm:text-7xl">{remaining}</div>
                <p className="relative mt-2 text-xs font-semibold tracking-[.2em] text-slate-400">{running ? 'ZUNO IS NAPPING · YOU ARE FOCUSING' : 'READY WHEN YOU ARE'}</p>
                {!sessionStarted && <div className="relative mt-5 flex justify-center gap-2">{[25, 40, 50].map((length) => <button key={length} onClick={() => { setFocusLength(length); setSeconds(length * 60); }} className={`rounded-full border px-4 py-2 text-xs font-semibold ${focusLength === length ? 'border-cyan-200 bg-cyan-200/15 text-cyan-100' : 'border-white/10 text-slate-400'}`}>{length} min</button>)}</div>}
                <div className="relative mt-6 flex flex-wrap justify-center gap-3">{!running ? <Button onClick={startFocus} className="rounded-xl bg-cyan-300 px-7 font-bold text-slate-950 hover:bg-cyan-200"><ApperIcon name="Play" size={16} className="mr-2" /> {sessionStarted ? 'Resume' : 'Start focus'}</Button> : <Button onClick={pauseFocus} variant="outline" className="rounded-xl border-white/20 bg-white/[.05] px-7 text-white hover:bg-white/10"><ApperIcon name="Pause" size={16} className="mr-2" /> Pause</Button>}{sessionStarted && <Button onClick={quitFocus} variant="outline" className="rounded-xl border-rose-300/30 bg-rose-300/5 text-rose-100 hover:bg-rose-300/10"><ApperIcon name="Square" size={15} className="mr-2" /> End session</Button>}</div>
                
                {quoteShown && <div className="relative mt-6 rounded-2xl border border-cyan-200/20 bg-cyan-200/[.06] p-4 text-left"><p className="text-xs font-bold tracking-widest text-cyan-200">A MOMENT OF REMEMBRANCE</p><p className="mt-2 text-base font-semibold text-white">“{activeQuote.text}”</p><p className="mt-1 text-xs text-slate-400">{activeQuote.reference}</p></div>}
              </div>
              <p className="text-center text-xs text-slate-500">This web prototype cannot block other installed Android apps. Native app-blocking requires a later Android implementation.</p>
            </motion.div>
          )}

          {activeTab === 'Progress' && (
            <motion.div key="progress" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
              <div><p className="text-xs font-bold tracking-[.2em] text-cyan-200">SMALL STEPS ADD UP</p><h1 className="mt-2 text-3xl font-black text-white">Your progress</h1><p className="mt-2 text-sm text-slate-400">Sample metrics for the prototype, not real historical records.</p></div>
              <div className="grid gap-4 sm:grid-cols-3"><Metric label="Tasks completed" value={`${completed}/${tasks.length}`} icon="CheckCircle2" /><Metric label="Focus sessions" value={String(focusSessions)} icon="Timer" /><Metric label="NexBits" value={`${nexBits} NB`} icon="Sparkles" /></div>
              <div className="glass-panel rounded-[1.7rem] p-6"><h2 className="text-lg font-bold text-white">Today's consistency</h2><div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10"><motion.div initial={{ width: 0 }} animate={{ width: `${taskPercent}%` }} className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-400" /></div><p className="mt-3 text-sm text-slate-400">{taskPercent}% of today's plan completed.</p></div>
              {streakChallenge && <div className="glass-panel rounded-[1.7rem] p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-cyan-200">YOUR STREAK CHALLENGE</p><h2 className="mt-2 text-xl font-bold text-white">Study promise until {streakChallenge.targetDate}</h2><p className="mt-1 text-sm text-slate-400">Daily target: {streakChallenge.dailyMinutes} minutes · Reward: {streakChallenge.rewardNB} NB per completed day</p></div><div className="rounded-2xl bg-cyan-200/10 px-4 py-3 text-center"><p className="text-2xl font-black text-cyan-100">{streakChallenge.currentDays || 0}</p><p className="text-[10px] text-slate-400">day streak</p></div></div><p className="mt-4 text-xs text-slate-400">Streak tracking is a prototype preview. Rewards are demo-only and are not connected to a secure wallet.</p></div>}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="fixed bottom-4 right-4 z-30 flex items-end gap-2 sm:bottom-6 sm:right-7">
        <AnimatePresence>{showZunoPanel && <motion.div initial={{ opacity: 0, scale: .9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .9 }} className="glass-panel mb-2 max-w-[230px] rounded-2xl p-4 shadow-2xl"><p className="text-xs font-bold text-cyan-200">ZUNO</p><p className="mt-1 text-sm text-white">{bubble}</p></motion.div>}</AnimatePresence>
        <div className="relative"><Zuno mood={mood} compact onClick={handleZunoClick} /><span className="absolute -right-1 bottom-1 size-3 rounded-full border-2 border-[#081625] bg-emerald-400" /></div>
      </div>

      <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-cyan-200/20 bg-[#10263B] px-5 py-3 text-sm text-cyan-50 shadow-2xl">{toast}</motion.div>}</AnimatePresence>
      {showPrayerSetup && <PrayerSetup initial={prayers} onSave={savePrayerTimes} onClose={() => setShowPrayerSetup(false)} />}
      <footer className="relative z-10 border-t border-white/[.06] px-4 py-5 text-center text-[11px] text-slate-500">NEXORA prototype · Sample data · Your progress stays on this device</footer>
    </div>
  );
}

function Metric({ label, value, icon }) {
  return <div className="glass-panel rounded-2xl p-5"><div className="flex size-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200"><ApperIcon name={icon} size={19} /></div><p className="mt-4 text-2xl font-black text-white">{value}</p><p className="mt-1 text-xs text-slate-400">{label}</p></div>;
}
