"use client";

import React, { useState } from "react";

interface Lesson {
  id: string;
  title: string;
  duration: string;
  content: string;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

interface Course {
  id: string;
  title: string;
  category: string;
  instructor: string;
  description: string;
  lessons: Lesson[];
  quiz: Question[];
}

const INITIAL_COURSES: Course[] = [
  {
    id: "c1",
    title: "Full-Stack Web Engineering with Next.js & FastAPI",
    category: "Software Engineering",
    instructor: "Dr. Aarav Sharma",
    description:
      "Master modern frontend architecture with Next.js App Router, REST APIs, PostgreSQL schemas, and Python FastAPI microservices.",
    lessons: [
      {
        id: "l1",
        title: "1. Modular Architecture & Service Boundaries",
        duration: "15 mins",
        content:
          "Modern LMS platforms separate UI rendering (Next.js) from core transactional APIs (Node/Express) and analytical/grading engines (Python FastAPI). Always enforce business rules and authorization on the server side.",
      },
      {
        id: "l2",
        title: "2. Relational Data Modeling in PostgreSQL",
        duration: "20 mins",
        content:
          "Design normalized tables for Courses, Modules, Lessons, Enrollments, and Assessment Attempts. Use foreign key constraints and database transactions to prevent duplicate submissions or inconsistent progress states.",
      },
      {
        id: "l3",
        title: "3. Caching & Async Background Workers with Redis",
        duration: "18 mins",
        content:
          "Use Redis for session caching and BullMQ/Celery workers for asynchronous tasks like generating PDF completion certificates and aggregating cohort analytics.",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "Where should role-based authorization and attempt limits be enforced?",
        options: [
          "Only in browser localStorage",
          "On the server/backend API layer",
          "Inside CSS stylesheets",
        ],
        correctIndex: 1,
      },
      {
        id: "q2",
        question: "Which service handles deterministic grading and learning analytics in EduSphere?",
        options: ["Python FastAPI Service", "Static HTML", "DNS Server"],
        correctIndex: 0,
      },
    ],
  },
  {
    id: "c2",
    title: "Software Quality Assurance & Automated Testing",
    category: "QA & DevOps",
    instructor: "Meera Nair",
    description:
      "Learn end-to-end testing strategies using Jest, Pytest, Playwright, and CI/CD pipelines with GitHub Actions.",
    lessons: [
      {
        id: "l2-1",
        title: "1. Unit, Integration & API Contract Testing",
        duration: "14 mins",
        content:
          "Validate happy paths, boundary conditions, invalid inputs, and authorization failure paths using Supertest and Pytest.",
      },
      {
        id: "l2-2",
        title: "2. Automated Regression in GitHub Actions",
        duration: "16 mins",
        content:
          "Every pull request must trigger automated linting, test suites, and Docker image builds before merging to protected main branches.",
      },
    ],
    quiz: [
      {
        id: "q2-1",
        question: "What should automated tests cover besides the main success path?",
        options: [
          "Nothing else is needed",
          "Invalid inputs, boundary cases, and authorization failures",
          "Only UI colors",
        ],
        correctIndex: 1,
      },
    ],
  },
];

export default function EduSphereApp() {
  const [role, setRole] = useState<"learner" | "instructor" | "admin">("learner");
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [enrolledIds, setEnrolledIds] = useState<string[]>(["c1"]);
  const [completedLessons, setCompletedLessons] = useState<Record<string, string[]>>({
    c1: ["l1"],
  });
  const [activeCourseId, setActiveCourseId] = useState<string>("c1");
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResults, setQuizResults] = useState<
    Record<string, { score: number; total: number; passed: boolean; attempts: number }>
  >({});

