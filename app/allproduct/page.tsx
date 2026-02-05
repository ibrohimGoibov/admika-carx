'use client'
import { axiosRequest } from '@/utils/axios';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { message } from 'antd';

const Page = () => {
    const [data, setData] = useState([]);
    const [brands, setBrands] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    
    const [model, setModel] = useState('');
    const [year, setYear] = useState<number | ''>('');
    const [price, setPrice] = useState<number | ''>('');
    const [color, setColor] = useState('');
    const [horsepower, setHorsepower] = useState<number | ''>('');
    const [trunkVolume, setTrunkVolume] = useState<number | ''>('');
    const [weight, setWeight] = useState<number | ''>('');
    const [engineVolume, setEngineVolume] = useState<number | ''>('');
    const [acceleration, setAcceleration] = useState<number | ''>('');
    const [transmission, setTransmission] = useState<number>(0);
    const [bodyType, setBodyType] = useState<number>(0);
    const [carClass, setCarClass] = useState<number>(0);
    const [brandId, setBrandId] = useState<number | ''>('');
    const [mainImage, setMainImage] = useState<File | null>(null);
    const [galleryImages, setGalleryImages] = useState<File[]>([]);

    const getCleanImagePath = (path: string) => {
        if (!path) return '';
        const parts = path.split('/');
        return parts[parts.length - 1];
    };

    async function getCars() {
        try {
            const { data } = await axiosRequest.get('/Cars');
            setData(data);
        } catch (error) { console.error(error); }
    }

    async function getBrands() {
        try {
            const { data } = await axiosRequest.get('/Brands');
            setBrands(data);
        } catch (error) { console.error(error); }
    }

  
    const byeCar = async (carId: number) => {
        try {
          
            await axiosRequest.post('/Orders', {
                userId: 2,
                carId: Number(carId)
            });
            message.success("ORDER_SUCCESSFULLY_CREATED");
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || "ERROR_400: CHECK_USER_OR_CAR";
            message.error(errorMsg);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData();
        
        // Обязательно добавляем id для редактирования
        if (editId) { 
            formData.append('Id', editId.toString()); 
        }

        formData.append('Model', model);
        formData.append('Year', year.toString());
        formData.append('Price', price.toString());
        formData.append('Color', color);
        formData.append('Horsepower', horsepower.toString());
        formData.append('TrunkVolume', trunkVolume.toString());
        formData.append('Weight', weight.toString());
        formData.append('EngineVolume', engineVolume.toString());
        formData.append('Acceleration0to100', acceleration.toString());
        formData.append('Transmission', transmission.toString());
        formData.append('BodyType', bodyType.toString());
        formData.append('Class', carClass.toString());
        formData.append('BrandId', brandId.toString());

        // Добавляем файлы только если они выбраны
        if (mainImage) {
            formData.append('ImageFile', mainImage);
        }
        
        if (galleryImages.length > 0) {
            galleryImages.forEach(file => formData.append('ImageFiles', file));
        }
        
        try {
            if (editId) { 
                // ПОПРОБУЙ POST вместо PUT, если сервер не принимает PUT с FormData
                // Многие .NET API настроены именно так для работы с файлами
                await axiosRequest.put(`/Cars/${editId}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                }); 
            } else { 
                await axiosRequest.post('/Cars', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                }); 
            }
            
            message.success(editId ? "UNIT_RECONFIGURED" : "NEW_UNIT_DEPLOYED");
            closeModal();
            getCars();
        } catch (error: any) { 
            // Берем конкретную ошибку из антд
            const serverError = error.response?.data?.message || "CHECK_REQUIRED_FIELDS";
            message.error(serverError);
            console.error("Edit Error Response:", error.response?.data);
        }
    };

    const deleteProduct = async (id: number) => {
        try {
            await axiosRequest.delete(`/Cars/${id}`);
            message.warning("UNIT_DELETED");
            getCars();
        } catch (error) { message.error("DELETE_FAILED"); }
    };

  
    const openEditModal = (car: any) => {
        setEditId(car.id);
        setModel(car.model); setYear(car.year); setPrice(car.price);
        setColor(car.color || ''); setHorsepower(car.horsepower || '');
        setTrunkVolume(car.trunkVolume || ''); setWeight(car.weight || '');
        setEngineVolume(car.engineVolume || ''); setAcceleration(car.acceleration0to100 || '');
        setTransmission(car.transmission || 0); setBodyType(car.bodyType || 0);
        setCarClass(car.class || 0); setBrandId(car.brandId);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditId(null);
        setModel(''); setYear(''); setPrice(''); setBrandId('');
    };

    useEffect(() => { getCars(); getBrands(); }, []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0f1115] text-slate-900 dark:text-slate-100 p-6 md:p-12 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <h1 className="text-5xl font-black tracking-tight text-indigo-600 dark:text-indigo-400">GARAGE.</h1>
                        <p className="text-slate-500 font-medium mt-1 uppercase text-xs tracking-[0.3em]">Fleet Administration</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-black shadow-xl transition-all active:scale-95">
                        + ADD NEW UNIT
                    </button>
                </div>

                {/* Modal (без изменений, но с message) */}
                {isModalOpen && (
                     <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-[#1a1d23] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[40px] p-8 md:p-12 shadow-2xl border border-white/10">
                            <h2 className="text-4xl font-black mb-10 dark:text-white italic uppercase">Unit_Config</h2>
                            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <input placeholder="Model" value={model} onChange={e => setModel(e.target.value)} className="input-field" required />
                                <input type="number" placeholder="Year" value={year} onChange={e => setYear(Number(e.target.value))} className="input-field" required />
                                <input type="number" placeholder="Price" value={price} onChange={e => setPrice(Number(e.target.value))} className="input-field" required />
                                {/* ... остальные инпуты ... */}
                                <select value={brandId} onChange={e => setBrandId(Number(e.target.value))} className="input-field" required>
                                    <option value="">Select Brand</option>
                                    {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                                <div className="md:col-span-3 flex gap-4 mt-8">
                                    <button type="submit" className="flex-[2] bg-indigo-600 text-white py-5 rounded-[20px] font-black">SAVE_UNIT</button>
                                    <button type="button" onClick={closeModal} className="flex-1 bg-slate-100 dark:bg-white/5 py-5 rounded-[20px] font-black">ABORT</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Grid Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {data?.map((e: any) => (
                      <div key={e.id} className="bg-white dark:bg-[#1a1d23] rounded-[40px] overflow-hidden border border-slate-200 dark:border-white/5 group hover:border-indigo-500/30 transition-all duration-500">
                            <div className="relative h-[300px] overflow-hidden">
                                <Image 
                                    src={`http://157.180.29.248:5505/api/images/${getCleanImagePath(e.carImage || e.mainImage)}`} 
                                    alt={e.model} fill className="object-cover transition-transform duration-700 group-hover:scale-110" 
                                />
                                <div className="absolute top-6 left-6 flex gap-2">
                                    <span className="px-4 py-2 bg-black/60 backdrop-blur-md text-white rounded-full text-[10px] font-black tracking-widest uppercase">
                                        {e.brand?.name || 'STOCK'}
                                    </span>
                                </div>
                            </div>

                            <div className="p-8">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h2 className="text-3xl font-black italic dark:text-white uppercase">{e.model}</h2>
                                        <p className="text-indigo-400 font-bold text-[10px] tracking-widest">{e.year} SERIES</p>
                                    </div>
                                    <button onClick={() => openEditModal(e)} className="text-[10px] font-black text-indigo-500 uppercase border border-indigo-500/20 px-4 py-2 rounded-xl hover:bg-indigo-500 hover:text-white transition-all">
                                        Edit
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-8">
                                    {/* КНОПКА ЗАКАЗАТЬ (BYE) */}
                                    <button 
                                        onClick={() => byeCar(e.id)} 
                                        className="bg-indigo-600 text-white py-4 rounded-2xl font-black text-[10px] tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
                                    >
                                        BYE_UNIT
                                    </button>
                                    {/* КНОПКА УДАЛИТЬ */}
                                    <button 
                                        onClick={() => deleteProduct(e.id)} 
                                        className="bg-red-500/10 text-red-500 py-4 rounded-2xl font-black text-[10px] tracking-widest hover:bg-red-500 hover:text-white transition-all active:scale-95"
                                    >
                                        DELETE_UNIT
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <style jsx>{` .input-field { @apply w-full p-5 rounded-[20px] bg-slate-100 dark:bg-black/20 border border-transparent focus:border-indigo-500/50 outline-none transition-all dark:text-white; } `}</style>
        </div>
    );
};

export default Page;