"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { ChefHat, Calendar, ShoppingCart, Bot, RefrigeratorIcon, Star } from "lucide-react";

export default function Home() {
  const { data: session } = useSession();

  if (session) {
    return <DashboardHome />;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="text-center py-20">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            혼밥 고민 없는 세상
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            1인 가구를 위한 스마트한 주간 레시피 추천 서비스
          </p>
          <p className="text-lg text-gray-500 mb-10">
            매주 월요일, 당신의 냉장고와 취향에 맞는 레시피와 장보기 리스트를 자동으로 제안합니다
          </p>
          <Link
            href="/api/auth/signin"
            className="inline-flex items-center bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition-colors"
          >
            <ChefHat className="w-6 h-6 mr-2" />
            시작하기
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-16">
            주요 기능
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Calendar className="w-8 h-8 text-green-600" />}
              title="주간 레시피 추천"
              description="매주 월요일, 개인 맞춤 레시피를 자동으로 추천받으세요"
            />
            <FeatureCard
              icon={<RefrigeratorIcon className="w-8 h-8 text-green-600" />}
              title="냉장고 관리"
              description="재료의 재고와 유통기한을 체계적으로 관리하세요"
            />
            <FeatureCard
              icon={<ShoppingCart className="w-8 h-8 text-green-600" />}
              title="장보기 리스트"
              description="추천 레시피에 필요한 재료만 자동으로 리스트업"
            />
            <FeatureCard
              icon={<Bot className="w-8 h-8 text-green-600" />}
              title="AI 챗봇"
              description="요리 중 궁금한 점을 AI에게 실시간으로 질문하세요"
            />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-16">
            이런 분들께 추천합니다
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <BenefitCard
              title="바쁜 직장인"
              description="매일 '뭘 먹을까' 고민하기 지친 분들"
            />
            <BenefitCard
              title="1인 가구"
              description="혼자 살면서 음식물 쓰레기가 많이 나오는 분들"
            />
            <BenefitCard
              title="건강 관심러"
              description="외식보다 건강한 집밥을 원하는 분들"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-green-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            지금 시작해보세요!
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            무료로 가입하고 첫 주간 레시피를 받아보세요
          </p>
          <Link
            href="/api/auth/signin"
            className="inline-flex items-center bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition-colors"
          >
            <Star className="w-6 h-6 mr-2" />
            무료로 시작하기
          </Link>
        </div>
      </section>
    </div>
  );
}

function DashboardHome() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          안녕하세요! 👋
        </h1>
        <p className="text-gray-600">
          이번 주 레시피와 냉장고 상태를 확인해보세요
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <QuickActionCard
          href="/dashboard"
          title="이번 주 레시피"
          description="7일치 추천 레시피 보기"
          icon={<Calendar className="w-6 h-6" />}
        />
        <QuickActionCard
          href="/fridge"
          title="냉장고 관리"
          description="재료 현황 업데이트"
          icon={<RefrigeratorIcon className="w-6 h-6" />}
        />
        <QuickActionCard
          href="/shopping"
          title="장보기 리스트"
          description="필요한 재료 확인"
          icon={<ShoppingCart className="w-6 h-6" />}
        />
        <QuickActionCard
          href="/chat"
          title="AI 챗봇"
          description="요리 관련 질문하기"
          icon={<Bot className="w-6 h-6" />}
        />
      </div>

      {/* Weekly Overview */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          이번 주 개요
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-1">7</div>
            <div className="text-sm text-gray-600">추천 레시피</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 mb-1">12</div>
            <div className="text-sm text-gray-600">냉장고 재료</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600 mb-1">5</div>
            <div className="text-sm text-gray-600">장보기 항목</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center p-6 rounded-lg bg-gray-50">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function BenefitCard({ title, description }: {
  title: string;
  description: string;
}) {
  return (
    <div className="p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function QuickActionCard({ href, title, description, icon }: {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block p-6 bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow"
    >
      <div className="flex items-center mb-3">
        <div className="text-green-600 mr-3">{icon}</div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      <p className="text-sm text-gray-600">{description}</p>
    </Link>
  );
}