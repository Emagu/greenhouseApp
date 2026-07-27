import { useState } from "react";
import * as schema from "../../DTO/schema";
interface AddVarietyViewProps {
  setLoading: (loading: boolean) => void;
  isLoading: boolean;
}
export default function AddVarietyView({ setLoading, isLoading }: AddVarietyViewProps) {
    const [formData, setFormData] = useState<schema.Variety>({id:0, name:""});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
        ...prev, [name]: value
        }));
    };
    
    // 3. 處理表單送出
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('準備送出的資料：', formData);
        setLoading(true);
        //ajax post
        fetch('/api/variety', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then(data => {
            console.log('成功送出的資料：', data);
            alert('資料已成功送出！');
            setFormData({id:0, name:""});
            setLoading(false);
        })
        .catch(error => {
            console.error('送出資料時發生錯誤：', error);
            alert('送出資料時發生錯誤，請檢查網路或稍後再試。');
        });
    };

    const inputClassName = "w-full bg-gray-800 text-white rounded-lg border border-gray-700 p-2 mt-1 [color-scheme:dark] focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm";
    
    return (
        <form 
            onSubmit={handleSubmit} 
            style={{ display: isLoading ? 'none' : 'block' }}
            className="bg-gray-900 p-4 rounded-2xl border border-gray-700 w-full space-y-4">
            <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-sm">
                {/* 品種 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">品種</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name || ''}
                        onChange={handleChange}
                        className={inputClassName}
                    />
                </div>
            </div>
            <div className="pt-2">
                <button type="submit"
                    className="w-full bg-green-500 hover:bg-green-600 text-gray-950 font-semibold text-sm py-2 px-4 rounded-xl transition duration-200 shadow-md shadow-green-500/10">
                    儲存修改
                </button>
            </div>
        </form>
    );
}
