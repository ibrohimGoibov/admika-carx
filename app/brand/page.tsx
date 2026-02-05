'use client'
import { axiosRequest } from '@/utils/axios';
import Image from 'next/image';
import { useEffect, useState } from 'react'

const Page = () => {
    const [data, setData] = useState([]);
    const [name, setName] = useState('');
    const [country, setCountry] = useState('');
    
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string>(''); 
    
    const [editId, setEditId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const getFileName = (path: string) => {
        if (!path) return '';
        // Если путь содержит слеши, берем последнюю часть, если нет — возвращаем как есть
        const parts = path.split('/');
        return parts[parts.length - 1];
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            // Создаем временную ссылку для локального файла (для ADD)
            setPreview(URL.createObjectURL(selectedFile)); 
        }
    };

    async function getBrands() {
        try {
            let { data } = await axiosRequest.get(`/Brands`)
            setData(data)
        } catch (error) { console.error(error); }
    }

    const openEditModal = (brand: any) => {
        setEditId(brand.id);
        setName(brand.name);
        setCountry(brand.country);
        // Для EDIT берем картинку с сервера, очищая путь
        const fileName = getFileName(brand.brandImage);
        setPreview(`http://157.180.29.248:5505/api/images/${fileName}`);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setEditId(null); 
        setName(''); 
        setCountry(''); 
        setFile(null);
        // Важно: освобождаем память от временной ссылки
        if (preview.startsWith('blob:')) {
            URL.revokeObjectURL(preview);
        }
        setPreview(''); 
        setIsModalOpen(false);
    };

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        const formData = new FormData();
        formData.append('Name', name);
        formData.append('Country', country);
        
        // Ключевой момент: отправляем файл, если он был выбран
        if (file) {
            formData.append('BrandImage', file);
        }

        try {
            if (editId) { 
                await axiosRequest.put(`/Brands/${editId}`, formData); 
            } else { 
                await axiosRequest.post('/Brands', formData); 
            }
            closeModal();
            getBrands();
        } catch (error) { 
            console.error("Ошибка при сохранении:", error); 
        }
    }

    async function deleteBrands(id: number) {
        try {
            await axiosRequest.delete(`/Brands/${id}`)
            getBrands();
        } catch (error) { console.error(error); }
    }

    useEffect(() => { getBrands() }, [])

    return (
        <div className="min-h-screen p-6 transition-colors">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <h1 className="text-4xl font-black text-blue-900 dark:text-blue-400 italic uppercase">Brands_Hub</h1>
                    <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-black transition-all shadow-lg active:scale-95">
                        + ADD_BRAND
                    </button>
                </div>

                {isModalOpen && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-[#112240] w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-blue-100 dark:border-blue-900/30">
                            <h2 className="text-2xl font-black mb-6 text-blue-900 dark:text-blue-400 italic uppercase">
                                {editId ? 'Config_Brand' : 'New_Brand'}
                            </h2>
                            <form onSubmit={handleSave} className="space-y-4">
                                <input placeholder="Brand Name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
                                <input placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} className="input-field" required />
                                
                                <div className="relative h-40 w-full bg-slate-100 dark:bg-[#0a192f] rounded-2xl overflow-hidden border-2 border-dashed border-blue-200 dark:border-slate-700 flex items-center justify-center">
                                    {preview ? (
                                        <Image src={preview} fill className="object-contain p-2" alt="preview" unoptimized />
                                    ) : (
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-slate-400 uppercase">No file selected</p>
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                                    <input 
                                        type="file" 
                                        accept="image/*"
                                        onChange={handleFileChange} 
                                        className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white file:font-black cursor-pointer" 
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="submit" className="flex-[2] bg-blue-600 text-white font-black py-4 rounded-xl shadow-lg hover:bg-blue-500 transition-all">
                                        {editId ? 'UPDATE_BRAND' : 'SAVE_NEW_BRAND'}
                                    </button>
                                    <button type="button" onClick={closeModal} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-400 font-black py-4 rounded-xl">ABORT</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Grid с брендами */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {data.map((e: any) => (
                        <div key={e.id} className="group bg-white dark:bg-[#112240] rounded-[32px] p-6 shadow-xl border border-blue-50 dark:border-blue-900/30 flex flex-col hover:scale-[1.02] transition-all duration-300">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 italic uppercase leading-none">{e.name}</h1>
                                    <span className="inline-block mt-2 px-3 py-1 text-[9px] font-black tracking-widest bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 rounded-full uppercase">{e.country}</span>
                                </div>
                                <button onClick={() => openEditModal(e)} className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl font-black text-[10px] hover:bg-blue-600 hover:text-white transition-all">EDIT</button>
                            </div>

                            <div className="grid grid-cols-1 gap-3 mb-6 flex-grow">
                                <div className="relative aspect-video w-full overflow-hidden rounded-[24px] bg-slate-100 dark:bg-[#0a192f] border border-slate-200 dark:border-white/5">
                                    <Image 
                                        src={`http://157.180.29.248:5505/api/images/${getFileName(e.brandImage)}`} 
                                        fill 
                                        className="object-contain p-4 group-hover:scale-110 transition-transform duration-500" 
                                        alt={e.name} 
                                    />
                                </div>
                            </div>
                            
                            <button className="w-full py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all font-black text-[10px] tracking-widest uppercase" onClick={() => deleteBrands(e.id)}>DELETE_BRAND</button>
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
                .input-field { @apply w-full p-4 rounded-xl border dark:bg-[#0a192f] dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 font-bold placeholder:text-slate-500; }
            `}</style>
        </div>
    )
}

export default Page;