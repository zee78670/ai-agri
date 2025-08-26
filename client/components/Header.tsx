import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;


  const navigationItems = [
    { path: "/", label: "Dashboard", featured: false },
    { path: "/purchase-patterns", label: "Insights", featured: false },
    { path: "/market-trends", label: "Market Trends", featured: false },
    { path: "/ai-bot", label: "🤖 Sprout AI", featured: true },
  ];


  return (
    <header className="bg-white border-b border-[#E5E8EB] px-4 sm:px-6 lg:px-10 py-3 flex-shrink-0 sticky top-0 z-50">
      <div className="flex items-center justify-between w-full">
        {/* Left Section - Logo and Navigation */}
        <div className="flex items-center gap-4 lg:gap-8 flex-1">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <h1 className="text-[#0D1C17] text-lg sm:text-xl font-bold font-['Lexend']">
              Rhiza AI
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navigationItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-[#0D1C17] text-sm font-normal font-['Lexend'] hover:text-[#45A180] transition-colors px-2 py-1 rounded-lg ${
                  isActive(item.path) ? "font-semibold text-[#45A180]" : ""
                } ${
                  item.featured
                    ? "bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200"
                    : ""
                }`}
              >
                {item.label}
              </Link>
            ))}

          </nav>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 -m-2 ml-auto"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-[#0D1C17]" />
            ) : (
              <Menu className="w-5 h-5 text-[#0D1C17]" />
            )}
          </button>
        </div>

        {/* Right Section - Search and Profile */}
        <div className="flex items-center gap-3 sm:gap-4 lg:gap-6">

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex-shrink-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#E5F5F0] flex items-center justify-center cursor-pointer hover:bg-[#45A180] transition-colors group">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#45A180] group-hover:text-white" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="p-3 border-b">
                <p className="font-medium text-[#0D1C17] font-['Lexend']">
                  John Doe
                </p>
                <p className="text-sm text-[#45A180] font-['Lexend']">
                  admin@demo.com
                </p>
              </div>
              <DropdownMenuItem asChild>
                <Link to="/account" className="cursor-pointer">
                  <User className="w-4 h-4 mr-2" />
                  Account Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer text-red-600">
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E8EB] bg-white px-4 py-3 mt-3">

          {/* Mobile Navigation */}
          <nav className="flex flex-col space-y-1">
            {navigationItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-[#0D1C17] text-sm font-normal font-['Lexend'] hover:text-[#45A180] hover:bg-[#F7FCFA] py-3 px-2 rounded-lg transition-colors ${
                  isActive(item.path)
                    ? "font-semibold text-[#45A180] bg-[#F7FCFA]"
                    : ""
                } ${
                  item.featured
                    ? "bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200"
                    : ""
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}

          </nav>
        </div>
      )}
    </header>
  );
}
