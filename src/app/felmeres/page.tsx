"use client";

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createTicket } from '../actions'; 

export default function SurveyPage() {
  const searchParams = useSearchParams();
  const kategoria = searchParams.get('kategoria');

  // Közös stílus a beviteli mezőknek, hogy ne kelljen 4x leírni
  const inputStyles = "w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-lg font-medium placeholder:text-slate-400 placeholder:font-normal focus:bg-white focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm";
  
  const labelStyles = "block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2 ml-1";

  return (
    <div className="min-h-screen bg-slate-100 py-12 px-6 flex items-center justify-center">
      <div className="max-w-2xl w-full mx-auto bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
        
        <header className="mb-8 border-b border-slate-100 pb-6">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-3">Felmérés és Árajánlat</h1>
          <p className="text-slate-500 text-lg leading-relaxed">
            Kérjük, add meg az adataidat és a probléma rövid leírását. Diszpécserünk hamarosan felveszi veled a kapcsolatot!
          </p>
        </header>

        <form action={createTicket} className="space-y-6">
          <input type="hidden" name="kategoria" value={kategoria || ''} />

          {kategoria && (
            <div className="bg-blue-50 text-blue-800 p-5 rounded-2xl font-medium border border-blue-100 flex items-center gap-3 mb-8 shadow-sm">
              <span className="opacity-75">Kiválasztott szakterület:</span>
              <span className="uppercase font-bold text-lg">{kategoria}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelStyles}>Név</label>
              <input 
                type="text" 
                name="name" 
                required 
                className={inputStyles} 
                placeholder="Kovács János" 
              />
            </div>
            <div>
              <label className={labelStyles}>Telefonszám</label>
              <input 
                type="tel" 
                name="phone" 
                required 
                className={inputStyles} 
                placeholder="+36 30 123 4567" 
              />
            </div>
          </div>

          <div>
            <label className={labelStyles}>Munkavégzés pontos címe</label>
            <input 
              type="text" 
              name="address" 
              required 
              className={inputStyles} 
              placeholder="1111 Budapest, Példa utca 12." 
            />
          </div>

          <div>
            <label className={labelStyles}>Probléma vagy feladat leírása</label>
            <textarea 
              name="description" 
              required 
              rows={5} 
              className={`${inputStyles} resize-none`} 
              placeholder="Kérlek írd le röviden, miben segíthetünk... (pl. Nem indul a klíma, vagy újra kell húzni a villanyt a konyhában)"
            ></textarea>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-center justify-between pt-8 mt-4">
            <Link 
              href="/" 
              className="mt-4 sm:mt-0 text-slate-500 hover:text-slate-800 font-bold transition-colors px-4 py-3"
            >
              &larr; Mégse, vissza
            </Link>
            <button 
              type="submit" 
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-lg py-4 px-10 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-0.5"
            >
              Igény beküldése
            </button>
          </div>
        </form>
        
      </div>
    </div>
  );
}