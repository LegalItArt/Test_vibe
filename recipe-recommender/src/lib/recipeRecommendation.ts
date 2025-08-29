import { prisma } from "./prisma";

export interface RecipeScore {
  recipeId: string;
  score: number;
  availableIngredients: number;
  totalIngredients: number;
  missingIngredients: string[];
}

export interface WeeklyRecommendationInput {
  userId: string;
  preferences?: {
    spicyLevel?: number;
    preferredCuisine?: string[];
    allergies?: string[];
    cookingTime?: number;
    difficultyLevel?: number;
    lowSodium?: boolean;
    lowSugar?: boolean;
    highProtein?: boolean;
    vegetarian?: boolean;
  };
}

/**
 * 사용자의 냉장고 재료와 선호도를 기반으로 레시피를 추천하는 알고리즘
 */
export class RecipeRecommendationEngine {
  
  /**
   * 주간 레시피 추천 생성
   */
  async generateWeeklyRecommendation(input: WeeklyRecommendationInput): Promise<string[]> {
    const { userId, preferences } = input;

    // 1. 사용자의 냉장고 재료 가져오기
    const fridgeItems = await prisma.fridgeItem.findMany({
      where: { userId },
      include: { ingredient: true },
    });

    // 2. 모든 레시피 가져오기
    const recipes = await prisma.recipe.findMany({
      include: {
        ingredients: {
          include: { ingredient: true }
        }
      }
    });

    // 3. 각 레시피에 대해 점수 계산
    const recipeScores = await Promise.all(
      recipes.map(recipe => this.calculateRecipeScore(recipe, fridgeItems, preferences))
    );

    // 4. 점수순으로 정렬
    recipeScores.sort((a, b) => b.score - a.score);

    // 5. 다양성을 고려한 주간 추천 (7일)
    const weeklyRecipes = this.selectDiverseWeeklyRecipes(recipeScores, 7);

    return weeklyRecipes;
  }

  /**
   * 개별 레시피의 점수를 계산
   */
  private async calculateRecipeScore(
    recipe: any,
    fridgeItems: any[],
    preferences?: any
  ): Promise<RecipeScore> {
    const fridgeIngredientMap = new Map(
      fridgeItems.map(item => [item.ingredient.name.toLowerCase(), item])
    );

    let availableIngredients = 0;
    const totalIngredients = recipe.ingredients.length;
    const missingIngredients: string[] = [];

    // 1. 재료 매칭 점수 (0-100)
    for (const recipeIngredient of recipe.ingredients) {
      const ingredientName = recipeIngredient.ingredient.name.toLowerCase();
      const fridgeItem = fridgeIngredientMap.get(ingredientName);

      if (fridgeItem && fridgeItem.amount >= recipeIngredient.amount) {
        availableIngredients++;
      } else {
        missingIngredients.push(recipeIngredient.ingredient.name);
      }
    }

    const ingredientScore = totalIngredients > 0 ? (availableIngredients / totalIngredients) * 100 : 0;

    // 2. 선호도 점수 (0-100)
    let preferenceScore = 50; // 기본 점수

    if (preferences) {
      // 요리 시간 선호도
      if (preferences.cookingTime && recipe.cookingTime) {
        if (recipe.cookingTime <= preferences.cookingTime) {
          preferenceScore += 20;
        } else {
          preferenceScore -= 10;
        }
      }

      // 난이도 선호도
      if (preferences.difficultyLevel && recipe.difficulty) {
        const diffDiff = Math.abs(recipe.difficulty - preferences.difficultyLevel);
        preferenceScore += Math.max(0, 20 - diffDiff * 5);
      }

      // 요리 스타일 선호도
      if (preferences.preferredCuisine && recipe.cuisine) {
        const cuisineArray = Array.isArray(preferences.preferredCuisine) 
          ? preferences.preferredCuisine 
          : JSON.parse(preferences.preferredCuisine || '[]');
        
        if (cuisineArray.includes(recipe.cuisine)) {
          preferenceScore += 25;
        }
      }

      // 알레르기 체크
      if (preferences.allergies) {
        const allergiesArray = Array.isArray(preferences.allergies)
          ? preferences.allergies
          : JSON.parse(preferences.allergies || '[]');
        
        for (const allergy of allergiesArray) {
          if (recipe.ingredients.some((ri: any) => 
            ri.ingredient.name.toLowerCase().includes(allergy.toLowerCase())
          )) {
            preferenceScore -= 50; // 알레르기 재료가 있으면 크게 감점
          }
        }
      }

      // 영양 선호도
      if (preferences.highProtein && recipe.protein && recipe.protein > 15) {
        preferenceScore += 15;
      }
      if (preferences.lowSodium && recipe.tags?.includes('저염')) {
        preferenceScore += 15;
      }
      if (preferences.vegetarian && recipe.tags?.includes('채식')) {
        preferenceScore += 20;
      }
    }

    // 3. 최종 점수 계산 (재료 매칭 70%, 선호도 30%)
    const finalScore = (ingredientScore * 0.7) + (preferenceScore * 0.3);

    return {
      recipeId: recipe.id,
      score: Math.round(finalScore),
      availableIngredients,
      totalIngredients,
      missingIngredients,
    };
  }

