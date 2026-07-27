# SkillPulse AI — Adaptive Academic & Skill Optimization Engine

> **Live Application URL:** [https://skillpulse-lilac.vercel.app/](https://skillpulse-lilac.vercel.app/)  
> **Public Repository:** [https://github.com/Muhammad-Shafiq-Ur-Rehman/skillpulse](https://github.com/Muhammad-Shafiq-Ur-Rehman/skillpulse)

> *(Click above to test the live deployed app)*

---

# ⚡ SkillPulse AI — Academic Performance & Skill Roadmap Engine

## 📌 Problem & Solution

### The Real Problem
Students and aspiring professionals face a major disconnect between academic coursework and industry job requirements:
* **Fragmented Progress:** Course grades live in university portals, while practical skills are scattered across self-learning platforms.
* **Vague Career Guidance:** Generic advice like "learn Python" doesn't tell students *what* specific concepts to study, *which* code snippets to practice, or *how* their current GPA impacts their job readiness.
* **Overwhelming Information:** Jumping straight into high-level projects without structured micro-lessons leads to friction, burnout, and unaddressed skill gaps.

### The Solution: SkillPulse AI
**SkillPulse AI** bridges this gap by serving as an autonomous academic advisor and personalized learning hub built specifically for students and early-career engineers. It unifies academic course grade tracking with real-time skill mapping, uses generative AI to analyze hidden skill gaps against target career goals, and generates custom, step-by-step learning roadmaps equipped with theory, runnable code examples, and interactive micro-lessons.

---

## 🚀 Complete Features List

### 🎓 1. Academic Course & Marks Manager
* **Manual Course & Grade Input:** Add, edit, or remove custom academic courses with exact percentage marks (0–100%).
* **Auto-Grade Calculation:** Dynamically converts percentage marks into official letter grades (`A`, `B`, `C`, `D`, `F`).
* **Weighted Performance Metrics:** Computes overall average performance percentage across all logged courses.

### 📊 2. Skill Competency Matrix & Radar Plot
* **Manual Skill Assessment:** Define and update personal proficiency levels (0–100%) for core technical skills.
* **Dynamic Radar Visualization:** Interactive chart (powered by `Recharts`) that maps out relative strengths and weak points at a glance.
* **AI Diagnostics & Gap Analysis:** One-click automated evaluation that cross-references academic marks and current skill levels against your target career goal.

### 📖 3. Structured Learning Hub & Roadmaps
* **Autonomous Roadmap Generation:** Generates a sequential 4-step learning path tailored to your specific goal and current skill matrix.
* **Comprehensive 3-Part Teaching Modules:** Every step includes three interactive sub-tabs:
  1. 📖 **Theory & Fundamentals:** Clear conceptual explanations, underlying logic, and real-world applications.
  2. 💻 **Practical Code & Examples:** Working code snippets, syntax templates, and line-by-line code breakdowns.
  3. ⚡ **Daily Micro-Lesson & Quiz:** Bite-sized quick-reads with multiple-choice knowledge verification checks.

### 📈 4. Skill Mastery Progress Tracker
* **Real-Time Analytics:** Tracks total skills mastered, active learning streaks, and overall roadmap completion percentage.
* **Persistent Progress Log:** Interactive check-off controls that persist module completion states locally.

---

## 🤖 The AI Features & Prompts

SkillPulse AI uses a multi-model fallback engine (**Gemini 1.5 Flash**) to handle three distinct intelligent workflows:

### 1. Skill Gap Diagnostics
* **What it does:** Evaluates course scores, current skill levels, and target career goals to highlight weak spots and provide an actionable strategy.
* **System Prompt:**
  ```text
  Act as an expert academic and career advisor.
  Analyze this student profile:
  Academic Courses & Marks: {courses}
  Current Skill Levels (out of 100): {skills}
  Target Career Goal: {careerGoal}

  Provide a concise, 3-paragraph evaluation:
  1. Identify the primary skill gap or weak spot holding them back.
  2. Recommend 2 specific technical domains or subjects to prioritize immediately.
  3. Suggest an action plan leveraging their current strengths.