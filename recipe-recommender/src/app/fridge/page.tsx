"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  Search, 
  Filter, 
  AlertTriangle, 
  Calendar, 
  Package, 
  Edit, 
  Trash2,
  RefrigeratorIcon 
} from "lucide-react";

// 임시 데이터 - 실제로는 API에서 가져올 예정
const mockFridgeItems = [
  {
    id: "1",
    ingredient: { name: "우유", category: "유제품", unit: "ml" },
    amount: 1000,
    location: "냉장실",
    purchaseDate: new Date("2024-08-25"),
    expiryDate: new Date("2024-08-31"),
    memo: "저지방 우유"
  },
  {
    id: "2",
    ingredient: { name: "달걀", category: "축산물", unit: "개" },
    amount: 10,
    location: "냉장실",
    purchaseDate: new Date("2024-08-26"),
    expiryDate: new Date("2024-09-01"),
    memo: ""
  },
  {
    id: "3",
    ingredient: { name: "상추", category: "채소", unit: "g" },
    amount: 300,
    location: "냉장실",
    purchaseDate: new Date("2024-08-27"),
    expiryDate: new Date("2024-08-30"),
    memo: "샐러드용"
  },
  {
    id: "4",
    ingredient: { name: "쌀", category: "곡류", unit: "kg" },
    amount: 5,
    location: "실온",
    purchaseDate: new Date("2024-08-20"),
    expiryDate: new Date("2024-12-20"),
    memo: "백미"
  },
  {
    id: "5",
    ingredient: { name: "김치", category: "반찬", unit: "g" },
    amount: 800,
    location: "냉장실",
    purchaseDate: new Date("2024-08-23"),
    expiryDate: new Date("2024-09-15"),
    memo: "포기김치"
  }
];

const categories = ["전체", "채소", "육류", "해산물", "유제품", "곡류", "조미료", "반찬", "축산물"];
const locations = ["전체", "냉장실", "냉동실", "실온"];

