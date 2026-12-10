import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Ticket } from 'lucide-react';
import apiClient from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const loginSchema = z.object({
  email: z.string().email({ message: 'Format email tidak valid' }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const [error, setError] = useState<string | null>(null);

  const clinicName = import.meta.env.VITE_CLINIC_NAME || 'Arummy Fisioterapi';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setError(null);
    try {
      const response = await apiClient.post('/auth/login', data);
      if (response.data?.success === false) {
        throw new Error(response.data.message || 'Login ditolak oleh server');
      }

      const payload = response.data?.data || response.data;
      const user = payload?.user;
      const token = payload?.token;

      if (!user || !token) {
        throw new Error('Format balasan API tidak memiliki user atau token.');
      }

      if (user.role === 'pasien') {
        throw new Error('Portal ini hanya untuk staf, admin, owner, atau fisioterapis klinik.');
      }

      setAuth(user, token);
      navigate('/dashboard');
    } catch (err: any) {
      if (err.response) {
        setError(err.response?.data?.message || 'Gagal masuk. Silakan periksa email & password.');
      } else {
        setError(err.message || 'Terjadi kesalahan sistem.');
      }
    }
  };

  if (hasHydrated && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Card className="w-full border-slate-200">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Ticket className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold text-slate-900">{clinicName}</CardTitle>
        <CardDescription>
          Masuk ke Portal E-Tiket Klinik dengan akun staf / admin Rekam Medis Anda
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5 text-left">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="staf@klinik.com"
              className="h-10"
              {...register('email')}
            />
            {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5 text-left">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              className="h-10"
              {...register('password')}
            />
            {errors.password && <p className="text-xs text-rose-600">{errors.password.message}</p>}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
