import { useState } from "react";
import * as schema from "../../DTO/schema";
import * as Enum from "../../DTO/Enums";
interface CreateViewProps {
  varietyOptions: schema.Variety[];
  greenhouseOptions: schema.Greenhouse[];
  setLoading: (loading: boolean) => void;
  isLoading: boolean;
}
export default function CreateView({ varietyOptions, greenhouseOptions, setLoading, isLoading }: CreateViewProps) {
    
    // 1. 初始化狀態，並指定型別為 CreateData
    const initform = () => {
        return {
            varietyId: 0,
            size: '',
            qty: 0,
            receivingDate: new Date().toISOString().split('T')[0], // 預設為今天的日期，格式為 YYYY-MM-DD
            greenhouseId: 0,
            plantBedId: 0
        }
    };

    const [formData, setFormData] = useState<schema.CreateData>(initform());
    const [plantBedOptions, setPlantBedOptions] = useState<schema.Bed[]>([]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
        ...prev,                  // 保留其他欄位
        [name]: name === 'qty' || name === 'varietyId' 
            ? Number(value) : value // 數字型別欄位需要轉型，其餘維持字串
        }));
    };
    
    const handleChangeGreenhouse = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        e.preventDefault();
        
        // 1. 同步階段：先把使用者選的值拿出來
        const selectedId = Number(e.target.value); 

        // 2. 💡 關鍵：只呼叫一次 setFormData，同時更新溫室與重置植床
        setFormData((prev) => ({
            ...prev,
            greenhouseId: Number(selectedId), // 相當於 handleChange 的效果
            plantBedId: 0             // 重置植床選擇
        }));
        // 3. 接下來才去執行非同步的 API 請求
        setLoading(true);
        
        try {
            const res = await fetch(`/api/beds?greenhouseId=${selectedId}`);
            const data = await res.json();
            setPlantBedOptions(data);
        } catch (err) {
            console.error("Error fetching beds:", err);
        } finally {
            setLoading(false);
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('準備送出的資料：', formData);
        setLoading(true);
        //ajax post
        fetch('/api/createBatch', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then((data:schema.AJAXResponse) => {
            if(data.success)
            {
                alert('資料已成功送出！');
                setFormData(initform());
                setPlantBedOptions([]);
            }
            else
            {
                alert(data.error);
            }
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
            {/* 表單內容格網系統 */}
            <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-sm">
                {/* 品種 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">品種</label>
                    <select name="varietyId" value={formData.varietyId} onChange={handleChange} className={inputClassName}>
                        <option value="0">請選擇品種</option>
                        {varietyOptions.map((variety) => (
                            <option key={variety.id} value={variety.id}>
                                {variety.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 放置溫室 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">放置溫室</label>
                    <select name="greenhouseId" value={formData.greenhouseId} onChange={handleChangeGreenhouse} className={inputClassName}>
                        <option value="0">請選擇溫室</option>
                        {greenhouseOptions.map((greenhouse) => (
                            <option key={greenhouse.id} value={greenhouse.id}>
                                {greenhouse.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 放置植床 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">放置植床</label>
                    <select name="plantBedId" value={formData.plantBedId} onChange={handleChange} className={inputClassName}>
                        <option value="0">請選擇植床</option>
                        {plantBedOptions.map((bed) => (
                            <option key={bed.id} value={bed.id}>
                                {bed.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 尺寸 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">尺寸</label>
                    <select name="size" value={formData.size} onChange={handleChange} className={inputClassName}>
                        <option value="" disabled>請選擇尺寸</option>
                        {Object.entries(Enum.BatchSize).map(([_, value]) => (
                            <option value={value}>{value}</option>
                        ))}
                    </select>
                </div>
                
                {/* 數量 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">數量</label>
                    <input
                        type="number"
                        name="qty"
                        value={formData.qty || ''}
                        onChange={handleChange}
                        className={inputClassName}
                    />
                </div>

                {/* 收貨日期 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">收貨日期</label>
                    <input
                        type="date"
                        name="receivingDate"
                        value={formData.receivingDate || ''}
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
