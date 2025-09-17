"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bars3Icon,
  CalendarIcon,
  ClockIcon,
  Cog6ToothIcon,
  HomeIcon,
  PlusIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { supabase, signOut } from "@/lib/supabase";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: HomeIcon },
  { name: "Calendar", href: "/calendar", icon: CalendarIcon },
  { name: "My Blocks", href: "/blocks", icon: ClockIcon },
  { name: "Settings", href: "/settings", icon: Cog6ToothIcon },
];

export default function Layout({ children, currentPath = "/dashboard" }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      window.location.href = "/";
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <div className="absolute inset-0 bg-neutral-900/80" />
            </motion.div>
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl lg:hidden"
            >
              <Sidebar currentPath={currentPath} mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <Sidebar currentPath={currentPath} />
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-neutral-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-neutral-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="h-6 w-6" />
          </button>

          <div className="h-6 w-px bg-neutral-200 lg:hidden" />

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex flex-1" />
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              {/* Profile dropdown */}
              <div className="flex items-center gap-x-2">
                <UserCircleIcon className="h-8 w-8 text-neutral-400" />
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-neutral-900">
                    {user?.email}
                  </p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ currentPath, mobile = false }) {
  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4 shadow-lg">
      <div className="flex h-16 shrink-0 items-center">
        <h1 className="text-xl font-bold text-primary-600">Quiet Hours</h1>
      </div>
      <nav className="flex flex-1 flex-col">
        <ul className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul className="-mx-2 space-y-1">
              {navigation.map((item) => {
                const current = currentPath.startsWith(item.href);
                return (
                  <li key={item.name}>
                    <a
                      href={item.href}
                      className={`group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 transition-colors ${
                        current
                          ? "bg-primary-50 text-primary-700"
                          : "text-neutral-700 hover:bg-neutral-50 hover:text-primary-600"
                      }`}
                    >
                      <item.icon
                        className={`h-6 w-6 shrink-0 ${
                          current
                            ? "text-primary-600"
                            : "text-neutral-400 group-hover:text-primary-600"
                        }`}
                      />
                      {item.name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </li>
          <li className="mt-auto">
            <a
              href="/dashboard"
              className="group -mx-2 flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-accent-600 hover:bg-accent-50 hover:text-accent-700"
            >
              <PlusIcon className="h-6 w-6 shrink-0 text-accent-600 group-hover:text-accent-700" />
              Quick Add Block
            </a>
          </li>
        </ul>
      </nav>
    </div>
  );
}
