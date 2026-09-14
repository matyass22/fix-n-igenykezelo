"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { submitAppointment, type SubmitResult } from './actions';
import type { AppointmentInput } from '@/lib/validation';
import { CATEGORY_NAMES, TOGGLE_UNITS, formatPrice } from '@/lib/constants';
import {
  ChevronRight,
  ChevronLeft,
  ShoppingCart,
  User,
  CheckCircle,
  Plus,
  Minus,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MessageSquare
} from 'lucide-react';

type Mode = 'WIZARD' | 'SIMPLE';
type SubmitError = Extract<SubmitResult, { ok: false }>;

const inputClass = "w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all";
const labelClass = "block text-sm font-bold text-slate-700 mb-2";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="mt-1.5 text-sm font-medium text-red-600">{messages[0]}</p>;
}

export default function WizardClient({ services }: { services: ServiceCatalog[] }) {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>('WIZARD');

  const [step, setStep] = useState(1);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [formData, setFormData] = useState({
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    address: '',
    description: '',
    category: '',
  });

  const fieldErrors = submitError?.fieldErrors ?? {};

  const switchMode = (next: Mode) => {
    setMode(next);
    setSubmitError(null);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      const newCart = { ...prev };
      if (next === 0) delete newCart[id];
      else newCart[id] = next;
      return newCart;
    });
  };

  const setExactQuantity = (id: string, val: number) => {
    setCart((prev) => {
      const newCart = { ...prev };
      const next = Math.max(0, val);
      if (next === 0) delete newCart[id];
      else newCart[id] = next;
      return newCart;
    });
  };

  const totalPrice = Object.entries(cart).reduce((sum, [id, quantity]) => {
    const service = services.find(s => s.id === id);
    return sum + (service?.price || 0) * quantity;
  }, 0);

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  const groupedServices = services.reduce((acc, service) => {
    if (!acc[service.category]) acc[service.category] = [];
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, ServiceCatalog[]>);

  const toggleCategory = (category: string) => {
    setOpenCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    // Árat nem küldünk: a szerver a katalógusból számol
    const payload: AppointmentInput = {
      mode,
      ...formData,
      category: mode === 'SIMPLE' && formData.category ? (formData.category as ServiceCategory) : null,
      items: mode === 'WIZARD'
        ? Object.entries(cart).map(([catalogId, quantity]) => ({ catalogId, quantity }))
        : [],
    };

    try {
      const result = await submitAppointment(payload);
      if (result.ok) {
        router.push('/felmeres/sikeres');
        return;
      }

      setSubmitError(result);
      // A kapcsolattartási adatok hibáit a 2. lépésben lehet javítani
      if (mode === 'WIZARD' && Object.keys(result.fieldErrors ?? {}).some(key => key !== 'items')) {
        setStep(2);
      }
    } catch (error) {
      console.error("Hiba történt a beküldéskor:", error);
      setSubmitError({ ok: false, message: 'Hiba történt a beküldés során. Kérlek, próbáld újra!' });
    }

    setIsSubmitting(false);
  };

  const errorBanner = submitError && (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-sm font-medium text-red-700">
      <AlertCircle size={20} className="flex-shrink-0" />
      <span>{submitError.message}</span>
    </div>
  );

  return (
    <div>
      <div className="flex justify-center mb-8">
        <div className="bg-slate-200/70 p-1.5 rounded-2xl inline-flex flex-col sm:flex-row gap-1">
          <button
            onClick={() => switchMode('WIZARD')}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              mode === 'WIZARD' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShoppingCart size={18} />
            Árkalkulátor és Megrendelés
          </button>
          <button
            onClick={() => switchMode('SIMPLE')}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              mode === 'SIMPLE' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare size={18} />
            Általános Hibabejelentés
          </button>
        </div>
      </div>

      {mode === 'WIZARD' && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative animate-in fade-in zoom-in-95 duration-300">

          <div className="bg-slate-800 p-6 flex justify-between items-center text-white relative z-20">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-400' : 'text-slate-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-blue-500 text-white' : 'bg-slate-700'}`}>1</div>
              <span className="hidden sm:inline font-medium">Szolgáltatások</span>
            </div>
            <div className="flex-1 h-px bg-slate-700 mx-4"></div>
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-400' : 'text-slate-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-blue-500 text-white' : 'bg-slate-700'}`}>2</div>
              <span className="hidden sm:inline font-medium">Adatok</span>
            </div>
            <div className="flex-1 h-px bg-slate-700 mx-4"></div>
            <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-400' : 'text-slate-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-blue-500 text-white' : 'bg-slate-700'}`}>3</div>
              <span className="hidden sm:inline font-medium">Összegzés</span>
            </div>
          </div>

          <div className="p-4 md:p-8">

            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-2xl font-bold text-slate-800 mb-6 px-2">Mire lenne szükséged?</h2>

                <div className="flex flex-col lg:flex-row gap-8 relative">

                  {/* pb-36 mobilon, hogy a kosár ne takarja ki a legalsó elemet */}
                  <div className="lg:w-2/3 space-y-4 pb-36 lg:pb-0">
                    {Object.entries(groupedServices).map(([category, items]) => {
                      const isOpen = openCategories[category];
                      const itemsInThisCategory = items.reduce((sum, item) => sum + (cart[item.id] || 0), 0);

                      return (
                        <div key={category} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                          <button onClick={() => toggleCategory(category)} className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-slate-100 transition-colors">
                            <div className="flex items-center gap-3">
                              <h3 className="text-lg font-extrabold text-slate-900">{CATEGORY_NAMES[category as ServiceCategory] ?? category}</h3>
                              {itemsInThisCategory > 0 && <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">{itemsInThisCategory} db</span>}
                            </div>
                            <div className="text-slate-500">{isOpen ? <ChevronUp size={24} /> : <ChevronDown size={24} />}</div>
                          </button>

                          {isOpen && (
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200 bg-white">
                              {items.map((item) => {
                                const quantity = cart[item.id] || 0;
                                const isToggleUnit = TOGGLE_UNITS.includes(item.unit);

                                return (
                                  <div key={item.id} className={`p-4 rounded-2xl border-2 transition-all ${quantity > 0 ? 'border-blue-500 bg-blue-50/30' : 'border-slate-100 bg-white hover:border-slate-300'}`}>
                                    <div className="flex flex-col h-full justify-between gap-4">
                                      <div>
                                        <h4 className="font-bold text-slate-800 leading-tight">{item.name}</h4>
                                        {item.description && <p className="text-xs text-slate-500 mt-1">{item.description}</p>}
                                        <p className="text-blue-600 font-extrabold mt-2">{formatPrice(item.price)} <span className="text-sm font-medium text-slate-500">/ {item.unit}</span></p>
                                      </div>

                                      <div className="mt-auto pt-2">
                                        {isToggleUnit ? (
                                          <button
                                            onClick={() => setExactQuantity(item.id, quantity > 0 ? 0 : 1)}
                                            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition-all ${
                                              quantity > 0
                                                ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                            }`}
                                          >
                                            {quantity > 0 ? (
                                              <><CheckCircle size={18} /> Kiválasztva</>
                                            ) : (
                                              <><Plus size={18} /> Hozzáadás</>
                                            )}
                                          </button>
                                        ) : (
                                          <div className="flex items-center justify-between bg-slate-100 rounded-lg p-1">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="p-2 bg-white text-slate-600 hover:text-red-600 rounded-md shadow-sm transition-colors"><Minus size={18} /></button>
                                            <input
                                              type="number"
                                              min="0"
                                              max="1000"
                                              value={quantity === 0 ? '' : quantity}
                                              placeholder="0"
                                              onChange={(e) => {
                                                const val = parseInt(e.target.value, 10);
                                                setExactQuantity(item.id, isNaN(val) ? 0 : Math.min(val, 1000));
                                              }}
                                              className="w-16 text-center font-bold text-slate-800 bg-transparent outline-none placeholder:text-slate-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            />
                                            <button onClick={() => updateQuantity(item.id, 1)} className="p-2 bg-white text-slate-600 hover:text-blue-600 rounded-md shadow-sm transition-colors"><Plus size={18} /></button>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/*  A kosár telefonos nézeten */}
                  <div className="lg:w-1/3">
                    <div suppressHydrationWarning className="sticky bottom-4 lg:bottom-auto lg:top-6 z-30 bg-white border-2 border-blue-100 rounded-2xl shadow-2xl overflow-hidden">
                      <div onClick={() => setIsCartOpen(!isCartOpen)} className="bg-blue-600 p-5 text-white flex justify-between items-center cursor-pointer hover:bg-blue-700 transition-colors">
                        <div className="flex items-center gap-2">
                          <ShoppingCart size={22} />
                          <span className="font-bold text-lg">Kosár ({totalItems})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-lg">{formatPrice(totalPrice)}</span>
                          {isCartOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
                        </div>
                      </div>

                      {isCartOpen && totalItems > 0 && (
                        <div className="max-h-64 overflow-y-auto bg-slate-50 border-b border-slate-200">
                          <div className="p-4 space-y-3 divide-y divide-slate-200">
                            {Object.entries(cart).map(([id, quantity]) => {
                              const service = services.find(s => s.id === id)!;
                              return (
                                <div key={id} className="pt-3 first:pt-0 flex justify-between items-start text-sm">
                                  <div className="flex-1 pr-4">
                                    <p className="font-bold text-slate-800 leading-tight">{service.name}</p>
                                    <p className="text-slate-500 text-xs mt-0.5">{quantity} x {formatPrice(service.price)}</p>
                                  </div>
                                  <div className="font-extrabold text-blue-600 whitespace-nowrap">{formatPrice(service.price * quantity)}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {isCartOpen && totalItems === 0 && (
                        <div className="p-6 text-center text-slate-500 text-sm font-medium bg-slate-50 border-b border-slate-200">A kosarad jelenleg üres.</div>
                      )}

                      <div className="p-4 bg-white">
                        <button onClick={() => setStep(2)} disabled={totalItems === 0} className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all ${totalItems === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md'}`}>
                          Tovább <ChevronRight size={20} />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 max-w-2xl mx-auto">
                <div className="flex items-center gap-3 text-slate-800 mb-6">
                  <User size={28} className="text-blue-600" />
                  <h2 className="text-2xl font-bold">Kapcsolattartási adatok</h2>
                </div>
                {errorBanner}
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className={labelClass}>Teljes név *</label>
                    <input type="text" name="guestName" value={formData.guestName} onChange={handleInputChange} required placeholder="pl. Kiss Gábor" className={inputClass} />
                    <FieldError messages={fieldErrors.guestName} />
                  </div>
                  <div>
                    <label className={labelClass}>Email *</label>
                    <input type="email" name="guestEmail" value={formData.guestEmail} onChange={handleInputChange} required placeholder="pl. kiss.gabor@example.com" className={inputClass} />
                    <FieldError messages={fieldErrors.guestEmail} />
                  </div>
                  <div>
                    <label className={labelClass}>Telefonszám *</label>
                    <input type="tel" name="guestPhone" value={formData.guestPhone} onChange={handleInputChange} required placeholder="+36 30 123 4567" className={inputClass} />
                    <FieldError messages={fieldErrors.guestPhone} />
                  </div>
                  <div>
                    <label className={labelClass}>Pontos cím *</label>
                    <input type="text" name="address" value={formData.address} onChange={handleInputChange} required placeholder="Irányítószám, Település, Utca, Házszám" className={inputClass} />
                    <FieldError messages={fieldErrors.address} />
                  </div>
                  <div>
                    <label className={labelClass}>Egyéb megjegyzés a hibához (Opcionális)</label>
                    <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} placeholder="Mikor kereshetjük? Van-e valamilyen speciális körülmény?" className={`${inputClass} resize-none`}></textarea>
                    <FieldError messages={fieldErrors.description} />
                  </div>
                </div>
                <div className="mt-8 flex justify-between">
                  <button onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all">
                    <ChevronLeft size={20} /> Vissza
                  </button>
                  <button onClick={() => setStep(3)} disabled={!formData.guestName || !formData.guestEmail || !formData.guestPhone || !formData.address} className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed shadow-md transition-all">
                    Összegzés <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-4xl mx-auto">
                <div className="flex items-center gap-3 text-slate-800 mb-6">
                  <CheckCircle size={28} className="text-blue-600" />
                  <h2 className="text-2xl font-bold">Rendelés áttekintése</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">Kiválasztott munkák</h3>
                    <div className="space-y-4 mb-6">
                      {Object.entries(cart).map(([id, quantity]) => {
                        const service = services.find(s => s.id === id)!;
                        return (
                          <div key={id} className="flex justify-between text-sm">
                            <span className="text-slate-700"><span className="font-bold">{quantity}x</span> {service.name}</span>
                            <span className="font-bold text-slate-900">{formatPrice(service.price * quantity)}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between items-end border-t border-slate-200 pt-4">
                      <span className="font-bold text-slate-600">Fizetendő összesen:</span>
                      <span className="text-2xl font-extrabold text-blue-600">{formatPrice(totalPrice)}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">Megadott adatok</h3>
                    <ul className="space-y-3 text-sm text-slate-700">
                      <li><span className="font-bold text-slate-900">Név:</span> {formData.guestName}</li>
                      <li><span className="font-bold text-slate-900">E-mail:</span> {formData.guestEmail}</li>
                      <li><span className="font-bold text-slate-900">Telefon:</span> {formData.guestPhone}</li>
                      <li><span className="font-bold text-slate-900">Cím:</span> {formData.address}</li>
                      {formData.description && <li><span className="font-bold text-slate-900">Megjegyzés:</span> {formData.description}</li>}
                    </ul>
                  </div>
                </div>
                {errorBanner}
                <div className="mt-8 flex justify-between items-center">
                  <button onClick={() => setStep(2)} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all">
                    <ChevronLeft size={20} /> Vissza
                  </button>
                  <button onClick={handleSubmit} disabled={isSubmitting} className="flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-lg text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 shadow-lg shadow-emerald-200 transition-all">
                    {isSubmitting ? 'Feldolgozás...' : 'Megrendelés véglegesítése'} <CheckCircle size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'SIMPLE' && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative p-6 md:p-10 animate-in fade-in zoom-in-95 duration-300 max-w-3xl mx-auto">

          <div className="flex items-start gap-4 text-slate-800 mb-8 border-b border-slate-100 pb-6">
            <div className="bg-amber-100 text-amber-600 p-3 rounded-2xl">
              <AlertCircle size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Általános Hibabejelentés</h2>
              <p className="text-slate-500 mt-1 text-sm md:text-base">
                Nem tudja pontosan beazonosítani a hibát? Semmi gond! Írja le nekünk minél részletesebben a problémát, adja meg az adatait, és munkatársunk hamarosan felveszi Önnel a kapcsolatot a megoldással.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Teljes név *</label>
              <input type="text" name="guestName" value={formData.guestName} onChange={handleInputChange} required placeholder="pl. Kiss Gábor" className={inputClass} />
              <FieldError messages={fieldErrors.guestName} />
            </div>
            <div>
              <label className={labelClass}>Telefonszám *</label>
              <input type="tel" name="guestPhone" value={formData.guestPhone} onChange={handleInputChange} required placeholder="+36 30 123 4567" className={inputClass} />
              <FieldError messages={fieldErrors.guestPhone} />
            </div>
            <div>
              <label className={labelClass}>E-mail (Opcionális)</label>
              <input type="email" name="guestEmail" value={formData.guestEmail} onChange={handleInputChange} placeholder="pl. kiss.gabor@example.com" className={inputClass} />
              <FieldError messages={fieldErrors.guestEmail} />
            </div>
            <div>
              <label className={labelClass}>Szakág (Opcionális)</label>
              <select name="category" value={formData.category} onChange={handleInputChange} className={inputClass}>
                <option value="">Nem tudom / egyéb</option>
                {Object.entries(CATEGORY_NAMES).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Pontos cím *</label>
              <input type="text" name="address" value={formData.address} onChange={handleInputChange} required placeholder="Irányítószám, Település, Utca, Házszám" className={inputClass} />
              <FieldError messages={fieldErrors.address} />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Probléma részletes leírása *</label>
              <textarea name="description" value={formData.description} onChange={handleInputChange} required rows={5} placeholder="Kérlek írd le, mit tapasztaltál, mi nem működik..." className={`${inputClass} resize-none`}></textarea>
              <FieldError messages={fieldErrors.description} />
            </div>
          </div>

          {errorBanner && <div className="mt-6">{errorBanner}</div>}

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end items-center gap-4">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.guestName || !formData.guestPhone || !formData.address || !formData.description}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-4 rounded-xl font-bold text-lg text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed shadow-md transition-all"
            >
              {isSubmitting ? 'Küldés folyamatban...' : 'Hibabejelentés elküldése'} <CheckCircle size={20} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
