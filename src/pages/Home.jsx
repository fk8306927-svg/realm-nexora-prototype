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

const PROFILE_KEY = 'nexora-prototype-profile';
const PRAYER_KEY = 'nexora-prototype-prayers';
const SETUP_KEY = 'nexora-setup-complete';
const CHAPTER_KEY = 'nexora-chapters';
const STREAK_KEY = 'nexora-streak';
const NB_KEY = 'nexora-nexbits';
const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const chapterCatalog = {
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

const initialTasks = [
  { time: '08:00', title: 'Morning revision', detail: 'Chemistry · 30 min', type: 'study', done: false },
  { time: '09:00', title: 'Physics concepts', detail: 'Motion in a straight line · 50 min', type: 'study', done: false },
  { time: '10:00', title: 'Short break', detail: 'Rest and reset · 15 min', type: 'break', done: false }
];

function makeChapterStatus(goal) {
  const subjects = chapterCatalog[goal] || chapterCatalog.default;
  return Object.fromEntries(Object.entries(subjects).map(([subject, chapters]) => [
    subject,
    Object.fromEntries(chapters.map((chapter) => [chapter, 'Not started']))
  ]));
}

function buildTimetable(chapters, hours, start, prayers) {
  const pending = Object.entries(chapters).flatMap(([subject, items]) =>
    Object.entries(items)
      .filter((entry) => entry[1] !== 'Completed')
      .map((entry) => ({ subject, chapter: entry[0] }))
  );
  const selected = pending.length ? pending : [{ subject: 'Revision', chapter: 'Review completed chapters' }];
  const parts = start.split(':').map(Number);
  let cursor = parts[0] * 60 + parts[1];
  const blocks = Math.max(1, Math.min(5, Math.ceil(Number(hours) / 1.5)));
  const duration = Math.floor((Number(hours) * 60) / blocks);
  const rows = [];
  const format = (minutes) => String(Math.floor(minutes / 60) % 24).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');

  for (let index = 0; index < blocks; index += 1) {
    const item = selected[index % selected.length];
    rows.push({
      time: format(cursor),
      title: item.subject + ': ' + item.chapter,
      detail: 'Study · ' + duration + ' min',
      type: 'study',
      done: false
    });
    cursor += duration;
    if (index < blocks - 1) {
      rows.push({ time: format(cursor), title: 'Short break', detail: 'Rest · 15 min', type: 'break', done: false });
      cursor += 15;
    }
  }

  Object.entries(prayers).forEach(([name, time]) => {
    if (time) rows.push({
      time,
      title: name + ' prayer',
      detail: 'Your manually entered reminder time',
      type: 'prayer',
      done: false
    });
  });

  return rows.sort((a, b) => a.time.localeCompare(b.time));
}

function Zuno({ mood = 'idle', compact = false, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Open ZUNO message"
      className={'zuno-wrap ' + (compact ? 'zuno-compact ' : '') + 'mood-' + mood}
      animate={mood === 'sleeping' ? { y: [0, 3, 0], scale: [1, 1.025, 1], rotate: [0, -1, 0, 1, 0] } : mood === 'excited' ? { y: [0, -6, 0] } : { y: [0, -3, 0] }}
      transition={{ duration: mood === 'sleeping' ? 4.8 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <img
        src="https://d2ol7oe51mr4n9.cloudfront.net/user_3G03aXklsisIQBrOprFKBCH4tcd/612a8abf-d717-4e8a-8da2-b2533e44e2eb.png"
        alt="ZUNO, the fluffy white fox-cat mascot with bright blue eyes, navy cap and scarf"
        className="zuno-reference-image"
        draggable="false"
      />
      {mood === 'sleeping' && <motion.svg className="zuno-sleep-eyelids" viewBox="0 0 100 100" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .35 }}><path d="M34 48 Q40 54 46 48 M54 48 Q60 54 66 48" fill="none" stroke="#26384C" strokeWidth="2.8" strokeLinecap="round" /><path d="M38 45 Q40 47 42 45 M58 45 Q60 47 62 45" fill="none" stroke="#D7A6A0" strokeWidth="1.5" strokeLinecap="round" /></motion.svg>}
    </motion.button>
  );
}
function Choice({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={'rounded-xl border px-4 py-3 text-sm font-medium transition-all ' + (selected ? 'border-cyan-300 bg-cyan-300/15 text-cyan-100' : 'border-white/10 bg-white/[.035] text-slate-300 hover:border-white/25')}
    >
      {children}
    </button>
  );
}

function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: '',
    ageRange: '16–17',
    gender: 'Prefer not to say',
    goal: 'JEE',
    level: 'Class 11'
  });
  const steps = [
    { title: 'Let’s get to know you', prompt: 'What should I call you?', dialogue: 'Hey! I’m ZUNO. I’ll help you organise your study life. First, what name should I use for you?', hint: 'Use your preferred name.' },
    { title: 'A little about you', prompt: 'Which age range are you in?', dialogue: 'Nice to meet you, {name}! Which age range are you in? This helps me keep suggestions relevant.', hint: 'Choose an age range. You do not need to share your exact date of birth.' },
    { title: 'Your preference', prompt: 'Would you like to share your gender?', dialogue: 'One optional detail: would you like to share your gender? You can skip this by choosing “Prefer not to say”.', hint: 'Optional. You can choose “Prefer not to say”.' },
    { title: 'Your mission', prompt: 'What are you preparing for?', dialogue: 'What are you working towards? I’ll use this to prepare a relevant chapter list.', hint: 'You can change this later.' },
    { title: 'Your current stage', prompt: 'Where are you in your studies?', dialogue: 'And what stage are you currently studying in? Then we can set up your chapter map.', hint: 'We use this to suggest relevant chapters.' }
  ];
  const update = (key, value) => setProfile((old) => ({ ...old, [key]: value }));
  const next = () => {
    if (step === 0 && !profile.name.trim()) return;
    if (step === steps.length - 1) onComplete(profile);
    else setStep((value) => value + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#071321]/90 p-4 backdrop-blur-xl" role="dialog" aria-modal="true" aria-labelledby="zuno-onboarding-title">
      <motion.div initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35, ease: 'easeOut' }} className="glass-panel my-auto w-full max-w-2xl rounded-[2rem] p-5 sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="brand-mark"><span>N</span></div>
            <div>
              <p className="text-sm font-bold tracking-wide text-white">Meet your study companion</p>
              <p className="text-[11px] text-slate-400">A quick introduction before your dashboard</p>
            </div>
          </div>
          <span className="text-xs font-semibold tracking-[.12em] text-cyan-200">STEP {step + 1} / 5</span>
        </div>
        <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-cyan-300" initial={false} animate={{ width: ((step + 1) / steps.length * 100) + '%' }} transition={{ duration: 0.3 }} />
        </div>
        <div className="mb-5 flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-5">
          <Zuno mood={step === 0 ? 'welcoming' : 'curious'} compact />
          <motion.div key={'dialogue-' + step} initial={{ opacity: 0, x: 10, y: 5 }} animate={{ opacity: 1, x: 0, y: 0 }} className="relative flex-1 rounded-2xl border border-cyan-200/20 bg-cyan-200/[.07] p-4 sm:p-5">
            <span className="absolute -top-2 left-7 size-4 rotate-45 border-l border-t border-cyan-200/20 bg-[#123047] sm:left-[-9px] sm:top-7" />
            <p className="text-[10px] font-bold tracking-[.2em] text-cyan-200">ZUNO SAYS</p>
            <p className="mt-2 text-sm leading-6 text-slate-100">{steps[step].dialogue.replace('{name}', profile.name.trim() || 'there')}</p>
          </motion.div>
        </div>
        <div className="mb-3">
          <h2 id="zuno-onboarding-title" className="text-xl font-bold text-white sm:text-2xl">{steps[step].title}</h2>
          <p className="mt-1 text-sm text-slate-300">{steps[step].prompt}</p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="min-h-28">
            {step === 0 && (
              <input
                autoFocus
                value={profile.name}
                onChange={(event) => update('name', event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && next()}
                placeholder="Your preferred name"
                maxLength={24}
                className="nexora-input mt-3"
              />
            )}
            {step === 1 && <div className="mt-3 grid grid-cols-2 gap-2">{['Under 13', '13–15', '16–17', '18+'].map((item) => <Choice key={item} selected={profile.ageRange === item} onClick={() => update('ageRange', item)}>{item}</Choice>)}</div>}
            {step === 2 && <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">{['Male', 'Female', 'Prefer not to say'].map((item) => <Choice key={item} selected={profile.gender === item} onClick={() => update('gender', item)}>{item}</Choice>)}</div>}
            {step === 3 && <div className="mt-3 grid grid-cols-2 gap-2">{['JEE', 'NEET', 'School exams', 'Other'].map((item) => <Choice key={item} selected={profile.goal === item} onClick={() => update('goal', item)}>{item}</Choice>)}</div>}
            {step === 4 && <div className="mt-3 grid grid-cols-2 gap-2">{['Class 9–10', 'Class 11', 'Class 12', 'Dropper', 'College', 'Other'].map((item) => <Choice key={item} selected={profile.level === item} onClick={() => update('level', item)}>{item}</Choice>)}</div>}
          </motion.div>
        </AnimatePresence>
        <p className="mt-2 text-xs text-slate-400">{steps[step].hint}</p>
        <div className="mt-7 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0} className="text-sm text-slate-400 transition-colors hover:text-white disabled:cursor-default disabled:opacity-0">Back</button>
          <Button onClick={next} disabled={step === 0 && !profile.name.trim()} className="rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">
            {step === 4 ? 'Continue to chapter map' : 'Continue'} <ApperIcon name="ArrowRight" size={16} className="ml-2" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function SetupStat({ label, value, color }) {
  return <div className="rounded-xl border border-white/[.07] bg-white/[.03] p-3"><p className={'text-xl font-black ' + color}>{value}</p><p className="mt-1 text-[10px] text-slate-400">{label}</p></div>;
}

function FirstRunSetup({ profile, onComplete }) {
  const [step, setStep] = useState(0);
  const [chapters, setChapters] = useState(() => makeChapterStatus(profile.goal));
  const [prayers, setPrayers] = useState({ Fajr: '', Dhuhr: '', Asr: '', Maghrib: '', Isha: '' });
  const [hours, setHours] = useState('3');
  const [startTime, setStartTime] = useState('08:00');
  const [targetDate, setTargetDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().slice(0, 10);
  });
  const [dailyMinutes, setDailyMinutes] = useState('60');
  const timetable = useMemo(() => buildTimetable(chapters, hours, startTime, prayers), [chapters, hours, startTime, prayers]);
  const statuses = Object.values(chapters).flatMap((subject) => Object.values(subject));
  const counts = {
    completed: statuses.filter((status) => status === 'Completed').length,
    inProgress: statuses.filter((status) => status === 'In progress').length,
    notStarted: statuses.filter((status) => status === 'Not started').length
  };
  const cycleStatus = (subject, chapter) => {
    const options = ['Not started', 'In progress', 'Completed'];
    setChapters((old) => ({
      ...old,
      [subject]: {
        ...old[subject],
        [chapter]: options[(options.indexOf(old[subject][chapter]) + 1) % options.length]
      }
    }));
  };
  const complete = () => onComplete({
    chapters,
    prayers,
    tasks: timetable,
    streak: {
      targetDate,
      dailyMinutes: Number(dailyMinutes),
      currentDays: 0,
      bestDays: 0,
      completedMinutesToday: 0,
      lastCompletedDate: '',
      lastRewardDate: '',
      rewardNB: 20
    }
  });
  const titles = ['Your chapter map', 'Your Salah reminders', 'Your personal timetable', 'Your streak challenge'];
  const messages = [
    'Tap each chapter to set its current status. This gives me a starting point for your plan.',
    'Enter your own local prayer times. You can leave any time blank and edit them later.',
    'Here is a suggested plan based on your unfinished chapters and available study hours.',
    'Choose the date you want to work towards. NexBits are earned through study progress, not worship.'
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
              <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">{titles[step]}</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-300">{messages[step]}</p>
            </div>
          </div>

          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <SetupStat label="Completed" value={counts.completed} color="text-emerald-300" />
                <SetupStat label="In progress" value={counts.inProgress} color="text-amber-200" />
                <SetupStat label="Not started" value={counts.notStarted} color="text-slate-300" />
              </div>
              <p className="text-xs text-slate-400">Tap a chapter status to cycle through Not started, In progress and Completed. The chapter list is a starter list and should be editable later.</p>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(chapters).map(([subject, items]) => (
                  <section key={subject} className="rounded-2xl border border-white/10 bg-white/[.025] p-4">
                    <h3 className="mb-3 font-bold text-white">{subject}</h3>
                    <div className="space-y-2">
                      {Object.entries(items).map(([chapter, status]) => (
                        <button key={chapter} type="button" onClick={() => cycleStatus(subject, chapter)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[.07] bg-black/10 px-3 py-2.5 text-left text-xs hover:border-cyan-200/40">
                          <span className="text-slate-200">{chapter}</span>
                          <span className={'shrink-0 rounded-full px-2 py-1 font-semibold ' + (status === 'Completed' ? 'bg-emerald-300/10 text-emerald-200' : status === 'In progress' ? 'bg-amber-300/10 text-amber-100' : 'bg-white/10 text-slate-400')}>{status}</span>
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
              <p className="mb-4 text-sm text-slate-400">These are manual reminder times, not automatically calculated prayer times. The current web prototype does not send background notifications.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {prayerNames.map((name) => (
                  <label key={name} className="text-sm font-semibold text-slate-200">
                    {name}
                    <input type="time" value={prayers[name]} onChange={(event) => setPrayers((old) => ({ ...old, [name]: event.target.value }))} className="nexora-input mt-1" />
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-200">Available study hours per day
                  <select value={hours} onChange={(event) => setHours(event.target.value)} className="nexora-input mt-1">
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((value) => <option key={value} value={value}>{value} hours</option>)}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-200">Preferred study start
                  <input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} className="nexora-input mt-1" />
                </label>
              </div>
              <div className="rounded-2xl border border-cyan-200/15 bg-cyan-200/[.04] p-4">
                <div className="mb-3 flex items-center justify-between"><h3 className="font-bold text-white">Suggested daily plan</h3><span className="text-xs text-cyan-200">{hours} study hours</span></div>
                <div className="space-y-2">
                  {timetable.map((task, index) => (
                    <div key={task.time + '-' + index} className="flex items-center gap-3 rounded-xl bg-black/15 px-3 py-2.5">
                      <span className="w-14 text-xs font-bold tabular-nums text-cyan-200">{task.time}</span>
                      <span className="min-w-0 flex-1 text-sm text-white">{task.title}<span className="ml-2 text-xs text-slate-500">{task.detail}</span></span>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500">{task.type}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-400">This is a suggested starter timetable, not an AI-optimised plan. Keep school, coaching, meals, rest and travel in mind before approving it.</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-xl space-y-4">
              <div className="rounded-2xl border border-cyan-200/15 bg-cyan-200/[.04] p-4">
                <p className="text-xs font-bold tracking-widest text-cyan-200">NEXORA STREAK CHALLENGE</p>
                <h3 className="mt-2 text-xl font-black text-white">Keep your study promise.</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">Meet your daily study target consistently until your chosen date. Each qualifying day earns NexBits. Missing a day does not create a penalty.</p>
              </div>
              <label className="block text-sm font-semibold text-slate-200">Challenge end date
                <input type="date" min={new Date().toISOString().slice(0, 10)} value={targetDate} onChange={(event) => setTargetDate(event.target.value)} className="nexora-input mt-1" />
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
                Reward: <strong className="text-cyan-200">20 NB</strong> for each day you meet your study target. Rewards are demo-only in this prototype.
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5">
            <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:text-white disabled:opacity-30">Back</button>
            {step < 3 ? (
              <Button onClick={() => setStep((value) => value + 1)} className="rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">Continue <ApperIcon name="ArrowRight" size={16} className="ml-2" /></Button>
            ) : (
              <Button onClick={complete} disabled={!targetDate} className="rounded-xl bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">Approve my plan <ApperIcon name="Check" size={16} className="ml-2" /></Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PrayerSetup({ initial, onSave, onClose }) {
  const [values, setValues] = useState(initial || { Fajr: '', Dhuhr: '', Asr: '', Maghrib: '', Isha: '' });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <div><p className="text-xs tracking-widest text-cyan-200">PERSONALISE</p><h3 className="mt-1 text-xl font-bold text-white">Prayer times</h3></div>
          <button onClick={onClose} aria-label="Close"><ApperIcon name="X" /></button>
        </div>
        <p className="mb-4 text-sm text-slate-400">Enter your local prayer times manually. These are reminder times only; automatic calculation and notifications are not connected.</p>
        <div className="grid grid-cols-2 gap-3">
          {prayerNames.map((name) => (
            <label key={name} className="text-sm text-slate-300">{name}
              <input type="time" value={values[name] || ''} onChange={(event) => setValues((old) => ({ ...old, [name]: event.target.value }))} className="nexora-input mt-1" />
            </label>
          ))}
        </div>
        <Button onClick={() => onSave(values)} className="mt-5 w-full rounded-xl bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Save prayer times</Button>
      </div>
    </div>
  );
}

export default function Home() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch { return null; }
  });
  const [setupComplete, setSetupComplete] = useState(() => localStorage.getItem(SETUP_KEY) === 'true');
  const [activeTab, setActiveTab] = useState('Overview');
  const [mood, setMood] = useState('idle');
  const [bubble, setBubble] = useState('Your day, your pace. Let’s make it count.');
  const [prayers, setPrayers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PRAYER_KEY) || 'null'); } catch { return null; }
  });
  const [chapters, setChapters] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CHAPTER_KEY) || 'null'); } catch { return null; }
  });
  const [streak, setStreak] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STREAK_KEY) || 'null'); } catch { return null; }
  });
  const [nexBits, setNexBits] = useState(() => Number(localStorage.getItem(NB_KEY) || 0));
  const [showPrayerSetup, setShowPrayerSetup] = useState(false);
  const [showZunoPanel, setShowZunoPanel] = useState(false);
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nexora-user-timetable') || 'null') || initialTasks; } catch { return initialTasks; }
  });
  const [showTaskEditor, setShowTaskEditor] = useState(false);
  const [editingTaskIndex, setEditingTaskIndex] = useState(null);
  const [draftTask, setDraftTask] = useState({ time: '16:00', title: '', detail: 'Study · 45 min', type: 'study' });
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [focusLength, setFocusLength] = useState(25);
  const [quoteShown, setQuoteShown] = useState(false);
  const [toast, setToast] = useState('');
  const [focusSessions, setFocusSessions] = useState(0);
  const quote = { text: 'My Lord, increase me in knowledge.', reference: 'Quran 20:114' };
  const remaining = useMemo(() => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'), [seconds]);
  const completedTasks = tasks.filter((task) => task.done).length;
  const taskPercent = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (seconds === 60 && running && !quoteShown) {
      setQuoteShown(true);
      setMood('reassuring');
      setBubble('A little reminder: ' + quote.text + ' — ' + quote.reference);
    }
    if (seconds === 0 && sessionStarted) {
      setRunning(false);
      setSessionStarted(false);
      setMood('happy');
      setBubble('Focus session complete. Take a proper break before the next one.');
      setFocusSessions((value) => value + 1);
      const nextNB = nexBits + 10;
      setNexBits(nextNB);
      localStorage.setItem(NB_KEY, String(nextNB));
      const today = new Date().toISOString().slice(0, 10);
      if (streak) {
        const previousMinutes = streak.lastCompletedDate === today ? streak.completedMinutesToday : 0;
        const completedMinutesToday = previousMinutes + focusLength;
        const reached = completedMinutesToday >= streak.dailyMinutes && streak.lastRewardDate !== today;
        const nextStreak = {
          ...streak,
          completedMinutesToday,
          currentDays: reached ? (streak.currentDays || 0) + 1 : (streak.currentDays || 0),
          bestDays: reached ? Math.max(streak.bestDays || 0, (streak.currentDays || 0) + 1) : (streak.bestDays || 0),
          lastCompletedDate: today,
          lastRewardDate: reached ? today : streak.lastRewardDate
        };
        setStreak(nextStreak);
        localStorage.setItem(STREAK_KEY, JSON.stringify(nextStreak));
        if (reached) {
          const rewardTotal = nextNB + streak.rewardNB;
          setNexBits(rewardTotal);
          localStorage.setItem(NB_KEY, String(rewardTotal));
          setToast('Daily study target reached · +' + streak.rewardNB + ' NB streak reward');
        } else {
          setToast('Focus session completed · +10 demo NB');
        }
      } else {
        setToast('Focus session completed · +10 demo NB');
      }
    }
  }, [seconds, running, quoteShown, sessionStarted, focusLength, streak, nexBits]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const completeOnboarding = (data) => {
    const clean = { ...data, name: data.name.trim() };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
    setProfile(clean);
  };

  const completeSetup = (data) => {
    localStorage.setItem(CHAPTER_KEY, JSON.stringify(data.chapters));
    localStorage.setItem(PRAYER_KEY, JSON.stringify(data.prayers));
    localStorage.setItem(STREAK_KEY, JSON.stringify(data.streak));
    localStorage.setItem(SETUP_KEY, 'true');
    setChapters(data.chapters);
    setPrayers(data.prayers);
    setTasks(data.tasks);
    setStreak(data.streak);
    setSetupComplete(true);
    setMood('excited');
    setBubble('Your plan is ready, ' + profile.name + '. Let’s take it one day at a time.');
  };

  const startFocus = async () => {
    if (seconds === 0) setSeconds(focusLength * 60);
    setActiveTab('Focus');
    setRunning(true);
    setSessionStarted(true);
    setMood('sleeping');
    setBubble('I’ll take a little nap while you focus.');
    setQuoteShown(false);
    // Android Chrome generally permits orientation locking only after fullscreen starts.
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      // Keep the focus interface usable when fullscreen is unavailable.
    }
    try {
      if (screen.orientation?.lock) await screen.orientation.lock('landscape');
    } catch (error) {
      // Some browsers and embedded previews do not expose orientation locking.
    }
  };

  const exitFocusView = async () => {
    setActiveTab('Overview');
    try { screen.orientation?.unlock?.(); } catch (error) {}
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch (error) {}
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
      const prayerTasks = Object.entries(values)
        .filter((entry) => entry[1])
        .map((entry) => ({ time: entry[1], title: entry[0] + ' prayer', detail: 'Your manually entered reminder time', type: 'prayer', done: false }));
      return [...nonPrayer, ...prayerTasks].sort((a, b) => a.time.localeCompare(b.time));
    });
    setShowPrayerSetup(false);
    setToast('Prayer times saved on this device.');
  };

  const persistTasks = (nextTasks) => {
    const ordered = [...nextTasks].sort((a, b) => a.time.localeCompare(b.time));
    setTasks(ordered);
    localStorage.setItem('nexora-user-timetable', JSON.stringify(ordered));
  };

  const toggleTask = (index) => {
    setTasks((old) => {
      const next = old.map((task, current) => current === index ? { ...task, done: !task.done } : task);
      localStorage.setItem('nexora-user-timetable', JSON.stringify(next));
      return next;
    });
  };

  const openTaskEditor = (task = null, index = null) => {
    setEditingTaskIndex(index);
    setDraftTask(task ? { ...task } : { time: '16:00', title: '', detail: 'Study · 45 min', type: 'study', done: false });
    setShowTaskEditor(true);
  };

  const saveTask = () => {
    if (!draftTask.title.trim() || !draftTask.time) return;
    const next = [...tasks];
    const cleanTask = { ...draftTask, title: draftTask.title.trim(), done: draftTask.done || false };
    if (editingTaskIndex === null) next.push(cleanTask);
    else next[editingTaskIndex] = cleanTask;
    persistTasks(next);
    setShowTaskEditor(false);
    setToast(editingTaskIndex === null ? 'Added to your timetable.' : 'Timetable activity updated.');
  };

  const deleteTask = (index) => {
    persistTasks(tasks.filter((_, current) => current !== index));
    setToast('Activity removed from your timetable.');
  };

  const askZunoForSuggestion = () => {
    const pending = Object.entries(chapters || {}).flatMap(([subject, items]) => Object.entries(items).filter(([, status]) => status !== 'Completed').map(([chapter]) => ({ subject, chapter })));
    const pick = pending[0];
    setDraftTask({ time: '16:00', title: pick ? pick.subject + ': ' + pick.chapter : 'Revision session', detail: 'ZUNO suggestion · 45 min', type: 'study', done: false });
    setEditingTaskIndex(null);
    setShowTaskEditor(true);
    setBubble(pick ? 'I found an unfinished chapter. Want to place it in your timetable?' : 'Your chapters look complete. I suggest a revision block.');
    setMood('curious');
  };

  const handleZunoClick = () => {
    setShowZunoPanel((value) => !value);
    if (mood !== 'sleeping') {
      setMood('happy');
      setBubble('Hey ' + (profile?.name || 'there') + '! Need a hand with your next step?');
    }
  };

  if (!profile) return <Onboarding onComplete={completeOnboarding} />;
  if (!setupComplete) return <FirstRunSetup profile={profile} onComplete={completeSetup} />;

  const tabs = ['Overview', 'Timetable', 'Focus', 'Progress'];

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
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-xs text-slate-300 sm:flex">
            <ApperIcon name="CalendarDays" size={14} className="text-cyan-300" />
            {new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())}
          </div>
          <button onClick={() => setShowPrayerSetup(true)} className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-cyan-100 hover:bg-white/[.06]">
            <ApperIcon name="MoonStar" size={16} /><span className="hidden sm:inline">Prayer times</span>
          </button>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ' + (activeTab === tab ? 'bg-cyan-300 text-[#082033]' : 'text-slate-400 hover:bg-white/[.06] hover:text-white')}>
              {tab}
            </button>
          ))}
        </nav>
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
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Button onClick={startFocus} className="rounded-xl bg-cyan-300 px-5 font-bold text-slate-950 hover:bg-cyan-200"><ApperIcon name="Play" size={16} className="mr-2" /> Start focus</Button>
                      <Button variant="outline" onClick={() => setActiveTab('Timetable')} className="rounded-xl border-white/20 bg-white/[.04] text-white hover:bg-white/10">View timetable <ApperIcon name="ArrowUpRight" size={15} className="ml-2" /></Button>
                    </div>
                  </div>
                  <div className="pointer-events-none absolute -right-4 -bottom-12 opacity-90 sm:right-8 sm:bottom-0"><Zuno mood="welcoming" /></div>
                  <div className="absolute -right-12 -top-20 size-64 rounded-full border border-cyan-100/10" />
                </div>
                <div className="glass-panel flex items-center justify-between gap-3 rounded-[2rem] p-5 sm:p-6">
                  <div><p className="text-xs font-bold tracking-widest text-slate-400">TODAY'S PROGRESS</p><h2 className="mt-2 text-xl font-bold text-white">Keep your rhythm</h2><p className="mt-2 text-xs text-slate-400">{completedTasks} of {tasks.length} planned tasks completed</p><p className="mt-5 text-sm text-cyan-100">Consistency over intensity.</p></div>
                  <div className="relative size-28 shrink-0">
                    <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                      <circle cx="50" cy="50" r="42" stroke="rgba(130,180,205,.16)" strokeWidth="8" fill="none" />
                      <motion.circle cx="50" cy="50" r="42" stroke="#62DDEB" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * 42} animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - taskPercent / 100) }} transition={{ duration: 1.1 }} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center"><strong className="text-2xl text-white">{taskPercent}%</strong><span className="text-[10px] text-slate-400">completed</span></div>
                  </div>
                </div>
              </section>

              <section className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
                <div className="glass-panel rounded-[1.7rem] p-5 sm:p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div><p className="text-xs font-bold tracking-widest text-cyan-200">UP NEXT</p><h2 className="mt-1 text-xl font-bold text-white">Your daily flow</h2></div>
                    <button onClick={() => setActiveTab('Timetable')} className="text-xs font-semibold text-cyan-200 hover:text-white">Full timetable <ApperIcon name="ArrowUpRight" size={13} className="ml-1 inline" /></button>
                  </div>
                  <div className="space-y-3">
                    {tasks.slice(0, 4).map((task, index) => (
                      <div key={task.time + '-' + task.title} className="flex items-center gap-3 rounded-2xl border border-white/[.06] bg-white/[.025] p-3">
                        <span className="w-12 text-xs font-bold tabular-nums text-cyan-200">{task.time}</span>
                        <span className={'flex size-9 items-center justify-center rounded-xl ' + (task.type === 'break' ? 'bg-violet-300/10 text-violet-200' : task.type === 'prayer' ? 'bg-emerald-300/10 text-emerald-200' : 'bg-cyan-300/10 text-cyan-200')}>
                          <ApperIcon name={task.type === 'break' ? 'Coffee' : task.type === 'prayer' ? 'MoonStar' : 'BookOpen'} size={17} />
                        </span>
                        <div className="min-w-0 flex-1"><p className={'text-sm font-semibold ' + (task.done ? 'text-slate-500 line-through' : 'text-white')}>{task.title}</p><p className="text-xs text-slate-400">{task.detail}</p></div>
                        {task.type !== 'prayer' && <button onClick={() => toggleTask(index)} aria-label={task.done ? 'Mark task incomplete' : 'Complete task'} className={'flex size-8 items-center justify-center rounded-full border ' + (task.done ? 'border-emerald-300/40 bg-emerald-300/10 text-emerald-200' : 'border-white/15 text-slate-500 hover:border-cyan-200 hover:text-cyan-100')}><ApperIcon name="Check" size={15} /></button>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="glass-panel rounded-[1.7rem] p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div><p className="text-xs font-bold tracking-widest text-cyan-200">SALAH & ROUTINE</p><h2 className="mt-1 text-xl font-bold text-white">Prayer times</h2></div>
                    <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-[10px] font-semibold text-cyan-100">{prayers && prayerNames.some((name) => prayers[name]) ? 'Manual schedule' : 'Not set'}</span>
                  </div>
                  {prayers && prayerNames.some((name) => prayers[name]) ? (
                    <div className="grid grid-cols-2 gap-2">
                      {prayerNames.filter((name) => prayers[name]).map((name) => <div key={name} className="rounded-xl border border-white/[.06] bg-white/[.025] p-3"><p className="text-xs text-slate-400">{name}</p><p className="mt-1 text-lg font-bold text-white tabular-nums">{prayers[name]}</p></div>)}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-cyan-200/20 bg-cyan-200/[.035] p-5">
                      <ApperIcon name="MoonStar" size={24} className="text-cyan-200" />
                      <p className="mt-3 text-sm font-semibold text-white">Add your local prayer times</p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">Set them manually for this prototype. Automatic calculation comes later.</p>
                      <Button onClick={() => setShowPrayerSetup(true)} variant="outline" className="mt-4 rounded-xl border-cyan-200/25 bg-cyan-200/5 text-cyan-100 hover:bg-cyan-200/10">Set prayer times</Button>
                    </div>
                  )}
                </div>
              </section>

              <section className="glass-panel flex flex-col gap-4 rounded-[1.7rem] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-center gap-4"><div className="flex size-12 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200"><ApperIcon name="BookOpenCheck" size={23} /></div><div><p className="text-xs font-bold tracking-widest text-cyan-200">A REMINDER FOR TODAY</p><p className="mt-1 font-semibold text-white">“My Lord, increase me in knowledge.”</p><p className="mt-1 text-xs text-slate-400">Quran 20:114 · Translation</p></div></div>
                <span className="rounded-full border border-cyan-200/15 px-3 py-2 text-xs text-cyan-100">Text reminder</span>
              </section>
            </motion.div>
          )}

          {activeTab === 'Timetable' && (
            <motion.div key="timetable" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-xs font-bold tracking-[.2em] text-cyan-200">YOUR ROUTINE, YOUR RULES</p><h1 className="mt-2 text-3xl font-black text-white">Build your timetable</h1><p className="mt-2 text-sm text-slate-400">You decide what goes into your day. ZUNO can suggest study blocks, but never changes your plan without approval.</p></div>
                <div className="flex flex-wrap gap-2"><Button onClick={askZunoForSuggestion} variant="outline" className="rounded-xl border-cyan-200/25 text-cyan-100"><ApperIcon name="Sparkles" size={15} className="mr-2" /> Ask ZUNO</Button><Button onClick={() => openTaskEditor()} className="rounded-xl bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200"><ApperIcon name="Plus" size={16} className="mr-2" /> Add activity</Button></div>
              </div>
              <div className="glass-panel rounded-[1.7rem] p-5 sm:p-7">
                {tasks.length ? <div className="space-y-3">
                  {tasks.map((task, index) => (
                    <div key={task.time + '-' + task.title + '-' + index} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/[.06] bg-white/[.025] p-4">
                      <div className="w-14 text-sm font-bold tabular-nums text-cyan-200">{task.time}</div><div className="h-10 w-px bg-cyan-200/20" />
                      <div className="min-w-0 flex-1"><p className={'font-semibold ' + (task.done ? 'text-slate-500 line-through' : 'text-white')}>{task.title}</p><p className="mt-1 text-xs text-slate-400">{task.detail}</p></div>
                      {task.type !== 'prayer' && <button onClick={() => toggleTask(index)} className={'rounded-full border px-3 py-2 text-xs ' + (task.done ? 'border-emerald-300/30 text-emerald-200' : 'border-white/10 text-slate-300 hover:border-cyan-200')}>{task.done ? 'Completed' : 'Mark done'}</button>}
                      <button onClick={() => openTaskEditor(task, index)} aria-label="Edit activity" className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-cyan-100"><ApperIcon name="Pencil" size={15} /></button>
                      {task.type !== 'prayer' && <button onClick={() => deleteTask(index)} aria-label="Delete activity" className="rounded-lg border border-rose-300/15 p-2 text-rose-200/80 hover:bg-rose-300/10"><ApperIcon name="Trash2" size={15} /></button>}
                    </div>
                  ))}
                </div> : <p className="py-8 text-center text-sm text-slate-400">Your timetable is empty. Add an activity or ask ZUNO for a suggestion.</p>}
                <p className="mt-5 text-xs text-slate-500">Changes are saved in this browser on this device. Prayer times are managed separately and are not deleted from here.</p>
              </div>
            </motion.div>
          )}

          {activeTab === 'Focus' && (
            <motion.div key="focus" initial={{ opacity: 0, scale: .985 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .985 }} className="focus-workspace fixed inset-0 z-[70] overflow-y-auto bg-[#061321] text-white">
              <div className="focus-ambient focus-ambient-one" />
              <div className="focus-ambient focus-ambient-two" />
              <div className="relative z-10 flex min-h-svh flex-col px-5 py-4 sm:px-8 sm:py-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3"><div className="brand-mark"><span>N</span></div><div><p className="text-xs font-black tracking-[.2em] text-white">NEXORA</p><p className="text-[10px] tracking-[.18em] text-cyan-200">DEEP FOCUS MODE</p></div></div>
                  <button onClick={exitFocusView} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-200/40 hover:text-white"><ApperIcon name="Minimize2" size={14} /> Exit focus view</button>
                </div>
                <div className="focus-layout mx-auto grid w-full max-w-6xl flex-1 items-center gap-5 py-5 lg:grid-cols-[.9fr_1.1fr] lg:gap-12">
                  <section className="flex flex-col items-center justify-center text-center">
                    <div className="focus-mascot-stage relative flex w-full items-center justify-center">
                      <div className="focus-mascot-glow" />
                      <div className="focus-orbit focus-orbit-one" />
                      <div className="focus-orbit focus-orbit-two" />
                      <Zuno mood={running ? 'sleeping' : mood} />
                    </div>
                    <p className="mt-1 text-xs font-bold tracking-[.22em] text-cyan-200">{running ? 'ZUNO IS SLEEPING' : sessionStarted ? 'ZUNO IS RESTING' : 'ZUNO IS READY'}</p>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">{running ? 'I’ll nap quietly while you give your attention to one thing.' : sessionStarted ? 'Your session is paused. Resume whenever you are ready.' : 'Set your timer, then let distractions wait.'}</p>
                  </section>
                  <section className="glass-panel relative overflow-hidden rounded-[2rem] p-5 text-center sm:p-8 lg:p-10">
                    <div className="absolute -right-16 -top-20 size-64 rounded-full bg-cyan-300/[.07] blur-3xl" />
                    <div className="relative"><p className="text-xs font-bold tracking-[.24em] text-cyan-200">POMODORO SESSION</p><h1 className="mt-3 text-2xl font-black text-white sm:text-3xl">One thing at a time.</h1><p className="mt-2 text-sm text-slate-400">{running ? 'Stay with the task in front of you.' : 'Choose a duration and begin when ready.'}</p></div>
                    <div className="relative mx-auto mt-7 flex max-w-md items-center justify-center rounded-3xl border border-cyan-100/10 bg-[#071827]/75 px-4 py-7 sm:py-9">
                      <div className="absolute inset-0 rounded-3xl bg-cyan-300/[.025]" />
                      <span className="relative text-7xl font-black tracking-tight text-white tabular-nums sm:text-8xl">{remaining}</span>
                    </div>
                    <p className="relative mt-4 text-[10px] font-bold tracking-[.2em] text-slate-400">{running ? 'FOCUS TIMER RUNNING' : sessionStarted ? 'SESSION PAUSED' : 'READY TO FOCUS'}</p>
                    {!sessionStarted && <div className="relative mt-6 flex justify-center gap-2">{[25, 40, 50].map((length) => <button key={length} onClick={() => { setFocusLength(length); setSeconds(length * 60); }} className={'rounded-full border px-5 py-2.5 text-xs font-bold transition ' + (focusLength === length ? 'border-cyan-200 bg-cyan-200/15 text-cyan-100' : 'border-white/10 bg-white/[.025] text-slate-400 hover:border-white/25')}>{length} min</button>)}</div>}
                    <div className="relative mt-7 flex flex-wrap justify-center gap-3">
                      {!running ? <Button onClick={startFocus} className="rounded-xl bg-cyan-300 px-8 py-6 font-bold text-slate-950 hover:bg-cyan-200"><ApperIcon name="Play" size={16} className="mr-2" /> {sessionStarted ? 'Resume focus' : 'Start focus'}</Button> : <Button onClick={pauseFocus} variant="outline" className="rounded-xl border-white/20 bg-white/[.05] px-8 py-6 text-white hover:bg-white/10"><ApperIcon name="Pause" size={16} className="mr-2" /> Pause</Button>}
                      {sessionStarted && <Button onClick={quitFocus} variant="outline" className="rounded-xl border-rose-300/30 bg-rose-300/5 px-5 py-6 text-rose-100 hover:bg-rose-300/10"><ApperIcon name="Square" size={15} className="mr-2" /> End session</Button>}
                    </div>
                    {quoteShown && <div className="relative mt-6 rounded-2xl border border-cyan-200/20 bg-cyan-200/[.06] p-4 text-left"><p className="text-xs font-bold tracking-widest text-cyan-200">A MOMENT OF REMEMBRANCE</p><p className="mt-2 text-base font-semibold text-white">“My Lord, increase me in knowledge.”</p><p className="mt-1 text-xs text-slate-400">Quran 20:114 · Translation</p></div>}
                  </section>
                </div>
                <p className="relative z-10 pb-1 text-center text-[10px] text-slate-500">This web prototype cannot block other installed Android apps. Native app-blocking requires a later Android implementation.</p>
              </div>
            </motion.div>
          )}

          {activeTab === 'Progress' && (
            <motion.div key="progress" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
              <div><p className="text-xs font-bold tracking-[.2em] text-cyan-200">SMALL STEPS ADD UP</p><h1 className="mt-2 text-3xl font-black text-white">Your progress</h1><p className="mt-2 text-sm text-slate-400">Study activity and challenge progress saved on this device.</p></div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Metric label="Tasks completed" value={completedTasks + '/' + tasks.length} icon="CheckCircle2" />
                <Metric label="Focus sessions" value={String(focusSessions)} icon="Timer" />
                <Metric label="NexBits" value={nexBits + ' NB'} icon="Sparkles" />
              </div>
              <div className="glass-panel rounded-[1.7rem] p-6">
                <h2 className="text-lg font-bold text-white">Chapter progress</h2>
                {chapters && Object.entries(chapters).map(([subject, items]) => {
                  const values = Object.values(items);
                  const done = values.filter((status) => status === 'Completed').length;
                  const percent = values.length ? Math.round(done / values.length * 100) : 0;
                  return <div key={subject} className="mt-4"><div className="flex justify-between text-sm"><span className="font-semibold text-slate-200">{subject}</span><span className="text-slate-400">{done}/{values.length} completed</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan-300" style={{ width: percent + '%' }} /></div></div>;
                })}
              </div>
              {streak && (
                <div className="glass-panel rounded-[1.7rem] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="text-xs font-bold tracking-widest text-cyan-200">YOUR STREAK CHALLENGE</p><h2 className="mt-2 text-xl font-bold text-white">Study promise until {streak.targetDate}</h2><p className="mt-1 text-sm text-slate-400">Daily target: {streak.dailyMinutes} minutes · Reward: {streak.rewardNB} NB per completed day</p></div>
                    <div className="rounded-2xl bg-cyan-200/10 px-4 py-3 text-center"><p className="text-2xl font-black text-cyan-100">{streak.currentDays || 0}</p><p className="text-[10px] text-slate-400">day streak</p></div>
                  </div>
                  <p className="mt-4 text-xs text-slate-400">Focus sessions add to your daily study minutes. NexBits rewards are demo-only and not connected to a secure wallet.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="fixed bottom-4 right-4 z-30 flex items-end gap-2 sm:bottom-6 sm:right-7">
        <AnimatePresence>
          {showZunoPanel && (
            <motion.div initial={{ opacity: 0, scale: .9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .9 }} className="glass-panel mb-2 max-w-[230px] rounded-2xl p-4 shadow-2xl">
              <p className="text-xs font-bold text-cyan-200">ZUNO</p>
              <p className="mt-1 text-sm text-white">{bubble}</p>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="relative"><Zuno mood={mood} compact onClick={handleZunoClick} /><span className="absolute -right-1 bottom-1 size-3 rounded-full border-2 border-[#081625] bg-emerald-400" /></div>
      </div>

      <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-cyan-200/20 bg-[#10263B] px-5 py-3 text-sm text-cyan-50 shadow-2xl">{toast}</motion.div>}</AnimatePresence>
      {showPrayerSetup && <PrayerSetup initial={prayers} onSave={savePrayerTimes} onClose={() => setShowPrayerSetup(false)} />}
      {showTaskEditor && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"><div className="glass-panel w-full max-w-lg rounded-3xl p-6"><div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold tracking-widest text-cyan-200">YOUR SCHEDULE</p><h3 className="mt-1 text-xl font-bold text-white">{editingTaskIndex === null ? 'Add an activity' : 'Edit activity'}</h3></div><button onClick={() => setShowTaskEditor(false)} aria-label="Close editor"><ApperIcon name="X" /></button></div><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm text-slate-300">Time<input type="time" value={draftTask.time} onChange={(event) => setDraftTask((old) => ({ ...old, time: event.target.value }))} className="nexora-input mt-1" /></label><label className="text-sm text-slate-300">Activity type<select value={draftTask.type} onChange={(event) => setDraftTask((old) => ({ ...old, type: event.target.value }))} className="nexora-input mt-1"><option value="study">Study</option><option value="break">Break</option><option value="school">School / Coaching</option><option value="meal">Meal</option><option value="rest">Rest</option><option value="other">Other</option></select></label></div><label className="mt-3 block text-sm text-slate-300">Activity name<input value={draftTask.title} onChange={(event) => setDraftTask((old) => ({ ...old, title: event.target.value }))} placeholder="e.g. Physics numericals" maxLength={70} className="nexora-input mt-1" /></label><label className="mt-3 block text-sm text-slate-300">Notes / duration<input value={draftTask.detail} onChange={(event) => setDraftTask((old) => ({ ...old, detail: event.target.value }))} placeholder="e.g. 45 minutes" maxLength={90} className="nexora-input mt-1" /></label><div className="mt-5 flex justify-end gap-2"><Button onClick={() => setShowTaskEditor(false)} variant="outline" className="rounded-xl border-white/15 text-slate-200">Cancel</Button><Button onClick={saveTask} disabled={!draftTask.title.trim()} className="rounded-xl bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Save activity</Button></div></div></div>}
      <footer className="relative z-10 border-t border-white/[.06] px-4 py-5 text-center text-[11px] text-slate-500">NEXORA prototype · Sample data · Your progress stays on this device</footer>
    </div>
  );
}

function Metric({ label, value, icon }) {
  return <div className="glass-panel rounded-2xl p-5"><div className="flex size-10 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200"><ApperIcon name={icon} size={19} /></div><p className="mt-4 text-2xl font-black text-white">{value}</p><p className="mt-1 text-xs text-slate-400">{label}</p></div>;
}
