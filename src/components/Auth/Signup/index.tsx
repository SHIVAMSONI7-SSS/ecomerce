"use client";
import Breadcrumb from "@/components/Common/Breadcrumb";
import Link from "next/link";
import React, { useState } from "react";
import { registerUser } from "@/lib/userStorage";
import { useRouter } from "next/navigation";

const Signup = () => {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const err = registerUser(username, password);
    setLoading(false);

    if (err) {
      setError(err);
    } else {
      // Dispatch storage event so Header re-reads session
      window.dispatchEvent(new Event("storage"));
      router.push("/my-account");
    }
  };

  return (
    <>
      <Breadcrumb title={"Sign Up"} pages={["Sign Up"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="max-w-[500px] w-full mx-auto rounded-xl bg-white shadow-1 p-4 sm:p-7.5 xl:p-11">
            <div className="text-center mb-8">
              <div className="text-5xl mb-3">👤</div>
              <h2 className="font-semibold text-xl sm:text-2xl xl:text-heading-5 text-dark mb-1.5">
                Create an Account
              </h2>
              <p className="text-dark-4 text-sm">
                Choose a username and password to get started
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Error message */}
              {error && (
                <div className="mb-5 bg-red/10 border border-red/30 text-red rounded-lg px-4 py-3 text-sm">
                  ⚠ {error}
                </div>
              )}

              <div className="mb-5">
                <label htmlFor="username" className="block mb-2.5 font-medium text-dark">
                  Username <span className="text-red">*</span>
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Pick a username (min. 3 chars)"
                  required
                  className="rounded-lg border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-3 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                />
              </div>

              <div className="mb-5">
                <label htmlFor="password" className="block mb-2.5 font-medium text-dark">
                  Password <span className="text-red">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password (min. 4 chars)"
                  required
                  autoComplete="new-password"
                  className="rounded-lg border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-3 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                />
              </div>

              <div className="mb-5">
                <label htmlFor="confirmPassword" className="block mb-2.5 font-medium text-dark">
                  Confirm Password <span className="text-red">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  autoComplete="new-password"
                  className="rounded-lg border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-3 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center font-medium text-white bg-blue py-3 px-6 rounded-lg ease-out duration-200 hover:bg-blue-dark mt-2 disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account →"}
              </button>

              <p className="text-center mt-6 text-sm text-dark-4">
                Already have an account?{" "}
                <Link
                  href="/signin"
                  className="text-blue font-medium ease-out duration-200 hover:text-blue-dark"
                >
                  Sign In
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Signup;
