import React, { useState, useEffect } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';
import { BookOpen, Sparkles, Target, Award, Play, CheckCircle, BarChart3, ArrowRight } from 'lucide-react';

// Free Gemini API Call Helper
const callGemini = async (prompt, apiKey) => {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates[0].content.parts[0].text;
};

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('sp_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!apiKey);
  
  // App State
  const [grades, setGrades] = useState(JSON.parse(localStorage.getItem('sp_grades')) || [
    { subject: 'Data Structures', grade: 'A', score: 85 },
    { subject: 'Linear Algebra', grade: 'B', score: 72 },
    { subject: 'Database Systems', grade: 'C+', score: 65 }
  ]);
  
  const [skills, setSkills] = useState(JSON.parse(localStorage.getItem('sp_skills')) || [
    { skill: 'Python', level: 70 },
    { skill: 'Algorithms', level: 85 },
    { skill: 'SQL', level: 60 },
    { skill: 'Web Dev', level: 40 },
    { skill: 'Math/Stats', level: 72 }
  ]);

  const [careerGoal, setCareerGoal] = useState('AI / Data Engineer');
  const [analysis, setAnalysis] = useState(localStorage.getItem('sp_analysis') || '');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  
  const [roadmap, setRoadmap] = useState(JSON.parse(localStorage.getItem('sp_roadmap')) || null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  
  const [activeLesson, setActiveLesson] = useState(null);
  const [loadingLesson, setLoadingLesson] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('sp_grades', JSON.stringify(grades));
    localStorage.setItem('sp_skills', JSON.stringify(skills));
    if (analysis) localStorage.setItem('sp_analysis', analysis);
    if (roadmap) localStorage.setItem('sp_roadmap', JSON.stringify(roadmap));
  }, [grades, skills, analysis, roadmap]);

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('sp_gemini_key', key);
    setShowKeyInput(false);
  };

  // AI Feature 1: Skill Gap & Course Recommendation
  const runGapAnalysis = async () => {
    if (!apiKey) return setShowKeyInput(true);
    setLoadingAnalysis(true);
    try {
      const prompt = `Act as an expert academic and career advisor.
Analyze this student profile:
Academic Grades: ${JSON.stringify(grades)}
Current Skill Levels (out of 100): ${JSON.stringify(skills)}
Target Career Goal: ${careerGoal}

Provide a concise, 3-paragraph evaluation:
1. Identify the main skill gap holding them back from their target goal.
2. Recommend 2 specific course subjects or focus areas to prioritize next.
3. Suggest an action plan to leverage their strengths.`;

      const result = await callGemini(prompt, apiKey);
      setAnalysis(result);
    } catch (err) {
      alert("AI Error: " + err.message);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // AI Feature 2: Personalized Roadmap Generator
  const generateRoadmap = async () => {
    if (!apiKey) return setShowKeyInput(true);
    setLoadingRoadmap(true);
    try {
      const prompt = `Create a 4-step sequential learning roadmap for a student targeting the role of '${careerGoal}' who currently has skills: ${JSON.stringify(skills)}.
Return ONLY valid JSON format without markdown code fences or backticks. Follow this exact JSON structure:
{
  "title": "Roadmap Title",
  "steps": [
    {
      "step": 1,
      "title": "Step Title",
      "description": "Short explanation of what to learn.",
      "duration": "Days 1-7"
    }
  ]
}`;

      const rawResult = await callGemini(prompt, apiKey);
      const cleanJson = rawResult.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      setRoadmap(parsed);
    } catch (err) {
      alert("Failed to parse roadmap output. Please try again.");
    } finally {
      setLoadingRoadmap(false);
    }
  };

  // AI Feature 3: Daily Micro-Lesson & Quiz Generator
  const startLesson = async (stepTitle) => {
    if (!apiKey) return setShowKeyInput(true);
    setLoadingLesson(true);
    try {
      const prompt = `Generate a 2-minute daily micro-lesson for a student learning: "${stepTitle}".
Return ONLY valid JSON format without markdown code fences or backticks. Follow this exact JSON structure:
{
  "topic": "${stepTitle}",
  "content": "A clear, 3-paragraph lesson explaining the concept simply with visual examples.",
  "quiz": {
    "question": "A quick multiple choice question to test understanding.",
    "options": ["Option A", "Option B", "Option C"],
    "answer": "Option A"
  }
}`;

      const rawResult = await callGemini(prompt, apiKey);
      const cleanJson = rawResult.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      setActiveLesson(parsed);
    } catch (err) {
      alert("Failed to load lesson. Try again.");
    } finally {
      setLoadingLesson(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8">
      {/* Top Header */}
      <header className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 mb-8 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              SkillPulse AI
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">Autonomous Academic & Skill Optimization Engine</p>
        </div>
        <button 
          onClick={() => setShowKeyInput(true)}
          className="text-xs px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
        >
          {apiKey ? '🔑 API Key Configured' : '⚠️ Set Gemini API Key'}
        </button>
      </header>

      {/* API Key Modal */}
      {showKeyInput && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h2 className="text-lg font-bold text-slate-100 mb-2">Gemini API Key Required</h2>
            <p className="text-xs text-slate-400 mb-4">
              Get a free API key instantly from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-indigo-400 underline">Google AI Studio</a>. No credit card needed.
            </p>
            <input 
              type="password"
              placeholder="Paste AI Studio Key (AIzaSy...)"
              className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm mb-4 focus:outline-none focus:border-indigo-500"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <button 
              onClick={() => saveApiKey(apiKey)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded text-sm transition"
            >
              Save Key & Proceed
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto space-y-8">
        {/* Top Grid: Diagnostics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Grades & Target Goal */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Award className="w-5 h-5 text-indigo-400" />
              <h2 className="font-semibold text-slate-200">Academic & Goal Profile</h2>
            </div>
            
            <div>
              <label className="text-xs font-medium text-slate-400">Career Target Goal</label>
              <input 
                type="text" 
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-sm text-indigo-300 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400">Current Course Marks</label>
              <div className="mt-2 space-y-2">
                {grades.map((g, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs bg-slate-950 p-2 rounded border border-slate-800/50">
                    <span className="text-slate-300">{g.subject}</span>
                    <span className="font-mono text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-800/40">
                      Grade: {g.grade} ({g.score}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Interactive Radar Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              <h2 className="font-semibold text-slate-200">Skill Competency Matrix</h2>
            </div>
            
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={skills}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="skill" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                  <Radar name="Student" dataKey="level" stroke="#818cf8" fill="#6366f1" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Section 2: AI Gap Analysis */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <h2 className="font-semibold text-slate-200">AI Gap Analysis & Recommendations</h2>
            </div>
            <button 
              onClick={runGapAnalysis}
              disabled={loadingAnalysis}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loadingAnalysis ? 'Analyzing Profile...' : 'Analyze Skill Gap'}
            </button>
          </div>

          {analysis ? (
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs text-slate-300 whitespace-pre-line leading-relaxed">
              {analysis}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">Click "Analyze Skill Gap" to run AI diagnostics on your academic profile.</p>
          )}
        </div>

        {/* Section 3: AI Roadmap & Daily Micro-Lessons */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              <h2 className="font-semibold text-slate-200">Structured Learning Roadmap</h2>
            </div>
            <button 
              onClick={generateRoadmap}
              disabled={loadingRoadmap}
              className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loadingRoadmap ? 'Building Roadmap...' : 'Generate AI Roadmap'}
            </button>
          </div>

          {roadmap && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {roadmap.steps.map((step) => (
                <div key={step.step} className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] uppercase font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/30">
                      {step.duration}
                    </span>
                    <h3 className="font-medium text-sm text-slate-200 mt-2">{step.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-normal">{step.description}</p>
                  </div>
                  <button 
                    onClick={() => startLesson(step.title)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-indigo-300 text-xs py-1.5 rounded border border-slate-700 flex items-center justify-center gap-1 transition"
                  >
                    <Play className="w-3 h-3" /> Start Daily Lesson
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Active Lesson Modal / Viewer */}
          {loadingLesson && (
            <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 text-center text-xs text-slate-400 animate-pulse">
              Generating customized micro-lesson and interactive quiz...
            </div>
          )}

          {activeLesson && !loadingLesson && (
            <div className="bg-slate-950 border border-indigo-900/50 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-indigo-400 text-sm">Today's Lesson: {activeLesson.topic}</h3>
                <button onClick={() => setActiveLesson(null)} className="text-xs text-slate-500 hover:text-slate-300">Close</button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{activeLesson.content}</p>

              {/* Quiz Component */}
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-mono text-cyan-400 uppercase">Knowledge Check</span>
                <p className="text-xs font-medium text-slate-200">{activeLesson.quiz.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                  {activeLesson.quiz.options.map((opt, i) => (
                    <button 
                      key={i}
                      onClick={() => alert(opt === activeLesson.quiz.answer ? " Correct!" : " Incorrect. Try again!")}
                      className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 py-2 px-3 rounded text-left transition"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}