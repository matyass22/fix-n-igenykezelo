"use client";

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { submitAppointment, type SubmitResult } from './actions';
import type { AppointmentInput } from '@/lib/validation';
import { TOGGLE_UNITS, formatPrice } from '@/lib/constants';
import { FloatingInput, FloatingSelect, FloatingTextarea, fieldId } from './FloatingField';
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

// A hibaösszesítő linkjeihez
const FIELD_LABELS: Record<string, string> = {
  guestName: 'Teljes név',
  guestPhone: 'Telefonszám',
  guestEmail: 'E-mail',
  address: 'Pontos cím',
  description: 'Leírás',
  category: 'Szakág',
  items: 'Kiválasztott munkák',
};

export default function WizardClient({
  services,
  categoryNames,
  initialMode = 'WIZARD',
}: {
  services: ServiceCatalog[];
  // Szakág → név, az admin által megadott sorrendben
  categoryNames: Record<ServiceCategory, string>;
  initialMode?: Mode;
}) {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>(initialMode);

  const [step, setStep] = useState(1);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    address: '',
    description: '',
    category: '',
  });

  const fieldErrors = submitError?.fieldErrors ?? {};

  // Sikertelen beküldés után a hibaösszesítőre kerül a fókusz, így billentyűzettel és képernyőolvasóval is azonnal észrevehető
  useEffect(() => {
    if (submitError) errorRef.current?.focus();
  }, [submitError]);

  // Egy mező neve, értéke, változáskezelője és hibái egy helyen (az azonosítókat és az aria kötéseket a FloatingField adja)
  const field = (name: keyof typeof formData) => ({
    name,
    value: formData[name],
    onChange: handleInputChange,
    errors: fieldErrors[name],
  });

  const switchMode = (next: Mode) => {
    setMode(next);
    setSubmitError(null);
  };

  // Az árkalkulátorból átváltáskor a bejelentő űrlap címére kerül a fókusz, így látszik, hol folytatódik az oldal
  const simpleHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusSimpleHeading = useRef(false);

  useEffect(() => {
    if (mode === 'SIMPLE' && focusSimpleHeading.current) {
      focusSimpleHeading.current = false;
      simpleHeadingRef.current?.focus();
    }
  }, [mode]);

  const openSimpleReport = () => {
    focusSimpleHeading.current = true;
    switchMode('SIMPLE');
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

  // A szakágak az admin által megadott sorrendben, csak azok, amelyekben van elérhető szolgáltatás
  const orderedGroups = (Object.keys(categoryNames) as ServiceCategory[])
    .filter((category) => groupedServices[category])
    .map((category) => [category, groupedServices[category]] as const);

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

  const errorEntries = Object.entries(fieldErrors).filter(([, messages]) => messages?.length);

  // Fókuszálható hibaösszesítő: minden hibás mezőre linkkel, a mezők alatti hibák mellett
  const errorBanner = submitError && (
    <div
      ref={errorRef}
      role="alert"
      tabIndex={-1}
      className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700"
    >
      <div className="flex items-start gap-3 font-medium">
        <AlertCircle size={20} className="flex-shrink-0" aria-hidden="true" />
        <span>{submitError.message}</span>
      </div>
      {errorEntries.length > 0 && (
        <ul className="mt-2 ml-8 list-disc space-y-1">
          {errorEntries.map(([name, messages]) => (
            <li key={name}>
              {name === 'items' ? (
                <span>{FIELD_LABELS[name]}: {messages?.[0]}</span>
              ) : (
                <a href={`#${fieldId(name)}`} className="underline hover:no-underline">
                  {FIELD_LABELS[name] ?? name}: {messages?.[0]}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const stepClass = (n: number) => `flex items-center gap-2 ${step >= n ? 'text-brand-ring' : 'text-slate-300'}`;
  const stepNumberClass = (n: number) => `w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= n ? 'bg-brand text-white' : 'bg-slate-700'}`;

  return (
    <div>
      <div className="flex justify-center mb-8">
        <div className="bg-slate-200/70 p-1.5 rounded-2xl inline-flex flex-col sm:flex-row gap-1">
          <button
            type="button"
            onClick={() => switchMode('WIZARD')}
            aria-pressed={mode === 'WIZARD'}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              mode === 'WIZARD' ? 'bg-white text-brand shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingCart size={18} aria-hidden="true" />
            Árkalkulátor és Megrendelés
          </button>
          <button
            type="button"
            onClick={() => switchMode('SIMPLE')}
            aria-pressed={mode === 'SIMPLE'}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              mode === 'SIMPLE' ? 'bg-white text-brand shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare size={18} aria-hidden="true" />
            Általános Hibabejelentés
          </button>
        </div>
      </div>

      {mode === 'WIZARD' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative animate-fade-in">

          <ol aria-label="Megrendelés lépései" className="bg-slate-800 p-6 flex justify-between items-center text-white relative z-20">
            <li className={stepClass(1)} aria-current={step === 1 ? 'step' : undefined}>
              <span className={stepNumberClass(1)}>1</span>
              <span className="hidden sm:inline font-medium">Szolgáltatások</span>
            </li>
            <li className="flex-1 h-px bg-slate-700 mx-4" aria-hidden="true"></li>
            <li className={stepClass(2)} aria-current={step === 2 ? 'step' : undefined}>
              <span className={stepNumberClass(2)}>2</span>
              <span className="hidden sm:inline font-medium">Adatok</span>
            </li>
            <li className="flex-1 h-px bg-slate-700 mx-4" aria-hidden="true"></li>
            <li className={stepClass(3)} aria-current={step === 3 ? 'step' : undefined}>
              <span className={stepNumberClass(3)}>3</span>
              <span className="hidden sm:inline font-medium">Összegzés</span>
            </li>
          </ol>

          <div className="p-4 md:p-8">

            {step === 1 && (
              <div className="animate-rise-in">
                <h2 className="text-2xl font-bold text-slate-800 mb-6 px-2">Mire lenne szükséged?</h2>

                <div className="flex flex-col lg:flex-row gap-8 relative">

                  {/* pb-36 mobilon, hogy a kosár ne takarja ki a legalsó elemet */}
                  <div className="lg:w-2/3 space-y-4 pb-36 lg:pb-0">
                    {orderedGroups.map(([category, items]) => {
                      const isOpen = !!openCategories[category];
                      const panelId = `szolgaltatasok-${category}`;
                      const itemsInThisCategory = items.reduce((sum, item) => sum + (cart[item.id] || 0), 0);

                      return (
                        <div key={category} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                          <h3>
                            <button
                              type="button"
                              onClick={() => toggleCategory(category)}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-slate-100 transition-colors"
                            >
                              <span className="flex items-center gap-3">
                                <span className="text-lg font-extrabold text-slate-900">{categoryNames[category]}</span>
                                {itemsInThisCategory > 0 && <span className="bg-brand text-white text-xs font-bold px-2 py-1 rounded-full">{itemsInThisCategory} db</span>}
                              </span>
                              <span className="text-slate-500" aria-hidden="true">{isOpen ? <ChevronUp size={24} /> : <ChevronDown size={24} />}</span>
                            </button>
                          </h3>

                          {isOpen && (
                            <div id={panelId} className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200 bg-white">
                              {items.map((item) => {
                                const quantity = cart[item.id] || 0;
                                const isToggleUnit = TOGGLE_UNITS.includes(item.unit);

                                return (
                                  <div key={item.id} className={`p-4 rounded-2xl border-2 transition-all ${quantity > 0 ? 'border-brand bg-brand-soft' : 'border-slate-100 bg-white hover:border-slate-300'}`}>
                                    <div className="flex flex-col h-full justify-between gap-4">
                                      <div>
                                        <h4 className="font-bold text-slate-800 leading-tight">{item.name}</h4>
                                        {item.description && <p className="text-xs text-slate-500 mt-1">{item.description}</p>}
                                        <p className="text-brand font-extrabold mt-2">{formatPrice(item.price)} <span className="text-sm font-medium text-slate-500">/ {item.unit}</span></p>
                                      </div>

                                      <div className="mt-auto pt-2">
                                        {isToggleUnit ? (
                                          <button
                                            type="button"
                                            onClick={() => setExactQuantity(item.id, quantity > 0 ? 0 : 1)}
                                            aria-pressed={quantity > 0}
                                            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition-all ${
                                              quantity > 0
                                                ? 'bg-brand text-white hover:bg-brand-hover'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                            }`}
                                          >
                                            <span className="sr-only">{item.name}: </span>
                                            {quantity > 0 ? (
                                              <><CheckCircle size={18} aria-hidden="true" /> Kiválasztva</>
                                            ) : (
                                              <><Plus size={18} aria-hidden="true" /> Hozzáadás</>
                                            )}
                                          </button>
                                        ) : (
                                          <div className="flex items-center justify-between bg-slate-100 rounded-lg p-1">
                                            <button
                                              type="button"
                                              onClick={() => updateQuantity(item.id, -1)}
                                              aria-label={`${item.name}: eggyel kevesebb`}
                                              className="p-2.5 bg-white text-slate-600 hover:text-red-600 rounded-md shadow-sm transition-colors"
                                            >
                                              <Minus size={18} aria-hidden="true" />
                                            </button>
                                            <input
                                              type="number"
                                              inputMode="numeric"
                                              min="0"
                                              max="1000"
                                              value={quantity === 0 ? '' : quantity}
                                              placeholder="0"
                                              aria-label={`${item.name} mennyisége`}
                                              onChange={(e) => {
                                                const val = parseInt(e.target.value, 10);
                                                setExactQuantity(item.id, isNaN(val) ? 0 : Math.min(val, 1000));
                                              }}
                                              className="w-16 text-center font-bold text-slate-800 bg-transparent rounded outline-none focus-visible:ring-2 focus-visible:ring-brand placeholder:text-slate-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => updateQuantity(item.id, 1)}
                                              aria-label={`${item.name}: eggyel több`}
                                              className="p-2.5 bg-white text-slate-600 hover:text-brand rounded-md shadow-sm transition-colors"
                                            >
                                              <Plus size={18} aria-hidden="true" />
                                            </button>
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

                    {/* Aki nem találja a munkát a listában, ne ragadjon itt: átvált a hibabejelentésre */}
                    <p className="px-2 pt-2 text-slate-600">
                      Nem találod, amire szükséged van?{' '}
                      <button
                        type="button"
                        onClick={openSimpleReport}
                        className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover"
                      >
                        Küldj általános hibabejelentést
                      </button>
                    </p>
                  </div>

                  {/*  A kosár telefonos nézeten */}
                  <div className="lg:w-1/3">
                    {/* A kosár változását a képernyőolvasó egész mondatként jelenti be */}
                    <p className="sr-only" aria-live="polite">
                      Kosár: {totalItems} tétel, összesen {formatPrice(totalPrice)}
                    </p>
                    <div suppressHydrationWarning className="sticky bottom-4 lg:bottom-auto lg:top-6 z-30 bg-white border border-slate-200 rounded-2xl shadow-lg lg:shadow-sm overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setIsCartOpen(!isCartOpen)}
                        aria-expanded={isCartOpen}
                        aria-controls="kosar-tartalom"
                        className="w-full bg-slate-800 p-5 text-white flex justify-between items-center hover:bg-slate-900 transition-colors text-left"
                      >
                        <span className="flex items-center gap-2">
                          <ShoppingCart size={22} aria-hidden="true" />
                          <span className="font-bold text-lg">Kosár ({totalItems})</span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="font-extrabold text-lg">{formatPrice(totalPrice)}</span>
                          <span aria-hidden="true">{isCartOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}</span>
                        </span>
                      </button>

                      <div id="kosar-tartalom">
                        {isCartOpen && totalItems > 0 && (
                          <div className="max-h-64 overflow-y-auto bg-slate-50 border-b border-slate-200">
                            <ul className="p-4 space-y-3 divide-y divide-slate-200">
                              {Object.entries(cart).map(([id, quantity]) => {
                                const service = services.find(s => s.id === id)!;
                                return (
                                  <li key={id} className="pt-3 first:pt-0 flex justify-between items-start text-sm">
                                    <div className="flex-1 pr-4">
                                      <p className="font-bold text-slate-800 leading-tight">{service.name}</p>
                                      <p className="text-slate-500 text-xs mt-0.5">{quantity} x {formatPrice(service.price)}</p>
                                    </div>
                                    <div className="font-extrabold text-brand whitespace-nowrap">{formatPrice(service.price * quantity)}</div>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}

                        {isCartOpen && totalItems === 0 && (
                          <div className="p-6 text-center text-slate-500 text-sm font-medium bg-slate-50 border-b border-slate-200">A kosarad jelenleg üres.</div>
                        )}
                      </div>

                      <div className="p-4 bg-white">
                        <button type="button" onClick={() => setStep(2)} disabled={totalItems === 0} className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all ${totalItems === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-brand hover:bg-brand-hover text-white'}`}>
                          Tovább <ChevronRight size={20} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-rise-in max-w-2xl mx-auto">
                <div className="flex items-center gap-3 text-slate-800 mb-6">
                  <User size={28} className="text-brand" aria-hidden="true" />
                  <h2 className="text-2xl font-bold">Kapcsolattartási adatok</h2>
                </div>
                {errorBanner}
                <div className="grid grid-cols-1 gap-5">
                  <FloatingInput {...field('guestName')} label="Teljes név" type="text" autoComplete="name" required />
                  <FloatingInput {...field('guestEmail')} label="E-mail" type="email" autoComplete="email" required />
                  <FloatingInput {...field('guestPhone')} label="Telefonszám" type="tel" autoComplete="tel" required hint="Például: +36 30 123 4567" />
                  <FloatingInput {...field('address')} label="Pontos cím" type="text" autoComplete="street-address" required hint="Irányítószám, település, utca, házszám" />
                  <FloatingTextarea {...field('description')} label="Megjegyzés (opcionális)" rows={3} hint="Mikor kereshetjük? Van-e valamilyen speciális körülmény?" />
                </div>
                <div className="mt-8 flex justify-between">
                  <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all">
                    <ChevronLeft size={20} aria-hidden="true" /> Vissza
                  </button>
                  <button type="button" onClick={() => setStep(3)} disabled={!formData.guestName || !formData.guestEmail || !formData.guestPhone || !formData.address} className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white bg-brand hover:bg-brand-hover disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-all">
                    Összegzés <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-rise-in max-w-4xl mx-auto">
                <div className="flex items-center gap-3 text-slate-800 mb-6">
                  <CheckCircle size={28} className="text-brand" aria-hidden="true" />
                  <h2 className="text-2xl font-bold">Rendelés áttekintése</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">Kiválasztott munkák</h3>
                    <ul className="space-y-4 mb-6">
                      {Object.entries(cart).map(([id, quantity]) => {
                        const service = services.find(s => s.id === id)!;
                        return (
                          <li key={id} className="flex justify-between text-sm">
                            <span className="text-slate-700"><span className="font-bold">{quantity}x</span> {service.name}</span>
                            <span className="font-bold text-slate-900">{formatPrice(service.price * quantity)}</span>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="flex justify-between items-end border-t border-slate-200 pt-4">
                      <span className="font-bold text-slate-600">Fizetendő összesen:</span>
                      <span className="text-2xl font-extrabold text-brand">{formatPrice(totalPrice)}</span>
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
                  <button type="button" onClick={() => setStep(2)} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all">
                    <ChevronLeft size={20} aria-hidden="true" /> Vissza
                  </button>
                  <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-lg text-white bg-brand hover:bg-brand-hover disabled:bg-slate-300 disabled:text-slate-600 transition-all">
                    {isSubmitting ? 'Feldolgozás...' : 'Megrendelés véglegesítése'} <CheckCircle size={20} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'SIMPLE' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative p-6 md:p-10 animate-fade-in max-w-3xl mx-auto">

          <div className="flex items-start gap-4 text-slate-800 mb-8 border-b border-slate-100 pb-6">
            <div className="bg-brand-soft text-brand p-3 rounded-xl">
              <AlertCircle size={28} aria-hidden="true" />
            </div>
            <div>
              <h2 ref={simpleHeadingRef} tabIndex={-1} className="text-2xl font-bold scroll-mt-6">Általános Hibabejelentés</h2>
              <p className="text-slate-500 mt-1 text-sm md:text-base">
                Nem tudja pontosan beazonosítani a hibát? Semmi gond! Írja le nekünk minél részletesebben a problémát, adja meg az adatait, és munkatársunk hamarosan felveszi Önnel a kapcsolatot a megoldással.
              </p>
            </div>
          </div>

          {errorBanner && <div className="mb-6">{errorBanner}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FloatingInput {...field('guestName')} label="Teljes név" type="text" autoComplete="name" required />
            <FloatingInput {...field('guestPhone')} label="Telefonszám" type="tel" autoComplete="tel" required hint="Például: +36 30 123 4567" />
            <FloatingInput {...field('guestEmail')} label="E-mail (opcionális)" type="email" autoComplete="email" />
            <FloatingSelect {...field('category')} label="Szakág (opcionális)">
              <option value="">Nem tudom / egyéb</option>
              {Object.entries(categoryNames).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </FloatingSelect>
            <FloatingInput {...field('address')} className="md:col-span-2" label="Pontos cím" type="text" autoComplete="street-address" required hint="Irányítószám, település, utca, házszám" />
            <FloatingTextarea {...field('description')} className="md:col-span-2" label="Probléma részletes leírása" rows={5} required hint="Írd le, mit tapasztaltál, mi nem működik." />
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end items-center gap-4">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.guestName || !formData.guestPhone || !formData.address || !formData.description}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-4 rounded-xl font-bold text-lg text-white bg-brand hover:bg-brand-hover disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-all"
            >
              {isSubmitting ? 'Küldés folyamatban...' : 'Hibabejelentés elküldése'} <CheckCircle size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
