"use client";

import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { Menu, X, ChefHat, User, LogOut, Settings } from "lucide-react";
import Link from "next/link";

export default function Header() {
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b">
      <nav className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <ChefHat className="h-8 w-8 text-green-600" />
            <span className="text-xl font-bold text-gray-900">
              레시피 추천
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  대시보드
                </Link>
                <Link
                  href="/fridge"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  냉장고 관리
                </Link>
                <Link
                  href="/recipes"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  레시피
                </Link>
                <Link
                  href="/shopping"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  장보기
                </Link>
                <Link
                  href="/chat"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  AI 챗봇
                </Link>
                
                {/* User Menu */}
                <div className="relative group">
                  <button className="flex items-center space-x-2 text-gray-700 hover:text-green-600">
                    {session.user.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || "사용자"}
                        className="w-8 h-8 rounded-full"
                      />
                    ) : (
                      <User className="w-8 h-8" />
                    )}
                    <span>{session.user.name}</span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <Link
                      href="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      설정
                    </Link>
                    <button
                      onClick={() => signOut()}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      로그아웃
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <button
                onClick={() => signIn()}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
              >
                로그인
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            {session ? (
              <div className="space-y-2">
                <Link
                  href="/dashboard"
                  className="block py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  대시보드
                </Link>
                <Link
                  href="/fridge"
                  className="block py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  냉장고 관리
                </Link>
                <Link
                  href="/recipes"
                  className="block py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  레시피
                </Link>
                <Link
                  href="/shopping"
                  className="block py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  장보기
                </Link>
                <Link
                  href="/chat"
                  className="block py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  AI 챗봇
                </Link>
                <div className="border-t pt-2 mt-2">
                  <Link
                    href="/profile"
                    className="block py-2 text-gray-700 hover:text-green-600"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    설정
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full text-left py-2 text-gray-700 hover:text-green-600"
                  >
                    로그아웃
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  signIn();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
              >
                로그인
              </button>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}