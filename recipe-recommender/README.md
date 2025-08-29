# 🍳 레시피 추천 서비스

> **1인 가구를 위한 스마트한 주간 레시피 추천 서비스**

혼밥 고민 없는 세상, 냉장고 음식물 쓰레기 Zero를 목표로 하는 웹 애플리케이션입니다.

## 🌟 주요 특징

- **📅 주간 레시피 자동 추천**: 매주 월요일, 개인 맞춤 레시피 7개 자동 추천
- **🧊 냉장고 관리**: 재료의 재고와 유통기한을 체계적으로 관리
- **🛒 장보기 리스트**: 추천 레시피에 필요한 재료만 자동 생성
- **🤖 AI 챗봇**: 요리 중 궁금한 점을 AI에게 실시간 질문
- **📱 반응형 디자인**: 모바일, 태블릿, 데스크톱 모든 기기에서 최적화

## 🚀 기술 스택

### Frontend
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **React Query** (서버 상태 관리)
- **React Hook Form** (폼 관리)

### Backend
- **Next.js API Routes**
- **NextAuth.js** (인증)
- **Prisma** (ORM)
- **SQLite** (개발용 DB)

### AI & API
- **OpenAI API** (챗봇 기능)

## 📋 주요 기능

### 1. 사용자 인증
- Google OAuth 로그인
- 세션 기반 인증 관리

### 2. 대시보드
- 주간 레시피 개요
- 냉장고 상태 요약
- 유통기한 임박 알림
- 빠른 액션 버튼

### 3. 냉장고 관리
- 재료 추가/수정/삭제
- 유통기한 추적
- 카테고리별 필터링
- 보관 위치별 분류

### 4. 레시피 추천
- 사용자 선호도 기반 알고리즘
- 보유 재료 매칭 점수
- 다양성을 고려한 주간 추천
- 레시피 상세 정보

### 5. 장보기 리스트
- 주간 레시피 기반 자동 생성
- 체크리스트 UI
- 우선순위 관리
- 진행률 추적

### 6. AI 챗봇
- 요리 관련 질문 답변
- 사용자 냉장고 정보 활용
- 개인화된 추천
- 실시간 대화

## 🛠️ 설치 및 실행

### 1. 프로젝트 클론
```bash
git clone <repository-url>
cd recipe-recommender
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 환경 변수 설정
`.env.example`을 참고하여 `.env` 파일 생성:

```bash
# Database
DATABASE_URL="file:./dev.db"

# NextAuth.js
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# OpenAI API
OPENAI_API_KEY="your-openai-api-key"
```

### 4. 데이터베이스 설정
```bash
# 마이그레이션 실행
npx prisma migrate dev

# 시드 데이터 삽입
npm run db:seed

# Prisma 클라이언트 생성
npx prisma generate
```

### 5. 개발 서버 실행
```bash
npm run dev
```

애플리케이션이 [http://localhost:3000](http://localhost:3000)에서 실행됩니다.

## 📊 데이터베이스 스키마

### 주요 테이블
- **User**: 사용자 정보
- **UserPreferences**: 사용자 선호도
- **Ingredient**: 재료 정보
- **Recipe**: 레시피 정보
- **FridgeItem**: 냉장고 재료
- **WeeklyRecommendation**: 주간 추천
- **ShoppingList**: 장보기 리스트

### 관계
- 사용자 ↔ 냉장고 재료 (1:N)
- 사용자 ↔ 주간 추천 (1:N)
- 레시피 ↔ 재료 (M:N)
- 사용자 ↔ 장보기 리스트 (1:N)

## 🔧 개발 도구

### 데이터베이스 관리
```bash
# Prisma Studio 실행
npx prisma studio
```

### 코드 품질
```bash
# 린트 실행
npm run lint

# 타입 체크
npx tsc --noEmit
```

## 📱 페이지 구조

- **/** - 홈페이지 (로그인 전/후 분기)
- **/dashboard** - 대시보드 (주간 개요)
- **/fridge** - 냉장고 관리
- **/recipes** - 레시피 목록 및 상세
- **/shopping** - 장보기 리스트
- **/chat** - AI 챗봇
- **/profile** - 사용자 설정

## 🧪 주요 알고리즘

### 레시피 추천 알고리즘
1. **재료 매칭 점수** (70% 가중치)
   - 보유 재료와 레시피 재료 매칭률
   - 재료 수량 고려

2. **선호도 점수** (30% 가중치)
   - 요리 시간 선호도
   - 난이도 선호도
   - 요리 스타일 선호도
   - 알레르기 체크
   - 영양 선호도

3. **다양성 고려**
   - 카테고리 중복 방지
   - 요리 스타일 분산

## 🔐 보안 및 인증

- NextAuth.js를 통한 안전한 인증
- CSRF 보호
- 세션 기반 권한 관리
- API 엔드포인트 보호

## 📈 향후 계획

### v1.1 (계획중)
- [ ] PWA 지원 (오프라인 사용)
- [ ] 유통기한 푸시 알림
- [ ] 레시피 즐겨찾기
- [ ] 칼로리 트래킹

### v1.2 (계획중)
- [ ] 소셜 공유 기능
- [ ] 레시피 리뷰 시스템
- [ ] 영양 분석 대시보드
- [ ] 구독형 프리미엄 기능

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 팀

- **개발자**: [Your Name]
- **디자이너**: [Designer Name]
- **기획자**: [PM Name]

## 📞 지원

문제가 있거나 제안사항이 있으시면 [Issues](https://github.com/your-repo/issues)에 등록해주세요.

---

**Made with ❤️ for 1인 가구**