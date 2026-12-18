// "use client";
// import Link from "next/link";
// import React, { useState } from "react";
// import { usePathname } from "next/navigation";
// import {
//   HiOutlineSearch,
//   HiOutlineShoppingCart,
//   HiOutlineUser,
//   HiOutlineMenu,
//   HiOutlineX,
//   HiOutlineHeart,
//   HiOutlineBell,
//   HiOutlineShoppingBag,
// } from "react-icons/hi";
// import { useGetCartQuery } from "@/redux/features/shop/shopApi";
// import { useSelector } from "react-redux";
// import ThemeSwitcher from "@/app/utils/ThemeSwitcher";

// type Props = {
//   setSidebarOpen?: (open: boolean) => void;
// };

// const ShopHeader = ({ setSidebarOpen }: Props) => {
//   const pathname = usePathname();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isSearchOpen, setIsSearchOpen] = useState(false);
//   const { user } = useSelector((state: any) => state.auth);
//   const { data: cartData } = useGetCartQuery({}, { skip: !user });

//   const cartItemsCount = cartData?.cart?.length || 0;

//   const isActive = (path: string) => pathname === path;

//   const navLinks = [
//     { name: "Home", href: "/Shop", icon: HiOutlineShoppingBag },
//     { name: "Products", href: "/Shop/products", icon: null },
//     { name: "My Orders", href: "/Shop/orders", icon: null },
//     { name: "About", href: "/about", icon: null },
//   ];

//   return (
//     <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 shadow-sm">
//       <div className="container px-4 sm:px-6 lg:px-8">
//         {/* Main Header */}
//         <div className="flex items-center justify-between w-[90vw] h-16 lg:h-20">
//           {/* Left Section - Logo & Menu */}
//           <div className="flex items-center gap-3 lg:gap-4">
//             {/* Mobile Menu Button */}
//             <button
//               onClick={() => setSidebarOpen?.(true)}
//               className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
//               aria-label="Open menu"
//             >
//               <HiOutlineMenu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
//             </button>

//             {/* Logo */}
//             <Link
//               href="/Shop"
//               className="flex items-center gap-2 group"
//             >
//               <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
//                 <HiOutlineShoppingBag className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
//               </div>
//               <div className="hidden sm:block">
//                 <h1 className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 dark:from-blue-400 dark:to-blue-600 bg-clip-text text-transparent">
//                   Brightminds
//                 </h1>
//                 <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">Shop</p>
//               </div>
//             </Link>
//           </div>

//           {/* Center Section - Desktop Navigation */}
//           <nav className="hidden lg:flex items-center gap-1">
//             {navLinks.map((link) => (
//               <Link
//                 key={link.href}
//                 href={link.href}
//                 className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
//                   isActive(link.href)
//                     ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
//                     : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
//                 }`}
//               >
//                 {link.name}
//               </Link>
//             ))}
//           </nav>

//           {/* Right Section - Actions */}
//           <div className="flex items-center gap-2 lg:gap-3">
//             {/* Search Button */}
//             <button
//               onClick={() => setIsSearchOpen(!isSearchOpen)}
//               className="p-2 lg:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
//               aria-label="Search"
//             >
//               <HiOutlineSearch className="w-5 h-5 lg:w-6 lg:h-6 text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
//             </button>

//             {/* Wishlist (Hidden on mobile) */}
//             <Link
//               href="/Shop/wishlist"
//               className="hidden sm:flex p-2 lg:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
//               aria-label="Wishlist"
//             >
//               <HiOutlineHeart className="w-5 h-5 lg:w-6 lg:h-6 text-gray-700 dark:text-gray-300 group-hover:text-red-500 transition-colors" />
//             </Link>

//             {/* Notifications (Hidden on mobile) */}
//             {user && (
//               <button
//                 className="hidden sm:flex p-2 lg:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
//                 aria-label="Notifications"
//               >
//                 <HiOutlineBell className="w-5 h-5 lg:w-6 lg:h-6 text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
//                 <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
//               </button>
//             )}

