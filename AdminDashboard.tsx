import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AppData, Appointment, Service, Settings, LoyaltySettings, Client } from "../types";
import {
  updateSettings,
  createService,
  deleteService,
  deleteAppointment,
  updateService,
  updateLoyaltySettings,
  completeAppointment,
} from "../lib/api";
import {
  parseISO,
  format,
  isAfter,
  isBefore,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isToday,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Settings as SettingsIcon,
  Calendar as CalendarIcon,
  Scissors,
  LogOut,
  Check,
  Trash2,
  Edit2,
  Plus,
  ExternalLink,
  Award,
  Users,
} from "lucide-react";

interface AdminDashboardProps {
  initialData: AppData;
  refreshData: () => void;
}

export default function AdminDashboard({
  initialData,
  refreshData,
}: AdminDashboardProps) {
  const { settings, services, appointments, clients, loyaltySettings } = initialData;
  const [activeTab, setActiveTab] = useState<
    "agenda" | "services" | "settings" | "loyalty" | "clients"
  >("agenda");

  // Settings Form State
  const [formData, setFormData] = useState<Settings>(settings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Loyalty Form State
  const [loyaltyFormData, setLoyaltyFormData] = useState(loyaltySettings || {
    enabled: false,
    pointsPerService: 0,
    referralBonus: 0,
    minPointsToRedeem: 0,
    discountPerPoint: 0
  });
  const [isSavingLoyalty, setIsSavingLoyalty] = useState(false);

  // New Service Form
  const [isAddingService, setIsAddingService] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [newService, setNewService] = useState<Omit<Service, "id">>({
    name: "",
    price: 0,
    duration: 60,
    image: "",
    startsAt: false,
    nameFontFamily: "sans",
    nameColor: "#1a1a1a",
    priceFontFamily: "serif",
    priceColor: "#ab8a4c",
  });

  const sortedAppointments = [...appointments].sort((a, b) => {
    return (
      new Date(`${a.date}T${a.time}`).getTime() -
      new Date(`${b.date}T${b.time}`).getTime()
    );
  });

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updateSettings(formData);
      refreshData();
      alert("Configurações salvas com sucesso!");
    } catch {
      alert("Erro ao salvar.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingLoyalty(true);
    try {
      await updateLoyaltySettings(loyaltyFormData);
      refreshData();
      alert("Programa de fidelidade atualizado!");
    } catch {
      alert("Erro ao salvar fidelidade.");
    } finally {
      setIsSavingLoyalty(false);
    }
  };

  const handleCompleteAppt = async (id: string) => {
    try {
      await completeAppointment(id);
      refreshData();
      alert("Atendimento concluído e pontos creditados!");
    } catch {
      alert("Erro ao concluir atendimento.");
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingServiceId) {
        await updateService(editingServiceId, newService);
        setEditingServiceId(null);
      } else {
        await createService(newService);
      }
      setIsAddingService(false);
      setNewService({ 
        name: "", 
        price: 0, 
        duration: 60, 
        image: "", 
        startsAt: false,
        nameFontFamily: "sans",
        nameColor: "#1a1a1a",
        priceFontFamily: "serif",
        priceColor: "#ab8a4c"
      });
      refreshData();
    } catch {
      alert("Erro ao salvar serviço.");
    }
  };

  const startEditingService = (service: Service) => {
    setNewService({
      name: service.name,
      price: service.price,
      duration: service.duration,
      image: service.image || "",
      startsAt: service.startsAt || false,
      nameFontFamily: service.nameFontFamily || "sans",
      nameColor: service.nameColor || "#1a1a1a",
      priceFontFamily: service.priceFontFamily || "serif",
      priceColor: service.priceColor || "#ab8a4c",
    });
    setEditingServiceId(service.id);
    setIsAddingService(true);
    // Scroll to top to see the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteService = async (id: string) => {
    if (confirm("Remover este serviço?")) {
      await deleteService(id);
      refreshData();
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (confirm("Cancelar este agendamento? Ele será excluído.")) {
      await deleteAppointment(id);
      refreshData();
    }
  };

  const getServiceName = (id: string) =>
    services.find((s) => s.id === id)?.name || "Serviço Desconhecido";

  // Filter appointments for upcoming
  const now = new Date();
  const upcomingAppointments = sortedAppointments.filter((app) => {
    const appDate = new Date(`${app.date}T${app.time}`);
    return isAfter(appDate, new Date(now.getTime() - 1000 * 60 * 60 * 2)); // keep if it was up to 2 hours ago
  });

  return (
    <div className="min-h-screen bg-base-bg flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-surface border-r border-border-color flex-shrink-0">
        <div className="p-8">
          <h1 className="font-serif text-3xl italic text-gray-800">
            Studio Marina{" "}
            <span className="text-rose-500 not-italic ml-1">Hair</span>
          </h1>
          <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-[0.2em] font-bold">
            Painel de Gestão
          </p>
        </div>

        <nav className="flex flex-row md:flex-col p-4 md:p-0 overflow-x-auto gap-2 md:gap-0">
          <button
            onClick={() => setActiveTab("agenda")}
            className={`flex items-center gap-3 px-6 py-4 transition text-sm font-medium whitespace-nowrap
              ${activeTab === "agenda" ? "bg-rose-50 text-rose-700 border-r-4 border-rose-500" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <CalendarIcon className="w-5 h-5" /> Agenda e Clientes
          </button>
          <button
            onClick={() => setActiveTab("services")}
            className={`flex items-center gap-3 px-6 py-4 transition text-sm font-medium whitespace-nowrap
              ${activeTab === "services" ? "bg-rose-50 text-rose-700 border-r-4 border-rose-500" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <Scissors className="w-5 h-5" /> Serviços e Valores
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-3 px-6 py-4 transition text-sm font-medium whitespace-nowrap
              ${activeTab === "settings" ? "bg-rose-50 text-rose-700 border-r-4 border-rose-500" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <SettingsIcon className="w-5 h-5" /> Dados do Salão
          </button>
          <button
            onClick={() => setActiveTab("loyalty")}
            className={`flex items-center gap-3 px-6 py-4 transition text-sm font-medium whitespace-nowrap
              ${activeTab === "loyalty" ? "bg-rose-50 text-rose-700 border-r-4 border-rose-500" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <Award className="w-5 h-5" /> Fidelidade
          </button>
          <button
            onClick={() => setActiveTab("clients")}
            className={`flex items-center gap-3 px-6 py-4 transition text-sm font-medium whitespace-nowrap
              ${activeTab === "clients" ? "bg-rose-50 text-rose-700 border-r-4 border-rose-500" : "text-gray-600 hover:bg-gray-50"}`}
          >
            <Users className="w-5 h-5" /> Clientes
          </button>
        </nav>

        <div className="p-6 mt-auto hidden md:block">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            <ExternalLink className="w-4 h-4" /> Ver site do cliente
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 max-h-screen overflow-y-auto">
        {activeTab === "agenda" && (
          <div className="max-w-5xl">
            <h2 className="text-2xl font-serif text-gray-800 mb-8">
              Próximos Agendamentos
            </h2>

            {upcomingAppointments.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                Nenhum agendamento futuro encontrado.
              </div>
            ) : (
              <div className="grid gap-4">
                {upcomingAppointments.map((app) => {
                  const dateInfo = parseISO(`${app.date}T${app.time}`);
                  const isCurrent = isToday(dateInfo);

                  return (
                    <div
                      key={app.id}
                      className={`bg-white rounded-sm border shadow-sm p-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between ${isCurrent ? "border-rose-400 ring-0" : "border-gray-200"}`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`px-4 py-3 border-r border-gray-100 text-center min-w-[5rem] ${isCurrent ? "text-rose-700" : "text-gray-700"}`}
                        >
                          <div className="text-[10px] font-bold uppercase tracking-wider">
                            {format(dateInfo, "MMM", { locale: ptBR })}
                          </div>
                          <div className="text-3xl font-normal font-serif">
                            {format(dateInfo, "dd")}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-lg text-gray-900">
                              {app.time}
                            </span>
                            <span className="text-gray-300">•</span>
                            <span className="font-medium text-rose-600">
                              {getServiceName(app.serviceId)}
                            </span>
                          </div>
                          <div className="text-gray-600">
                            Cliente:{" "}
                            <span className="font-medium text-gray-900">
                              {app.clientName}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            📱 {app.clientPhone}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <button
                          onClick={() => handleCompleteAppt(app.id)}
                          className="flex-1 md:flex-none text-center bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-1 justify-center"
                        >
                          <Check className="w-4 h-4" /> Concluir
                        </button>
                        <a
                          href={`https://wa.me/55${app.clientPhone.replace(/\D/g, "")}`}
                          target="_blank"
                          className="flex-1 md:flex-none text-center bg-green-50 text-green-700 hover:bg-green-100 px-4 py-2 rounded-lg text-sm font-medium transition"
                        >
                          WhatsApp
                        </a>
                        <button
                          onClick={() => handleCancelAppointment(app.id)}
                          className="flex-1 md:flex-none text-center bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-medium transition"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl">
            <h2 className="text-2xl font-serif text-gray-800 mb-8">
              Informações do Salão
            </h2>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-sm border border-gray-200 p-6 md:p-10 shadow-sm space-y-6"
            >
              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Nome do Salão
                </label>
                <input
                  required
                  type="text"
                  value={formData.salonName}
                  onChange={(e) =>
                    setFormData({ ...formData, salonName: e.target.value })
                  }
                  className="w-full border-gray-300 border rounded-lg px-4 py-3 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  WhatsApp para agendamentos
                </label>
                <input
                  required
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full border-gray-300 border rounded-lg px-4 py-3 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Usuário do Instagram
                </label>
                <input
                  type="text"
                  value={formData.instagram}
                  onChange={(e) =>
                    setFormData({ ...formData, instagram: e.target.value })
                  }
                  className="w-full border-gray-300 border rounded-lg px-4 py-3 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                  placeholder="@hair.studio.marina"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Link Avaliação Google
                </label>
                <input
                  type="text"
                  value={formData.googleReviewUrl}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      googleReviewUrl: e.target.value,
                    })
                  }
                  className="w-full border-gray-300 border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Imagem de Capa (URL)
                </label>
                <input
                  type="url"
                  value={formData.bannerUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, bannerUrl: e.target.value })
                  }
                  className="w-full border-gray-300 border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition"
                />
                {formData.bannerUrl && (
                  <div className="mt-3 aspect-video w-full rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={formData.bannerUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  disabled={isSavingSettings}
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-medium py-3 px-8 rounded-xl transition duration-200"
                >
                  {isSavingSettings ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "services" && (
          <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-serif text-gray-800">
                Serviços Oferecidos
              </h2>
              <button
                onClick={() => {
                  setEditingServiceId(null);
                  setNewService({ name: "", price: 0, duration: 60, image: "", startsAt: false });
                  setIsAddingService(!isAddingService);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Novo Serviço
              </button>
            </div>

            {isAddingService && (
              <form
                onSubmit={handleAddService}
                className="bg-white p-8 rounded-sm border border-gray-200 mb-8 shadow-sm"
              >
                <h3 className="font-serif text-xl italic mb-6 text-gray-800 border-b pb-2 inline-block border-rose-300">
                  {editingServiceId ? "Editar Serviço" : "Cadastrar Novo Serviço"}
                </h3>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">
                      Nome do Serviço
                    </label>
                    <input
                      required
                      type="text"
                      value={newService.name}
                      onChange={(e) =>
                        setNewService({ ...newService, name: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">
                      Duração (minutos)
                    </label>
                    <input
                      required
                      type="number"
                      value={newService.duration}
                      onChange={(e) =>
                        setNewService({
                          ...newService,
                          duration: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full border rounded-lg px-3 py-2 border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">
                      Valor (R$)
                    </label>
                    <input
                      required
                      type="number"
                      value={newService.price}
                      onChange={(e) =>
                        setNewService({
                          ...newService,
                          price: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full border rounded-lg px-3 py-2 border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">
                      URL da Imagem (Opcional)
                    </label>
                    <input
                      type="url"
                      value={newService.image}
                      onChange={(e) =>
                        setNewService({ ...newService, image: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 border-gray-300"
                      placeholder="https://..."
                    />
                  </div>
                </div>
                
                <div className="mb-6 flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="startsAtCheck" 
                    checked={newService.startsAt || false}
                    onChange={(e) => setNewService({ ...newService, startsAt: e.target.checked })}
                    className="w-4 h-4 text-rose-600 rounded border-gray-300 focus:ring-rose-500"
                  />
                  <label htmlFor="startsAtCheck" className="text-sm text-gray-700 font-medium">
                    Valor "a partir de"
                  </label>
                </div>

                <div className="pt-6 border-t border-gray-100 mb-8 grid md:grid-cols-2 gap-x-6 gap-y-4">
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">Fonte do Nome</label>
                    <select
                      value={newService.nameFontFamily || "sans"}
                      onChange={(e) => setNewService({...newService, nameFontFamily: e.target.value})}
                      className="w-full border rounded-lg px-3 py-2 border-gray-300 bg-white"
                    >
                      <option value="sans">Sans-Serif (Moderno)</option>
                      <option value="serif">Serif (Clássico)</option>
                      <option value="mono">Monospace (Técnico)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">Cor do Nome</label>
                    <div className="flex gap-2">
                       <input
                         type="color"
                         value={newService.nameColor || "#1a1a1a"}
                         onChange={(e) => setNewService({...newService, nameColor: e.target.value})}
                         className="h-10 w-12 border border-gray-300 rounded cursor-pointer p-1 bg-white"
                       />
                       <input
                         type="text"
                         value={newService.nameColor || "#1a1a1a"}
                         onChange={(e) => setNewService({...newService, nameColor: e.target.value})}
                         className="flex-1 w-full border rounded-lg px-3 py-2 border-gray-300 font-mono text-sm uppercase"
                       />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">Fonte do Valor</label>
                    <select
                      value={newService.priceFontFamily || "serif"}
                      onChange={(e) => setNewService({...newService, priceFontFamily: e.target.value})}
                      className="w-full border rounded-lg px-3 py-2 border-gray-300 bg-white"
                    >
                      <option value="serif">Serif (Clássico)</option>
                      <option value="sans">Sans-Serif (Moderno)</option>
                      <option value="mono">Monospace (Técnico)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-gray-500 mb-1">Cor do Valor</label>
                    <div className="flex gap-2">
                       <input
                         type="color"
                         value={newService.priceColor || "#ab8a4c"}
                         onChange={(e) => setNewService({...newService, priceColor: e.target.value})}
                         className="h-10 w-12 border border-gray-300 rounded cursor-pointer p-1 bg-white"
                       />
                       <input
                         type="text"
                         value={newService.priceColor || "#ab8a4c"}
                         onChange={(e) => setNewService({...newService, priceColor: e.target.value})}
                         className="flex-1 w-full border rounded-lg px-3 py-2 border-gray-300 font-mono text-sm uppercase"
                       />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                        setIsAddingService(false);
                        setEditingServiceId(null);
                    }}
                    className="px-4 py-2 text-xs uppercase tracking-widest font-bold text-gray-500 hover:text-gray-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-gray-900 text-white px-6 py-2 rounded-sm text-xs font-bold uppercase tracking-widest hover:bg-gray-800"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-white rounded-sm border border-gray-200 p-5 flex flex-col hover:border-border-color transition shadow-sm"
                >
                  {service.image && (
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-32 object-cover rounded-sm mb-4 border border-gray-100"
                    />
                  )}
                  <h3 
                    className={`text-sm font-medium mb-1 ${service.nameFontFamily ? `font-${service.nameFontFamily}` : 'font-sans'}`}
                    style={{ color: service.nameColor || '#1a1a1a' }}
                  >
                    {service.name}
                  </h3>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                      <span 
                        className={`italic capitalize text-lg tracking-normal mr-2 ${service.priceFontFamily ? `font-${service.priceFontFamily}` : 'font-serif'}`}
                        style={{ color: service.priceColor || '#c5a059' }}
                      >
                        {service.startsAt && <span className="text-sm font-sans not-italic font-normal mr-1 text-gray-500 uppercase tracking-widest">A partir de</span>}
                        R$ {service.price.toFixed(2)}
                      </span>{" "}
                      • {service.duration} min
                    </div>
                    <div className="flex items-center">
                      <button
                        onClick={() => startEditingService(service)}
                        className="text-gray-400 hover:text-gray-700 hover:bg-gray-50 p-2 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "loyalty" && (
          <div className="max-w-2xl">
            <h2 className="text-2xl font-serif text-gray-800 mb-8">
              Programa de Fidelidade
            </h2>
            
            <form onSubmit={handleSaveLoyalty} className="bg-white rounded-sm border border-gray-200 p-6 md:p-10 shadow-sm space-y-6">
              <div className="flex items-center justify-between p-4 bg-rose-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-rose-800">Ativar Programa</h3>
                  <p className="text-sm text-rose-600">Habilite o acúmulo de pontos e recompensas</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={loyaltyFormData.enabled}
                  onChange={(e) => setLoyaltyFormData({ ...loyaltyFormData, enabled: e.target.checked })}
                  className="w-6 h-6 text-rose-600 rounded border-gray-300 focus:ring-rose-500"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2 font-bold">Pontos por Agendamento</label>
                  <input 
                    type="number"
                    value={loyaltyFormData.pointsPerService}
                    onChange={(e) => setLoyaltyFormData({ ...loyaltyFormData, pointsPerService: parseInt(e.target.value) || 0 })}
                    className="w-full border-gray-300 border rounded-lg px-4 py-3 outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2 font-bold">Bônus de Indicação</label>
                  <input 
                    type="number"
                    value={loyaltyFormData.referralBonus}
                    onChange={(e) => setLoyaltyFormData({ ...loyaltyFormData, referralBonus: parseInt(e.target.value) || 0 })}
                    className="w-full border-gray-300 border rounded-lg px-4 py-3 outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2 font-bold">Pontos Mínimos para Resgate</label>
                  <input 
                    type="number"
                    value={loyaltyFormData.minPointsToRedeem}
                    onChange={(e) => setLoyaltyFormData({ ...loyaltyFormData, minPointsToRedeem: parseInt(e.target.value) || 0 })}
                    className="w-full border-gray-300 border rounded-lg px-4 py-3 outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wide text-gray-500 mb-2 font-bold">Desconto por Ponto (R$)</label>
                  <input 
                    type="number"
                    step="0.01"
                    value={loyaltyFormData.discountPerPoint}
                    onChange={(e) => setLoyaltyFormData({ ...loyaltyFormData, discountPerPoint: parseFloat(e.target.value) || 0 })}
                    className="w-full border-gray-300 border rounded-lg px-4 py-3 outline-none focus:border-rose-500"
                  />
                  <p className="text-[10px] text-gray-400 mt-1 italic">Ex: 0.1 significa que 10 pontos valem R$ 1,00</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  disabled={isSavingLoyalty}
                  type="submit"
                  className="bg-gray-900 hover:bg-black text-white font-bold text-xs uppercase tracking-widest py-3 px-8 rounded-sm transition duration-200"
                >
                  {isSavingLoyalty ? "Salvando..." : "Atualizar Programa"}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "clients" && (
          <div className="max-w-5xl">
             <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-serif text-gray-800">Ranking de Clientes</h2>
              <div className="text-sm font-medium text-gray-500">{clients.length} clientes registrados</div>
            </div>

            <div className="bg-white rounded-sm border border-gray-200 shadow-sm overflow-hidden">
               <table className="w-full text-left">
                 <thead>
                   <tr className="bg-gray-50 border-b border-gray-200">
                     <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Nome</th>
                     <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">WhatsApp</th>
                     <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Pontos</th>
                     <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-center">Indicações</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                   {clients.length === 0 ? (
                     <tr>
                       <td colSpan={4} className="px-6 py-10 text-center text-gray-400 italic">Nenhum cliente com pontos ainda.</td>
                     </tr>
                   ) : (
                     [...clients].sort((a, b) => b.points - a.points).map(client => (
                       <tr key={client.id} className="hover:bg-gray-50 transition">
                         <td className="px-6 py-4 font-medium text-gray-900">{client.name}</td>
                         <td className="px-6 py-4 text-gray-500">{client.phone}</td>
                         <td className="px-6 py-4">
                           <span className="bg-rose-50 text-rose-700 px-3 py-1 rounded-full text-sm font-bold border border-rose-100">
                             {client.points} pts
                           </span>
                         </td>
                         <td className="px-6 py-4 text-center">
                           <span className="flex items-center justify-center gap-1 text-gray-600 font-medium">
                             <Award className="w-4 h-4 text-yellow-500" /> {client.referrals}
                           </span>
                         </td>
                       </tr>
                     ))
                   )}
                 </tbody>
               </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
