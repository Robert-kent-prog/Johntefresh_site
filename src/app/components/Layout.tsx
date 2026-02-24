import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import {
  LayoutDashboard,
  Bot,
  Package,
  LineChart,
  Radio,
  DollarSign,
  Users,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  CandlestickChart,
  RotateCcw,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "./AuthContext";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/bot-builder", label: "Bot Builder", icon: Bot },
  { path: "/free-bots", label: "Free Bots", icon: Package },
  { path: "/d-trader", label: "D-Trader", icon: CandlestickChart },
  { path: "/analysis", label: "Analysis Tool", icon: LineChart },
  { path: "/signals", label: "Signal Center", icon: Radio },
  { path: "/money-management", label: "Money Management", icon: DollarSign },
  { path: "/copy-trading", label: "Copy Trader", icon: Users },
];

const currencies = ["$", "€", "£", "¥", "₿", "₦", "₹", "₣"];
const loaderMessages = [
  "Connecting to trading server....",
  "Synching market data....",
  "Fetching real time data....",
  "Initializing your account...",
  "Initialinzing trad strategies.....",
];
const SOCIAL_LINKS = {
  whatsapp:
    import.meta.env.VITE_SOCIAL_WHATSAPP || "https://wa.me/2340000000000",
  telegram:
    import.meta.env.VITE_SOCIAL_TELEGRAM || "https://t.me/johtehfresh",
  tiktok:
    import.meta.env.VITE_SOCIAL_TIKTOK || "https://www.tiktok.com/@johtehfresh",
};

function useTheme() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("site_theme");
    const dark = savedTheme ? savedTheme === "dark" : false;
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("site_theme", next ? "dark" : "light");
  };

  return { isDark, toggleTheme };
}

function WelcomeLoader({ loading }: { loading: boolean }) {
  const [progress, setProgress] = useState(8);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!loading) return;

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 4;
        return next >= 100 ? 6 : next;
      });
    }, 110);

    const messageTimer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loaderMessages.length);
    }, 700);

    return () => {
      window.clearInterval(progressTimer);
      window.clearInterval(messageTimer);
    };
  }, [loading]);

  useEffect(() => {
    if (!loading) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [loading]);

  if (!loading) return null;

  return (
    <div
      className="fixed inset-0 z-[90] overflow-hidden bg-[#2a2d8c]"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgba(15, 23, 42, 0.68), rgba(15, 23, 42, 0.55)), url("https://plus.unsplash.com/premium_photo-1681487769650-a0c3fbaed85a?auto=format&fit=crop&fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=80&w=2400")',
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 36 }).map((_, i) => (
          <span
            key={i}
            className="absolute currency-fall text-yellow-300/70"
            style={{
              left: `${(i * 9) % 100}%`,
              animationDelay: `${(i % 12) * 0.35}s`,
              animationDuration: `${8 + (i % 6)}s`,
              fontSize: `${16 + (i % 5) * 5}px`,
            }}
          >
            {currencies[i % currencies.length]}
          </span>
        ))}
      </div>

      <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20" />
      <div className="relative h-full flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl border border-white/20 bg-black/30 p-6 text-white text-center">
          <h2 className="text-xl font-semibold">JOHNTEFRESH.SITE</h2>
          <p className="text-sm text-white/90 mt-1">
            Welcome to johntefresh.site
          </p>
          <p className="text-sm text-cyan-200 mt-1 h-5">
            {loaderMessages[messageIndex]}
          </p>
          <div className="mt-4 h-2 w-full rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-300 to-emerald-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-sm">{progress}%</p>
        </div>
      </div>
    </div>
  );
}

function SocialLinksModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white text-black p-6 relative"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-black/60 hover:text-black"
          aria-label="Close social links"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <h3 className="text-2xl font-semibold">Follow Us</h3>
          <p className="text-sm text-slate-500 mt-1">
            Connect with us on social media
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <a
            href={SOCIAL_LINKS.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg h-11 bg-[#25D366] text-white font-medium"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
          <a
            href={SOCIAL_LINKS.telegram}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg h-11 bg-[#1a9ed9] text-white font-medium"
          >
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 496 512"
              height="16"
              width="16"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M248 8C111 8 0 119 0 256s111 248 248 248 248-111 248-248S385 8 248 8zm121.8 169.9l-40.7 191.8c-3 13.6-11.1 16.9-22.4 10.5l-62-45.7-29.9 28.8c-3.3 3.3-6.1 6.1-12.5 6.1l4.4-63.1 114.9-103.8c5-4.4-1.1-6.9-7.7-2.5l-142 89.4-61.2-19.1c-13.3-4.2-13.6-13.3 2.8-19.7l239.1-92.2c11.1-4 20.8 2.7 17.2 19.5z"></path>
            </svg>
            Telegram
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <a
            href={SOCIAL_LINKS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg h-11 bg-black text-white font-medium"
          >
            Tiktok
          </a>
        </div>
      </div>
    </div>
  );
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [showSocialModal, setShowSocialModal] = useState(false);
  const {
    user,
    isLoggedIn,
    isAuthLoading,
    login,
    signup,
    openTokenPage,
    logout,
  } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const showPromoTicker = !location.pathname.startsWith("/free-bots");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBootLoading(false);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      <WelcomeLoader loading={bootLoading || isAuthLoading} />
      <SocialLinksModal
        open={showSocialModal}
        onClose={() => setShowSocialModal(false)}
      />

      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/85 backdrop-blur-sm">
        <div className="mx-auto max-w-[1400px] px-2 sm:px-4 relative z-10">
          <div className="flex h-12 sm:h-16 items-center justify-between gap-1 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden h-8 w-8 rounded-md border border-border flex items-center justify-center"
                aria-label="Open menu"
              >
                {mobileOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </button>

              <Link
                to="/dashboard"
                className="flex items-center gap-2 sm:gap-3 min-w-0"
              >
                <div className="h-7 w-7 sm:h-10 sm:w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs sm:text-base">
                  JT
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-sm text-muted-foreground truncate">
                    JOHNTEFRESH.SITE
                  </p>
                  <p className="hidden sm:block text-sm sm:text-base font-semibold leading-none truncate">
                    Welcome to johntefresh.site
                  </p>
                </div>
              </Link>

              <button
                className="icon-button hidden sm:inline-flex"
                aria-label="Open social media links"
                onClick={() => setShowSocialModal(true)}
              >
                <svg
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 496 512"
                  height="24"
                  width="24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M248 8C111 8 0 119 0 256s111 248 248 248 248-111 248-248S385 8 248 8zm121.8 169.9l-40.7 191.8c-3 13.6-11.1 16.9-22.4 10.5l-62-45.7-29.9 28.8c-3.3 3.3-6.1 6.1-12.5 6.1l4.4-63.1 114.9-103.8c5-4.4-1.1-6.9-7.7-2.5l-142 89.4-61.2-19.1c-13.3-4.2-13.6-13.3 2.8-19.7l239.1-92.2c11.1-4 20.8 2.7 17.2 19.5z"></path>
                </svg>
              </button>

              <button
                className="hidden sm:inline-flex h-9 w-9 rounded-lg border border-border hover:bg-secondary/60 items-center justify-center"
                aria-label="Refresh page"
                onClick={() => window.location.reload()}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="hidden lg:flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="h-9 w-9 rounded-lg border border-border hover:bg-secondary/60 flex items-center justify-center"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={openTokenPage}
                className="px-4 py-1.5 rounded-lg border border-primary/40 hover:bg-secondary/60 text-sm"
              >
                Token
              </button>

              {!isAuthLoading && !isLoggedIn && (
                <>
                  <button
                    onClick={login}
                    className="px-4 py-1.5 rounded-lg border border-border hover:bg-secondary/60 text-sm"
                  >
                    Log in
                  </button>
                  <button
                    onClick={signup}
                    className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-sm"
                  >
                    Sign up
                  </button>
                </>
              )}

              {isLoggedIn && user && (
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm">{user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.id} • {user.currency} {user.balance.toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={logout}
                    className="h-9 px-3 rounded-lg border border-border hover:bg-secondary/60 flex items-center gap-2 text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <div className="lg:hidden flex items-center gap-1 shrink-0">
              <button
                className="icon-button"
                aria-label="Open social media links"
                onClick={() => setShowSocialModal(true)}
              >
                <svg
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 496 512"
                  height="20"
                  width="20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M248 8C111 8 0 119 0 256s111 248 248 248 248-111 248-248S385 8 248 8zm121.8 169.9l-40.7 191.8c-3 13.6-11.1 16.9-22.4 10.5l-62-45.7-29.9 28.8c-3.3 3.3-6.1 6.1-12.5 6.1l4.4-63.1 114.9-103.8c5-4.4-1.1-6.9-7.7-2.5l-142 89.4-61.2-19.1c-13.3-4.2-13.6-13.3 2.8-19.7l239.1-92.2c11.1-4 20.8 2.7 17.2 19.5z"></path>
                </svg>
              </button>
              <button onClick={openTokenPage} className="px-1.5 py-1 rounded border border-primary/40 text-[9px] leading-none">
                Token
              </button>
              {!isAuthLoading && !isLoggedIn && (
                <>
                  <button
                    onClick={login}
                    className="px-1.5 py-1 rounded border border-border text-[9px] leading-none"
                  >
                    Log in
                  </button>
                  <button
                    onClick={signup}
                    className="px-1.5 py-1 rounded bg-primary text-primary-foreground text-[9px] leading-none"
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {showPromoTicker && (
          <div className="border-y border-border bg-[#b31318] text-white overflow-hidden">
            <div className="marquee-viewport py-0.5 sm:py-1 text-[10px] sm:text-sm">
              <div className="marquee-loop">
                <span>
                  Welcome to Jontehfresh.site home of all get knowledge about
                  trading deriv indices and more
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  Welcome to Jontehfresh.site home of all get knowledge about
                  trading deriv indices and more
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                </span>
                <span>
                  Welcome to Jontehfresh.site home of all get knowledge about
                  trading deriv indices and more
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                  Welcome to Jontehfresh.site home of all get knowledge about
                  trading deriv indices and more
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="border-t border-border bg-[#0d1f52] text-white">
          <nav className="mx-auto max-w-[1400px] px-2 sm:px-4 overflow-x-auto">
            <ul className="flex items-center gap-1 py-1 sm:py-2 min-w-max">
              {navItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-md px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-sm transition-colors ${
                        active
                          ? "bg-[#00a874] text-white"
                          : "text-white/85 hover:bg-white/10"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-border px-3 py-2 bg-background/95">
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={toggleTheme}
                className="h-8 w-8 rounded-lg border border-border hover:bg-secondary/60 flex items-center justify-center"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              {isLoggedIn && (
                <button
                  onClick={logout}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs"
                >
                  Sign out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main
        className={`relative z-10 mx-auto max-w-[1400px] px-3 sm:px-4 py-5 ${
          showPromoTicker ? "pt-24 sm:pt-36" : "pt-16 sm:pt-28"
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}