//             {/* Cart */}
//             <Link
//               href="/Shop/cart"
//               className="p-2 lg:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
//               aria-label="Shopping cart"
//             >
//               <HiOutlineShoppingCart className="w-5 h-5 lg:w-6 lg:h-6 text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
//               {cartItemsCount > 0 && (
//                 <span className="absolute -top-1 -right-1 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg animate-pulse">
//                   {cartItemsCount > 9 ? "9+" : cartItemsCount}
//                 </span>
//               )}
//             </Link>

//             {/* Theme Switcher */}
//             <div className="hidden sm:block">
//               <ThemeSwitcher />
//             </div>

//             {/* User Profile */}
//             <Link
//               href={user ? "/profile" : "/login"}
//               className="p-2 lg:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
//               aria-label="User profile"
//             >
//               {user ? (
//                 <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-semibold text-sm lg:text-base shadow-md">
//                   {user.name?.charAt(0).toUpperCase() || "U"}
//                 </div>
//               ) : (
//                 <HiOutlineUser className="w-5 h-5 lg:w-6 lg:h-6 text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
//               )}
//             </Link>

//             {/* Mobile Menu Toggle */}
//             <button
//               onClick={() => setIsMenuOpen(!isMenuOpen)}
//               className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
//               aria-label="Toggle navigation"
//             >
//               {isMenuOpen ? (
//                 <HiOutlineX className="w-6 h-6 text-gray-700 dark:text-gray-300" />
//               ) : (
//                 <HiOutlineMenu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
//               )}
//             </button>
//           </div>
//         </div>

//         {/* Search Bar (Expandable) */}
//         {isSearchOpen && (
//           <div className="py-3 border-t border-gray-200 dark:border-gray-800 animate-in slide-in-from-top">
//             <form className="relative max-w-2xl mx-auto">
//               <input
//                 type="text"
//                 placeholder="Search for products, categories..."
//                 className="w-full px-4 py-3 pl-12 pr-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
//                 autoFocus
//               />
//               <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
//               <button
//                 type="submit"
//                 className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
//               >
//                 Search
//               </button>
//             </form>
//           </div>
//         )}

//         {/* Mobile Navigation Menu */}
//         {isMenuOpen && (
//           <div className="lg:hidden py-3 border-t border-gray-200 dark:border-gray-800 animate-in slide-in-from-top">
//             <nav className="space-y-1">
//               {navLinks.map((link) => (
//                 <Link
//                   key={link.href}
//                   href={link.href}
//                   onClick={() => setIsMenuOpen(false)}
//                   className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
//                     isActive(link.href)
//                       ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
//                       : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
//                   }`}
//                 >
//                   {link.icon && <link.icon className="w-5 h-5" />}
//                   <span>{link.name}</span>
//                 </Link>
//               ))}
              
//               {/* Mobile-only links */}
//               <Link
//                 href="/Shop/wishlist"
//                 onClick={() => setIsMenuOpen(false)}
//                 className="flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
//               >
//                 <HiOutlineHeart className="w-5 h-5" />
//                 <span>Wishlist</span>
//               </Link>

//               {/* Theme Switcher in Mobile Menu */}
//               <div className="px-4 py-3 flex items-center justify-between">
//                 <span className="text-gray-700 dark:text-gray-200 font-medium">Dark Mode</span>
//                 <ThemeSwitcher />
//               </div>
//             </nav>
//           </div>
//         )}
//       </div>
//     </header>
//   );
// };

// export default ShopHeader;
"use client";
import Link from "next/link";
import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  HiOutlineSearch,
  HiOutlineShoppingCart,
  HiOutlineUser,
  HiOutlineMenuAlt2,
  HiOutlineX,
  HiOutlineHeart,
  HiOutlineBell,
  HiOutlineShoppingBag,
} from "react-icons/hi";
import { useGetCartQuery } from "@/redux/features/shop/shopApi";
import { useSelector } from "react-redux";
import ThemeSwitcher from "@/app/utils/ThemeSwitcher";

