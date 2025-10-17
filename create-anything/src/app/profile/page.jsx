import { useState, useEffect } from 'react';
import { Trophy, Flame, Target, Award, LogOut } from 'lucide-react';
import useUser from '@/utils/useUser';
import useAuth from '@/utils/useAuth';

export default function ProfilePage() {
  const { data: user, loading: userLoading } = useUser();
  const { signOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userLoading && user) {
      fetchProfile();
    } else if (!userLoading && !user) {
      setLoading(false);
    }
  }, [userLoading, user]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/', redirect: true });
  };

  if (loading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">👤</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to view profile</h2>
          <p className="text-gray-600 mb-6">Track your progress, streaks, and achievements</p>
          <a
            href="/account/signin"
            className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-8">
            <div className="w-32 h-32 rounded-full bg-white/20 backdrop-blur-lg flex items-center justify-center text-6xl mx-auto mb-4 border-4 border-white">
              {profile?.role === 'teacher' ? '👨‍🏫' : '🎓'}
            </div>
            <h1 className="text-4xl font-bold mb-2">{profile?.name || 'User'}</h1>
            <div className="inline-block bg-white/20 backdrop-blur-lg px-6 py-2 rounded-full">
              <span className="font-semibold capitalize">{profile?.role || 'Student'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-6 text-center">
              <Trophy size={48} className="mx-auto mb-3 text-yellow-300" />
              <p className="text-5xl font-bold mb-2">{profile?.xp_points || 0}</p>
              <p className="text-indigo-100">XP Points</p>
            </div>

            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-6 text-center">
              <Flame size={48} className="mx-auto mb-3 text-orange-400" />
              <p className="text-5xl font-bold mb-2">{profile?.current_streak || 0}</p>
              <p className="text-indigo-100">Day Streak</p>
            </div>

            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-6 text-center">
              <Target size={48} className="mx-auto mb-3 text-green-400" />
              <p className="text-5xl font-bold mb-2">Level {profile?.level || 1}</p>
              <p className="text-indigo-100">Current Level</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Trophy className="text-yellow-500 mr-3" size={32} />
            Achievements
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
              <div className="w-16 h-16 rounded-full bg-yellow-400 flex items-center justify-center mr-4">
                <Award className="text-white" size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-yellow-900">Scholar</h3>
                <p className="text-yellow-700">Enrolled in your first course</p>
              </div>
            </div>

            <div className="flex items-center bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
              <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center mr-4">
                <Flame className="text-white" size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-blue-900">Streak Master</h3>
                <p className="text-blue-700">Maintain a 7-day learning streak</p>
              </div>
            </div>

            <div className="flex items-center bg-green-50 border-2 border-green-200 rounded-xl p-4">
              <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mr-4">
                <Trophy className="text-white" size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-green-900">Speed Learner</h3>
                <p className="text-green-700">Complete a course in under 3 days</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-700 mb-2">Email</h3>
          <p className="text-xl text-gray-900 mb-6">{user.email}</p>

          <button
            onClick={handleSignOut}
            className="flex items-center justify-center w-full bg-red-50 border-2 border-red-200 text-red-700 py-4 rounded-xl font-bold text-lg hover:bg-red-100 transition-colors"
          >
            <LogOut size={24} className="mr-2" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
