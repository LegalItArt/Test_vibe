"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  ShoppingCart, 
  Plus, 
  Check, 
  X, 
  RefreshCw, 
  Calendar,
  Package2,
  CheckCircle,
  Circle
} from "lucide-react";

// 임시 데이터 - 실제로는 API에서 가져올 예정
const mockShoppingLists = [
  {
    id: "1",
    title: "이번 주 레시피용",
    isActive: true,
    createdAt: new Date("2024-08-29"),
    items: [
      {
        id: "1",
        ingredient: { name: "돼지고기", category: "육류" },
        amount: 500,
        unit: "g",
        isCompleted: false,
        priority: 1,
        note: "불고기용"
      },
      {
        id: "2", 
        ingredient: { name: "양파", category: "채소" },
        amount: 2,
        unit: "개",
        isCompleted: true,
        priority: 1,
        note: ""
      },
      {
        id: "3",
        ingredient: { name: "당근", category: "채소" },
        amount: 3,
        unit: "개", 
        isCompleted: false,
        priority: 2,
        note: ""
      },
      {
        id: "4",
        ingredient: { name: "두부", category: "가공식품" },
        amount: 1,
        unit: "모",
        isCompleted: false,
        priority: 1,
        note: "순두부"
      },
      {
        id: "5",
        ingredient: { name: "콩나물", category: "채소" },
        amount: 300,
        unit: "g",
        isCompleted: true,
        priority: 3,
        note: ""
      }
    ]
  },
  {
    id: "2",
    title: "간식거리",
    isActive: false,
    createdAt: new Date("2024-08-25"),
    items: [
      {
        id: "6",
        ingredient: { name: "바나나", category: "과일" },
        amount: 5,
        unit: "개",
        isCompleted: false,
        priority: 2,
        note: ""
      }
    ]
  }
];

