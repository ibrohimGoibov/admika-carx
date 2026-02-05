'use client'
import { axiosRequest } from '@/utils/axios';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react'

const Page = () => {
    const [data, setData] = useState([]);
    const [brands, setBrands] = useState([]);

    const [model, setModel] = useState('');
    const [brandId, setBrandId] = useState<number | ''>('');
    const [pricePerDay, setPricePerDay] = useState<number | ''>('');
    const [deposit, setDeposit] = useState<number | ''>('');
    const [year, setYear] = useState<number | ''>('');
    const [transmission, setTransmission] = useState('');
    
    const [files, setFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]); // Для превью при добавлении

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null); 

    // Универсальная чистка пути: берем только имя файла
    const getFileName = (path: string) => {
        if (!path) return '';
        const parts = path.split('/');
        return parts[parts.length - 1];
    };

    // Обработка выбора нескольких файлов
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(e.target.files || []);
        setFiles(selectedFiles);
        
        // Создаем временные ссылки для превью
        const newPreviews = selectedFiles.map(file => URL.createObjectURL(file));
        setPreviews(newPreviews);
    };

    async function getCars() {
        try {
            let { data } = await axiosRequest.get(`/RentCar/available`)
            setData(data)
        } catch (error) { console.error(error); }
    }

    async function patch(id: number) {
        try {
            await axiosRequest.patch(`/RentCar/${id}/busy`)
            getCars();
        } catch (error) { console.error(error); }
    }

    async function getBrands() {
        try {
            let { data } = await axiosRequest.get(`/Brands`)
            setBrands(data)
        } catch (error) { console.error(error); }
    }

    const openEditModal = (car: any) => {
        setEditId(car.id);
        setModel(car.model);
        setBrandId(car.brandId);
        setPricePerDay(car.pricePerDay);
        setDeposit(car.deposit);
        setYear(car.year);
        setTransmission(car.transmission);
        
        // Показываем текущие фото из базы в превью
        if (car.images && car.images.length > 0) {
            const currentPhotos = car.images.map((img: any) => 
                `http://157.180.29.248:5505/api/images/${getFileName(img.url)}`
            );
            setPreviews(currentPhotos);
        }
        
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editId) {
                const updateData = {
                    id: editId,
                    model: model,
                    brandId: Number(brandId),
                    pricePerDay: Number(pricePerDay),
                    deposit: Number(deposit),
                    year: Number(year),
                    transmission: transmission
                };
                await axiosRequest.put(`/RentCar/${editId}`, updateData);
            } else {
                const formData = new FormData();
                formData.append('Model', model);
                formData.append('BrandId', brandId.toString());
                formData.append('PricePerDay', pricePerDay.toString());
                formData.append('Deposit', deposit.toString());
                formData.append('Year', year.toString());
                formData.append('Transmission', transmission);
                files.forEach((file) => formData.append('images', file));

                await axiosRequest.post('/RentCar', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            closeModal();
            getCars();
        } catch (error) { console.error("Ошибка при сохранении:", error); }
    }

    const closeModal = () => {
        setIsModalOpen(false);
        setEditId(null);
        resetForm();
    }

    const resetForm = () => {
        setModel(''); setBrandId(''); setPricePerDay('');
        setDeposit(''); setYear(''); setTransmission('');
        setFiles([]);
        previews.forEach(url => URL.revokeObjectURL(url)); // Чистим память
        setPreviews([]);
    }

    async function deleteCar(id: number) {
        if(!confirm("Delete this car?")) return;
        try {
            await axiosRequest.delete(`/RentCar/${id}`)
            getCars();
        } catch (error) { console.error(error); }
    }

    useEffect(() => { getCars(); getBrands(); }, [])

    return (
        <div className="min-h-screen p-6 bg-slate-50 dark:bg-[#0a192f]">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <h1 className="text-4xl font-black text-blue-900 dark:text-blue-400 uppercase italic">Fleet_Management</h1>
                    <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:bg-blue-500 transition-all">+ ADD_CAR</button>
                </div>

                {isModalOpen && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-[#112240] w-full max-w-2xl rounded-[40px] p-10 border dark:border-blue-900/30 overflow-y-auto max-h-[90vh]">
                            <h2 className="text-3xl font-black mb-6 text-blue-900 dark:text-blue-400 italic uppercase">
                                {editId ? 'Reconfigure_Unit' : 'New_Deployment'}
                            </h2>
                            <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
                                <input type="text" placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} className="col-span-2 p-4 rounded-2xl border dark:bg-[#0a192f] dark:text-white font-bold" required />
                                <select value={brandId} onChange={(e) => setBrandId(Number(e.target.value))} className="p-4 rounded-2xl border dark:bg-[#0a192f] dark:text-white font-bold" required>
                                    <option value="">Select Brand</option>
                                    {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                                <input type="number" placeholder="Year" value={year} onChange={(e) => setYear(Number(e.target.value))} className="p-4 rounded-2xl border dark:bg-[#0a192f] dark:text-white font-bold" required />
                                <input type="number" placeholder="Price/Day" value={pricePerDay} onChange={(e) => setPricePerDay(Number(e.target.value))} className="p-4 rounded-2xl border dark:bg-[#0a192f] dark:text-white font-bold" required />
                                <input type="number" placeholder="Deposit" value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} className="p-4 rounded-2xl border dark:bg-[#0a192f] dark:text-white font-bold" required />
                                <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className="col-span-2 p-4 rounded-2xl border dark:bg-[#0a192f] dark:text-white font-bold" required>
                                    <option value="">Transmission</option>
                                    <option value="Automatic">Automatic</option>
                                    <option value="Manual">Manual</option>
                                </select>
                                
                                {/* ПРЕВЬЮ ГАЛЕРЕИ */}
                                <div className="col-span-2 grid grid-cols-4 gap-2">
                                    {previews.map((url, i) => (
                                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-blue-500/30">
                                            <Image src={url} fill className="object-cover" alt="preview" unoptimized />
                                        </div>
                                    ))}
                                </div>

                                {!editId && (
                                    <div className="col-span-2 p-6 border-2 border-dashed rounded-3xl dark:border-slate-700 bg-slate-50 dark:bg-black/20">
                                        <input type="file" multiple onChange={handleFileChange} className="w-full text-xs font-black text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white" />
                                    </div>
                                )}

                                <div className="col-span-2 flex gap-3 mt-6">
                                    <button type="submit" className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20">
                                        {editId ? 'UPDATE_UNIT' : 'DEPLOY_UNIT'}
                                    </button>
                                    <button type="button" onClick={closeModal} className="flex-1 bg-slate-100 dark:bg-slate-800 dark:text-white py-4 rounded-2xl font-black">ABORT</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {data.map((car: any) => (
                        <div key={car.id} className="group bg-white dark:bg-[#112240] rounded-[40px] p-6 shadow-xl border border-blue-50 dark:border-blue-900/30 flex flex-col hover:shadow-2xl transition-all duration-300 relative">
                            
                            <div className="flex justify-between items-start mb-4">
                                <Link href={`/rentid/${car.id}`} className="flex-grow">
                                    <h2 className="text-2xl font-black dark:text-white italic uppercase">{car.model}</h2>
                                    <div className="flex items-center gap-4 mt-1">
                                        <span className="text-[10px] text-blue-600 font-black uppercase tracking-widest bg-blue-50 dark:bg-blue-900/40 px-2 py-0.5 rounded-md">{car.transmission}</span>
                                        <span className="text-[10px] text-slate-400 font-bold">{car.year}</span>
                                    </div>
                                </Link>
                                <div className="flex flex-col items-end gap-2">
                                    <button onClick={() => openEditModal(car)} className="text-blue-500 font-black text-[10px] bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-lg hover:bg-blue-600 hover:text-white transition-all uppercase">Edit</button>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-bold text-slate-500">BUSY</span>
                                        <input type="checkbox" checked={!car.isAvailable} onChange={() => patch(car.id)} className="w-4 h-4 accent-blue-600" />
                                    </div>
                                </div>
                            </div>
                            
                            <Link href={`/rentid/${car.id}`}>
                                <div className="relative aspect-video rounded-[32px] overflow-hidden mb-6 bg-slate-100 dark:bg-slate-800 border border-black/5">
                                    <Image 
                                        // ИСПОЛЬЗУЕМ img.url и getFileName
                                        src={`http://157.180.29.248:5505/api/images/${getFileName(car.images?.[0]?.url || '')}`} 
                                        fill className="object-cover group-hover:scale-105 transition-transform duration-500" alt={car.model} 
                                    />
                                </div>
                            </Link>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-3xl text-center border border-blue-100/10">
                                    <span className="block text-[9px] text-slate-400 font-black uppercase tracking-tighter">Rate / Day</span>
                                    <b className="text-xl font-black text-blue-600 dark:text-blue-400">${car.pricePerDay}</b>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl text-center border border-black/5">
                                    <span className="block text-[9px] text-slate-400 font-black uppercase tracking-tighter">Security Deposit</span>
                                    <b className="text-xl font-black dark:text-slate-200">${car.deposit}</b>
                                </div>
                            </div>

                            <button onClick={() => deleteCar(car.id)} className="w-full py-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white dark:bg-red-900/10 dark:text-red-400 rounded-2xl transition-all font-black text-xs uppercase tracking-widest">
                                Terminate_Unit
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Page;