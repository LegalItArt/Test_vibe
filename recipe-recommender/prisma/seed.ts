import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ingredients = [
  // 기본 재료들
  { name: '쌀', category: '곡류', unit: 'g', storageType: '실온', shelfLife: 365, calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: '달걀', category: '축산물', unit: '개', storageType: '냉장', shelfLife: 30, calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  { name: '우유', category: '유제품', unit: 'ml', storageType: '냉장', shelfLife: 7, calories: 42, protein: 3.4, carbs: 5, fat: 1 },
  { name: '돼지고기', category: '육류', unit: 'g', storageType: '냉장', shelfLife: 3, calories: 242, protein: 27, carbs: 0, fat: 14 },
  { name: '소고기', category: '육류', unit: 'g', storageType: '냉장', shelfLife: 3, calories: 250, protein: 26, carbs: 0, fat: 15 },
  { name: '닭고기', category: '육류', unit: 'g', storageType: '냉장', shelfLife: 2, calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: '양파', category: '채소', unit: '개', storageType: '실온', shelfLife: 14, calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1 },
  { name: '당근', category: '채소', unit: '개', storageType: '냉장', shelfLife: 21, calories: 41, protein: 0.9, carbs: 10, fat: 0.2 },
  { name: '감자', category: '채소', unit: '개', storageType: '실온', shelfLife: 30, calories: 77, protein: 2, carbs: 17, fat: 0.1 },
  { name: '대파', category: '채소', unit: '대', storageType: '냉장', shelfLife: 7, calories: 32, protein: 1.8, carbs: 7.3, fat: 0.2 },
  { name: '마늘', category: '채소', unit: '쪽', storageType: '실온', shelfLife: 21, calories: 149, protein: 6.4, carbs: 33, fat: 0.5 },
  { name: '생강', category: '채소', unit: 'g', storageType: '냉장', shelfLife: 14, calories: 80, protein: 1.8, carbs: 18, fat: 0.8 },
  { name: '김치', category: '반찬', unit: 'g', storageType: '냉장', shelfLife: 30, calories: 23, protein: 2, carbs: 4, fat: 0.6 },
  { name: '두부', category: '가공식품', unit: '모', storageType: '냉장', shelfLife: 7, calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  { name: '된장', category: '조미료', unit: '큰술', storageType: '냉장', shelfLife: 365, calories: 21, protein: 2, carbs: 2.7, fat: 0.6 },
  { name: '고추장', category: '조미료', unit: '큰술', storageType: '냉장', shelfLife: 365, calories: 40, protein: 1.5, carbs: 8, fat: 0.6 },
  { name: '간장', category: '조미료', unit: '큰술', storageType: '실온', shelfLife: 365, calories: 8, protein: 1.3, carbs: 0.8, fat: 0 },
  { name: '참기름', category: '조미료', unit: '큰술', storageType: '실온', shelfLife: 365, calories: 120, protein: 0, carbs: 0, fat: 14 },
  { name: '식용유', category: '조미료', unit: '큰술', storageType: '실온', shelfLife: 365, calories: 120, protein: 0, carbs: 0, fat: 14 },
  { name: '소금', category: '조미료', unit: '작은술', storageType: '실온', shelfLife: 1095, calories: 0, protein: 0, carbs: 0, fat: 0 },
];

const recipes = [
  {
    title: '김치볶음밥',
    description: '간단하고 맛있는 1인분 김치볶음밥',
    cookingTime: 15,
    difficulty: 2,
    servings: 1,
    category: '메인',
    cuisine: '한식',
    instructions: `1. 팬에 식용유를 두르고 가열합니다.
2. 김치를 넣고 볶아 신맛을 날려줍니다.
3. 밥을 넣고 김치와 잘 섞어가며 볶습니다.
4. 간장, 참기름으로 간을 맞춥니다.
5. 달걀을 올려 완성합니다.`,
    tips: '김치는 조금 신 것이 볶음밥에 더 맛있어요!',
    calories: 450,
    protein: 18,
    carbs: 65,
    fat: 12,
    tags: '["간단", "한식", "볶음밥"]',
    ingredients: [
      { name: '쌀', amount: 200, unit: 'g' },
      { name: '김치', amount: 100, unit: 'g' },
      { name: '달걀', amount: 1, unit: '개' },
      { name: '식용油', amount: 1, unit: '큰술' },
      { name: '간장', amount: 1, unit: '큰술' },
      { name: '참기름', amount: 0.5, unit: '큰술' },
    ]
  },
  {
    title: '된장찌개',
    description: '구수한 된장찌개 1인분',
    cookingTime: 25,
    difficulty: 2,
    servings: 1,
    category: '국/찌개',
    cuisine: '한식',
    instructions: `1. 물에 된장을 풀어줍니다.
2. 양파, 대파를 적당한 크기로 썰어줍니다.
3. 냄비에 된장물을 끓이다가 양파를 넣습니다.
4. 두부를 넣고 5분 정도 더 끓입니다.
5. 대파를 넣고 마무리합니다.`,
    tips: '된장은 체에 걸러서 넣으면 더 깔끔해요!',
    calories: 180,
    protein: 12,
    carbs: 15,
    fat: 8,
    tags: '["국물", "한식", "구수한"]',
    ingredients: [
      { name: '된장', amount: 2, unit: '큰술' },
      { name: '두부', amount: 0.5, unit: '모' },
      { name: '양파', amount: 0.5, unit: '개' },
      { name: '대파', amount: 1, unit: '대' },
    ]
  },
  {
    title: '계란말이',
    description: '부드러운 계란말이',
    cookingTime: 10,
    difficulty: 1,
    servings: 1,
    category: '반찬',
    cuisine: '한식',
    instructions: `1. 달걀 3개를 볼에 풀어줍니다.
2. 소금 조금 넣고 잘 섞어줍니다.
3. 팬에 기름을 두르고 달걀물을 1/3만 부어줍니다.
4. 익으면 앞쪽으로 말아줍니다.
5. 나머지 달걀물을 2번 나누어 부어가며 말아줍니다.`,
    tips: '약한 불에서 천천히 익혀야 부드러워요!',
    calories: 240,
    protein: 18,
    carbs: 2,
    fat: 18,
    tags: '["간단", "단백질", "반찬"]',
    ingredients: [
      { name: '달걀', amount: 3, unit: '개' },
      { name: '식용油', amount: 1, unit: '큰술' },
      { name: '소금', amount: 0.5, unit: '작은술' },
    ]
  },
  {
    title: '불고기',
    description: '달콤한 소불고기',
    cookingTime: 30,
    difficulty: 3,
    servings: 1,
    category: '메인',
    cuisine: '한식',
    instructions: `1. 소고기를 얇게 썰어줍니다.
2. 간장, 설탕, 마늘, 생강으로 양념장을 만듭니다.
3. 고기에 양념을 재워둡니다.
4. 양파를 슬라이스합니다.
5. 팬에 양념한 고기와 양파를 함께 볶습니다.`,
    tips: '고기는 냉동실에서 30분 정도 두면 얇게 썰기 쉬워요!',
    calories: 320,
    protein: 28,
    carbs: 12,
    fat: 18,
    tags: '["고기", "달콤한", "메인"]',
    ingredients: [
      { name: '소고기', amount: 200, unit: 'g' },
      { name: '양파', amount: 1, unit: '개' },
      { name: '간장', amount: 2, unit: '큰술' },
      { name: '마늘', amount: 3, unit: '쪽' },
      { name: '생강', amount: 5, unit: 'g' },
    ]
  },
  {
    title: '김치찜',
    description: '구수한 김치찜',
    cookingTime: 40,
    difficulty: 2,
    servings: 1,
    category: '반찬',
    cuisine: '한식',
    instructions: `1. 김치를 적당한 크기로 썰어줍니다.
2. 돼지고기를 한입 크기로 자릅니다.
3. 냄비에 돼지고기를 볶습니다.
4. 김치를 넣고 함께 볶습니다.
5. 물을 넣고 30분 정도 끓입니다.`,
    tips: '신김치를 사용하면 더 맛있어요!',
    calories: 280,
    protein: 22,
    carbs: 8,
    fat: 18,
    tags: '["김치", "찜", "한식"]',
    ingredients: [
      { name: '김치', amount: 200, unit: 'g' },
      { name: '돼지고기', amount: 150, unit: 'g' },
      { name: '마늘', amount: 2, unit: '쪽' },
      { name: '대파', amount: 1, unit: '대' },
    ]
  },
  {
    title: '팔보채',
    description: '중식 볶음 요리',
    cookingTime: 35,
    difficulty: 4,
    servings: 1,
    category: '메인',
    cuisine: '중식',
    instructions: `1. 돼지고기, 새우, 오징어를 준비합니다.
2. 각종 채소를 채 썰어 준비합니다.
3. 팬에 기름을 두르고 고기부터 볶습니다.
4. 채소를 넣고 볶습니다.
5. 간장 베이스 소스로 간을 맞춥니다.`,
    tips: '센 불에서 빠르게 볶는 것이 포인트!',
    calories: 380,
    protein: 25,
    carbs: 20,
    fat: 22,
    tags: '["중식", "볶음", "해산물"]',
    ingredients: [
      { name: '돼지고기', amount: 100, unit: 'g' },
      { name: '양파', amount: 0.5, unit: '개' },
      { name: '당근', amount: 0.5, unit: '개' },
      { name: '간장', amount: 2, unit: '큰술' },
      { name: '마늘', amount: 2, unit: '쪽' },
    ]
  },
  {
    title: '미역국',
    description: '든든한 미역국',
    cookingTime: 20,
    difficulty: 1,
    servings: 1,
    category: '국/찌개',
    cuisine: '한식',
    instructions: `1. 미역을 불려서 적당한 크기로 자릅니다.
2. 냄비에 참기름을 두르고 미역을 볶습니다.
3. 물을 넣고 끓입니다.
4. 소금으로 간을 맞춥니다.
5. 15분 정도 더 끓여 완성합니다.`,
    tips: '미역은 찬물에 충분히 불려주세요!',
    calories: 120,
    protein: 4,
    carbs: 8,
    fat: 6,
    tags: '["국물", "해조류", "건강한"]',
    ingredients: [
      { name: '참기름', amount: 1, unit: '큰술' },
      { name: '소금', amount: 1, unit: '작은술' },
      { name: '마늘', amount: 1, unit: '쪽' },
    ]
  }
];

async function main() {
  console.log('Starting database seed...');

  // 기존 데이터 삭제 (개발용)
  await prisma.recipeIngredient.deleteMany();
  await prisma.fridgeItem.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.ingredient.deleteMany();

  // 재료 추가
  console.log('Seeding ingredients...');
  const createdIngredients = await Promise.all(
    ingredients.map(ingredient => 
      prisma.ingredient.create({
        data: ingredient
      })
    )
  );

  console.log(`Created ${createdIngredients.length} ingredients`);

  // 레시피 추가
  console.log('Seeding recipes...');
  for (const recipe of recipes) {
    const { ingredients: recipeIngredients, ...recipeData } = recipe;
    
    const createdRecipe = await prisma.recipe.create({
      data: recipeData
    });

    // 레시피 재료 연결
    for (const ri of recipeIngredients) {
      const ingredient = createdIngredients.find(ing => ing.name === ri.name);
      if (ingredient) {
        await prisma.recipeIngredient.create({
          data: {
            recipeId: createdRecipe.id,
            ingredientId: ingredient.id,
            amount: ri.amount,
            unit: ri.unit,
          }
        });
      }
    }
  }

  console.log(`Created ${recipes.length} recipes with ingredients`);

  // 추가 레시피들 (간단한 버전)
  const additionalRecipes = [
    {
      title: '라면',
      description: '간단한 라면 끓이기',
      cookingTime: 5,
      difficulty: 1,
      servings: 1,
      category: '메인',
      cuisine: '한식',
      instructions: '1. 물을 끓입니다. 2. 라면과 스프를 넣습니다. 3. 3분 끓여 완성합니다.',
      calories: 500,
      protein: 10,
      carbs: 80,
      fat: 16,
      tags: '["간단", "빠른", "라면"]'
    },
    {
      title: '토스트',
      description: '간단한 식빵 토스트',
      cookingTime: 5,
      difficulty: 1,
      servings: 1,
      category: '간식',
      cuisine: '양식',
      instructions: '1. 식빵을 토스터에 굽습니다. 2. 버터를 발라 완성합니다.',
      calories: 280,
      protein: 8,
      carbs: 35,
      fat: 12,
      tags: '["간단", "아침식사", "토스트"]'
    },
    {
      title: '볶음우동',
      description: '매콤한 볶음우동',
      cookingTime: 15,
      difficulty: 2,
      servings: 1,
      category: '메인',
      cuisine: '한식',
      instructions: '1. 우동면을 삶습니다. 2. 야채와 함께 볶습니다. 3. 소스로 간을 맞춥니다.',
      calories: 420,
      protein: 12,
      carbs: 70,
      fat: 10,
      tags: '["매운맛", "면", "볶음"]'
    }
  ];

  for (const recipe of additionalRecipes) {
    await prisma.recipe.create({
      data: recipe
    });
  }

  console.log(`Created ${additionalRecipes.length} additional recipes`);
  console.log('Database seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });