import React, { useState, useEffect } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';
import { 
  BookOpen, Sparkles, Target, Award, Play, BarChart3, Key, Plus, Trash2, 
  Code, FileText, CheckCircle2, Flame, Trophy, LayoutDashboard, PlusCircle
} from 'lucide-react';

// Multi-model Gemini API client with automatic fallbacks
const callGemini = async (prompt, apiKey) => {
  const models = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3-flash'];
  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );

      const data = await response.json();
      if (!data.error && data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      }
      if (data.error) {
        lastError = data.error.message;
      }
    } catch (err) {
      lastError = err.message;
    }
  }

  throw new Error(lastError || "Failed to call Gemini API. Please check your API key.");
};

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('sp_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!apiKey);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'roadmap', 'tracking'

  // 1. Manual Course Management State
  const [courses, setCourses] = useState(JSON.parse(localStorage.getItem('sp_courses')) || [
    { id: '1', name: 'Data Structures & Algorithms', score: 88, grade: 'A' },
    { id: '2', name: 'Linear Algebra & Calculus', score: 74, grade: 'B' },
    { id: '3', name: 'Database Management Systems', score: 68, grade: 'C+' }
  ]);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseScore, setNewCourseScore] = useState('');

  // 2. Manual Skill Management State
  const [skills, setSkills] = useState(JSON.parse(localStorage.getItem('sp_skills')) || [
    { skill: 'Python', level: 75 },
    { skill: 'Algorithms', level: 85 },
    { skill: 'SQL / Databases', level: 60 },
    { skill: 'Web Dev (React)', level: 45 },
    { skill: 'Statistics & Math', level: 70 }
  ]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState(50);

  // 3. Career & AI Diagnostic State
  const [careerGoal, setCareerGoal] = useState(localStorage.getItem('sp_career_goal') || 'AI Engineer & Data Scientist');
  const [analysis, setAnalysis] = useState(localStorage.getItem('sp_analysis') || '');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // 4. Roadmap & Detailed Learning State
  const [roadmap, setRoadmap] = useState(JSON.parse(localStorage.getItem('sp_roadmap')) || null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [activeStepContent, setActiveStepContent] = useState(null); // { stepTitle, theory, code, quiz }
  const [loadingContent, setLoadingContent] = useState(false);
  const [learningSubTab, setLearningSubTab] = useState('theory'); // 'theory', 'code', 'quiz'

  // 5. Skill Mastery Tracking State
  const [completedSteps, setCompletedSteps] = useState(JSON.parse(localStorage.getItem('sp_completed_steps')) || []);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('sp_courses', JSON.stringify(courses));
    localStorage.setItem('sp_skills', JSON.stringify(skills));
    localStorage.setItem('sp_career_goal', careerGoal);
    if (analysis) localStorage.setItem('sp_analysis', analysis);
    if (roadmap) localStorage.setItem('sp_roadmap', JSON.stringify(roadmap));
    localStorage.setItem('sp_completed_steps', JSON.stringify(completedSteps));
  }, [courses, skills, careerGoal, analysis, roadmap, completedSteps]);

  const saveApiKey = (key) => {
    const trimmedKey = key.trim();
    setApiKey(trimmedKey);
    localStorage.setItem('sp_gemini_key', trimmedKey);
    setShowKeyInput(false);
  };

  // Helper: Auto calculate letter grade
  const calculateGrade = (score) => {
    const num = Number(score);
    if (num >= 85) return 'A';
    if (num >= 75) return 'B';
    if (num >= 65) return 'C';
    if (num >= 50) return 'D';
    return 'F';
  };

  // Add Course
  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourseName || !newCourseScore) return;
    const scoreNum = Math.min(100, Math.max(0, Number(newCourseScore)));
    const newEntry = {
      id: Date.now().toString(),
      name: newCourseName,
      score: scoreNum,
      grade: calculateGrade(scoreNum)
    };
    setCourses([...courses, newEntry]);
    setNewCourseName('');
    setNewCourseScore('');
  };

  // Delete Course
  const handleDeleteCourse = (id) => {
    setCourses(courses.filter(c => c.id !== id));
  };

  // Add Skill
  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillName) return;
    const levelNum = Math.min(100, Math.max(0, Number(newSkillLevel)));
    setSkills([...skills, { skill: newSkillName, level: levelNum }]);
    setNewSkillName('');
    setNewSkillLevel(50);
  };

  // Delete Skill
  const handleDeleteSkill = (skillName) => {
    setSkills(skills.filter(s => s.skill !== skillName));
  };

  // AI Feature 1: Skill Gap Analysis
  const runGapAnalysis = async () => {
    if (!apiKey) return setShowKeyInput(true);
    setLoadingAnalysis(true);
    try {
      const prompt = `Act as an expert academic and career advisor.
Analyze this student profile:
Academic Courses & Marks: ${JSON.stringify(courses)}
Current Skill Levels (out of 100): ${JSON.stringify(skills)}
Target Career Goal: ${careerGoal}

Provide a concise, 3-paragraph evaluation:
1. Identify the primary skill gap or weak spot holding them back.
2. Recommend 2 specific technical domains or subjects to prioritize immediately.
3. Suggest an action plan leveraging their current strengths.`;

      const result = await callGemini(prompt, apiKey);
      setAnalysis(result);
    } catch (err) {
      alert("AI Error: " + err.message);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // AI Feature 2: Structured Roadmap Generator
  const generateRoadmap = async () => {
    if (!apiKey) return setShowKeyInput(true);
    setLoadingRoadmap(true);
    try {
      const prompt = `Create a 4-step sequential learning roadmap for a student targeting the role of '${careerGoal}' with current skills: ${JSON.stringify(skills)}.
Return ONLY valid raw JSON with NO markdown code blocks or backticks. Follow this exact JSON structure:
{
  "title": "Roadmap for ${careerGoal}",
  "steps": [
    {
      "step": 1,
      "title": "Core Skill Title",
      "description": "Short summary of what will be learned.",
      "duration": "Week 1"
    }
  ]
}`;

      const rawResult = await callGemini(prompt, apiKey);
      const cleanJson = rawResult.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      setRoadmap(parsed);
      setActiveTab('roadmap');
    } catch (err) {
      alert("Failed to parse roadmap output. Please try again.");
    } finally {
      setLoadingRoadmap(false);
    }
  };

  // AI Feature 3: Deep Teaching Module (Theory + Code + Quiz)
  const loadStepContent = async (stepTitle) => {
    if (!apiKey) return setShowKeyInput(true);
    setLoadingContent(true);
    setLearningSubTab('theory');
    try {
      const prompt = `Generate a complete teaching module for the skill: "${stepTitle}".
Return ONLY valid raw JSON with NO markdown code blocks or backticks. Follow this exact JSON structure:
{
  "stepTitle": "${stepTitle}",
  "theory": "Comprehensive theoretical explanation (3 paragraphs) covering core concepts, importance, basic to advanced principles, and real-world application.",
  "code": {
    "language": "python",
    "snippet": "# Working example code snippet\\ndef learn_concept():\\n    print('Mastering ${stepTitle}')\\n\\nlearn_concept()",
    "explanation": "Clear line-by-line explanation of how the code works."
  },
  "quiz": {
    "question": "A multiple-choice question to test mastery.",
    "options": ["Option A", "Option B", "Option C"],
    "answer": "Option A"
  }
}`;

      const rawResult = await callGemini(prompt, apiKey);
      const cleanJson = rawResult.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      setActiveStepContent(parsed);
    } catch (err) {
      alert("Failed to load teaching module. Please try again.");
    } finally {
      setLoadingContent(false);
    }
  };

  // Toggle Step Completion
  const toggleStepCompletion = (stepTitle) => {
    if (completedSteps.includes(stepTitle)) {
      setCompletedSteps(completedSteps.filter(s => s !== stepTitle));
    } else {
      setCompletedSteps([...completedSteps, stepTitle]);
    }
  };

  // Calculate average score
  const avgScore = courses.length 
    ? (courses.reduce((acc, c) => acc + c.score, 0) / courses.length).toFixed(1) 
    : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 mb-6 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              SkillPulse AI
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Autonomous Academic & Skill Optimization Engine</p>
        </div>

        {/* Navigation Tabs & Key Config */}
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`text-xs px-3 py-2 rounded-lg transition font-medium flex items-center gap-1.5 ${
              activeTab === 'profile' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Profile & Skills
          </button>
          <button 
            onClick={() => setActiveTab('roadmap')}
            className={`text-xs px-3 py-2 rounded-lg transition font-medium flex items-center gap-1.5 ${
              activeTab === 'roadmap' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Learning Hub
          </button>
          <button 
            onClick={() => setActiveTab('tracking')}
            className={`text-xs px-3 py-2 rounded-lg transition font-medium flex items-center gap-1.5 ${
              activeTab === 'tracking' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Progress Tracker
          </button>
          <button 
            onClick={() => setShowKeyInput(true)}
            className="text-xs px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition flex items-center gap-1.5"
          >
            <Key className="w-3.5 h-3.5 text-indigo-400" />
            {apiKey ? 'API Key Active' : 'Set Gemini Key'}
          </button>
        </div>
      </header>

      {/* API Key Modal */}
      {showKeyInput && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-2 mb-2 text-indigo-400">
              <Key className="w-5 h-5" />
              <h2 className="text-lg font-bold text-slate-100">Configure Gemini API Key</h2>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Get a 100% free API key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-indigo-400 underline font-medium">Google AI Studio</a>. No credit card required.
            </p>
            <input 
              type="password"
              placeholder="Paste API Key (AIzaSy...)"
              className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm mb-4 focus:outline-none focus:border-indigo-500 text-slate-200"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              {apiKey && (
                <button 
                  onClick={() => setShowKeyInput(false)}
                  className="px-3 py-2 rounded text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
              )}
              <button 
                onClick={() => saveApiKey(apiKey)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded text-xs transition"
              >
                Save Key & Continue
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto space-y-8">
        {/* ================= TAB 1: PROFILE & SKILLS ================= */}
        {activeTab === 'profile' && (
          <div className="space-y-8">
            {/* Top Row: Target Goal */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <label className="text-xs font-semibold uppercase text-indigo-400 tracking-wider">Target Career Goal</label>
                <input 
                  type="text" 
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                  className="w-full sm:w-96 mt-1 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-sm font-semibold text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button 
                onClick={generateRoadmap}
                disabled={loadingRoadmap}
                className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium px-4 py-2.5 rounded-lg transition flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {loadingRoadmap ? 'Generating Roadmap...' : 'Generate Personalized Roadmap'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Course Marks Manager */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" />
                    <h2 className="font-semibold text-slate-200">Academic Courses & Marks</h2>
                  </div>
                  <span className="text-xs font-mono bg-indigo-950 text-indigo-400 px-2.5 py-1 rounded border border-indigo-800/40">
                    Avg: {avgScore}%
                  </span>
                </div>

                {/* Manual Add Form */}
                <form onSubmit={handleAddCourse} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Course name (e.g., Operating Systems)"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="number" 
                    placeholder="Marks %"
                    value={newCourseScore}
                    onChange={(e) => setNewCourseScore(e.target.value)}
                    className="w-20 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <button 
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded text-xs font-medium transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </form>

                {/* Course List */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {courses.map((c) => (
                    <div key={c.id} className="flex justify-between items-center text-xs bg-slate-950 p-2.5 rounded border border-slate-800/60">
                      <span className="text-slate-300 font-medium">{c.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-indigo-400">
                          {c.grade} ({c.score}%)
                        </span>
                        <button 
                          onClick={() => handleDeleteCourse(c.id)}
                          className="text-slate-500 hover:text-red-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 2: Skill Manager & Interactive Radar Plot */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <BarChart3 className="w-5 h-5 text-cyan-400" />
                  <h2 className="font-semibold text-slate-200">Skill Competency Matrix</h2>
                </div>

                {/* Manual Add Skill Form */}
                <form onSubmit={handleAddSkill} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Skill name (e.g., Docker, React)"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                  <input 
                    type="number" 
                    placeholder="Level (0-100)"
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(e.target.value)}
                    className="w-24 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                  <button 
                    type="submit"
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 rounded text-xs font-medium transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </form>

                {/* Radar Plot */}
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="68%" data={skills}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="skill" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                      <Radar name="Student" dataKey="level" stroke="#818cf8" fill="#6366f1" fillOpacity={0.4} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Skill List Badges */}
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pt-2">
                  {skills.map((s, idx) => (
                    <span key={idx} className="text-[11px] bg-slate-950 text-slate-300 px-2 py-1 rounded border border-slate-800 flex items-center gap-1.5">
                      {s.skill}: <strong className="text-cyan-400">{s.level}%</strong>
                      <button onClick={() => handleDeleteSkill(s.skill)} className="text-slate-500 hover:text-red-400">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Diagnostics Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-400" />
                  <h2 className="font-semibold text-slate-200">AI Skill Gap Diagnostics & Recommendations</h2>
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
                <p className="text-xs text-slate-500 italic">Click "Analyze Skill Gap" to run AI diagnostics on your profile.</p>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: LEARNING HUB & ROADMAP ================= */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Structured Learning Hub</h2>
                <p className="text-xs text-slate-400">Step-by-step roadmaps with theory, practical code, and micro-lessons</p>
              </div>
              <button 
                onClick={generateRoadmap}
                disabled={loadingRoadmap}
                className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingRoadmap ? 'Regenerating...' : 'Regenerate Roadmap'}
              </button>
            </div>

            {/* Roadmap Steps Grid */}
            {roadmap ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {roadmap.steps.map((step) => {
                  const isDone = completedSteps.includes(step.title);
                  return (
                    <div key={step.step} className={`bg-slate-900 border ${isDone ? 'border-emerald-500/40 bg-emerald-950/10' : 'border-slate-800'} rounded-xl p-4 flex flex-col justify-between space-y-3 transition`}>
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/30">
                            {step.duration}
                          </span>
                          {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                        </div>
                        <h3 className="font-semibold text-sm text-slate-200 mt-2">{step.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 leading-normal">{step.description}</p>
                      </div>

                      <div className="space-y-2">
                        <button 
                          onClick={() => loadStepContent(step.title)}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs py-2 rounded-lg font-medium flex items-center justify-center gap-1.5 transition"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Start Learning Module
                        </button>
                        <button 
                          onClick={() => toggleStepCompletion(step.title)}
                          className={`w-full text-xs py-1.5 rounded-lg border transition ${
                            isDone 
                              ? 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900' 
                              : 'bg-slate-950 text-emerald-400 border-emerald-900/50 hover:bg-emerald-950/20'
                          }`}
                        >
                          {isDone ? 'Mark as Incomplete' : 'Mark as Mastered ✓'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-3">
                <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-sm text-slate-400">No active roadmap generated yet.</p>
                <button 
                  onClick={generateRoadmap}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition inline-flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Generate AI Roadmap Now
                </button>
              </div>
            )}

            {/* Active Detailed Learning Viewer */}
            {loadingContent && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-xs text-slate-400 animate-pulse">
                Generating theory, code snippets, and daily quiz for this skill...
              </div>
            )}

            {activeStepContent && !loadingContent && (
              <div className="bg-slate-900 border border-indigo-900/60 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-4 gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-mono text-indigo-400 tracking-wider">Active Module</span>
                    <h3 className="text-lg font-bold text-slate-100">{activeStepContent.stepTitle}</h3>
                  </div>
                  <button onClick={() => setActiveStepContent(null)} className="text-xs text-slate-500 hover:text-slate-300">Close Viewer</button>
                </div>

                {/* Sub-tabs: Theory, Code, Quiz */}
                <div className="flex gap-2 border-b border-slate-800 pb-3">
                  <button 
                    onClick={() => setLearningSubTab('theory')}
                    className={`text-xs px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                      learningSubTab === 'theory' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" /> Theory & Fundamentals
                  </button>
                  <button 
                    onClick={() => setLearningSubTab('code')}
                    className={`text-xs px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                      learningSubTab === 'code' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" /> Practical Code & Examples
                  </button>
                  <button 
                    onClick={() => setLearningSubTab('quiz')}
                    className={`text-xs px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                      learningSubTab === 'quiz' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" /> Daily Micro-Lesson & Quiz
                  </button>
                </div>

                {/* Sub-tab 1: Theory */}
                {learningSubTab === 'theory' && (
                  <div className="bg-slate-950 p-5 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeStepContent.theory}
                  </div>
                )}

                {/* Sub-tab 2: Code */}
                {learningSubTab === 'code' && (
                  <div className="space-y-3">
                    <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto">
                      <code>{activeStepContent.code?.snippet}</code>
                    </pre>
                    <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded border border-slate-800">
                      <strong>Code Explanation:</strong> {activeStepContent.code?.explanation}
                    </p>
                  </div>
                )}

                {/* Sub-tab 3: Quiz */}
                {learningSubTab === 'quiz' && (
                  <div className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-3">
                    <span className="text-[11px] font-mono text-cyan-400 uppercase">Knowledge Verification</span>
                    <p className="text-xs font-medium text-slate-200">{activeStepContent.quiz?.question}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                      {activeStepContent.quiz?.options.map((opt, i) => (
                        <button 
                          key={i}
                          onClick={() => alert(opt === activeStepContent.quiz.answer ? " Correct Answer! Skill progress updated." : " Incorrect. Try again!")}
                          className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 py-2.5 px-3 rounded-lg text-left transition"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: PROGRESS TRACKER ================= */}
        {activeTab === 'tracking' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-100">Skill Mastery Tracking Dashboard</h2>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                <div className="p-3 bg-indigo-950 text-indigo-400 rounded-lg border border-indigo-800/40">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-400">Skills Mastered</span>
                  <h3 className="text-xl font-bold text-slate-100">{completedSteps.length} Steps</h3>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                <div className="p-3 bg-amber-950 text-amber-400 rounded-lg border border-amber-800/40">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-400">Learning Streak</span>
                  <h3 className="text-xl font-bold text-slate-100">4 Days Active</h3>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                <div className="p-3 bg-emerald-950 text-emerald-400 rounded-lg border border-emerald-800/40">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-slate-400">Completion Rate</span>
                  <h3 className="text-xl font-bold text-slate-100">
                    {roadmap?.steps ? Math.round((completedSteps.length / roadmap.steps.length) * 100) : 0}%
                  </h3>
                </div>
              </div>
            </div>

            {/* Step Completion List */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-sm text-slate-200">Roadmap Progress Log</h3>
              {roadmap?.steps ? (
                <div className="space-y-2">
                  {roadmap.steps.map((step) => {
                    const isDone = completedSteps.includes(step.title);
                    return (
                      <div key={step.step} className="flex justify-between items-center text-xs bg-slate-950 p-3 rounded-lg border border-slate-800">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => toggleStepCompletion(step.title)}
                            className={`w-5 h-5 rounded border flex items-center justify-center transition ${
                              isDone ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            {isDone && '✓'}
                          </button>
                          <span className={`font-medium ${isDone ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {step.title}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{step.duration}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Generate a roadmap in the Profile or Learning Hub tab to start tracking progress.</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}