export default function FridgePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [fridgeItems, setFridgeItems] = useState(mockFridgeItems);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [selectedLocation, setSelectedLocation] = useState("전체");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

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

  // 필터링된 아이템들
  const filteredItems = fridgeItems.filter(item => {
    const matchesSearch = item.ingredient.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "전체" || item.ingredient.category === selectedCategory;
    const matchesLocation = selectedLocation === "전체" || item.location === selectedLocation;
    return matchesSearch && matchesCategory && matchesLocation;
  });

  // 유통기한 임박 아이템들 (3일 이내)
  const expiringItems = fridgeItems.filter(item => {
    if (!item.expiryDate) return false;
    const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 3 && daysUntilExpiry >= 0;
  });

  const getDaysUntilExpiry = (expiryDate: Date) => {
    return Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatus = (expiryDate: Date) => {
    const days = getDaysUntilExpiry(expiryDate);
    if (days < 0) return { color: "text-red-600", bg: "bg-red-50", text: "유통기한 지남" };
    if (days === 0) return { color: "text-red-600", bg: "bg-red-50", text: "오늘 만료" };
    if (days <= 1) return { color: "text-orange-600", bg: "bg-orange-50", text: "내일 만료" };
    if (days <= 3) return { color: "text-yellow-600", bg: "bg-yellow-50", text: `${days}일 남음` };
    return { color: "text-green-600", bg: "bg-green-50", text: `${days}일 남음` };
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <RefrigeratorIcon className="w-8 h-8 mr-3 text-green-600" />
            냉장고 관리
          </h1>
          <p className="text-gray-600 mt-1">
            재료의 재고와 유통기한을 관리하세요
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="mt-4 md:mt-0 inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          재료 추가
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="전체 재료" value={fridgeItems.length} />
        <StatCard title="냉장실" value={fridgeItems.filter(item => item.location === "냉장실").length} />
        <StatCard title="냉동실" value={fridgeItems.filter(item => item.location === "냉동실").length} />
        <StatCard title="유통기한 임박" value={expiringItems.length} color="orange" />
      </div>

      {/* Expiring Items Alert */}
      {expiringItems.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 mr-3" />
            <div className="flex-1">
              <h3 className="text-orange-800 font-medium">유통기한 임박 재료</h3>
              <div className="mt-2 text-sm text-orange-700">
                {expiringItems.map((item, index) => (
                  <span key={item.id}>
                    {item.ingredient.name} ({getDaysUntilExpiry(item.expiryDate!)}일 남음)
                    {index < expiringItems.length - 1 && ", "}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="재료명으로 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          {/* Location Filter */}
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {locations.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map(item => (
          <FridgeItemCard
            key={item.id}
            item={item}
            onEdit={setEditingItem}
            onDelete={(id) => setFridgeItems(items => items.filter(item => item.id !== id))}
          />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">검색 조건에 맞는 재료가 없습니다.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || editingItem) && (
        <AddEditModal
          item={editingItem}
          onClose={() => {
            setShowAddModal(false);
            setEditingItem(null);
          }}
          onSave={(itemData) => {
            if (editingItem) {
              // 수정
              setFridgeItems(items => 
                items.map(item => item.id === editingItem.id ? { ...item, ...itemData } : item)
              );
            } else {
              // 추가
              const newItem = {
                id: Date.now().toString(),
                ...itemData
              };
              setFridgeItems(items => [...items, newItem]);
            }
            setShowAddModal(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, color = "green" }: {
  title: string;
  value: number;
  color?: "green" | "orange";
}) {
  const colorClasses = {
    green: "bg-green-50 text-green-600 border-green-200",
    orange: "bg-orange-50 text-orange-600 border-orange-200",
  };

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-600">{title}</div>
    </div>
  );
}

function FridgeItemCard({ 
  item, 
  onEdit, 
  onDelete 
}: { 
  item: any; 
  onEdit: (item: any) => void; 
  onDelete: (id: string) => void; 
}) {
  const expiryStatus = item.expiryDate ? getExpiryStatus(item.expiryDate) : null;

  return (
    <div className="bg-white rounded-lg border hover:shadow-md transition-shadow">
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-gray-900">{item.ingredient.name}</h3>
            <p className="text-sm text-gray-500">{item.ingredient.category}</p>
          </div>
          <div className="flex space-x-1">
            <button
              onClick={() => onEdit(item)}
              className="p-1 text-gray-400 hover:text-blue-600"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(item.id)}
              className="p-1 text-gray-400 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">수량:</span>
            <span className="font-medium">{item.amount}{item.ingredient.unit}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">보관 위치:</span>
            <span className="font-medium">{item.location}</span>
          </div>
          {item.expiryDate && expiryStatus && (
            <div className="flex justify-between">
              <span className="text-gray-600">유통기한:</span>
              <span className={`font-medium ${expiryStatus.color}`}>
                {expiryStatus.text}
              </span>
            </div>
          )}
          {item.memo && (
            <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
              {item.memo}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getExpiryStatus(expiryDate: Date) {
  const days = Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { color: "text-red-600", bg: "bg-red-50", text: "유통기한 지남" };
  if (days === 0) return { color: "text-red-600", bg: "bg-red-50", text: "오늘 만료" };
  if (days <= 1) return { color: "text-orange-600", bg: "bg-orange-50", text: "내일 만료" };
  if (days <= 3) return { color: "text-yellow-600", bg: "bg-yellow-50", text: `${days}일 남음` };
  return { color: "text-green-600", bg: "bg-green-50", text: `${days}일 남음` };
}

function AddEditModal({ 
  item, 
  onClose, 
  onSave 
}: { 
  item: any; 
  onClose: () => void; 
  onSave: (data: any) => void; 
}) {
  const [formData, setFormData] = useState({
    ingredient: { 
      name: item?.ingredient?.name || "", 
      category: item?.ingredient?.category || "채소",
      unit: item?.ingredient?.unit || "개"
    },
    amount: item?.amount || 0,
    location: item?.location || "냉장실",
    expiryDate: item?.expiryDate ? item.expiryDate.toISOString().split('T')[0] : "",
    memo: item?.memo || ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      expiryDate: formData.expiryDate ? new Date(formData.expiryDate) : null
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {item ? "재료 수정" : "재료 추가"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  재료명
                </label>
                <input
                  type="text"
                  required
                  value={formData.ingredient.name}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    ingredient: { ...prev.ingredient, name: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    카테고리
                  </label>
                  <select
                    value={formData.ingredient.category}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      ingredient: { ...prev.ingredient, category: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    {categories.slice(1).map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    단위
                  </label>
                  <select
                    value={formData.ingredient.unit}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      ingredient: { ...prev.ingredient, unit: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="개">개</option>
                    <option value="g">g</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="L">L</option>
                    <option value="컵">컵</option>
                    <option value="큰술">큰술</option>
                    <option value="작은술">작은술</option>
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
                    보관 위치
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    {locations.slice(1).map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  유통기한
                </label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  메모
                </label>
                <textarea
                  value={formData.memo}
                  onChange={(e) => setFormData(prev => ({ ...prev, memo: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={2}
                  placeholder="추가 정보를 입력하세요..."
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
              {item ? "수정" : "추가"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}