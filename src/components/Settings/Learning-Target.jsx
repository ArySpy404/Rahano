import {
  Target,
  Clock3,
  BookOpen,
  Brain,
  Layers3,
  CheckCircle2,
  Circle,
  LockKeyhole,
  ChevronDown,
  ChevronUp,
  ListChecks,
  LoaderCircle,
  Pencil,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import {
  DisplayValueCategory,
  DisplayValueLevel,
  DisplayValueLearningModel,
  DisplayValueField,
  DisplayValueLearningTime,
} from "../Dashboard/DisplayValue";

import "../../css/Settings/Learning-Target.css";

export default function Goals() {
  const [onboarding, setOnboarding] = useState(null);
  const [phases, setPhases] = useState([]);
  const [expandedPhase, setExpandedPhase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isPhaseCompleted = (phase) => {
    const exercises = phase.exercises || [];

    return (
      exercises.length > 0 &&
      exercises.every(
        (exercise) =>
          typeof exercise === "object" &&
          exercise !== null &&
          exercise.completed,
      )
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [onboardingResponse, roadmapResponse] = await Promise.all([
          fetch("http://localhost:3001/api/onboarding", {
            credentials: "include",
          }),
          fetch("http://localhost:3001/api/roadmap", {
            credentials: "include",
          }),
        ]);

        if (!onboardingResponse.ok || !roadmapResponse.ok) {
          throw new Error("دریافت اطلاعات با مشکل مواجه شد.");
        }

        const onboardingData = await onboardingResponse.json();
        const roadmapData = await roadmapResponse.json();

        const onboardingInfo =
          onboardingData.onboarding ||
          onboardingData.data?.onboarding ||
          onboardingData.data ||
          onboardingData;

        setOnboarding(onboardingInfo);

        const roadmapPhases =
          roadmapData.phases ||
          roadmapData.roadmap?.phases ||
          roadmapData.data?.phases ||
          [];

        setPhases(roadmapPhases);

        const firstIncompleteIndex = roadmapPhases.findIndex(
          (phase) => !isPhaseCompleted(phase),
        );

        setExpandedPhase(
          firstIncompleteIndex !== -1
            ? roadmapPhases[firstIncompleteIndex]._id
            : null,
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statistics = useMemo(() => {
    const exercises = phases.flatMap((phase) => phase.exercises || []);

    const completedExercises = exercises.filter(
      (exercise) =>
        typeof exercise === "object" && exercise !== null && exercise.completed,
    ).length;

    const totalExercises = exercises.length;

    const completedPhases = phases.filter((phase) =>
      isPhaseCompleted(phase),
    ).length;

    return {
      totalExercises,
      completedExercises,
      completedPhases,
      totalPhases: phases.length,
      progress: totalExercises
        ? Math.round((completedExercises / totalExercises) * 100)
        : 0,
    };
  }, [phases]);

  const currentPhaseIndex = phases.findIndex(
    (phase) => !isPhaseCompleted(phase),
  );

  const updateExercise = async (exerciseId, completed) => {
    const previousPhases = phases;

    setError("");

    setPhases((current) =>
      current.map((phase) => ({
        ...phase,
        exercises: (phase.exercises || []).map((exercise) =>
          exercise._id === exerciseId ? { ...exercise, completed } : exercise,
        ),
      })),
    );

    try {
      const response = await fetch(
        `http://localhost:3001/api/roadmap/exercises/${exerciseId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ completed }),
        },
      );

      if (!response.ok) {
        throw new Error("ذخیره تغییرات انجام نشد.");
      }

      const result = await response.json();

      if (result.phases) {
        setPhases(result.phases);
      }
    } catch (err) {
      setPhases(previousPhases);
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="goals-loading">
        <LoaderCircle className="loading-icon" />
        <span>در حال دریافت اطلاعات...</span>
      </div>
    );
  }

  if (error && !phases.length) {
    return <div className="goals-error">{error}</div>;
  }

  if (!onboarding || !phases.length) {
    return (
      <div className="goals-empty">
        <Target size={42} />
        <h3>هنوز مسیری برای یادگیری نداری</h3>
        <p>ابتدا مسیر یادگیری خودت را ایجاد کن.</p>
      </div>
    );
  }

  const goalTitle = onboarding.field
    ? DisplayValueField?.[onboarding.field] || onboarding.field
    : DisplayValueCategory?.[onboarding.category] || onboarding.category;

  return (
    <main className="goals-page">
      <header className="goals-header">
        <div>
          <h1>
            اهداف و برنامه‌ریزی
            <Target />
          </h1>

          <p>مسیر یادگیری‌ات را دنبال کن و قدم‌به‌قدم پیشرفت کن.</p>
        </div>
      </header>

      <section className="goal-overview">
        <div className="goal-overview-top">
          <div className="goal-icon">
            <Target size={48} />
          </div>

          <div className="goal-information">
            <span>هدف یادگیری من</span>
            <h2>{goalTitle}</h2>
          </div>

          <button className="goal-edit-button" type="button">
            ویرایش ترجیحات یادگیری
            <Pencil size={16} />
          </button>
        </div>

        <div className="goal-properties">
          <div className="goal-property">
            <Layers3 />
            <span>
              سطح: {DisplayValueLevel?.[onboarding.level] || onboarding.level}
            </span>
          </div>

          <div className="goal-property">
            <Clock3 />
            <span>
              زمان یادگیری:{" "}
              {DisplayValueLearningTime?.[onboarding.learningTime] ||
                onboarding.learningTime}
            </span>
          </div>

          <div className="goal-property">
            <Brain />
            <span>
              مدل یادگیری:{" "}
              {DisplayValueLearningModel?.[onboarding.learningModel] ||
                onboarding.learningModel}
            </span>
          </div>

          <div className="goal-property">
            <BookOpen />
            <span>
              دسته‌بندی:{" "}
              {DisplayValueCategory?.[onboarding.category] ||
                onboarding.category}
            </span>
          </div>
        </div>

        <div className="goal-progress">
          <div className="goal-progress-info">
            <strong>{statistics.progress}٪</strong>

            <span>
              {statistics.completedExercises} از {statistics.totalExercises}{" "}
              تمرین تکمیل‌شده
            </span>
          </div>

          <div className="goal-progress-track">
            <div
              className="goal-progress-fill"
              style={{
                width: `${statistics.progress}%`,
              }}
            />
          </div>
        </div>
      </section>

      <section className="roadmap-section">
        <div className="roadmap-heading">
          <h2>
            مسیر یادگیری شما
            <ListChecks />
          </h2>

          <span>
            {statistics.completedPhases} از {statistics.totalPhases} مرحله
            تکمیل‌شده
          </span>
        </div>

        <div className="roadmap-phases">
          {phases.map((phase, index) => {
            const exercises = phase.exercises || [];

            const isCompleted =
              exercises.length > 0 &&
              exercises.every(
                (exercise) =>
                  typeof exercise === "object" && exercise.completed,
              );

            const isCurrent = index === currentPhaseIndex && !isCompleted;

            const isLocked = index > currentPhaseIndex;

            const isExpanded = expandedPhase === phase._id;

            const completedCount = exercises.filter(
              (exercise) => typeof exercise === "object" && exercise.completed,
            ).length;

            return (
              <article
                className={`roadmap-phase ${
                  isCompleted ? "completed" : isCurrent ? "current" : "locked"
                }`}
                key={phase._id}
              >
                <button
                  className="roadmap-phase-header"
                  type="button"
                  disabled={isLocked}
                  onClick={() =>
                    setExpandedPhase(isExpanded ? null : phase._id)
                  }
                >
                  <div className="phase-title">
                    <span className="phase-number">
                      {isCompleted ? (
                        <CheckCircle2 />
                      ) : isLocked ? (
                        <LockKeyhole />
                      ) : (
                        phase.phaseNumber || index + 1
                      )}
                    </span>

                    <div>
                      <h3>{phase.title}</h3>
                      <p>{phase.description}</p>
                    </div>
                  </div>

                  <div className="phase-meta">
                    <span className="phase-exercise-count">
                      <CheckCircle2 size={16} />
                      {completedCount} از {exercises.length} تمرین
                    </span>

                    <span className="phase-status">
                      {isCompleted
                        ? "تکمیل‌شده"
                        : isCurrent
                          ? "در حال یادگیری"
                          : "قفل‌شده"}
                    </span>

                    {isExpanded ? <ChevronUp /> : <ChevronDown />}
                  </div>
                </button>

                {isExpanded && !isLocked && (
                  <div className="phase-exercises">
                    {exercises.map((exercise, exerciseIndex) => {
                      const isObject =
                        typeof exercise === "object" && exercise !== null;

                      const exerciseTitle = isObject
                        ? exercise.title || exercise.name
                        : exercise;

                      const exerciseCompleted = isObject && exercise.completed;

                      return (
                        <div
                          className={`phase-exercise ${
                            exerciseCompleted ? "done" : ""
                          }`}
                          key={
                            isObject
                              ? exercise._id
                              : `${phase._id}-${exerciseIndex}`
                          }
                        >
                          <label>
                            <input
                              type="checkbox"
                              checked={Boolean(exerciseCompleted)}
                              disabled={!isObject || !exercise._id}
                              onChange={(event) =>
                                updateExercise(
                                  exercise._id,
                                  event.target.checked,
                                )
                              }
                            />

                            <span className="exercise-check">
                              {exerciseCompleted ? (
                                <CheckCircle2 />
                              ) : (
                                <Circle />
                              )}
                            </span>

                            <span className="exercise-title">
                              {exerciseTitle}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
