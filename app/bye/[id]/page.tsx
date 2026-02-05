'use client'
import { axiosRequest } from '@/utils/axios';
import message from 'antd/es/message';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation'; 
import { useEffect, useState } from 'react'

const Page = () => {
  const { id } = useParams();
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [brands, setBrands] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  async function getById() {
    try {
      let { data } = await axiosRequest.get(`/Cars/${id}`)
      setData(data);
    } catch (error) {
      console.error("Ошибка при получении данных:", error);
    }
  }

  async function getBrands() {
    try {
        const { data } = await axiosRequest.get('/Brands');
        setBrands(data);
    } catch (error) { console.error(error); }
  }

  const openEditModal = () => {
    if (!data) return;
    setModel(data.model);
    setYear(data.year);
    setPrice(data.price);
    setColor(data.color || '');
    setHorsepower(data.horsepower || '');
    setTrunkVolume(data.trunkVolume || '');
    setWeight(data.weight || '');
    setEngineVolume(data.engineVolume || '');
    setAcceleration(data.acceleration0to100 || '');
    setTransmission(data.transmission || 0);
    setBodyType(data.bodyType || 0);
    setCarClass(data.class || 0);
    setBrandId(data.brandId);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    //@ts-ignore
    formData.append('Id', id.toString()); 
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

    if (mainImage) formData.append('ImageFile', mainImage);
    if (galleryImages.length > 0) {
        galleryImages.forEach(file => formData.append('ImageFiles', file));
    }

    try {
        await axiosRequest.put(`/Cars/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        });
        
        setIsModalOpen(false);
    } catch (error: any) {
        console.error("Ошибка при обновлении:", error.response?.data);
        message.error("UPDATE_FAILED: CHECK_CONSOLE");
    }
  };

  useEffect(() => {
    if (id) {
      getById();
      getBrands();
    }
  }, [id])

  if (!data) return <div className="p-10 font-black italic bg-[#0f1115] min-h-screen text-indigo-500">LOADING_UNIT_{id}...</div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f1115] text-slate-900 dark:text-slate-100 p-6 md:p-12 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-between items-end mb-12">
            <div>
                <button onClick={() => router.back()} className="text-[10px] font-black tracking-[0.3em] text-indigo-500 mb-4 block">← BACK_TO_LIST</button>
                <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-none">
                    {data?.model}
                </h1>
            </div>
            <button 
                onClick={openEditModal}
                className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 px-8 py-4 rounded-2xl font-black text-[10px] tracking-widest hover:bg-indigo-600 hover:text-white transition-all"
            >
                EDIT_SPECIFICATIONS
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="relative h-[500px] rounded-[40px] overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl bg-white/5">
                <Image  
                    src={`http://157.180.29.248:5505/api/images/${data?.carImage}`}  
                    className="object-cover" 
                    alt={data?.model}  
                    fill
                    priority
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                {data?.images?.map((e:any) => (
                    <div key={e.id} className="relative h-48 rounded-[32px] overflow-hidden border border-slate-200 dark:border-white/10 group">
                        <Image  
                            src={`http://157.180.29.248:5505/api/images/${e.additionalImages}`}  
                            className="object-cover group-hover:scale-110 transition-transform duration-500" 
                            alt=""  
                            fill
                        />
                    </div>
                ))}
            </div>
        </div>

        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-[#1a1d23] p-8 rounded-[32px] border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Horsepower</p>
                <p className="text-2xl font-black italic">{data?.horsepower} HP</p>
            </div>
            <div className="bg-white dark:bg-[#1a1d23] p-8 rounded-[32px] border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Acceleration</p>
                <p className="text-2xl font-black italic">{data?.acceleration0to100}s</p>
            </div>
            <div className="bg-white dark:bg-[#1a1d23] p-8 rounded-[32px] border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Price</p>
                <p className="text-2xl font-black italic text-indigo-500">${data?.price?.toLocaleString()}</p>
            </div>
            <div className="bg-white dark:bg-[#1a1d23] p-8 rounded-[32px] border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Color</p>
                <p className="text-2xl font-black italic">{data?.color || 'N/A'}</p>
            </div>
        </div>

        {isModalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-[#1a1d23] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[40px] p-12 shadow-2xl border border-white/10">
                    <h2 className="text-4xl font-black mb-10 dark:text-white italic text-indigo-600">RECONFIG_UNIT</h2>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <input placeholder="Model" value={model} onChange={e => setModel(e.target.value)} className="input-field" required />
                        <input type="number" placeholder="Year" value={year} onChange={e => setYear(Number(e.target.value))} className="input-field" required />
                        <input type="number" placeholder="Price" value={price} onChange={e => setPrice(Number(e.target.value))} className="input-field" required />
                        <input placeholder="Color" value={color} onChange={e => setColor(e.target.value)} className="input-field" />
                        <input type="number" placeholder="Horsepower" value={horsepower} onChange={e => setHorsepower(Number(e.target.value))} className="input-field" />
                        <input type="number" placeholder="Trunk Vol" value={trunkVolume} onChange={e => setTrunkVolume(Number(e.target.value))} className="input-field" />
                        <input type="number" placeholder="Weight" value={weight} onChange={e => setWeight(Number(e.target.value))} className="input-field" />
                        <input type="number" step="0.1" placeholder="Engine Vol" value={engineVolume} onChange={e => setEngineVolume(Number(e.target.value))} className="input-field" />
                        <input type="number" step="0.1" placeholder="0-100 Sprint" value={acceleration} onChange={e => setAcceleration(Number(e.target.value))} className="input-field" />
                        
                        <select value={transmission} onChange={e => setTransmission(Number(e.target.value))} className="input-field">
                            <option value={0}>Automatic</option>
                            <option value={1}>Manual</option>
                            <option value={2}>Robotic</option>
                        </select>
                        <select value={brandId} onChange={e => setBrandId(Number(e.target.value))} className="input-field" required>
                            <option value="">Select Brand</option>
                            {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>

                        <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                            <input type="file" onChange={e => setMainImage(e.target.files?.[0] || null)} className="file-input-style" />
                            <input type="file" multiple onChange={e => setGalleryImages(Array.from(e.target.files || []))} className="file-input-style" />
                        </div>

                        <div className="md:col-span-3 flex gap-4 mt-8">
                            <button type="submit" className="flex-[2] bg-indigo-600 text-white py-5 rounded-[20px] font-black tracking-widest hover:bg-indigo-500 transition-all">APPLY_CHANGES</button>
                            <button type="button" onClick={closeModal} className="flex-1 bg-slate-100 dark:bg-white/5 py-5 rounded-[20px] font-black tracking-widest text-slate-400">CANCEL</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
      </div>

      <style jsx>{`
          .input-field { @apply w-full p-5 rounded-[20px] bg-slate-100 dark:bg-black/20 border border-transparent focus:border-indigo-500/50 outline-none transition-all dark:text-white; }
          .file-input-style { @apply block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-indigo-600 file:text-white cursor-pointer; }
      `}</style>
    </div>
  )
}

export default Page;