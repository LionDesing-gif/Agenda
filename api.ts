import { AppData, Appointment, Service, Settings, LoyaltySettings, Client } from "../types";

export async function fetchAppData(): Promise<AppData> {
  const res = await fetch("/api/data");
  if (!res.ok) throw new Error("Failed to fetch app data");
  return res.json();
}

export async function updateSettings(settings: Settings): Promise<Settings> {
  const res = await fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  return res.json();
}

export async function createService(service: Omit<Service, "id">): Promise<Service> {
  const res = await fetch("/api/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(service),
  });
  return res.json();
}

export async function updateService(id: string, service: Partial<Service>): Promise<Service> {
  const res = await fetch(`/api/services/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(service),
  });
  return res.json();
}

export async function deleteService(id: string): Promise<void> {
  await fetch(`/api/services/${id}`, { method: "DELETE" });
}

export async function createAppointment(appointment: Omit<Appointment, "id" | "createdAt">): Promise<Appointment> {
  const res = await fetch("/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(appointment),
  });
  return res.json();
}

export async function deleteAppointment(id: string): Promise<void> {
  await fetch(`/api/appointments/${id}`, { method: "DELETE" });
}

export async function completeAppointment(id: string): Promise<void> {
  await fetch(`/api/appointments/complete/${id}`, { method: "POST" });
}

export async function updateLoyaltySettings(settings: LoyaltySettings): Promise<LoyaltySettings> {
  const res = await fetch("/api/loyalty-settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  return res.json();
}

export async function getClientByPhone(phone: string): Promise<Client> {
  const res = await fetch(`/api/clients/${phone}`);
  if (!res.ok) throw new Error("Client not found");
  return res.json();
}

export async function validateReferral(referralPhone: string, clientPhone: string, clientName: string): Promise<any> {
  const res = await fetch("/api/referral/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referralPhone, clientPhone, clientName }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Erro na indicação");
  }
  return res.json();
}
