import { Link } from "react-router-dom";

const Navbar = () => {
  const token = localStorage.getItem("token");
  if (token) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-[#FFFFFF]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5 no-underline">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-xs font-semibold text-white">
            T
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[#09090B]">
            TraxAI
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to="/login"
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-1.5 text-[13px] font-medium text-[#09090B] no-underline transition-colors hover:bg-[#FAFAFA]"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-[13px] font-medium text-white no-underline transition-colors hover:bg-[#1E293B]"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
