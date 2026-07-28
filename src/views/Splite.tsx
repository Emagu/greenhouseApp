import { useState } from "react";
import * as schema from "../../DTO/schema";
import * as Enum from "../../DTO/Enums";
interface SpliteViewProps {
    data: schema.BatchDetail;
    greenhouseOptions: schema.Greenhouse[];
    setLoading: (loading: boolean) => void;
    isLoading: boolean;
    goBack: () => void;
}
export default function SpliteView({ data, greenhouseOptions, setLoading, isLoading, goBack }: SpliteViewProps) {
    
    // 1. 初始化狀態，並指定型別為 SpliteData
    const [formData, setFormData] = useState<schema.SpliteData>({
        id: data.id,
        progressDate: new Date().toISOString().split('T')[0], // 預設為今天的日期，格式為 YYYY-MM-DD
        progressType: '',
        newQty: 0,
        oldQty: -1,
        greenhouseId: 0,
        plantBedId: 0
    });

    const [plantBedOptions, setPlantBedOptions] = useState<schema.Bed[]>([]);
    const [showOldQtyInput, setShowOldQtyInput] = useState<boolean>(false);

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

    const handleChangeProgressType = (e: React.ChangeEvent<HTMLSelectElement>) => {
        e.preventDefault();
        handleChange(e);

        if(e.target.value == Enum.ProgressType.To17 || e.target.value == Enum.ProgressType.Check)
        {
            setShowOldQtyInput(false);
        }
        else
        {
            setShowOldQtyInput(true);
        }
    }

    // 3. 處理表單送出
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        fetch('/api/spliteBatch', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            setLoading(false);
            return response.json();
        })
        .then((data: schema.AJAXResponse) => {
            if(data.success)
            {
                alert('資料已成功送出！');
                goBack(); // 送出成功後返回上一頁
            }
            else
            {
                alert(data.error);
            }
        })
        .catch(error => {
            console.error('送出資料時發生錯誤：', error);
            alert('送出資料時發生錯誤，請檢查網路或稍後再試。');
        });
    };

    const rendProgressTypeOption = (type: string, sizeLimit: string | null) => {
        if(sizeLimit)
        {
            if(data.size != sizeLimit)
            {
                return;
            }
        }
        return <option value={type}>{type}</option>;
    }

    const inputClassName = "w-full bg-gray-800 text-white rounded-lg border border-gray-700 p-2 mt-1 [color-scheme:dark] focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-sm";
    
    return (
        <form 
            onSubmit={handleSubmit} 
            style={{ display: isLoading ? 'none' : 'block' }}
            className="bg-gray-900 p-4 rounded-2xl border border-gray-700 w-full space-y-4">
            {/* 表單內容格網系統 */}
            <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-sm">
                
                {/* 處理行為 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">處理行為</label>
                    <select name="progressType" value={formData.progressType} onChange={handleChangeProgressType} className={inputClassName}>
                        <option value="" disabled>請選擇行為</option>
                        {rendProgressTypeOption(Enum.ProgressType.To17, Enum.BatchSize.Size0)}
                        {rendProgressTypeOption(Enum.ProgressType.To25, Enum.BatchSize.Size17)}
                        {rendProgressTypeOption(Enum.ProgressType.To30, Enum.BatchSize.Size17)}
                        {rendProgressTypeOption(Enum.ProgressType.To30, Enum.BatchSize.Size25)}
                        {rendProgressTypeOption(Enum.ProgressType.To35, Enum.BatchSize.Size25)}
                        {rendProgressTypeOption(Enum.ProgressType.Move, null)}
                        {rendProgressTypeOption(Enum.ProgressType.Check, null)}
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


                {/* 新數量 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">新數量</label>
                    <input
                        type="number"
                        name="newQty"
                        value={formData.newQty || ''}
                        onChange={handleChange}
                        className={inputClassName}
                    />
                </div>
                {/* 舊數量 */}
                <div className="col-span-2" style={{ display: showOldQtyInput ? 'block' : 'none' }}>
                    <label className="text-gray-400 block text-xs">舊數量</label>
                    <input
                        type="number"
                        name="oldQty"
                        value={formData.oldQty || ''}
                        onChange={handleChange}
                        className={inputClassName}
                    />
                </div>

                {/* 處理日期 */}
                <div className="col-span-2">
                    <label className="text-gray-400 block text-xs">處理日期</label>
                    <input
                        type="date"
                        name="receivingDate"
                        value={formData.progressDate || ''}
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
