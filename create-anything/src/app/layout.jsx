import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Home, Compass, PlusCircle, User } from "lucide-react";
import useUser from "@/utils/useUser";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      cacheTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Navigation() {
  const { data: user } = useUser();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Course Pilot 🎓
            </span>
          </a>

          <div className="flex items-center space-x-1">
            <a
              href="/"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold transition-colors"
            >
              <Home size={20} />
              <span>Home</span>
            </a>
            <a
              href="/explore"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold transition-colors"
            >
              <Compass size={20} />
              <span>Explore</span>
            </a>
            <a
              href="/create"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold transition-colors"
            >
              <PlusCircle size={20} />
              <span>Create</span>
            </a>

            {user ? (
              <a
                href="/profile"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold transition-colors"
              >
                <User size={20} />
                <span>Profile</span>
              </a>
            ) : (
              <a
                href="/account/signin"
                className="ml-2 bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Sign In
              </a>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <Navigation />
      {children}
    </QueryClientProvider>
  );
}
