import { axiosRequest } from '@/utils/axios'
import { create } from 'zustand'

export const useBearStore = create((set, get:any) => ({
  data: [],
  loading: false,

  getProduct: async () => {
    set({ loading: true })
    try {
      const { data } = await axiosRequest.get('/Cars')
      set({ data, loading: false })
    } catch {
      set({ loading: false })
    }
  },

  deleteProduct: async (id: number) => {
    set({ loading: true })
    try {
      await axiosRequest.delete(`/Cars/${id}`)
      set({ loading: false })
      get().getProduct();
    } catch(error) {
      set({ loading: false })
      console.error(error);
    }
  }
}))