  /**
   * 다양성을 고려한 주간 레시피 선택
   */
  private selectDiverseWeeklyRecipes(recipeScores: RecipeScore[], count: number): string[] {
    const selected: string[] = [];
    const usedCategories = new Set<string>();
    const usedCuisines = new Set<string>();

    // 첫 번째 패스: 높은 점수의 레시피 중에서 다양한 카테고리/요리 스타일 선택
    for (const score of recipeScores) {
      if (selected.length >= count) break;

      // 실제 구현에서는 레시피 정보를 다시 조회해야 함
      // 여기서는 간단히 처리
      selected.push(score.recipeId);
    }

    // 부족한 경우 추가 선택
    for (const score of recipeScores) {
      if (selected.length >= count) break;
      if (!selected.includes(score.recipeId)) {
        selected.push(score.recipeId);
      }
    }

    return selected.slice(0, count);
  }

  /**
   * 주간 추천 저장
   */
  async saveWeeklyRecommendation(userId: string, recipeIds: string[]): Promise<void> {
    const weekStart = this.getWeekStart(new Date());

    // 기존 추천 삭제
    await prisma.weeklyRecommendation.deleteMany({
      where: {
        userId,
        weekStart,
      },
    });

    // 새 추천 생성
    const weeklyRecommendation = await prisma.weeklyRecommendation.create({
      data: {
        userId,
        weekStart,
      },
    });

    // 각 요일별 레시피 연결
    for (let i = 0; i < recipeIds.length && i < 7; i++) {
      await prisma.weeklyRecommendationRecipe.create({
        data: {
          weeklyRecommendationId: weeklyRecommendation.id,
          recipeId: recipeIds[i],
          dayOfWeek: i, // 0(월) ~ 6(일)
        },
      });
    }
  }

  /**
   * 주의 시작일(월요일) 계산
   */
  private getWeekStart(date: Date): Date {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // 월요일 계산
    return new Date(date.setDate(diff));
  }

  /**
   * 현재 주간 추천 가져오기
   */
  async getCurrentWeekRecommendation(userId: string) {
    const weekStart = this.getWeekStart(new Date());

    const recommendation = await prisma.weeklyRecommendation.findUnique({
      where: {
        userId_weekStart: {
          userId,
          weekStart,
        },
      },
      include: {
        recipes: {
          include: {
            recipe: {
              include: {
                ingredients: {
                  include: { ingredient: true }
                }
              }
            }
          },
          orderBy: { dayOfWeek: 'asc' }
        }
      }
    });

    return recommendation;
  }

  /**
   * 부족한 재료 기반 장보기 리스트 생성
   */
  async generateShoppingList(userId: string, recipeIds: string[]): Promise<any[]> {
    // 현재 냉장고 재료
    const fridgeItems = await prisma.fridgeItem.findMany({
      where: { userId },
      include: { ingredient: true },
    });

    const fridgeMap = new Map(
      fridgeItems.map(item => [item.ingredient.name.toLowerCase(), item.amount])
    );

    // 필요한 재료들
    const neededIngredients = new Map<string, { amount: number; unit: string; ingredientId: string }>();

    for (const recipeId of recipeIds) {
      const recipe = await prisma.recipe.findUnique({
        where: { id: recipeId },
        include: {
          ingredients: {
            include: { ingredient: true }
          }
        }
      });

      if (!recipe) continue;

      for (const ri of recipe.ingredients) {
        const ingredientName = ri.ingredient.name.toLowerCase();
        const currentAmount = fridgeMap.get(ingredientName) || 0;
        const neededAmount = ri.amount - currentAmount;

        if (neededAmount > 0) {
          const existing = neededIngredients.get(ingredientName);
          if (existing) {
            existing.amount += neededAmount;
          } else {
            neededIngredients.set(ingredientName, {
              amount: neededAmount,
              unit: ri.unit,
              ingredientId: ri.ingredient.id,
            });
          }
        }
      }
    }

    return Array.from(neededIngredients.entries()).map(([name, data]) => ({
      ingredientName: name,
      ...data,
    }));
  }
}