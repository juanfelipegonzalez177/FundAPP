'use client';
import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { Input, Button } from '@/components/ui';
import Link from 'next/link';

type Step = 'email' | 'code' | 'password' | 'done';

export default function RecoveryPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const call = async (body: object) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error inesperado');
      return true;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await call({ action: 'send', email })) setStep('code');
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await call({ action: 'verify', email, code: code.trim() })) setStep('password');
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres');
    if (await call({ action: 'reset', password })) setStep('done');
  };

  return (
    <div className="w-full max-w-[460px]">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-center text-text mb-4">RECUPERAR CONTRASEÑA</h1>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={handleSend} className="flex flex-col gap-4 w-full">
            <p className="text-center text-sm text-text-muted font-medium">
              Ingresa tu correo electrónico y te enviaremos un código de recuperación
            </p>
            <Input value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@correo.com" type="email" required />
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'ENVIANDO...' : 'ENVIAR CÓDIGO'}
            </Button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleVerify} className="flex flex-col gap-4 w-full">
            <p className="text-center text-sm text-text-muted font-medium">
              Enviamos un código a {email}. Escríbelo aquí.
            </p>
            <Input value={code} onChange={(e) => setCode(e.target.value)}
              placeholder="Código" type="text" required />
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'VERIFICANDO...' : 'VERIFICAR CÓDIGO'}
            </Button>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={handleReset} className="flex flex-col gap-4 w-full">
            <p className="text-center text-sm text-text-muted font-medium">
              Escribe tu nueva contraseña
            </p>
            <Input value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Nueva contraseña" type="password" required />
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'GUARDANDO...' : 'CAMBIAR CONTRASEÑA'}
            </Button>
          </form>
        )}

        {step === 'done' && (
          <p className="text-center text-sm font-medium text-text">
            ¡Contraseña actualizada! Ya puedes iniciar sesión.
          </p>
        )}

        <div className="text-center mt-4">
          <Link href="/login" className="text-sm font-medium text-primary hover:underline">
            Volver al inicio de sesión
          </Link>
        </div>
      </Card>
    </div>
  );
}