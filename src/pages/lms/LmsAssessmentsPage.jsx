import { useState } from 'react';
import { CheckCircle2, XCircle, Calendar, Clock, Play } from 'lucide-react';
import {
  LMS_QUIZ_QUESTIONS,
  LMS_PRACTICE_TESTS,
  LMS_EXAM_SCHEDULE,
} from '@/mockData/lmsData';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export function LmsAssessmentsPage() {
  const [answers, setAnswers] = useState({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);
  const [startedTestId, setStartedTestId] = useState(null);

  const score = LMS_QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
          Quizzes, Practice & Exams
        </p>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Online Quizzes, Practice Tests & Examination Schedule
        </h1>
      </div>

      {/* Interactive Online Quiz */}
      <Card className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">
              Interactive Quick Quiz (Samacheer Kalvi Concept Check)
            </h2>
            <p className="text-xs text-muted-foreground">
              Select answers and click Grade Quiz to view instant feedback and explanations.
            </p>
          </div>
          {submittedQuiz && (
            <Badge tone="success">
              Score: {score} / {LMS_QUIZ_QUESTIONS.length}
            </Badge>
          )}
        </div>

        <div className="space-y-6">
          {LMS_QUIZ_QUESTIONS.map((q, idx) => {
            const picked = answers[q.id];
            return (
              <div key={q.id} className="space-y-3 rounded-2xl border border-border bg-background p-5">
                <p className="text-xs font-bold uppercase text-secondary">{q.subject}</p>
                <p className="font-display text-base font-bold text-foreground">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = picked === oIdx;
                    const isRight = oIdx === q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submittedQuiz}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={cn(
                          'flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors',
                          !submittedQuiz && isSelected && 'border-primary bg-primary-soft text-primary',
                          !submittedQuiz && !isSelected && 'border-border bg-surface hover:bg-muted',
                          submittedQuiz && isRight && 'border-success bg-success-soft text-success',
                          submittedQuiz && isSelected && !isRight && 'border-destructive bg-destructive-soft text-destructive'
                        )}
                      >
                        <span>{opt}</span>
                        {submittedQuiz && isRight && <CheckCircle2 className="h-4 w-4" />}
                        {submittedQuiz && isSelected && !isRight && <XCircle className="h-4 w-4" />}
                      </button>
                    );
                  })}
                </div>
                {submittedQuiz && (
                  <p className="text-xs text-muted-foreground">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          {!submittedQuiz ? (
            <Button variant="accent" onClick={() => setSubmittedQuiz(true)}>
              Submit & Grade Quiz
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setAnswers({});
                setSubmittedQuiz(false);
              }}
            >
              Retake Quiz
            </Button>
          )}
        </div>
      </Card>

      {/* Practice Tests & Examination Schedule */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-foreground">Practice Tests</h2>
          {LMS_PRACTICE_TESTS.map((pt) => {
            const active = startedTestId === pt.id;
            return (
              <Card key={pt.id} className="space-y-3 p-5">
                <div className="flex items-center justify-between">
                  <Badge tone="neutral">{pt.subject}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {pt.questions} Qs • {pt.duration}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-foreground">{pt.title}</h3>
                <Button
                  variant={active ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setStartedTestId(active ? null : pt.id)}
                >
                  <Play className="h-3.5 w-3.5" />
                  {active ? 'Practice Session Active (Preview)' : 'Start Practice Test'}
                </Button>
              </Card>
            );
          })}
        </div>

        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-secondary" />
            <h2 className="font-display text-xl font-bold text-foreground">
              Half-Yearly Examination Schedule (IST)
            </h2>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Time (IST)</th>
                  <th className="px-4 py-3 font-bold">Subject</th>
                  <th className="px-4 py-3 font-bold">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {LMS_EXAM_SCHEDULE.map((ex) => (
                  <tr key={ex.subject}>
                    <td className="px-4 py-3 font-semibold text-foreground">{ex.date}</td>
                    <td className="px-4 py-3 text-xs text-secondary font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {ex.timeIST}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-primary">{ex.subject}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{ex.mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
