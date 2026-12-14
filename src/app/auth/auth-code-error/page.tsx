import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col">
      <div className="mx-auto w-full max-w-lg min-h-screen bg-white relative shadow-2xl shadow-slate-200/40 border-x border-slate-100 flex flex-col justify-center px-6 py-12">
        <div className="text-center space-y-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-600 mb-4">
            <AlertTriangle size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Tautan Login Tidak Valid</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            Magic Link sudah kedaluwarsa, pernah digunakan, atau gagal diverifikasi. Silakan minta tautan login baru.
          </p>
          <div className="pt-4">
            <Button asChild className="w-full rounded-xl h-12 bg-indigo-600 hover:bg-indigo-700 text-white">
              <Link href="/login">
                <ArrowLeft className="mr-2 h-4 w-4" /> Kembali ke Halaman Login
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
