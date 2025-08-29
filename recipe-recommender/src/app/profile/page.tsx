"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Settings, User, Save, Bell, Shield } from "lucide-react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [preferences, setPreferences] = useState({
    spicyLevel: 2,
    preferredCuisine: ["한식"],
    allergies: [],
    cookingTime: 30,
    difficultyLevel: 2,
    lowSodium: false,
    lowSugar: false,
    highProtein: false,
    vegetarian: false,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // 실제로는 API 호출
      await new Promise(resolve => setTimeout(resolve, 1000)); // 시뮬레이션
      alert("설정이 저장되었습니다!");
    } finally {
      setIsSaving(false);
    }
  };

  const cuisineOptions = ["한식", "양식", "일식", "중식", "동남아", "인도", "멕시칸"];
  const allergyOptions = ["견과류", "유제품", "글루텐", "해산물", "계란", "콩"];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Settings className="w-8 h-8 mr-3 text-green-600" />
          설정
        </h1>
        <p className="text-gray-600 mt-1">
          개인 설정을 관리하고 맞춤 추천을 받아보세요
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Profile Info */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg border p-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "사용자"}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-green-600" />
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {session.user.name}
              </h2>
              <p className="text-gray-600 text-sm">{session.user.email}</p>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <Bell className="w-4 h-4 mr-2" />
                알림 설정
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Shield className="w-4 h-4 mr-2" />
                개인정보 보호
              </div>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              요리 선호도 설정
            </h3>

            <div className="space-y-6">
              {/* 매운맛 정도 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  매운맛 정도: {preferences.spicyLevel}/5
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={preferences.spicyLevel}
                  onChange={(e) => setPreferences(prev => ({ 
                    ...prev, 
                    spicyLevel: parseInt(e.target.value) 
                  }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>순한맛</span>
                  <span>매운맛</span>
                </div>
              </div>

              {/* 선호 요리 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  선호하는 요리 스타일
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {cuisineOptions.map((cuisine) => (
                    <label key={cuisine} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={preferences.preferredCuisine.includes(cuisine)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPreferences(prev => ({
                              ...prev,
                              preferredCuisine: [...prev.preferredCuisine, cuisine]
                            }));
                          } else {
                            setPreferences(prev => ({
                              ...prev,
                              preferredCuisine: prev.preferredCuisine.filter(c => c !== cuisine)
                            }));
                          }
                        }}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{cuisine}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 알레르기 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  알레르기 정보
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {allergyOptions.map((allergy) => (
                    <label key={allergy} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={preferences.allergies.includes(allergy)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPreferences(prev => ({
                              ...prev,
                              allergies: [...prev.allergies, allergy]
                            }));
                          } else {
                            setPreferences(prev => ({
                              ...prev,
                              allergies: prev.allergies.filter(a => a !== allergy)
                            }));
                          }
                        }}
                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{allergy}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 요리 시간 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  최대 요리 시간: {preferences.cookingTime}분
                </label>
                <input
                  type="range"
                  min="10"
                  max="120"
                  step="10"
                  value={preferences.cookingTime}
                  onChange={(e) => setPreferences(prev => ({ 
                    ...prev, 
                    cookingTime: parseInt(e.target.value) 
                  }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>10분</span>
                  <span>120분</span>
                </div>
              </div>

              {/* 난이도 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  선호 난이도: {preferences.difficultyLevel}/5
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={preferences.difficultyLevel}
                  onChange={(e) => setPreferences(prev => ({ 
                    ...prev, 
                    difficultyLevel: parseInt(e.target.value) 
                  }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>쉬움</span>
                  <span>어려움</span>
                </div>
              </div>

              {/* 영양 선호도 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  영양 선호도
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.highProtein}
                      onChange={(e) => setPreferences(prev => ({ 
                        ...prev, 
                        highProtein: e.target.checked 
                      }))}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">고단백 식단</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.lowSodium}
                      onChange={(e) => setPreferences(prev => ({ 
                        ...prev, 
                        lowSodium: e.target.checked 
                      }))}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">저염식</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.lowSugar}
                      onChange={(e) => setPreferences(prev => ({ 
                        ...prev, 
                        lowSugar: e.target.checked 
                      }))}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">저당식</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={preferences.vegetarian}
                      onChange={(e) => setPreferences(prev => ({ 
                        ...prev, 
                        vegetarian: e.target.checked 
                      }))}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">채식주의</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="mt-8 pt-6 border-t">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isSaving ? "저장 중..." : "설정 저장"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}