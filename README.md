# SkillPulse AI — Adaptive Academic & Skill Optimization Engine

> **Live Application URL:** [https://YOUR-APP-NAME.vercel.app](https://YOUR-APP-NAME.vercel.app)  
> **Public Repository:** [https://github.com/YOUR_USERNAME/skillpulse](https://github.com/YOUR_USERNAME/skillpulse)

---

## 📌 Problem & Vision
Students often experience a disconnect between their university coursework grades and real-world industrial expectations. Standard learning management platforms track past grades without offering actionable future pathways. 

**SkillPulse AI** solves this problem by using an autonomous diagnostic model that connects academic performance metrics with target career roles, generates interactive competence radar plots, and yields structured daily micro-lessons with knowledge-verification quizzes.

---

## ✨ Key Features
* **Academic & Skill Profile Manager:** Real-time persistence of course grades and self-assessed tech stacks.
* **Interactive Competency Radar Matrix:** Powered by Recharts to visually inspect skill balances against market demands.
* **AI Skill Gap Diagnostics:** Instant AI evaluations providing actionable feedback based on current profile metrics.
* **Dynamic Step-by-Step Roadmaps:** Fully structured step-by-step career tracks tailored to target roles.
* **Interactive Daily Micro-Lesson & Quiz Generator:** Generates custom micro-lessons and real-time knowledge checks on demand.

---

## 🤖 AI Feature Integration & System Instructions

SkillPulse AI leverages Google's **Gemini 1.5 Flash API** to drive gap analysis, roadmap generation, and micro-lesson authoring.

### System Instructions / Prompt Engineering Logic:
```text
Act as an expert academic and career advisor.
Analyze this student profile:
- Academic Grades: [JSON Payload]
- Current Skill Levels: [JSON Payload]
- Target Goal: [String]

Return a structured breakdown:
1. Primary skill gap hindering advancement.
2. Recommended course focus areas.
3. Tailored action plan utilizing student strengths.