export default function ShoppingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [shoppingLists, setShoppingLists] = useState(mockShoppingLists);
  const [activeListId, setActiveListId] = useState("1");
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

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

  const activeList = shoppingLists.find(list => list.id === activeListId);
  const completedItems = activeList?.items.filter(item => item.isCompleted).length || 0;
  const totalItems = activeList?.items.length || 0;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const toggleItemComplete = (listId: string, itemId: string) => {
    setShoppingLists(lists =>
      lists.map(list =>
        list.id === listId
          ? {
              ...list,
              items: list.items.map(item =>
                item.id === itemId
                  ? { ...item, isCompleted: !item.isCompleted }
                  : item
              )
            }
          : list
      )
    );
  };

  const generateFromRecipes = async () => {
    setIsGenerating(true);
    try {
      // 실제로는 API 호출
      await new Promise(resolve => setTimeout(resolve, 2000)); // 시뮬레이션
      
      // 새로운 리스트 추가
      const newList = {
        id: Date.now().toString(),
        title: `주간 레시피 장보기 (${new Date().toLocaleDateString()})`,
        isActive: true,
        createdAt: new Date(),
        items: [
          {
            id: Date.now().toString() + "1",
            ingredient: { name: "대파", category: "채소" },
            amount: 2,
            unit: "대",
            isCompleted: false,
            priority: 1,
            note: "된장찌개용"
          },
          {
            id: Date.now().toString() + "2", 
            ingredient: { name: "계란", category: "축산물" },
            amount: 6,
            unit: "개",
            isCompleted: false,
            priority: 1,
            note: ""
          }
        ]
      };

      setShoppingLists(lists => [newList, ...lists]);
      setActiveListId(newList.id);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <ShoppingCart className="w-8 h-8 mr-3 text-green-600" />
            장보기 리스트
          </h1>
          <p className="text-gray-600 mt-1">
            필요한 재료를 체크리스트로 관리하세요
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button
            onClick={generateFromRecipes}
            disabled={isGenerating}
            className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Calendar className="w-4 h-4 mr-2" />
            )}
            주간 레시피에서 생성
          </button>
          <button
            onClick={() => setShowAddItemModal(true)}
            className="inline-flex items-center bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            항목 추가
          </button>
        </div>
      </div>

      {/* Shopping Lists Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {shoppingLists.map(list => (
          <button
            key={list.id}
            onClick={() => setActiveListId(list.id)}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeListId === list.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {list.title}
          </button>
        ))}
      </div>

      {activeList && (
        <>
          {/* Progress */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">진행 상황</h2>
              <span className="text-sm text-gray-500">
                {completedItems}/{totalItems} 완료
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600">
              {Math.round(progress)}% 완료됨
            </p>
          </div>

          {/* Shopping Items */}
          <div className="bg-white rounded-lg border">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {activeList.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                생성일: {activeList.createdAt.toLocaleDateString()}
              </p>
            </div>
            
            <div className="divide-y">
              {activeList.items.length === 0 ? (
                <div className="p-8 text-center">
                  <Package2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">장보기 항목이 없습니다.</p>
                  <button
                    onClick={() => setShowAddItemModal(true)}
                    className="mt-2 text-green-600 hover:text-green-700 text-sm font-medium"
                  >
                    첫 번째 항목 추가하기
                  </button>
                </div>
              ) : (
                activeList.items
                  .sort((a, b) => {
                    // 완료되지 않은 항목을 먼저 표시
                    if (a.isCompleted !== b.isCompleted) {
                      return a.isCompleted ? 1 : -1;
                    }
                    // 우선순위순으로 정렬
                    return a.priority - b.priority;
                  })
                  .map(item => (
                    <ShoppingItemCard
                      key={item.id}
                      item={item}
                      onToggleComplete={() => toggleItemComplete(activeList.id, item.id)}
                    />
                  ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Add Item Modal */}
      {showAddItemModal && (
        <AddItemModal
          onClose={() => setShowAddItemModal(false)}
          onAdd={(itemData) => {
            const newItem = {
              id: Date.now().toString(),
              ...itemData,
              isCompleted: false,
            };

            setShoppingLists(lists =>
              lists.map(list =>
                list.id === activeListId
                  ? { ...list, items: [...list.items, newItem] }
                  : list
              )
            );
            setShowAddItemModal(false);
          }}
        />
      )}
    </div>
  );
}

function ShoppingItemCard({ 
  item, 
  onToggleComplete 
}: { 
  item: any; 
  onToggleComplete: () => void; 
}) {
  const priorityColors = {
    1: "text-red-600",
    2: "text-yellow-600", 
    3: "text-gray-600",
  };

  const priorityLabels = {
    1: "높음",
    2: "보통",
    3: "낮음",
  };

  return (
    <div className={`p-4 hover:bg-gray-50 transition-colors ${item.isCompleted ? 'opacity-60' : ''}`}>
      <div className="flex items-center space-x-4">
        <button
          onClick={onToggleComplete}
          className={`flex-shrink-0 ${
            item.isCompleted ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {item.isCompleted ? (
            <CheckCircle className="w-6 h-6" />
          ) : (
            <Circle className="w-6 h-6" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <h4 className={`font-medium ${item.isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
              {item.ingredient.name}
            </h4>
            <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[item.priority as keyof typeof priorityColors]} bg-opacity-10`}>
              {priorityLabels[item.priority as keyof typeof priorityLabels]}
            </span>
          </div>
          <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
            <span>{item.amount}{item.unit}</span>
            <span>{item.ingredient.category}</span>
            {item.note && <span className="italic">"{item.note}"</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function AddItemModal({ 
  onClose, 
  onAdd 
}: { 
  onClose: () => void; 
  onAdd: (data: any) => void; 
}) {
  const [formData, setFormData] = useState({
    ingredientName: "",
    category: "채소",
    amount: 1,
    unit: "개",
    priority: 1,
    note: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ingredient: {
        name: formData.ingredientName,
        category: formData.category,
      },
      amount: formData.amount,
      unit: formData.unit,
      priority: formData.priority,
      note: formData.note,
    });
  };

  const categories = ["채소", "육류", "해산물", "유제품", "곡류", "조미료", "반찬", "축산물", "과일", "가공식품"];
  const units = ["개", "g", "kg", "ml", "L", "컵", "큰술", "작은술", "대", "모"];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              장보기 항목 추가
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  재료명
                </label>
                <input
                  type="text"
                  required
                  value={formData.ingredientName}
                  onChange={(e) => setFormData(prev => ({ ...prev, ingredientName: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    카테고리
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    우선순위
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value={1}>높음</option>
                    <option value={2}>보통</option>
                    <option value={3}>낮음</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    수량
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.1"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    단위
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    {units.map(unit => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  메모
                </label>
                <input
                  type="text"
                  value={formData.note}
                  onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="추가 정보..."
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-gray-50 flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}