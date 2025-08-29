import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { RecipeRecommendationEngine } from "@/lib/recipeRecommendation";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const engine = new RecipeRecommendationEngine();
    const recommendation = await engine.getCurrentWeekRecommendation(session.user.id);

    return NextResponse.json(recommendation);
  } catch (error) {
    console.error("Error fetching weekly recommendation:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 사용자 선호도 가져오기
    const userPreferences = await prisma.userPreferences.findUnique({
      where: { userId: session.user.id },
    });

    const preferences = userPreferences ? {
      spicyLevel: userPreferences.spicyLevel,
      preferredCuisine: userPreferences.preferredCuisine ? JSON.parse(userPreferences.preferredCuisine) : [],
      allergies: userPreferences.allergies ? JSON.parse(userPreferences.allergies) : [],
      cookingTime: userPreferences.cookingTime,
      difficultyLevel: userPreferences.difficultyLevel,
      lowSodium: userPreferences.lowSodium,
      lowSugar: userPreferences.lowSugar,
      highProtein: userPreferences.highProtein,
      vegetarian: userPreferences.vegetarian,
    } : undefined;

    const engine = new RecipeRecommendationEngine();
    
    // 주간 레시피 추천 생성
    const recommendedRecipeIds = await engine.generateWeeklyRecommendation({
      userId: session.user.id,
      preferences,
    });

    // 추천 결과 저장
    await engine.saveWeeklyRecommendation(session.user.id, recommendedRecipeIds);

    // 저장된 추천 가져오기
    const savedRecommendation = await engine.getCurrentWeekRecommendation(session.user.id);

    return NextResponse.json(savedRecommendation, { status: 201 });
  } catch (error) {
    console.error("Error generating weekly recommendation:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}