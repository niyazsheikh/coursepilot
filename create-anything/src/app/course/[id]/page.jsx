import { useState, useEffect } from 'react';
import { ArrowLeft, Play, BookOpen, Sparkles, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import useUser from '@/utils/useUser';

export default function CourseDetailPage({ params }) {
  const { data: user } = useUser();
  const { id } = params;
  
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [flashcards, setFlashcards] = useState([]);
  const [summaryNotes, setSummaryNotes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [generatingFlashcards, setGeneratingFlashcards] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      const courseRes = await fetch(`/api/courses/${id}`);
      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourse(courseData.course);
        
        const [flashcardsRes, summaryRes, enrollmentsRes] = await Promise.all([
          fetch(`/api/ai/flashcards/${id}`),
          fetch(`/api/ai/summary/${id}`),
          fetch('/api/enrollments')
        ]);

        if (flashcardsRes.ok) {
          const flashcardsData = await flashcardsRes.json();
          setFlashcards(flashcardsData.flashcards || []);
        }

        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          setSummaryNotes(summaryData.summary);
        }

        if (enrollmentsRes.ok) {
          const enrollmentsData = await enrollmentsRes.json();
          const existingEnrollment = enrollmentsData.enrollments?.find(
            e => e.course_id == id
          );
          setEnrollment(existingEnrollment || null);
        }
      }
    } catch (error) {
      console.error('Error fetching course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      window.location.href = '/account/signin';
      return;
    }

    setEnrolling(true);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course_id: parseInt(id) }),
      });

      if (res.ok) {
        fetchCourseData();
        alert('Enrolled in course! +10 XP 🎉');
      } else {
        const error = await res.json();
        alert(error.error);
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    setGeneratingFlashcards(true);
    try {
      const res = await fetch(`/api/ai/flashcards/${id}`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        setFlashcards(data.flashcards || []);
        setShowFlashcards(true);
        alert('AI Flashcards generated! 🎴');
      } else {
        alert('Failed to generate flashcards');
      }
    } catch (error) {
      console.error('Error generating flashcards:', error);
      alert('Failed to generate flashcards');
    } finally {
      setGeneratingFlashcards(false);
    }
  };

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true);
    try {
      const res = await fetch(`/api/ai/summary/${id}`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        setSummaryNotes(data.summary);
        setShowSummary(true);
        alert('AI Summary Notes generated! 📝');
      } else {
        alert('Failed to generate summary');
      }
    } catch (error) {
      console.error('Error generating summary:', error);
      alert('Failed to generate summary');
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!enrollment) return;
    
    try {
      const res = await fetch(`/api/enrollments/${enrollment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          completed: true,
          progress_percentage: 100 
        }),
      });

      if (res.ok) {
        fetchCourseData();
        alert('Congratulations! Course completed! +50 XP 🎉');
      }
    } catch (error) {
      console.error('Error marking complete:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Course not found</h2>
        </div>
      </div>
    );
  }

  if (showFlashcards && flashcards.length > 0) {
    const currentCard = flashcards[currentCardIndex];
    
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <button
            onClick={() => { setShowFlashcards(false); setCurrentCardIndex(0); setShowAnswer(false); }}
            className="flex items-center text-indigo-600 hover:text-indigo-700 font-semibold mb-8"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Course
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Flashcards 🎴</h1>
            <p className="text-gray-600">Card {currentCardIndex + 1} of {flashcards.length}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-12 mb-8 min-h-[400px] flex flex-col justify-center items-center border-4 border-indigo-600">
            <p className="text-xl font-bold text-indigo-600 mb-6">
              {showAnswer ? 'Answer:' : 'Question:'}
            </p>
            <p className="text-2xl text-gray-900 text-center leading-relaxed">
              {showAnswer ? currentCard.answer : currentCard.question}
            </p>
          </div>

          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setShowAnswer(!showAnswer)}
              className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors"
            >
              {showAnswer ? 'Show Question' : 'Show Answer'}
            </button>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => {
                if (currentCardIndex > 0) {
                  setCurrentCardIndex(currentCardIndex - 1);
                  setShowAnswer(false);
                }
              }}
              disabled={currentCardIndex === 0}
              className="flex-1 bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <ChevronLeft size={20} className="mr-2" />
              Previous
            </button>

            <button
              onClick={() => {
                if (currentCardIndex < flashcards.length - 1) {
                  setCurrentCardIndex(currentCardIndex + 1);
                  setShowAnswer(false);
                }
              }}
              disabled={currentCardIndex === flashcards.length - 1}
              className="flex-1 bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              Next
              <ChevronRight size={20} className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showSummary && summaryNotes) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <button
            onClick={() => setShowSummary(false)}
            className="flex items-center text-indigo-600 hover:text-indigo-700 font-semibold mb-8"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Course
          </button>

          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Summary Notes 📝</h1>
            <p className="text-gray-600 text-lg">Key takeaways from this course</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {summaryNotes.content}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <a
          href="/"
          className="inline-flex items-center text-indigo-600 hover:text-indigo-700 font-semibold mb-6"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Dashboard
        </a>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl overflow-hidden mb-6 shadow-xl">
              <div className="aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${course.youtube_video_id}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-indigo-100 text-indigo-700 text-sm font-bold px-4 py-2 rounded-full">
                  {course.category}
                </span>
                {course.difficulty && (
                  <span className="bg-yellow-100 text-yellow-700 text-sm font-bold px-4 py-2 rounded-full">
                    {course.difficulty}
                  </span>
                )}
              </div>

              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {course.title}
              </h1>

              {course.teacher_name && (
                <div className="flex items-center text-gray-600 mb-6">
                  <span className="mr-2">👨‍🏫</span>
                  <span>by {course.teacher_name}</span>
                  {course.duration_minutes && (
                    <>
                      <span className="mx-3 text-gray-400">•</span>
                      <span>{course.duration_minutes} minutes</span>
                    </>
                  )}
                </div>
              )}

              {course.description && (
                <p className="text-gray-700 text-lg leading-relaxed">
                  {course.description}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 sticky top-8">
              {enrollment && (
                <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-indigo-900">Your Progress</span>
                    <span className="font-bold text-indigo-600">{enrollment.progress_percentage || 0}%</span>
                  </div>
                  <div className="w-full bg-white rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all"
                      style={{ width: `${enrollment.progress_percentage || 0}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3 mb-6">
                <button
                  onClick={flashcards.length > 0 ? () => setShowFlashcards(true) : handleGenerateFlashcards}
                  disabled={generatingFlashcards}
                  className="w-full flex items-center bg-white border-2 border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 p-4 rounded-xl transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mr-4 group-hover:bg-indigo-200 transition-colors">
                    <Sparkles className="text-indigo-600" size={24} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-gray-900">
                      {flashcards.length > 0 ? 'View AI Flashcards' : 'Generate AI Flashcards'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {flashcards.length > 0 ? `${flashcards.length} cards available` : 'Create Q&A flashcards with AI'}
                    </p>
                  </div>
                  {generatingFlashcards && (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
                  )}
                </button>

                <button
                  onClick={summaryNotes ? () => setShowSummary(true) : handleGenerateSummary}
                  disabled={generatingSummary}
                  className="w-full flex items-center bg-white border-2 border-gray-200 hover:border-yellow-500 hover:bg-yellow-50 p-4 rounded-xl transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center mr-4 group-hover:bg-yellow-200 transition-colors">
                    <BookOpen className="text-yellow-600" size={24} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-gray-900">
                      {summaryNotes ? 'View AI Summary Notes' : 'Generate AI Summary Notes'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {summaryNotes ? 'Read detailed notes' : 'Get detailed long-form notes'}
                    </p>
                  </div>
                  {generatingSummary && (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600"></div>
                  )}
                </button>
              </div>

              {!enrollment ? (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll in Course'}
                </button>
              ) : enrollment.completed ? (
                <div className="w-full bg-green-100 text-green-700 py-4 rounded-xl font-bold text-lg flex items-center justify-center">
                  <CheckCircle2 size={24} className="mr-2" />
                  Course Completed
                </div>
              ) : (
                <button
                  onClick={handleMarkComplete}
                  className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors"
                >
                  Mark as Complete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
