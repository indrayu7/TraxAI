import { useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  Search,
  ChevronsUpDown,
  LogOut,
  ShieldCheck,
} from "lucide-react";

const Sidebar = ({ searchQuery = "", onSearchChange }) => {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  const navItems = [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/upload", label: "Upload statement", icon: Upload },
  ];

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 flex w-[240px] flex-col border-r border-[#E4E4E7] bg-[#FFFFFF]"
    >
      {/* Wordmark */}
      <div className="flex h-14 items-center justify-between border-b border-[#E4E4E7] px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-xs font-semibold text-white">
            T
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[#09090B]">
            TraxAI
          </span>
        </div>
        <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] font-medium text-[#71717A]">
          Beta
        </span>
      </div>

      {/* Workspace Switcher */}
      <div className="px-3 pt-3">
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2 text-left transition-colors hover:bg-[#F4F4F5]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck size={16} strokeWidth={1.75} className="shrink-0 text-[#71717A]" />
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#09090B]">
                Personal ledger
              </div>
              <div className="truncate text-[11px] text-[#71717A]">
                INR workspace
              </div>
            </div>
          </div>
          <ChevronsUpDown size={15} strokeWidth={1.75} className="shrink-0 text-[#71717A]" />
        </button>
      </div>

      {/* Cmd+K Search */}
      <div className="px-3 pt-3">
        <div className="relative flex items-center">
          <Search
            size={15}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-2.5 text-[#71717A]"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search..."
            aria-label="Search transactions"
            className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] py-1.5 pl-8 pr-11 text-xs text-[#09090B] placeholder-[#71717A] outline-none transition-colors focus:border-[#0F172A] focus:bg-[#FFFFFF]"
          />
          <kbd className="pointer-events-none absolute right-2 rounded border border-[#E4E4E7] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-medium text-[#71717A]">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 pt-4">
        <div className="px-2 pb-1 text-[11px] font-medium text-[#71717A]">
          Workspace
        </div>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#F4F4F5] text-[#09090B]"
                  : "text-[#71717A] hover:bg-[#FAFAFA] hover:text-[#09090B]"
              }`
            }
          >
            <Icon size={16} strokeWidth={1.75} className="text-[#71717A]" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div className="border-t border-[#E4E4E7] p-3">
        <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAFA] text-xs font-medium text-[#09090B]">
              {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#09090B]">
                {user?.name || "Account"}
              </div>
              <div className="truncate text-[11px] text-[#71717A]">
                {user?.email || "Signed in"}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
          >
            <LogOut size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