type Props = {
  setSidebarOpen?: (open: boolean) => void;
};

const ShopHeader = ({ setSidebarOpen }: Props) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useSelector((state: any) => state.auth);
  const { data: cartData } = useGetCartQuery({}, { skip: !user });

  const cartItemsCount = cartData?.cart?.length || 0;

const isActive = (path: string) => {
    if (!pathname) return false;
    if (path === "/Shop" || path === "/") return pathname === path;
    return pathname.startsWith(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    router.push(`/Shop/products?search=${encodeURIComponent(trimmed)}`);
    setIsSearchOpen(false);
  };

  const navLinks = [
    { name: "Overview", href: "/Shop" },
    { name: "Products", href: "/Shop/products" },
    { name: "Orders", href: "/Shop/orders" },
    { name: "Academy", href: "/" },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200/70 dark:border-gray-800/70">
      <div className="h-full  mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Mobile Sidebar Trigger + Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen?.(true)}
            className="md:hidden p-2 -ml-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors"
            aria-label="Open navigation menu"
          >
            <HiOutlineMenuAlt2 className="w-6 h-6" />
          </button>

          <Link href="/Shop" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <HiOutlineShoppingBag className="w-5 h-5" />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-base font-semibold tracking-tight text-gray-900 dark:text-white leading-none">
                Brightminds
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400 mt-0.5">
                Shop
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-gray-100/70 dark:bg-gray-900/70 p-1 rounded-xl border border-gray-200/50 dark:border-gray-800/60">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right: Search + Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Desktop Inline Search */}
          <form onSubmit={handleSearchSubmit} className="hidden xl:block relative w-64">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-xl bg-gray-100/80 dark:bg-gray-900/80 border border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none transition-all"
            />
          </form>

          {/* Mobile/Tablet Search Toggle */}
          <button
            onClick={() => setIsSearchOpen((prev) => !prev)}
            className="xl:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors"
            aria-label="Toggle search"
          >
            {isSearchOpen ? (
              <HiOutlineX className="w-5 h-5" />
            ) : (
              <HiOutlineSearch className="w-5 h-5" />
            )}
          </button>

          {/* Wishlist */}
          <Link
            href="/Shop/wishlist"
            className="hidden sm:flex p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/80 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
            aria-label="Wishlist"
          >
            <HiOutlineHeart className="w-5 h-5" />
          </Link>

          {/* Notifications */}
          {user && (
            <button
              className="hidden sm:flex p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors relative"
              aria-label="Notifications"
            >
              <HiOutlineBell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full ring-2 ring-white dark:ring-gray-950" />
            </button>
          )}

          {/* Cart */}
          <Link
            href="/Shop/cart"
            className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors relative"
            aria-label="Shopping cart"
          >
            <HiOutlineShoppingCart className="w-5 h-5" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-950">
                {cartItemsCount > 9 ? "9+" : cartItemsCount}
              </span>
            )}
          </Link>

          {/* Theme Switcher */}
          <div className="hidden sm:flex items-center pl-1">
            <ThemeSwitcher />
          </div>

          {/* Profile / Sign In */}
          <Link
            href={user ? "/profile" : "/login"}
            className="ml-1 flex items-center gap-2 p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors"
            aria-label={user ? "User profile" : "Sign in"}
          >
            {user ? (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                {user.name?.charAt(0).toUpperCase() || "U"}
              </div>
            ) : (
              <div className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300">
                <HiOutlineUser className="w-4 h-4" />
              </div>
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar (Mobile / Tablet) */}
      {isSearchOpen && (
        <div className="xl:hidden px-4 py-3 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-b border-gray-200/70 dark:border-gray-800/70">
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
            <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, categories..."
              autoFocus
              className="w-full pl-10 pr-20 py-2 text-sm rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
};

export default ShopHeader;