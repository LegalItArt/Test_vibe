import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// OpenAI API 사용을 위한 타입 정의
interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, history } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // OpenAI API 키 확인
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your-openai-api-key") {
      // OpenAI API가 설정되지 않은 경우 목업 응답 반환
      const mockResponse = generateMockResponse(message);
      return NextResponse.json({ response: mockResponse });
    }

    // 사용자의 냉장고 재료 정보 가져오기
    const fridgeItems = await prisma.fridgeItem.findMany({
      where: { userId: session.user.id },
      include: { ingredient: true },
      take: 20, // 최대 20개 재료만
    });

    // 사용자 선호도 가져오기
    const userPreferences = await prisma.userPreferences.findUnique({
      where: { userId: session.user.id },
    });

    // 시스템 프롬프트 구성
    const systemPrompt = buildSystemPrompt(fridgeItems, userPreferences);

    // 대화 히스토리 구성
    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...formatHistory(history),
      { role: "user", content: message }
    ];

    // OpenAI API 호출
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages,
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.status}`);
    }

    const openaiData = await openaiResponse.json();
    const response = openaiData.choices[0]?.message?.content || "죄송합니다. 응답을 생성할 수 없습니다.";

    return NextResponse.json({ response });

  } catch (error) {
    console.error("Error in chat API:", error);
    
    // 에러 발생 시 목업 응답 반환
    const { message } = await request.json();
    const mockResponse = generateMockResponse(message);
    
    return NextResponse.json({ response: mockResponse });
  }
}

function buildSystemPrompt(fridgeItems: any[], userPreferences: any): string {
  let prompt = `당신은 1인 가구를 위한 전문 요리 도우미 AI입니다. 한국어로 친근하고 도움이 되는 답변을 제공해주세요.

주요 역할:
- 레시피 추천 및 요리 방법 안내
- 재료 활용법 및 대체재 제안
- 요리 팁과 조리 과정 설명
- 영양 정보 및 보관 방법 안내
- 1인분 기준으로 간단하고 실용적인 조리법 제공

답변 스타일:
- 친근하고 격려하는 톤
- 단계별로 쉽게 설명
- 실용적이고 구체적인 팁 제공
- 이모지 적절히 사용 (과도하지 않게)`;

  // 냉장고 재료 정보 추가
  if (fridgeItems.length > 0) {
    prompt += `\n\n현재 사용자의 냉장고 재료:`;
    fridgeItems.forEach(item => {
      prompt += `\n- ${item.ingredient.name}: ${item.amount}${item.unit} (${item.location})`;
    });
  }

  // 사용자 선호도 정보 추가
  if (userPreferences) {
    prompt += `\n\n사용자 선호도:`;
    
    if (userPreferences.preferredCuisine) {
      const cuisines = JSON.parse(userPreferences.preferredCuisine);
      prompt += `\n- 선호 요리: ${cuisines.join(", ")}`;
    }
    
    if (userPreferences.allergies) {
      const allergies = JSON.parse(userPreferences.allergies);
      prompt += `\n- 알레르기: ${allergies.join(", ")}`;
    }
    
    prompt += `\n- 매운맛 정도: ${userPreferences.spicyLevel}/5`;
    prompt += `\n- 최대 조리시간: ${userPreferences.cookingTime}분`;
    prompt += `\n- 선호 난이도: ${userPreferences.difficultyLevel}/5`;
    
    if (userPreferences.vegetarian) prompt += `\n- 채식주의자`;
    if (userPreferences.lowSodium) prompt += `\n- 저염식 선호`;
    if (userPreferences.highProtein) prompt += `\n- 고단백 선호`;
  }

  return prompt;
}

function formatHistory(history: any[]): ChatMessage[] {
  if (!Array.isArray(history)) return [];
  
  return history
    .filter(msg => msg.role && msg.content)
    .map(msg => ({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content
    }))
    .slice(-6); // 최근 6개 메시지만 유지
}

function generateMockResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  // 키워드 기반 응답 생성
  if (lowerMessage.includes("레시피") || lowerMessage.includes("요리")) {
    return `안녕하세요! 🍳

요리 레시피에 대해 문의해주셨네요. 현재 AI 챗봇이 개발 모드로 실행되고 있어 실제 OpenAI API 연동이 되지 않은 상태입니다.

실제 서비스에서는 다음과 같은 도움을 받으실 수 있어요:
• 냉장고 재료 기반 맞춤 레시피 추천
• 단계별 요리 방법 안내
• 재료 대체 방안 제안
• 영양 정보 및 조리 팁

개발을 완료하시려면 .env 파일에 실제 OpenAI API 키를 설정해주세요!`;
  }
  
  if (lowerMessage.includes("재료") || lowerMessage.includes("냉장고")) {
    return `냉장고 재료 활용에 대해 궁금하시군요! 🥬

현재는 개발 모드로 실행 중이라 실제 AI 응답을 제공할 수 없지만, 정식 서비스에서는:

• 보유 재료 기반 즉석 레시피 제안
• 유통기한 임박 재료 활용법
• 재료 조합 추천
• 부족한 재료 대체 방안

등을 도움받으실 수 있습니다.

OpenAI API 키를 설정하시면 실제 AI 요리 도우미를 이용하실 수 있어요!`;
  }
  
  return `안녕하세요! 😊

현재 AI 챗봇이 개발 모드로 실행되고 있습니다. 

실제 OpenAI API를 연동하시려면:
1. OpenAI에서 API 키를 발급받으세요
2. .env 파일의 OPENAI_API_KEY를 실제 키로 교체하세요
3. 서버를 재시작하세요

정식 서비스에서는 요리와 관련된 모든 질문에 AI가 친절하게 답변해드립니다!

궁금한 점이 있으시면 언제든 말씀해주세요. 🍳✨`;
}