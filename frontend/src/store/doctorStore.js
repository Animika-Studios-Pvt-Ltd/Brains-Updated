import { create } from 'zustand';

export const useDoctorStore = create((set) => ({
  dashboardData: null,
  loading: false,
  
  fetchDashboard: async (userType) => {
    set({ loading: true });
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/doctor/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      set({ dashboardData: data.data, loading: false });
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
      set({ loading: false });
    }
  },
}));
