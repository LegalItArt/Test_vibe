import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const fridgeItems = await prisma.fridgeItem.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        ingredient: true,
      },
      orderBy: {
        expiryDate: "asc",
      },
    });

    return NextResponse.json(fridgeItems);
  } catch (error) {
    console.error("Error fetching fridge items:", error);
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

    const body = await request.json();
    const { ingredientName, category, unit, amount, location, expiryDate, memo } = body;

    // 재료가 이미 존재하는지 확인
    let ingredient = await prisma.ingredient.findUnique({
      where: { name: ingredientName },
    });

    // 재료가 없으면 새로 생성
    if (!ingredient) {
      ingredient = await prisma.ingredient.create({
        data: {
          name: ingredientName,
          category,
          unit,
          storageType: location === "냉동실" ? "냉동" : location === "냉장실" ? "냉장" : "실온",
          shelfLife: 7, // 기본값
        },
      });
    }

    const fridgeItem = await prisma.fridgeItem.create({
      data: {
        userId: session.user.id,
        ingredientId: ingredient.id,
        amount: parseFloat(amount),
        unit,
        location,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        memo,
      },
      include: {
        ingredient: true,
      },
    });

    return NextResponse.json(fridgeItem, { status: 201 });
  } catch (error) {
    console.error("Error creating fridge item:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}