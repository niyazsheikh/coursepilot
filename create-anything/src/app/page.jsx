import { useEffect, useState } from 'react';
import { Trophy, Flame, Target, BookOpen, TrendingUp } from 'lucide-react';
import useUser from '@/utils/useUser';

export default function HomePage() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userLoading && user) {
      fetchData();
    } else if (!userLoading && !user) {
      setLoading(false);
    }
  }, [userLoading, user]);

  const fetchData = async () => {
    try {
      const [profileRes, enrollmentsRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/enrollments')
      ]);

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setProfile(profileData.user);
      }

      if (enrollmentsRes.ok) {
        const enrollmentsData = await enrollmentsRes.json();
        setEnrollments(enrollmentsData.enrollments || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center text-white mb-16">
            <h1 className="text-6xl font-bold mb-4">Course Pilot 🎓</h1>
            <p className="text-2xl text-indigo-100 mb-8">Your journey to mastery starts here</p>
            <p className="text-lg text-indigo-100 max-w-2xl mx-auto">
              A modern learning platform designed for Indian students. Learn at your own pace with gamification, AI-powered tools, and YouTube-based courses.
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
              <div className="text-5xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-white mb-2">Gamified Learning</h3>
              <p className="text-indigo-100">Earn XP, maintain streaks, level up, and unlock achievements</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
              <div className="text-5xl mb-4">🤖</div>
              <h3 className="text-xl font-bold text-white mb-2">AI-Powered Tools</h3>
              <p className="text-indigo-100">Generate flashcards and summary notes instantly with AI</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
              <div className="text-5xl mb-4">📺</div>
              <h3 className="text-xl font-bold text-white mb-2">YouTube Integration</h3>
              <p className="text-indigo-100">Watch courses directly from YouTube with seamless integration</p>
            </div>
          </div>

          <div className="text-center">
            <a
              href="/account/signup"
              className="inline-block bg-white text-indigo-600 px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-50 transition-all shadow-xl hover:shadow-2xl hover:scale-105 mr-4"
            >
              Get Started Free
            </a>
            <a
              href="/account/signin"
              className="inline-block bg-white/10 backdrop-blur-lg text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-white/20 transition-all"
            >
              Sign In
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {profile?.name?.split(' ')[0] || 'Student'}! 👋
          </h1>
          <p className="text-indigo-100 text-lg">Ready to continue your learning journey?</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm mb-1">XP Points</p>
                  <p className="text-4xl font-bold">{profile?.xp_points || 0}</p>
                </div>
                <Trophy size={48} className="text-yellow-300" />
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm mb-1">Day Streak</p>
                  <p className="text-4xl font-bold">{profile?.current_streak || 0}</p>
                </div>
                <Flame size={48} className="text-orange-400" />
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm mb-1">Current Level</p>
                  <p className="text-4xl font-bold">Level {profile?.level || 1}</p>
                </div>
                <Target size={48} className="text-green-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-6 mb-8">
          <div className="flex items-start">
            <BookOpen className="text-indigo-600 mr-4 flex-shrink-0" size={32} />
            <div>
              <h2 className="text-2xl font-bold text-indigo-900 mb-2">📚 What to study today?</h2>
              <p className="text-indigo-700">Continue your progress on enrolled courses below or explore new topics to expand your knowledge.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-900">My Courses</h2>
          <a
            href="/explore"
            className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center"
          >
            Browse All Courses
            <TrendingUp size={20} className="ml-2" />
          </a>
        </div>

        {enrollments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-200">
            <div className="text-6xl mb-4">📖</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No courses yet</h3>
            <p className="text-gray-600 mb-6">Explore courses and start learning today!</p>
            <a
              href="/explore"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
            >
              Browse Courses
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enrollment) => (
              <a
                key={enrollment.id}
                href={`/course/${enrollment.course_id}`}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all border border-gray-200 overflow-hidden group"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full mb-2">
                        {enrollment.category}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {enrollment.title}
                      </h3>
                    </div>
                    {enrollment.completed && (
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                        ✓ Complete
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span className="font-semibold">{enrollment.progress_percentage || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all"
                        style={{ width: `${enrollment.progress_percentage || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
