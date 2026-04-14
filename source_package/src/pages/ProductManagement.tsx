import { useState, useEffect } from "react";
import { Plus, Search, Sparkles, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: 0,
    category: "Beauty",
    description: ""
  });

  useEffect(() => {
    fetch("/api/products")
      .then(res => res.json())
      .then(setProducts);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct)
    });
    if (res.ok) {
      setShowForm(false);
      fetch("/api/products").then(res => res.json()).then(setProducts);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">选品管理</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> 添加商品
        </button>
      </div>

      {showForm && (
        <Card className="mb-6 border-indigo-100 bg-indigo-50/50">
          <CardHeader>
            <CardTitle>添加新商品</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">商品名称</label>
                  <input 
                    required
                    className="w-full border rounded-md p-2"
                    value={newProduct.name}
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">价格 (¥)</label>
                  <input 
                    type="number"
                    required
                    className="w-full border rounded-md p-2"
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">分类</label>
                  <select 
                    className="w-full border rounded-md p-2"
                    value={newProduct.category}
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                  >
                    <option>Beauty</option>
                    <option>Food</option>
                    <option>Tech</option>
                    <option>Fashion</option>
                    <option>Travel</option>
                    <option>Parenting</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">描述</label>
                <textarea 
                  className="w-full border rounded-md p-2"
                  rows={3}
                  value={newProduct.description}
                  onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
                >
                  取消
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  保存商品
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.length === 0 ? (
           <div className="col-span-3 text-center py-10 text-gray-500">暂无商品。请添加商品以开始投放。</div>
        ) : products.map((product) => (
          <Card key={product.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5 text-indigo-500" />
                  {product.name}
                </CardTitle>
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                  {product.category}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-2xl font-bold text-gray-900">¥{product.price}</div>
                <p className="text-sm text-gray-500 line-clamp-2">{product.description}</p>
                <div className="pt-2">
                  <Link 
                    to={`/products/${product.id}/match`}
                    className="block w-full text-center bg-indigo-50 text-indigo-600 py-2 rounded-md hover:bg-indigo-100 font-medium flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" /> 智能匹配达人
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
