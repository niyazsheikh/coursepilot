import useAuth from "@/utils/useAuth";

function LogoutPage() {
  const { signOut } = useAuth();
  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };
  
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl text-center">
        <h1 className="mb-4 text-3xl font-bold text-gray-800">
          Sign Out
        </h1>
        <p className="mb-6 text-gray-600">Are you sure you want to sign out?</p>

        <button
          onClick={handleSignOut}
          className="w-full rounded-xl bg-gradient-to-r from-red-500 to-red-600 px-4 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-red-300"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default LogoutPage;
