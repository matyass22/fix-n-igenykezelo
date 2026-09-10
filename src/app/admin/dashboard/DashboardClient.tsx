"use client";

import { useState } from 'react';
// Hozzáadtuk a RefreshCcw ikont a visszavonáshoz
import { Clock, MapPin, Phone, CheckCircle, Trash2, PlayCircle, Inbox, Loader, CheckCircle2, RefreshCcw } from 'lucide-react';
// Hozzáadtuk a hardDeleteTicket-et
import { updateTicketStatus, deleteTicket, hardDeleteTicket } from './actions';
import { Appointment } from '@prisma/client';

export default function DashboardClient({ tickets }: { tickets: Appointment[] }) {
  const [activeTab, setActiveTab] = useState('pending');

  const pendingTickets = tickets.filter(t => t.status === 'PENDING');
  const inProgressTickets = tickets.filter(t => t.status === 'IN_PROGRESS');
  const completedTickets = tickets.filter(t => t.status === 'COMPLETED');
  // ÚJ: Törölt jegyek kigyűjtése
  const deletedTickets = tickets.filter(t => t.status === 'DELETED');

  let displayTickets = pendingTickets;
  if (activeTab === 'in_progress') displayTickets = inProgressTickets;
  if (activeTab === 'completed') displayTickets = completedTickets;
  // ÚJ: Ha a törölt fülön vagyunk, ezeket mutassa
  if (activeTab === 'deleted') displayTickets = deletedTickets;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { text: 'ÚJ IGÉNY', color: 'bg-amber-100 text-amber-700' };
      case 'IN_PROGRESS':
        return { text: 'FOLYAMATBAN', color: 'bg-blue-100 text-blue-700' };
      case 'COMPLETED':
        return { text: 'KÉSZ / LEZÁRVA', color: 'bg-emerald-100 text-emerald-700' };
      // ÚJ: Törölt státusz színe
      case 'DELETED':
        return { text: 'TÖRÖLVE', color: 'bg-red-100 text-red-700' };
      default:
        return { text: status, color: 'bg-slate-100 text-slate-700' };
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-2 bg-slate-200/50 p-1.5 rounded-2xl mb-8 overflow-x-auto">
        {/* ... (Az első 3 gomb marad ugyanaz) ... */}
        
        <button 
          onClick={() => setActiveTab('pending')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${
            activeTab === 'pending' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
        >
          <Inbox size={18} />
          Új igények
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'pending' ? 'bg-amber-100' : 'bg-slate-200'}`}>
            {pendingTickets.length}
          </span>
        </button>

        <button 
          onClick={() => setActiveTab('in_progress')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${
            activeTab === 'in_progress' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
        >
          <Loader size={18} className={activeTab === 'in_progress' ? 'animate-spin-slow' : ''} />
          Folyamatban
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'in_progress' ? 'bg-blue-100' : 'bg-slate-200'}`}>
            {inProgressTickets.length}
          </span>
        </button>

        <button 
          onClick={() => setActiveTab('completed')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${
            activeTab === 'completed' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
        >
          <CheckCircle2 size={18} />
          Befejezve
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'completed' ? 'bg-emerald-100' : 'bg-slate-200'}`}>
            {completedTickets.length}
          </span>
        </button>

        {/* ÚJ: Törölt fül gombja */}
        <button 
          onClick={() => setActiveTab('deleted')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold rounded-xl transition-all ${
            activeTab === 'deleted' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
          }`}
        >
          <Trash2 size={18} />
          Kuka
          <span className={`py-0.5 px-2.5 rounded-full text-xs ${activeTab === 'deleted' ? 'bg-red-100' : 'bg-slate-200'}`}>
            {deletedTickets.length}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {displayTickets.map(ticket => {
          const badge = getStatusBadge(ticket.status);

          return (
            <div key={ticket.id} className={`bg-white p-6 rounded-3xl shadow-sm border hover:shadow-md transition-shadow ${ticket.status === 'DELETED' ? 'border-red-200 opacity-75' : 'border-slate-200'}`}>
              <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                
                <div>
                  <span className="inline-block px-3 py-1 bg-slate-800 text-white rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                    {ticket.category || 'EGYÉB'}
                  </span>
                  {/* Áthúzás, ha törölt */}
                  <h2 className={`text-xl font-bold mb-2 ${ticket.status === 'DELETED' ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                    {ticket.guestName}
                  </h2>
                  
                  <div className="flex flex-col gap-1 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <Phone size={16} className="text-slate-400" />
                      {ticket.guestPhone}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin size={16} className="text-slate-400" />
                      {ticket.address}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${badge.color}`}>
                    <Clock size={16} />
                    {badge.text}
                  </span>
                  <p className="text-slate-400 text-xs mt-2 font-medium">
                    {ticket.createdAt.toLocaleString('hu-HU', { 
                      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' 
                    })}
                  </p>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Probléma leírása:</h3>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl">
                  {ticket.description}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2 justify-end">
                
                {ticket.status === 'PENDING' && (
                  <form action={updateTicketStatus}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <input type="hidden" name="status" value="IN_PROGRESS" />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-bold transition-colors">
                      <PlayCircle size={16} />
                      Feldolgozás megkezdése
                    </button>
                  </form>
                )}

                {ticket.status === 'IN_PROGRESS' && (
                  <form action={updateTicketStatus}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <input type="hidden" name="status" value="COMPLETED" />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm font-bold transition-colors">
                      <CheckCircle size={16} />
                      Munka befejezve
                    </button>
                  </form>
                )}

                {ticket.status === 'COMPLETED' && (
                  <form action={updateTicketStatus}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <input type="hidden" name="status" value="IN_PROGRESS" />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-sm font-bold transition-colors">
                      <Loader size={16} />
                      Vissza: Folyamatban
                    </button>
                  </form>
                )}

                {/* ÚJ: Ha NEM törölt, akkor a sima kuka ikon jelenik meg (ami valójában a 'DELETED' státuszt adja neki) */}
                {ticket.status !== 'DELETED' && (
                  <form action={deleteTicket}>
                    <input type="hidden" name="id" value={ticket.id} />
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-sm font-bold transition-colors ml-auto">
                      <Trash2 size={16} />
                      Törlés
                    </button>
                  </form>
                )}

                {/* ÚJ: Ha MÁR TÖRÖLT (A kukában vagyunk) */}
                {ticket.status === 'DELETED' && (
                  <>
                    <form action={updateTicketStatus}>
                      <input type="hidden" name="id" value={ticket.id} />
                      {/* Visszarakjuk Új Igénynek */}
                      <input type="hidden" name="status" value="PENDING" />
                      <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors">
                        <RefreshCcw size={16} />
                        Visszaállítás
                      </button>
                    </form>

                    <form action={hardDeleteTicket}>
                      <input type="hidden" name="id" value={ticket.id} />
                      <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition-colors ml-auto">
                        <Trash2 size={16} />
                        Végleges törlés
                      </button>
                    </form>
                  </>
                )}

              </div>
            </div>
          );
        })}

        {/* Üres állapot üzenetek frissítve */}
        {displayTickets.length === 0 && (
          <div className="text-center bg-white p-16 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center">
            <div className="bg-slate-50 p-4 rounded-full mb-4">
              <CheckCircle2 size={32} className="text-slate-300" />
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