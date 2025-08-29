import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Minimal seed: a demo user and a few ingredients
  const userId = '11111111-1111-1111-1111-111111111111'

  await prisma.userProfile.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      email: 'demo@example.com',
      displayName: 'Demo User',
    },
  })

  const ingredients = [
    { name: '닭가슴살', category: '육류', defaultUnit: 'g' },
    { name: '양파', category: '채소', defaultUnit: '개' },
    { name: '당근', category: '채소', defaultUnit: '개' },
    { name: '간장', category: '양념', defaultUnit: 'ml' },
  ]

  for (const ing of ingredients) {
    await prisma.ingredient.upsert({
      where: { name: ing.name },
      update: {},
      create: ing,
    })
  }

  // Minimal recipe example
  const chicken = await prisma.ingredient.findUnique({ where: { name: '닭가슴살' } })
  const onion = await prisma.ingredient.findUnique({ where: { name: '양파' } })
  const soy = await prisma.ingredient.findUnique({ where: { name: '간장' } })

  if (chicken && onion && soy) {
    const recipe = await prisma.recipe.upsert({
      where: { id: 1 },
      update: {},
      create: {
        title: '닭가슴살 야채볶음',
        cuisine: '한식',
        difficulty: 'easy',
        cookTimeMin: 20,
        calories: 480,
        instructions: [
          { step: 1, text: '재료 손질' },
          { step: 2, text: '볶기' },
        ],
        ingredients: {
          create: [
            { ingredientId: chicken.id, amount: 200, unit: 'g' },
            { ingredientId: onion.id, amount: 0.5, unit: '개' },
            { ingredientId: soy.id, amount: 20, unit: 'ml', optional: true },
          ],
        },
      },
      include: { ingredients: true },
    })
    console.log('Seeded recipe:', recipe.title)
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
