'use client'
import { axiosRequest } from '@/utils/axios';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation'; 
import { useEffect, useState } from 'react'
import { message } from 'antd'; // Импортируем message из antd

const Page = () => {
  const { id } = useParams();
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [brands, setBrands] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Состояния для формы (кратко)
  const [model, setModel] = useState('');
  const [year, setYear] = useState<number | ''>('');
  const [price, setPrice] = useState<number | ''>('');
  const [brandId, setBrandId] = useState<number | ''>('');

  const getFileName = (path: string) => {
    if (!path) return '';
    const parts = path.split('/');
    return parts[parts.length - 1];
  };

  async function getById() {
    try {
      let { data } = await axiosRequest.get(`/RentCar/${id}`)
      setData(data);
    } catch (error) {
      message.error("UNIT_NOT_FOUND");
    }
  }

  // ФУНКЦИЯ ЗАКАЗА (БЕЗ ALERT)
  async function byeCar(carId: any) {
    try {
        await axiosRequest.post(`/Orders`, {
            carId: Number(carId), // Обязательно число
            userId: 1             // Обязательно число
        });
        
        message.success("ORDER_DEPLOYED"); // Сообщение из antd
        router.push('/clients');
    } catch (error: any) {
        // Вытаскиваем сообщение об ошибке из ответа сервера
        const errMsg = error.response?.data?.message || "ERROR_400_BAD_REQUEST";
        message.error(errMsg); 
    }
  }

  // ФУНКЦИЯ УДАЛЕНИЯ (БЕЗ ПОДТВЕРЖДЕНИЯ)
  async function fastDelete() {
    try {
        await axiosRequest.delete(`/RentCar/${id}`);
        message.warning("UNIT_TERMINATED");
        router.push('/'); // Уходим на главную после удаления
    } catch (error) {
        message.error("DELETE_FAILED");
    }
  }

  useEffect(() => {
    if (id) { getById(); }
  }, [id]);

  if (!data) return <div className="p-10 font-black italic bg-[#0f1115] min-h-screen text-indigo-500">LOADING...</div>

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-between items-end mb-12">
            <div>
                <button onClick={() => router.back()} className="text-[10px] font-black text-indigo-500 mb-4 block uppercase tracking-widest">← BACK</button>
                <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none">{data?.model}</h1>
            </div>
            
            <div className="flex gap-3">
                {/* Кнопка БЫСТРОГО заказа */}
                <button 
                    onClick={() => byeCar(data?.id)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
                >
                    BYE_UNIT_NOW
                </button>

                {/* Кнопка моментального удаления */}
                <button 
                    onClick={fastDelete}
                    className="bg-red-600/10 hover:bg-red-600 text-red-600 hover:text-white border border-red-600/20 px-6 py-5 rounded-2xl font-black text-xs uppercase transition-all"
                >
                    TERMINATE
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Main view */}
            <div className="relative h-[450px] rounded-[40px] overflow-hidden border border-white/5 bg-white/5">
                <Image  
                    src={`http://157.180.29.248:5505/api/images/${getFileName(data?.images?.[0]?.url || data?.carImage)}`}  
                    fill className="object-cover" alt="car" 
                />
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1a1d23] p-8 rounded-[32px] border border-white/5">
                    <span className="text-[10px] font-bold text-slate-500 block mb-2 uppercase">Rate</span>
                    <h3 className="text-3xl font-black text-indigo-400">${data?.pricePerDay}</h3>
                </div>
                <div className="bg-[#1a1d23] p-8 rounded-[32px] border border-white/5">
                    <span className="text-[10px] font-bold text-slate-500 block mb-2 uppercase">Year</span>
                    <h3 className="text-3xl font-black">{data?.year}</h3>
                </div>
                <div className="bg-[#1a1d23] p-8 rounded-[32px] border border-white/5 col-span-2">
                    <span className="text-[10px] font-bold text-slate-500 block mb-2 uppercase">Transmission</span>
                    <h3 className="text-3xl font-black italic uppercase">{data?.transmission === 0 ? 'Automatic' : 'Manual'}</h3>
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default Page;