  // Instructor form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Cloud & DevOps");
  const [newDesc, setNewDesc] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonContent, setNewLessonContent] = useState("");

  const activeCourse = courses.find((c) => c.id === activeCourseId) || courses[0];
  const isEnrolled = enrolledIds.includes(activeCourse.id);
  const courseCompletedList = completedLessons[activeCourse.id] || [];
  const progressPercent = Math.round(
    (courseCompletedList.length / activeCourse.lessons.length) * 100
  );
  const allLessonsDone = courseCompletedList.length === activeCourse.lessons.length;

  const handleEnroll = (courseId: string) => {
    if (!enrolledIds.includes(courseId)) {
      setEnrolledIds([...enrolledIds, courseId]);
    }
    setActiveCourseId(courseId);
    setActiveLessonIndex(0);
  };

  const handleCompleteLesson = (courseId: string, lessonId: string) => {
    const current = completedLessons[courseId] || [];
    if (!current.includes(lessonId)) {
      setCompletedLessons({
        ...completedLessons,
        [courseId]: [...current, lessonId],
      });
    }
  };

  const handleSubmitQuiz = () => {
    const prevAttempts = quizResults[activeCourse.id]?.attempts || 0;
    if (prevAttempts >= 3) {
      alert("Maximum 3 attempts reached for this assessment!");
      return;
    }
    let score = 0;
    activeCourse.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    const total = activeCourse.quiz.length;
    const passed = score === total;
    setQuizResults({
      ...quizResults,
      [activeCourse.id]: {
        score,
        total,
        passed,
        attempts: prevAttempts + 1,
      },
    });
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLessonTitle.trim()) return;
    const created: Course = {
      id: `c-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      instructor: "Siddapuram Nethravathi (Author)",
      description: newDesc || "Instructor-authored module on EduSphere LMS.",
      lessons: [
        {
          id: `l-${Date.now()}`,
          title: `1. ${newLessonTitle}`,
          duration: "15 mins",
          content:
            newLessonContent ||
            "Comprehensive walkthrough and hands-on lab instructions for this module.",
        },
      ],
      quiz: [
        {
          id: `q-${Date.now()}`,
          question: `Key takeaway check for ${newTitle}?`,
          options: ["Verified Backend Architecture", "Skip Validation"],
          correctIndex: 0,
        },
      ],
    };
    setCourses([...courses, created]);
    setNewTitle("");
    setNewDesc("");
    setNewLessonTitle("");
    setNewLessonContent("");
    alert("Course published successfully to EduSphere Catalog!");
  };

  const certificatesEarned = Object.values(quizResults).filter((r) => r.passed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="bg-indigo-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">EduSphere LMS</h1>
            <p className="text-xs text-indigo-200">
              Learning Management, Course Authoring & Assessment Platform
            </p>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center gap-2 bg-indigo-800 p-1.5 rounded-lg">
            <span className="text-xs uppercase tracking-wider text-indigo-300 px-2">
              Role:
            </span>
            {(["learner", "instructor", "admin"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition ${
                  role === r
                    ? "bg-white text-indigo-800 shadow"
                    : "text-indigo-100 hover:bg-indigo-600"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* LEARNER PORTAL */}
        {role === "learner" && (
          <div className="space-y-8">
            {/* Learner Stats Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500">Enrolled Courses</p>
                <p className="text-3xl font-bold text-indigo-700 mt-1">
                  {enrolledIds.length}
                </p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500">Active Course Progress</p>
                <p className="text-3xl font-bold text-emerald-600 mt-1">
                  {progressPercent}%
                </p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500">Verified Certificates Earned</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">
                  {certificatesEarned}
                </p>
              </div>
            </div>

            {/* Course Catalog */}
            <section>
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Course Catalog & Enrollments
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {courses.map((course) => {
                  const enrolled = enrolledIds.includes(course.id);
                  return (
                    <div
                      key={course.id}
                      className={`bg-white p-6 rounded-xl border transition shadow-sm ${
                        activeCourseId === course.id
                          ? "border-indigo-600 ring-2 ring-indigo-100"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                          {course.category}
                        </span>
                        <span className="text-xs text-slate-500">
                          {course.lessons.length} Lessons
                        </span>
                      </div>
                      <h3 className="text-lg font-bold mt-3 text-slate-900">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Instructor: {course.instructor}
                      </p>
                      <p className="text-sm text-slate-600 mt-3">{course.description}</p>
                      <div className="mt-5 flex items-center gap-3">
                        {enrolled ? (
                          <button
                            onClick={() => {
                              setActiveCourseId(course.id);
                              setActiveLessonIndex(0);
                            }}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
                          >
                            Continue Learning
                          </button>
                        ) : (
                          <button
                            onClick={() => handleEnroll(course.id)}
                            className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700"
                          >
                            Enroll Now
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Lesson Player & Assessment Engine */}
            {isEnrolled && (
              <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-indigo-400">
                      Lesson Player & Assessment Engine
                    </span>
                    <h3 className="text-lg font-bold">{activeCourse.title}</h3>
                  </div>
                  <div className="w-48">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Progress</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-emerald-400 h-2 rounded-full transition-all"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3">
                  {/* Left Sidebar: Sequential Lessons */}
                  <div className="border-r border-slate-200 p-4 bg-slate-50 space-y-2">
                    <p className="text-xs font-bold uppercase text-slate-500 px-2">
                      Course Modules (Sequential Unlock)
                    </p>
                    {activeCourse.lessons.map((lesson, idx) => {
                      const done = courseCompletedList.includes(lesson.id);
                      const unlocked =
                        idx === 0 ||
                        courseCompletedList.includes(activeCourse.lessons[idx - 1].id);
                      return (
                        <button
                          key={lesson.id}
                          disabled={!unlocked}
                          onClick={() => setActiveLessonIndex(idx)}
                          className={`w-full text-left p-3 rounded-lg text-sm flex items-center justify-between transition ${
                            activeLessonIndex === idx
                              ? "bg-indigo-600 text-white font-medium"
                              : unlocked
                              ? "bg-white hover:bg-indigo-50 text-slate-800 border border-slate-200"
                              : "bg-slate-100 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          <span className="truncate pr-2">{lesson.title}</span>
                          <span className="text-xs shrink-0">
                            {done ? "✅" : unlocked ? "▶" : "🔒"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Pane: Active Lesson + Quiz */}
                  <div className="md:col-span-2 p-6 space-y-6">
                    {activeCourse.lessons[activeLessonIndex] && (
                      <div>
                        <div className="flex justify-between items-center">
                          <h4 className="text-xl font-bold text-slate-900">
                            {activeCourse.lessons[activeLessonIndex].title}
                          </h4>
                          <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded">
                            ⏱ {activeCourse.lessons[activeLessonIndex].duration}
                          </span>
                        </div>
                        <div className="mt-4 p-4 bg-indigo-50/60 border border-indigo-100 rounded-lg text-slate-700 leading-relaxed text-sm">
                          {activeCourse.lessons[activeLessonIndex].content}
                        </div>
                        <div className="mt-4">
                          <button
                            onClick={() =>
                              handleCompleteLesson(
                                activeCourse.id,
                                activeCourse.lessons[activeLessonIndex].id
                              )
                            }
                            className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700"
                          >
                            {courseCompletedList.includes(
                              activeCourse.lessons[activeLessonIndex].id
                            )
                              ? "Lesson Completed ✓"
                              : "Mark Lesson Complete"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Assessment & Certificate Gate */}
                    <div className="border-t border-slate-200 pt-6">
                      <h4 className="text-lg font-bold text-slate-900">
                        Final Graded Assessment & Certificate Eligibility
                      </h4>
                      {!allLessonsDone ? (
                        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 p-3 rounded-lg mt-2">
                          🔒 Complete all lessons in this course to unlock the graded assessment.
                        </p>
                      ) : (
                        <div className="mt-4 space-y-4">
                          {activeCourse.quiz.map((q, qIdx) => (
                            <div
                              key={q.id}
                              className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                            >
                              <p className="font-medium text-sm text-slate-900">
                                Q{qIdx + 1}. {q.question}
                              </p>
                              <div className="mt-2 space-y-2">
                                {q.options.map((opt, optIdx) => (
                                  <label
                                    key={optIdx}
                                    className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name={q.id}
                                      checked={quizAnswers[q.id] === optIdx}
                                      onChange={() =>
                                        setQuizAnswers({ ...quizAnswers, [q.id]: optIdx })
                                      }
                                    />
                                    <span>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}

                          <button
                            onClick={handleSubmitQuiz}
                            className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700"
                          >
                            Submit Assessment for Grading
                          </button>

                          {quizResults[activeCourse.id] && (
                            <div
                              className={`p-4 rounded-lg border ${
                                quizResults[activeCourse.id].passed
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                                  : "bg-rose-50 border-rose-300 text-rose-900"
                              }`}
                            >
                              <p className="font-bold">
                                Score: {quizResults[activeCourse.id].score} /{" "}
                                {quizResults[activeCourse.id].total} (Attempt{" "}
                                {quizResults[activeCourse.id].attempts}/3)
                              </p>
                              {quizResults[activeCourse.id].passed ? (
                                <p className="text-sm mt-1">
                                  🎓 Congratulations! Server-side certificate authorized for{" "}
                                  <strong>Siddapuram Nethravathi</strong> —{" "}
                                  <em>{activeCourse.title}</em>.
                                </p>
                              ) : (
                                <p className="text-sm mt-1">
                                  Please review the lessons and retry (up to 3 attempts allowed).
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* INSTRUCTOR / COURSE AUTHOR PORTAL */}
        {role === "instructor" && (
          <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Instructor Course Authoring Studio
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Create new courses, structured lessons, and automated grading checks.
            </p>

            <form onSubmit={handleCreateCourse} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Microservices Security & Docker Compose"
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option>Software Engineering</option>
                  <option>QA & DevOps</option>
                  <option>Data & Python Analytics</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Course Description
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Brief overview of learning outcomes..."
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="border-t border-slate-200 pt-4">
                <label className="block text-sm font-medium text-slate-700">
                  First Lesson Title *
                </label>
                <input
                  type="text"
                  required
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="e.g., Containerizing FastAPI & PostgreSQL"
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Lesson Content
                </label>
                <textarea
                  rows={3}
                  value={newLessonContent}
                  onChange={(e) => setNewLessonContent(e.target.value)}
                  placeholder="Enter lesson study material..."
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 text-sm"
              >
                Publish Course to Catalog
              </button>
            </form>
          </div>
        )}

        {/* ADMIN & FASTAPI ANALYTICS PORTAL */}
        {role === "admin" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                FastAPI Learning Analytics & Cohort Governance
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Real-time telemetry across courses, active learners, assessment pass rates, and system health.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                  <p className="text-xs font-semibold text-indigo-600 uppercase">
                    Published Courses
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {courses.length}
                  </p>
                </div>
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                  <p className="text-xs font-semibold text-emerald-600 uppercase">
                    Avg Cohort Completion
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">78.4%</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                  <p className="text-xs font-semibold text-amber-600 uppercase">
                    At-Risk Learners
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">2 Flagged</p>
                </div>
                <div className="p-4 bg-slate-100 rounded-lg border border-slate-200">
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    API & DB Health
                  </p>
                  <p className="text-2xl font-bold text-emerald-700 mt-1">99.98% OK</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}