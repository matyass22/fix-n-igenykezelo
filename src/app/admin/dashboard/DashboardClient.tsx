"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
  Clock, MapPin, Phone, Mail, CheckCircle, Trash2,
  PlayCircle, Inbox, Loader, CheckCircle2,
  RefreshCcw, ShoppingCart, Receipt, Pencil, StickyNote, History
} from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { updateTicketStatus, deleteTicket, hardDeleteTicket } from './actions';
import { CATEGORY_NAMES, formatDateTime, formatPrice, isTicketEditable } from '@/lib/constants';

// Jegy + tételek + katalógus (a szerkesztő oldal is ezt használja)
export type TicketWithItems = Prisma.AppointmentGetPayload<{
  include: { items: { include: { serviceCatalog: true } } };
}>;

// A dashboard/page.tsx lekérdezésének pontos típusa: a fentiek + a naplóbejegyzések száma
type DashboardTicket = Prisma.AppointmentGetPayload<{
  include: { items: { include: { serviceCatalog: true } }; _count: { select: { logs: true } } };
}>;

export default function DashboardClient({ tickets }: { tickets: DashboardTicket[] }) {
  const [activeTab, setActiveTab] = useState('pending');

  const pendingTickets = tickets.filter(t => t.status === 'PENDING');
  const inProgressTickets = tickets.filter(t => t.status === 'IN_PROGRESS');
  const completedTickets = tickets.filter(t => t.status === 'COMPLETED');
  const deletedTickets = tickets.filter(t => t.status === 'DELETED');

  let displayTickets = pendingTickets;
  if (activeTab === 'in_progress') displayTickets = inProgressTickets;
  if (activeTab === 'completed') displayTickets = completedTickets;
  if (activeTab === 'deleted') displayTickets = deletedTickets;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return { text: 'ÚJ IGÉNY', color: 'bg-amber-100 text-amber-700' };
      case 'IN_PROGRESS': return { text: 'FOLYAMATBAN', color: 'bg-blue-100 text-blue-700' };
      case 'COMPLETED': return { text: 'KÉSZ / LEZÁRVA', color: 'bg-emerald-100 text-emerald-700' };
      case 'DELETED': return { text: 'TÖRÖLVE', color: 'bg-red-100 text-red-700' };
      default: return { text: status, color: 'bg-slate-100 text-slate-700' };
    }
  };

  return (
    <>
      {/* --- FÜLEK (TABS) --- */}
      <div className="flex flex-col sm:flex-row gap-2 bg-slate-200/50 p-1.5 rounded-2xl mb-8 overflow-x-auto">
        <button type="button" onClick={() => setActiveTab('pending')} aria-pressed={activeTab === 'pending'} className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'pending' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}>
          <Inbox size={18} aria-hidden="true" /> Új igények
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'pending' ? 'bg-amber-100' : 'bg-slate-200'}`}>{pendingTickets.length}</span>
        </button>

        <button type="button" onClick={() => setActiveTab('in_progress')} aria-pressed={activeTab === 'in_progress'} className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'in_progress' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}>
          <Loader size={18} aria-hidden="true" /> Folyamatban
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'in_progress' ? 'bg-blue-100' : 'bg-slate-200'}`}>{inProgressTickets.length}</span>
        </button>

        <button type="button" onClick={() => setActiveTab('completed')} aria-pressed={activeTab === 'completed'} className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'completed' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}>
          <CheckCircle2 size={18} aria-hidden="true" /> Befejezve
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'completed' ? 'bg-emerald-100' : 'bg-slate-200'}`}>{completedTickets.length}</span>
        </button>

        <button type="button" onClick={() => setActiveTab('deleted')} aria-pressed={activeTab === 'deleted'} className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'deleted' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}>
          <Trash2 size={18} aria-hidden="true" /> Kuka
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'deleted' ? 'bg-red-100' : 'bg-slate-200'}`}>{deletedTickets.length}</span>
        </button>
      </div>

      {/* --- KÁRTYÁK LISTÁZÁSA --- */}
      <div className="grid grid-cols-1 gap-6">
        {displayTickets.map(ticket => {
          const badge = getStatusBadge(ticket.status);

          // Végösszeg és kategóriák: kosaras jegynél a tételekből, hibabejelentésnél a megadott szakágból
          const totalPrice = ticket.items.reduce((sum, item) => sum + (item.priceAtBooking * item.quantity), 0);
          // Az egyeztetés során változott-e a végösszeg az ügyfél által beküldötthöz képest
          const totalChanged = ticket.originalTotal !== null && ticket.originalTotal !== totalPrice;
          const uniqueCategories = ticket.items.length > 0
            ? Array.from(new Set(ticket.items.map(i => i.serviceCatalog.category)))
            : ticket.category ? [ticket.category] : [];

          return (
            <div key={ticket.id} className={`bg-white p-6 rounded-2xl shadow-sm border ${ticket.status === 'DELETED' ? 'border-red-200 opacity-75' : 'border-slate-200'}`}>

              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {uniqueCategories.length > 0 ? (
                      uniqueCategories.map(cat => (
                        <span key={cat} className="inline-block px-3 py-1 bg-slate-800 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                          {CATEGORY_NAMES[cat]}
                        </span>
                      ))
                    ) : (
                      <span className="inline-block px-3 py-1 bg-slate-800 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                        EGYÉB
                      </span>
                    )}
                  </div>

                  <h2 className={`text-xl font-bold mb-2 ${ticket.status === 'DELETED' ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                    {ticket.guestName}
                  </h2>

                  <div className="flex flex-col gap-1 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <Phone size={16} className="text-slate-400" aria-hidden="true" />
                      {ticket.guestPhone}
                    </span>
                    {ticket.guestEmail && (
                      <span className="flex items-center gap-2">
                        <Mail size={16} className="text-slate-400" aria-hidden="true" />
                        {ticket.guestEmail}
                      </span>
                    )}
                    <span className="flex items-center gap-2">
                      <MapPin size={16} className="text-slate-400" aria-hidden="true" />
                      {ticket.address}
                    </span>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${badge.color}`}>
                    <Clock size={16} aria-hidden="true" />
                    {badge.text}
                  </span>
                  <p className="text-slate-500 text-xs mt-2 font-medium">
                    {formatDateTime(ticket.createdAt)}
                  </p>
                  {ticket.editedAt && (
                    <p className="text-slate-500 text-xs mt-1 font-medium">
                      Módosítva: {formatDateTime(ticket.editedAt)}
                    </p>
                  )}
                  {ticket._count.logs > 0 && (
                    <Link
                      href={`/admin/jegyek/${ticket.id}#elozmenyek`}
                      aria-label={`${ticket.guestName} jegyének előzményei (${ticket._count.logs} bejegyzés)`}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline underline-offset-2"
                    >
                      <History size={14} aria-hidden="true" /> Előzmények ({ticket._count.logs})
                    </Link>
                  )}
                </div>
              </div>

              {/* --- KOSÁR MEGJELENÍTÉSE --- */}
              {ticket.items.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <ShoppingCart size={14} aria-hidden="true" /> Megrendelt szolgáltatások:
                  </h3>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <ul className="space-y-3 divide-y divide-slate-200">
                      {ticket.items.map(item => (
                        <li key={item.id} className="pt-3 first:pt-0 flex justify-between items-start text-sm">
                          <div className="flex-1 pr-4">
                            <span className="font-extrabold text-slate-800">{item.quantity}x</span>{' '}
                            <span className="text-slate-700 font-semibold">{item.serviceCatalog.name}</span>
                            <span className="text-slate-600 text-xs ml-2 hidden sm:inline-block">
                              ({formatPrice(item.priceAtBooking)} / {item.serviceCatalog.unit})
                            </span>
                          </div>
                          <div className="font-extrabold text-brand whitespace-nowrap">
                            {formatPrice(item.priceAtBooking * item.quantity)}
                          </div>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 pt-4 border-t-2 border-slate-200">
                      {totalChanged && (
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="text-slate-600">Eredeti becslés (ügyfél):</span>
                          <span className="font-bold text-slate-600">{formatPrice(ticket.originalTotal!)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-600 text-sm flex items-center gap-2">
                          <Receipt size={16} aria-hidden="true" /> {totalChanged ? 'Egyeztetett végösszeg:' : 'Kalkulált végösszeg:'}
                        </span>
                        <span className="font-black text-xl text-brand">
                          {formatPrice(totalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Ha van egyéb megjegyzés */}
              {ticket.description && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Egyéb megjegyzés az ügyféltől:</h3>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {ticket.description}
                  </p>
                </div>
              )}

              {/* Belső megjegyzés: csak az admin látja */}
              {ticket.adminNote && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <StickyNote size={14} aria-hidden="true" /> Belső megjegyzés:
                  </h3>
                  <p className="whitespace-pre-line text-slate-800 leading-relaxed bg-brand-soft p-4 rounded-xl border border-orange-200">
                    {ticket.adminNote}
                  </p>
                </div>
              )}

              {/* --- GOMBOK --- */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2 justify-end">
                {isTicketEditable(ticket.status) && (
                  <Link
                    href={`/admin/jegyek/${ticket.id}`}
                    aria-label={`${ticket.guestName} jegyének szerkesztése`}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors"
                  >
                    <Pencil size={16} aria-hidden="true" /> Szerkesztés
                  </Link>
                )}
                {ticket.status === 'PENDING' && (
                  <form action={updateTicketStatus}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <input type="hidden" name="status" value="IN_PROGRESS" />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-bold transition-colors">
                      <PlayCircle size={16} aria-hidden="true" /> Feldolgozás megkezdése
                    </button>
                  </form>
                )}

                {ticket.status === 'IN_PROGRESS' && (
                  <form action={updateTicketStatus}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <input type="hidden" name="status" value="COMPLETED" />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm font-bold transition-colors">
                      <CheckCircle size={16} aria-hidden="true" /> Munka befejezve
                    </button>
                  </form>
                )}

                {ticket.status === 'COMPLETED' && (
                  <form action={updateTicketStatus}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <input type="hidden" name="status" value="IN_PROGRESS" />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-sm font-bold transition-colors">
                      <Loader size={16} aria-hidden="true" /> Vissza: Folyamatban
                    </button>
                  </form>
                )}

                {/* A kukába helyezés visszavonható, ezért nem kér megerősítést */}
                {ticket.status !== 'DELETED' && (
                  <form action={deleteTicket}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-sm font-bold transition-colors ml-auto">
                      <Trash2 size={16} aria-hidden="true" /> Törlés
                    </button>
                  </form>
                )}

                {ticket.status === 'DELETED' && (
                  <>
                    <form action={updateTicketStatus}>
                      <input type="hidden" name="id" value={ticket.id} />
                      <input type="hidden" name="status" value="PENDING" />
                      <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors">
                        <RefreshCcw size={16} aria-hidden="true" /> Visszaállítás
                      </button>
                    </form>

                    <form action={hardDeleteTicket}>
                      <input type="hidden" name="id" value={ticket.id} />
                      <button
                        type="submit"
                        onClick={(e) => {
                          // Visszafordíthatatlan művelet: megerősítés nélkül nem küldjük el
                          if (!window.confirm(`Biztosan véglegesen törlöd ${ticket.guestName} jegyét? Ez nem vonható vissza.`)) {
                            e.preventDefault();
                          }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition-colors ml-auto"
                      >
                        <Trash2 size={16} aria-hidden="true" /> Végleges törlés
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {displayTickets.length === 0 && (
          <div className="text-center bg-white p-16 rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center">
            <div className="bg-slate-50 p-4 rounded-full mb-4">
              <CheckCircle2 size={32} className="text-slate-300" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 mb-1">
              {activeTab === 'pending' && 'Nincs új igény'}
              {activeTab === 'in_progress' && 'Nincs folyamatban lévő munka'}
              {activeTab === 'completed' && 'Még nincs befejezett munka'}
              {activeTab === 'deleted' && 'A kuka üres'}
            </h3>
            <p className="text-slate-500 text-sm">
              {activeTab === 'pending' && 'Minden eddigi jegyet feldolgoztál. Szép munka!'}
              {activeTab === 'deleted' && 'Nincsenek törölt elemek.'}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
