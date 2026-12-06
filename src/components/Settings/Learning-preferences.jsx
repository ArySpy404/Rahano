import {
  ChartNoAxesColumnIncreasing,
  Clock3,
  Brain,
  Layers3,
  BookOpen,
} from "lucide-react";

import {
  DisplayValueCategory,
  DisplayValueLevel,
  DisplayValueLearningModel,
  DisplayValueField,
  DisplayValueLearningTime,
} from "../Dashboard/DisplayValue";

import Roadmap from "../Dashboard/roadmap";
import { useEffect, useState } from "react";
import "../../css/Settings/Learning-preferences.css"

export default function LearningPreferences() {
  const [user, setUser] = useState({});
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPreferences() {
      try {
        const [onboardingResponse, roadmapResponse] = await Promise.all([
          fetch("http://localhost:3001/api/onboarding", {
            method: "GET",
            credentials: "include",
          }),
          fetch("http://localhost:3001/api/roadmap", {
            method: "GET",
            credentials: "include",
          }),
        ]);

        if (onboardingResponse.ok) {
          const result = await onboardingResponse.json();
          setUser(result);
        } else {
          console.error("Onboarding:", onboardingResponse.status);
        }

        if (roadmapResponse.ok) {
          const result = await roadmapResponse.json();
          const phases = result.phases || [];

          const currentIndex = phases.findIndex(
            (phase) => !phase.completionStatus,
          );

          setSteps(
            phases.map((phase, index) => ({
              id: phase._id,
              number: phase.phaseNumber,
              title: phase.title,
              status: phase.completionStatus
                ? "completed"
                : index === currentIndex
                  ? "current"
                  : "locked",
              description: phase.description,
              exercises: phase.exercises,
            })),
          );
        } else {
          console.error("Roadmap:", roadmapResponse.status);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchPreferences();
  }, []);

  const handleExerciseChange = async (exerciseId, completed) => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/roadmap/exercises/${exerciseId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ completed }),
        },
      );

      if (!response.ok) {
        console.error("Exercise update:", response.status);
        return;
      }

      setSteps((prevSteps) => {
        const updatedSteps = prevSteps.map((step) => {
          const updatedExercises = step.exercises.map((exercise) =>
            String(exercise._id) === String(exerciseId)
              ? { ...exercise, completed }
              : exercise,
          );

          const completionStatus =
            updatedExercises.length > 0 &&
            updatedExercises.every((exercise) => exercise.completed === true);

          return {
            ...step,
            exercises: updatedExercises,
            status: completionStatus ? "completed" : step.status,
          };
        });

        const currentIndex = updatedSteps.findIndex(
          (step) => step.status !== "completed",
        );

        return updatedSteps.map((step, index) => ({
          ...step,
          status:
            step.status === "completed"
              ? "completed"
              : index === currentIndex
                ? "current"
                : "locked",
        }));
      });
    } catch (err) {
      console.error(err);
    }
  };

  const preferences = [
    {
      title: "حوزه یادگیری",
      value: DisplayValueField[user.field],
      icon: Layers3,
    },
    {
      title: "مهارت موردنظرت",
      value: DisplayValueCategory[user.category],
      icon: Brain,
    },
    {
      title: "سطح فعلی مهارت",
      value: DisplayValueLevel[user.level],
      icon: ChartNoAxesColumnIncreasing,
    },
    {
      title: "روشی که برای یادگیری ترجیح میدی",
      value: DisplayValueLearningModel[user.learningModel],
      icon: BookOpen,
    },
    {
      title: "زمانی که می‌تونی به یادگیری اختصاص بدی",
      value: DisplayValueLearningTime[user.learningTime],
      icon: Clock3,
    },
  ];

  const totalSteps = steps.length;

  const completedSteps = steps.filter(
    (step) => step.status === "completed",
  ).length;

  const totalExercises = steps.reduce(
    (total, step) => total + (step.exercises?.length || 0),
    0,
  );

  const completedExercises = steps.reduce(
    (total, step) =>
      total +
      (step.exercises?.filter((exercise) => exercise.completed).length || 0),
    0,
  );

  return (
    <div className="learning-preferences">
      <div className="l-p-title">
        <h2>ترجیحات یادگیری</h2>
        <p>اینجا می‌تونی ترجیحاتت و مسیر یادگیری شخصی‌سازی‌شده‌ات رو ببینی.</p>
      </div>

      <div className="l-p-sections">
        <p>ترجیحات یادگیری من</p>

        {loading ? (
          <p>در حال دریافت اطلاعات...</p>
        ) : (
          <div className="l-p-grid">
            {preferences.map((item) => {
              const Icon = item.icon;

              return (
                <div className="l-p-section" key={item.title}>
                  <Icon size={22} />
                  <p>{item.title}</p>
                  <p>{item.value || "ثبت نشده"}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!loading && (
        <Roadmap steps={steps} handleExerciseChange={handleExerciseChange} />
      )}

      <div className="learning-progress">
        <h2>پیشرفت یادگیری</h2>

        <div className="l-p-section">
          <p>کل مراحل</p>
          <p>{totalSteps}</p>
        </div>

        <div className="l-p-section">
          <p>مراحل تکمیل‌شده</p>
          <p>{completedSteps}</p>
        </div>

        <div className="l-p-section">
          <p>کل تمرین‌ها</p>
          <p>{totalExercises}</p>
        </div>

        <div className="l-p-section">
          <p>تمرین‌های انجام‌شده</p>
          <p>{completedExercises}</p>
        </div>
      </div>
    </div>
  );
}
