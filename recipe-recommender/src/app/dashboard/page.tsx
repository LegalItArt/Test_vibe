"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Calendar, Clock, Users, ChefHat, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";

// 임시 데이터 - 실제로는 API에서 가져올 예정
const mockWeeklyRecipes = [
  {
    id: "1",
    day: "월요일",
    title: "김치볶음밥",
    cookingTime: 15,
    difficulty: 2,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: true,
  },
  {
    id: "2",
    day: "화요일",
    title: "된장찌개",
    cookingTime: 25,
    difficulty: 2,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: false,
  },
  {
    id: "3",
    day: "수요일",
    title: "계란말이",
    cookingTime: 10,
    difficulty: 1,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: true,
  },
  {
    id: "4",
    day: "목요일",
    title: "불고기",
    cookingTime: 30,
    difficulty: 3,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: false,
  },
  {
    id: "5",
    day: "금요일",
    title: "김치찜",
    cookingTime: 40,
    difficulty: 2,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: true,
  },
  {
    id: "6",
    day: "토요일",
    title: "팔보채",
    cookingTime: 35,
    difficulty: 4,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: false,
  },
  {
    id: "7",
    day: "일요일",
    title: "미역국",
    cookingTime: 20,
    difficulty: 1,
    imageUrl: "/api/placeholder/300/200",
    hasIngredients: true,
  },
];

const mockExpiringIngredients = [
  { name: "우유", expiryDays: 2 },
  { name: "달걀", expiryDays: 3 },
  { name: "상추", expiryDays: 1 },
];

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentWeek, setCurrentWeek] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    // 현재 주 설정
    const now = new Date();
    const monday = new Date(now.setDate(now.getDate() - now.getDay() + 1));
    const sunday = new Date(new Date(monday).setDate(monday.getDate() + 6));
    
    setCurrentWeek(
      `${monday.getMonth() + 1}/${monday.getDate()} - ${sunday.getMonth() + 1}/${sunday.getDate()}`
    );
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            안녕하세요, {session.user.name}님! 👋
          </h1>
          <p className="text-gray-600 mt-1">
            이번 주({currentWeek}) 레시피를 확인해보세요
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link
            href="/recipes/generate"
            className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <ChefHat className="w-4 h-4 mr-2" />
            새 레시피 생성
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="이번 주 레시피"
          value="7"
          subtitle="개 추천됨"
          icon={<Calendar className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="보유 재료"
          value="12"
          subtitle="개 냉장고 안"
          icon={<CheckCircle className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="유통기한 임박"
          value="3"
          subtitle="개 주의 필요"
          icon={<AlertTriangle className="w-5 h-5" />}
          color="orange"
        />
        <StatCard
          title="장보기 항목"
          value="5"
          subtitle="개 필요"
          icon={<ChefHat className="w-5 h-5" />}
          color="purple"
        />
      </div>

      {/* Expiring Ingredients Alert */}
      {mockExpiringIngredients.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 mr-3" />
            <div className="flex-1">
              <h3 className="text-orange-800 font-medium">유통기한 임박 재료</h3>
              <div className="mt-2 text-sm text-orange-700">
                {mockExpiringIngredients.map((ingredient, index) => (
                  <span key={ingredient.name}>
                    {ingredient.name} ({ingredient.expiryDays}일 남음)
                    {index < mockExpiringIngredients.length - 1 && ", "}
                  </span>
                ))}
              </div>
              <Link
                href="/fridge"
                className="inline-block mt-2 text-sm text-orange-600 hover:text-orange-800 underline"
              >
                냉장고에서 확인하기 →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Recipes */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">이번 주 레시피</h2>
          <Link
            href="/recipes"
            className="text-green-600 hover:text-green-700 text-sm font-medium"
          >
            전체 보기 →
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {mockWeeklyRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <QuickActionCard
          title="냉장고 관리"
          description="재료 현황을 업데이트하고 유통기한을 확인하세요"
          href="/fridge"
          buttonText="관리하기"
        />
        <QuickActionCard
          title="장보기 리스트"
          description="이번 주 레시피에 필요한 재료를 확인하세요"
          href="/shopping"
          buttonText="확인하기"
        />
        <QuickActionCard
          title="AI 챗봇"
          description="요리 중 궁금한 점을 AI에게 물어보세요"
          href="/chat"
          buttonText="질문하기"
        />
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color 
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: "green" | "blue" | "orange" | "purple";
}) {
  const colorClasses = {
    green: "bg-green-50 text-green-600 border-green-200",
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    orange: "bg-orange-50 text-orange-600 border-orange-200",
    purple: "bg-purple-50 text-purple-600 border-purple-200",
  };

  return (
    <div className={`p-6 rounded-lg border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
        <div className="opacity-80">{icon}</div>
      </div>
    </div>
  );
}

function RecipeCard({ recipe }: { recipe: typeof mockWeeklyRecipes[0] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-video bg-gray-200 relative">
        <div className="absolute top-2 left-2 bg-white px-2 py-1 rounded text-xs font-medium text-gray-700">
          {recipe.day}
        </div>
        {!recipe.hasIngredients && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-medium">
            재료 부족
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-gray-900 mb-2">{recipe.title}</h3>
        <div className="flex items-center text-sm text-gray-500 space-x-4">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {recipe.cookingTime}분
          </div>
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1" />
            난이도 {recipe.difficulty}
          </div>
        </div>
        <Link
          href={`/recipes/${recipe.id}`}
          className="inline-block w-full mt-3 text-center bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded transition-colors"
        >
          레시피 보기
        </Link>
      </div>
    </div>
  );
}

function QuickActionCard({ 
  title, 
  description, 
  href, 
  buttonText 
}: {
  title: string;
  description: string;
  href: string;
  buttonText: string;
}) {
  return (
    <div className="bg-white p-6 rounded-lg border">
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm mb-4">{description}</p>
      <Link
        href={href}
        className="inline-block w-full text-center bg-green-600 hover:bg-green-700 text-white py-2 rounded transition-colors"
      >
        {buttonText}
      </Link>
    </div>
  );
}