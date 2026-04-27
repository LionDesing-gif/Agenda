import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AppData, Appointment, Service, Client } from "../types";
import { createAppointment, getClientByPhone, validateReferral } from "../lib/api";
import { Calendar } from "../components/Calendar";
import { format } from "date-fns";
import { Instagram, MapPin, Phone, Star, Award, Users, Search, Share2, X, Check } from "lucide-react";

interface ClientHomeProps {
  initialData: AppData;
  refreshData: () => void;
}

export default function ClientHome({
  initialData,
  refreshData,
}: ClientHomeProps) {
  const { settings, services, appointments, loyaltySettings = { referralBonus: 0 } } = initialData;
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);
  const [loyaltyPhone, setLoyaltyPhone] = useState("");
  const [clientLoyalty, setClientLoyalty] = useState<Client | null>(null);
  const [isCheckingLoyalty, setIsCheckingLoyalty] = useState(false);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [referralPhone, setReferralPhone] = useState("");

  const handleBookingSuccess = (phone: string, name: string) => {
    setShowSuccessModal(true);
    
    // Auto-validate referral if provided
    if (referralPhone) {
      validateReferral(referralPhone, phone, name).catch(console.error);
    }

    // Redirect to WhatsApp after 3 seconds
    setTimeout(() => {
      const message = `Olá, gostaria de confirmar meu agendamento no Studio Marina Hair para o dia ${format(selectedDate!, 'dd/MM')} às ${selectedTime}.`;
      window.open(`https://wa.me/55${settings.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
      
      // Reset form
      setShowSuccessModal(false);
      setSelectedService(null);
      setSelectedDate(null);
      setSelectedTime(null);
      setClientName("");
      setClientPhone("");
      setReferralPhone("");
      setSuccess(false);
    }, 3000);
  };

  const checkLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingLoyalty(true);
    try {
      const client = await getClientByPhone(loyaltyPhone);
      setClientLoyalty(client);
    } catch {
      alert("Cliente não encontrado ou ainda não possui pontos.");
      setClientLoyalty(null);
    } finally {
      setIsCheckingLoyalty(false);
    }
  };
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Simple availability logic: generate hourly slots from 9 to 18
  const getAvailableSlots = (date: Date) => {
    const slots = [];
    const dateStr = format(date, "yyyy-MM-dd");

    for (let hour = 9; hour < 18; hour++) {
      const timeStr = `${hour.toString().padStart(2, "0")}:00`;

      // Check if this time slot is already booked on this date
      const isBooked = appointments.some(
        (appt) => appt.date === dateStr && appt.time === timeStr,
      );

      if (!isBooked) {
        slots.push(timeStr);
      }
    }
    return slots;
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !selectedService ||
      !selectedDate ||
      !selectedTime ||
      !clientName ||
      !clientPhone
    )
      return;

    setIsSubmitting(true);
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");

      await createAppointment({
        serviceId: selectedService.id,
        date: dateStr,
        time: selectedTime,
        clientName,
        clientPhone,
      });

      setSuccess(true);
      refreshData();
      handleBookingSuccess(clientPhone, clientName);
    } catch (error) {
      alert("Ocorreu um erro ao agendar.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-rose-50/20 pb-20">
      {/* Header / Hero */}
      <header className="relative h-64 md:h-80 overflow-hidden">
        <img
          src={
            settings.bannerUrl ||
            "https://images.unsplash.com/photo-1521590832167-7bfc17484d20?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
          }
          alt="Studio Marina Hair banner"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          <h1 className="text-4xl md:text-5xl font-serif italic text-white tracking-wide mb-3 shadow-sm">
            {settings.salonName}
          </h1>
          <p className="text-gray-100 font-bold tracking-[0.3em] uppercase text-[10px] mb-6">
            Realçando sua beleza
          </p>

          <div className="flex gap-4">
            <a
              href={settings.googleReviewUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur text-white px-4 py-2 rounded-full transition text-sm"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              Avaliar no Google
            </a>
            <button
               onClick={() => setShowLoyaltyModal(true)}
               className="flex items-center gap-2 bg-rose-500/80 hover:bg-rose-600 text-white px-4 py-2 rounded-full transition text-sm font-bold shadow-lg"
            >
               <Award className="w-4 h-4" /> Meus Pontos
            </button>
            {settings.instagram && (
              <a
                href={`https://instagram.com/${settings.instagram.replace("@", "")}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur text-white px-4 py-2 rounded-full transition text-sm"
              >
                <Instagram className="w-4 h-4" />
                {settings.instagram}
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-8 relative z-10">
        {/* Services List */}
        {!selectedService ? (
          <div className="bg-white rounded-2xl p-6 shadow-xl shadow-rose-900/5 mb-8 border border-rose-50">
            <h2 className="text-2xl font-serif text-gray-800 mb-6 text-center">
              Nossos Serviços
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className="group cursor-pointer border border-gray-200 rounded-sm overflow-hidden hover:border-rose-300 hover:shadow-md transition bg-white flex h-28"
                >
                  {service.image && (
                    <div className="w-28 h-full flex-shrink-0">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </div>
                  )}
                  <div className="p-4 flex flex-col justify-center flex-grow">
                    <h3 
                      className={`font-medium mb-1 ${service.nameFontFamily ? `font-${service.nameFontFamily}` : 'font-sans'}`}
                      style={{ color: service.nameColor || '#1f2937' }}
                    >
                      {service.name}
                    </h3>
                    <div className="flex items-center justify-between mt-auto">
                      <p 
                        className={`text-lg ${service.priceFontFamily ? `font-${service.priceFontFamily}` : 'font-serif'}`}
                        style={{ color: service.priceColor || '#f43f5e' }}
                      >
                        {service.startsAt && <span className="text-[10px] font-sans not-italic font-bold mr-1 text-gray-400 uppercase tracking-widest block leading-none mb-1">A partir de</span>}
                        R$ {service.price.toFixed(2)}
                      </p>
                      <p className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                        {service.duration} min
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Booking Flow */
          <div className="bg-white rounded-2xl p-6 shadow-xl shadow-rose-900/5 border border-rose-50">
            <button
              onClick={() => {
                setSelectedService(null);
                setSelectedDate(null);
                setSelectedTime(null);
              }}
              className="text-sm tracking-wide font-medium text-rose-500 hover:text-rose-700 mb-6 uppercase flex items-center gap-1"
            >
              ← Voltar
            </button>

            <h2 className="text-2xl font-serif text-gray-800 mb-2">
              Agendar {selectedService.name}
            </h2>
            <p className="text-gray-500 text-sm mb-6 pb-6 border-b border-rose-100">
              Valor:{" "}
              <span className="font-semibold text-gray-700">
                {selectedService.startsAt && "A partir de "}R$ {selectedService.price.toFixed(2)}
              </span>{" "}
              • Duração:{" "}
              <span className="font-semibold text-gray-700">
                {selectedService.duration} min
              </span>
            </p>

            {success ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                </div>
                <h3 className="text-xl font-medium text-gray-800 mb-2">
                  Agendamento Solicitado!
                </h3>
                <p className="text-gray-600 mb-4">
                  Vamos redirecionar você para o WhatsApp da Marina para
                  confirmação final.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-8">
                {/* Step 1: Date and Time */}
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs">
                        1
                      </span>
                      Escolha a Data
                    </h3>
                    <Calendar
                      selectedDate={selectedDate}
                      onSelectDate={(date) => {
                        setSelectedDate(date);
                        setSelectedTime(null);
                      }}
                    />
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs">
                        2
                      </span>
                      Escolha o Horário
                    </h3>
                    {selectedDate ? (
                      <div className="grid grid-cols-3 gap-2">
                        {getAvailableSlots(selectedDate).map((time) => (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setSelectedTime(time)}
                            className={`p-3 rounded-sm text-sm text-center border transition-all ${
                              selectedTime === time
                                ? "border-rose-500 bg-rose-50 text-rose-700 font-bold shadow-sm"
                                : "border-gray-200 hover:border-rose-300 text-gray-600"
                            }`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400 bg-gray-50 p-6 rounded-xl border border-gray-100 text-center">
                        Selecione uma data para ver os horários
                      </div>
                    )}
                  </div>
                </div>

                {/* Step 2: Customer Details */}
                {selectedTime && (
                  <div className="border-t border-rose-100 pt-8 animate-in fade-in slide-in-from-bottom-4">
                    <h3 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs">
                        3
                      </span>
                      Seus Dados
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wide text-gray-500 mb-1">
                          Nome Completo
                        </label>
                        <input
                          required
                          type="text"
                          className="w-full border-gray-200 border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                          placeholder="Ex: Maria Carolina"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wide text-gray-500 mb-1">
                          Telefone (WhatsApp)
                        </label>
                        <input
                          required
                          type="tel"
                          className="w-full border-gray-200 border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                          placeholder="11 99999-9999"
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] uppercase tracking-wide text-gray-400 mb-1 font-bold">
                          Alguém te indicou? (Telefone do amigo - Opcional)
                        </label>
                        <input
                          type="tel"
                          className="w-full border-gray-100 border rounded-lg px-4 py-2 text-sm focus:border-rose-300 outline-none transition"
                          placeholder="Ex: 11999999999"
                          value={referralPhone}
                          onChange={(e) => setReferralPhone(e.target.value)}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-6 bg-rose-500 hover:bg-rose-700 text-white font-bold text-[10px] tracking-[0.2em] uppercase py-4 rounded-sm transition duration-200 disabled:opacity-50"
                    >
                      Confirmar Agendamento
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        )}
      </main>

      {/* Footer Details */}
      <footer className="mt-16 text-center pb-8 text-sm text-gray-500">
        <div className="flex flex-col items-center gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-rose-400" /> {settings.phone}
          </div>
          <div className="flex items-center gap-2">
            <Instagram className="w-4 h-4 text-rose-400" /> {settings.instagram}
          </div>
        </div>
        <p>
          © {new Date().getFullYear()} {settings.salonName}. Todos os direitos
          reservados.
        </p>
        <p className="mt-1 text-xs">
          Acesso{" "}
          <Link to="/admin" className="underline hover:text-rose-600">
            Área da Marina
          </Link>
        </p>
      </footer>

      {/* Loyalty Modal */}
      {showLoyaltyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => { setShowLoyaltyModal(false); setClientLoyalty(null); setLoyaltyPhone(""); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-serif text-gray-800">Seus Pontos</h3>
              <p className="text-gray-500 text-sm mt-2">Consulte seus benefícios e indique amigas</p>
            </div>

            {clientLoyalty ? (
              <div className="space-y-6">
                <div className="bg-rose-50 rounded-xl p-6 text-center border border-rose-100">
                  <div className="text-sm font-bold text-rose-600 uppercase tracking-widest mb-1">Saldo Atual</div>
                  <div className="text-4xl font-serif text-rose-700">{clientLoyalty.points} <span className="text-lg">pts</span></div>
                  <div className="text-xs text-rose-400 mt-2">
                    {clientLoyalty.points >= 100 ? "Você já pode resgatar um desconto!" : `Faltam ${Math.max(0, 100 - clientLoyalty.points)} pts para o próximo resgate`}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-800">Indique e Ganhe</div>
                      <div className="text-xs text-gray-500">Ganhe {loyaltySettings.referralBonus} pts por amiga</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="flex-1 bg-white border border-gray-200 rounded px-3 py-2 text-sm font-mono text-gray-600 truncate">
                      Seu número: {clientLoyalty.phone}
                    </div>
                    <button 
                      onClick={() => {
                        const text = `Oi! Estou amando os serviços do Studio Marina Hair. Agende seu horário e informe meu número (${clientLoyalty.phone}) para ganharmos bônus! ${window.location.origin}`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                      }}
                      className="bg-green-500 text-white px-4 py-2 rounded font-bold text-xs uppercase transition hover:bg-green-600"
                    >
                      Indicar
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={checkLoyalty} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Informe seu WhatsApp</label>
                  <input 
                    required
                    type="tel"
                    value={loyaltyPhone}
                    onChange={(e) => setLoyaltyPhone(e.target.value)}
                    placeholder="Ex: 11999999999"
                    className="w-full border-gray-200 border rounded-lg px-4 py-3 outline-none focus:border-rose-400 transition"
                  />
                </div>
                <button 
                  disabled={isCheckingLoyalty}
                  type="submit"
                  className="w-full bg-rose-500 text-white font-bold py-4 rounded-lg uppercase tracking-widest text-xs shadow-lg shadow-rose-200 hover:bg-rose-600 transition"
                >
                  {isCheckingLoyalty ? "Consultando..." : "Ver meus pontos"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-10 text-center animate-in zoom-in-90 duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-serif text-gray-800 mb-3">Agendamento Enviado!</h3>
            <p className="text-gray-500 mb-8">
              Estamos redirecionando você para o WhatsApp para confirmar os detalhes finais.
            </p>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
