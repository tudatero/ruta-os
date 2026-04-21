'use client';

import { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard, Truck, Package, Users, FileCheck, DollarSign, Map,
  TrendingUp, TrendingDown, Bell, Search, Settings, Phone, ChevronRight,
  AlertTriangle, AlertCircle, Info, CheckCircle, Fuel, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// ── Mock Data ──────────────────────────────────────────────────────────────────

const kpis = [
  { label: 'Camiones activos', value: '24', total: '/ 31', delta: '+2', trend: 'up', sub: 'vs. ayer' },
  { label: 'Viajes en curso', value: '18', delta: '+5', trend: 'up', sub: 'esta semana' },
  { label: 'Km recorridos hoy', value: '14.287', delta: '-3.2%', trend: 'down', sub: 'vs. promedio' },
  { label: 'Facturación mes', value: '$ 47.2M', delta: '+12.4%', trend: 'up', sub: 'vs. mes anterior' },
];

const chartData = [
  { dia: 'Lun', viajes: 32, km: 11200 },
  { dia: 'Mar', viajes: 28, km: 9800 },
  { dia: 'Mié', viajes: 41, km: 14100 },
  { dia: 'Jue', viajes: 38, km: 13200 },
  { dia: 'Vie', viajes: 45, km: 15600 },
  { dia: 'Sáb', viajes: 22, km: 7800 },
  { dia: 'Dom', viajes: 14, km: 4900 },
];

const alerts = [
  { type: 'danger',  title: 'Licencia vencida',     desc: 'Carlos Medina — Vence hace 3 días', time: 'Urgente' },
  { type: 'warning', title: 'Service próximo',      desc: 'Scania R450 · AE-234-KL',          time: 'En 420 km' },
  { type: 'warning', title: 'VTV a vencer',         desc: 'Mercedes Actros · BC-789-MN',      time: '12 días' },
  { type: 'info',    title: 'Nuevo viaje asignado', desc: 'BA → Mendoza · Ref #4821',         time: 'Hace 8 min' },
];

const recentTrips = [
  { id: '#4821', ruta: 'Buenos Aires → Mendoza',      chofer: 'M. Gómez',     camion: 'AE-234-KL', cliente: 'AgroNorte SA',        estado: 'En curso',   progreso: 64  },
  { id: '#4820', ruta: 'Rosario → Córdoba',           chofer: 'L. Fernández', camion: 'BC-789-MN', cliente: 'Logística del Plata', estado: 'En curso',   progreso: 89  },
  { id: '#4819', ruta: 'Buenos Aires → Bahía Blanca', chofer: 'J. Peralta',   camion: 'AD-456-QW', cliente: 'Industrias Sur',      estado: 'Programado', progreso: 0   },
  { id: '#4818', ruta: 'Mendoza → San Juan',          chofer: 'R. Sosa',      camion: 'CA-112-RT', cliente: 'Vitivinícola Andina', estado: 'Completado', progreso: 100 },
  { id: '#4817', ruta: 'Córdoba → Tucumán',           chofer: 'D. Ibáñez',    camion: 'BD-334-YH', cliente: 'Granos del Norte',    estado: 'Completado', progreso: 100 },
];

const fleet = [
  { patente: 'AE-234-KL', modelo: 'Scania R450',     anio: 2021, km: '284.320', estado: 'En ruta',       chofer: 'M. Gómez',     service: '420 km',    combustible: 78 },
  { patente: 'BC-789-MN', modelo: 'Mercedes Actros', anio: 2022, km: '156.890', estado: 'En ruta',       chofer: 'L. Fernández', service: '2.100 km',  combustible: 45 },
  { patente: 'AD-456-QW', modelo: 'Volvo FH 540',    anio: 2020, km: '412.550', estado: 'Disponible',    chofer: 'J. Peralta',   service: '8.400 km',  combustible: 92 },
  { patente: 'CA-112-RT', modelo: 'Iveco Stralis',   anio: 2019, km: '523.100', estado: 'Disponible',    chofer: '—',            service: '1.200 km',  combustible: 60 },
  { patente: 'BD-334-YH', modelo: 'Scania G410',     anio: 2023, km: '78.450',  estado: 'Mantenimiento', chofer: '—',            service: 'En taller', combustible: 30 },
  { patente: 'AB-998-PO', modelo: 'Mercedes Axor',   anio: 2018, km: '687.200', estado: 'Disponible',    chofer: 'F. Núñez',     service: '3.200 km',  combustible: 85 },
  { patente: 'CC-445-LM', modelo: 'Volvo FM 460',    anio: 2022, km: '198.770', estado: 'En ruta',       chofer: 'A. Castro',    service: '5.600 km',  combustible: 52 },
];

const drivers = [
  { nombre: 'Miguel Gómez',    legajo: 'CH-0012', licencia: 'E1 · Vence 2027-03', horas: 142, maxHoras: 180, viajes: 38, estado: 'En ruta',    telefono: '+54 9 11 4521-8834' },
  { nombre: 'Laura Fernández', legajo: 'CH-0024', licencia: 'E1 · Vence 2026-11', horas: 128, maxHoras: 180, viajes: 31, estado: 'En ruta',    telefono: '+54 9 11 3897-2201' },
  { nombre: 'Juan Peralta',    legajo: 'CH-0008', licencia: 'E2 · Vence 2027-08', horas: 98,  maxHoras: 180, viajes: 24, estado: 'Descanso',   telefono: '+54 9 11 6723-4590' },
  { nombre: 'Ricardo Sosa',    legajo: 'CH-0031', licencia: 'E1 · Vence 2028-01', horas: 156, maxHoras: 180, viajes: 42, estado: 'Disponible', telefono: '+54 9 261 487-3321' },
  { nombre: 'Carlos Medina',   legajo: 'CH-0019', licencia: 'E1 · VENCIDA',       horas: 12,  maxHoras: 180, viajes: 3,  estado: 'Suspendido', telefono: '+54 9 11 2298-7765' },
  { nombre: 'Diego Ibáñez',    legajo: 'CH-0045', licencia: 'E2 · Vence 2026-09', horas: 164, maxHoras: 180, viajes: 45, estado: 'Disponible', telefono: '+54 9 351 612-9983' },
];

const clients = [
  { razon: 'AgroNorte SA',          cuit: '30-68842371-4', contacto: 'Martín Ríos',       ciudad: 'Rosario',      viajes: 127, facturado: '$ 8.2M', estado: 'Al día'    },
  { razon: 'Logística del Plata',   cuit: '30-71223984-7', contacto: 'Sandra Vega',       ciudad: 'Buenos Aires', viajes: 89,  facturado: '$ 5.6M', estado: 'Al día'    },
  { razon: 'Industrias Sur SRL',    cuit: '30-59087621-2', contacto: 'Eduardo Maldonado', ciudad: 'Bahía Blanca', viajes: 64,  facturado: '$ 4.1M', estado: 'Pendiente' },
  { razon: 'Vitivinícola Andina',   cuit: '30-69234198-5', contacto: 'Patricia Luna',     ciudad: 'Mendoza',      viajes: 52,  facturado: '$ 3.8M', estado: 'Al día'    },
  { razon: 'Granos del Norte',      cuit: '30-64112873-9', contacto: 'Roberto Aguilar',   ciudad: 'Tucumán',      viajes: 41,  facturado: '$ 2.9M', estado: 'Pendiente' },
  { razon: 'Distribuidora Central', cuit: '30-70398451-3', contacto: 'Silvia Ortega',     ciudad: 'Córdoba',      viajes: 78,  facturado: '$ 5.1M', estado: 'Al día'    },
];

const invoices = [
  { numero: 'FC-A 0001-00004821', cliente: 'AgroNorte SA',          fecha: '2026-04-18', monto: '$ 1.240.500', estado: 'Pagada',    vencimiento: '2026-04-28' },
  { numero: 'FC-A 0001-00004820', cliente: 'Logística del Plata',   fecha: '2026-04-17', monto: '$ 892.300',   estado: 'Pendiente', vencimiento: '2026-04-27' },
  { numero: 'FC-A 0001-00004819', cliente: 'Industrias Sur SRL',    fecha: '2026-04-15', monto: '$ 2.104.800', estado: 'Vencida',   vencimiento: '2026-04-19' },
  { numero: 'FC-A 0001-00004818', cliente: 'Vitivinícola Andina',   fecha: '2026-04-14', monto: '$ 678.900',   estado: 'Pagada',    vencimiento: '2026-04-24' },
  { numero: 'FC-A 0001-00004817', cliente: 'Granos del Norte',      fecha: '2026-04-12', monto: '$ 1.456.200', estado: 'Pendiente', vencimiento: '2026-04-22' },
  { numero: 'FC-A 0001-00004816', cliente: 'Distribuidora Central', fecha: '2026-04-11', monto: '$ 987.450',   estado: 'Pagada',    vencimiento: '2026-04-21' },
];

const initialTrucks = [
  { id: 'AE-234-KL', chofer: 'M. Gómez',     ruta: 'BA → Mendoza',       x: 28, y: 52, velocidad: 87, eta: '4h 20m'   },
  { id: 'BC-789-MN', chofer: 'L. Fernández', ruta: 'Rosario → Córdoba',  x: 48, y: 38, velocidad: 92, eta: '1h 15m'   },
  { id: 'CC-445-LM', chofer: 'A. Castro',    ruta: 'BA → Mar del Plata', x: 72, y: 68, velocidad: 78, eta: '2h 40m'   },
  { id: 'AB-998-PO', chofer: 'F. Núñez',     ruta: 'Santa Fe → Salta',   x: 55, y: 22, velocidad: 0,  eta: 'Detenido' },
];

// ── Helpers ────────────────────────────────────────────────────────────────────

function getEstadoVariant(estado) {
  const map = {
    'En curso':      'info',
    'En ruta':       'info',
    'Programado':    'default',
    'Completado':    'success',
    'Disponible':    'success',
    'Mantenimiento': 'warning',
    'Descanso':      'default',
    'Suspendido':    'danger',
    'Al día':        'success',
    'Pendiente':     'warning',
    'Pagada':        'success',
    'Vencida':       'danger',
  };
  return map[estado] || 'default';
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function Badge({ variant = 'default', children }) {
  const styles = {
    default: 'border-neutral-700 bg-neutral-900/60 text-neutral-400',
    success: 'border-emerald-800/60 bg-emerald-950/40 text-emerald-400',
    warning: 'border-amber-800/60 bg-amber-950/40 text-amber-400',
    danger:  'border-rose-800/60 bg-rose-950/40 text-rose-400',
    info:    'border-sky-800/60 bg-sky-950/40 text-sky-400',
    active:  'border-amber-600/60 bg-amber-950/40 text-amber-400',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 border font-mono tracking-wider text-[10px] uppercase rounded-sm ${styles[variant]}`}>
      {children}
    </span>
  );
}

function Sidebar({ view, setView }) {
  const navItems = [
    { id: 'dashboard',   label: 'Dashboard',     icon: LayoutDashboard },
    { id: 'flota',       label: 'Flota',         icon: Truck },
    { id: 'viajes',      label: 'Viajes',        icon: Package },
    { id: 'choferes',    label: 'Choferes',      icon: Users },
    { id: 'clientes',    label: 'Clientes',      icon: FileCheck },
    { id: 'facturacion', label: 'Facturación',   icon: DollarSign },
    { id: 'tracking',    label: 'Tracking GPS',  icon: Map },
  ];

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-black border-r border-neutral-900 flex flex-col z-30">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-neutral-900">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-400 flex items-center justify-center flex-shrink-0">
            <Truck className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="font-display font-black text-neutral-100 text-[15px] leading-none tracking-tight">RUTA.OS</div>
            <div className="font-mono text-[9px] text-neutral-600 tracking-widest uppercase mt-0.5">Logistics Platform</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = view === id;
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`w-full flex items-center gap-3 px-5 py-2.5 text-[13px] font-medium transition-colors relative
                ${isActive
                  ? 'bg-neutral-900 text-amber-400'
                  : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-900/30'
                }`}
            >
              {isActive && (
                <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-amber-400" />
              )}
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-5 py-4 border-t border-neutral-900 flex items-center gap-3">
        <div className="w-8 h-8 bg-neutral-800 flex items-center justify-center font-display font-black text-[11px] text-neutral-300 flex-shrink-0">
          MR
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-semibold text-neutral-200 truncate">Mario Rodríguez</div>
          <div className="font-mono text-[10px] text-neutral-600">Operaciones</div>
        </div>
        <button className="text-neutral-600 hover:text-neutral-400 transition-colors">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}

function Header({ breadcrumb, title, action }) {
  return (
    <div className="sticky top-0 z-20 bg-black border-b border-neutral-900 px-8 py-4 flex items-center justify-between">
      <div>
        <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-1">
          RUTA.OS › {breadcrumb}
        </div>
        <h1 className="font-display font-black text-2xl text-neutral-100 tracking-tight leading-none">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-2 text-[12px] text-neutral-500">
          <Search className="w-3.5 h-3.5" />
          <span>Buscar...</span>
          <kbd className="font-mono text-[10px] bg-neutral-900 border border-neutral-700 px-1.5 py-0.5 text-neutral-600">⌘K</kbd>
        </div>
        <button className="relative p-2 text-neutral-500 hover:text-neutral-300 transition-colors border border-neutral-900 hover:border-neutral-700">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-400 rounded-full" />
        </button>
        {action}
      </div>
    </div>
  );
}

function KPICard({ label, value, total, delta, trend, sub }) {
  const isUp = trend === 'up';
  return (
    <div className="bg-neutral-950 border border-neutral-900 p-5 relative overflow-hidden group hover:border-neutral-800 transition-colors">
      <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-3">{label}</div>
      <div className="flex items-end gap-2 mb-2">
        <span className="font-display font-black text-4xl text-neutral-100 leading-none tracking-tight">{value}</span>
        {total && <span className="font-mono text-[13px] text-neutral-600 mb-1">{total}</span>}
      </div>
      <div className="flex items-center gap-2">
        <span className={`flex items-center gap-1 font-mono text-[11px] ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {delta}
        </span>
        <span className="font-mono text-[10px] text-neutral-600">{sub}</span>
      </div>
      {/* Amber accent bar on hover */}
      <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}

// ── View: Dashboard ────────────────────────────────────────────────────────────

function ViewDashboard() {
  const [chartPeriod, setChartPeriod] = useState('7D');

  const alertIcon = {
    danger:  <AlertCircle className="w-4 h-4 text-rose-400" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    info:    <Info className="w-4 h-4 text-sky-400" />,
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-neutral-950 border border-neutral-800 px-3 py-2">
          <div className="font-mono text-[10px] text-neutral-500 mb-1">{label}</div>
          <div className="font-mono text-[12px] text-amber-400">{payload[0]?.value} viajes</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-8 space-y-6">
      {/* KPI grid */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k) => <KPICard key={k.label} {...k} />)}
      </div>

      {/* Chart + Alerts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Chart */}
        <div className="col-span-2 bg-neutral-950 border border-neutral-900 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-1">Actividad semanal</div>
              <div className="font-display font-bold text-[15px] text-neutral-200">Viajes por día</div>
            </div>
            <div className="flex gap-1">
              {['7D', '30D', '90D'].map(p => (
                <button
                  key={p}
                  onClick={() => setChartPeriod(p)}
                  className={`font-mono text-[10px] px-2.5 py-1 tracking-wider transition-colors
                    ${chartPeriod === p
                      ? 'bg-amber-400 text-black font-bold'
                      : 'text-neutral-500 border border-neutral-800 hover:text-neutral-300'
                    }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#171717" />
                <XAxis dataKey="dia" tick={{ fill: '#525252', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#525252', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="viajes"
                  stroke="#fbbf24"
                  strokeWidth={1.5}
                  fill="url(#amberGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#fbbf24', stroke: '#000', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-neutral-950 border border-neutral-900 p-5">
          <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-4">Alertas activas</div>
          <div className="space-y-3">
            {alerts.map((a, i) => (
              <div key={i} className="flex gap-3 py-2.5 border-b border-neutral-900 last:border-0">
                <div className="mt-0.5 flex-shrink-0">{alertIcon[a.type]}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-semibold text-neutral-200">{a.title}</div>
                  <div className="text-[11px] text-neutral-500 mt-0.5 truncate">{a.desc}</div>
                </div>
                <div className={`font-mono text-[10px] flex-shrink-0 mt-0.5 ${
                  a.type === 'danger' ? 'text-rose-400' : a.type === 'warning' ? 'text-amber-400' : 'text-sky-400'
                }`}>
                  {a.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent trips */}
      <div className="bg-neutral-950 border border-neutral-900">
        <div className="px-5 py-4 border-b border-neutral-900 flex items-center justify-between">
          <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase">Últimos viajes</div>
          <button className="font-mono text-[10px] text-neutral-500 hover:text-amber-400 transition-colors tracking-wider">
            VER TODOS →
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-900">
              {['ID', 'Ruta', 'Chofer', 'Camión', 'Cliente', 'Progreso', 'Estado'].map(h => (
                <th key={h} className="px-5 py-3 text-left font-mono text-[10px] text-neutral-600 tracking-wider uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {recentTrips.map((t) => (
              <tr key={t.id} className="hover:bg-neutral-900/30 transition-colors">
                <td className="px-5 py-3.5 font-mono text-[12px] text-amber-400 font-bold">{t.id}</td>
                <td className="px-5 py-3.5 text-[13px] text-neutral-300">{t.ruta}</td>
                <td className="px-5 py-3.5 text-[12px] text-neutral-400">{t.chofer}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-400">{t.camion}</td>
                <td className="px-5 py-3.5 text-[12px] text-neutral-400">{t.cliente}</td>
                <td className="px-5 py-3.5 w-32">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-neutral-800 relative">
                      <div
                        className="absolute left-0 top-0 bottom-0 bg-amber-400"
                        style={{ width: `${t.progreso}%`, height: '1px' }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-neutral-500">{t.progreso}%</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <Badge variant={getEstadoVariant(t.estado)}>{t.estado}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── View: Flota ────────────────────────────────────────────────────────────────

function ViewFlota() {
  const fuelColor = (pct) => pct < 40 ? 'bg-rose-400' : pct < 70 ? 'bg-amber-400' : 'bg-emerald-400';
  const fuelText  = (pct) => pct < 40 ? 'text-rose-400' : pct < 70 ? 'text-amber-400' : 'text-emerald-400';

  return (
    <div className="p-8 space-y-6">
      {/* Mini KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total flota', value: '31', variant: '' },
          { label: 'En operación', value: '24', variant: 'text-emerald-400' },
          { label: 'En mantenimiento', value: '4', variant: 'text-amber-400' },
          { label: 'Service próximo', value: '3', variant: '' },
        ].map((k) => (
          <div key={k.label} className="bg-neutral-950 border border-neutral-900 p-4">
            <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-2">{k.label}</div>
            <div className={`font-display font-black text-3xl tracking-tight ${k.variant || 'text-neutral-100'}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 border border-neutral-800 text-neutral-300 px-3 py-2 text-[12px] hover:border-neutral-700 transition-colors">
            Filtros
          </button>
          <span className="font-mono text-[11px] text-neutral-600">{fleet.length} unidades</span>
        </div>
        <button className="font-mono text-[11px] text-neutral-500 hover:text-amber-400 transition-colors tracking-wider">
          EXPORTAR →
        </button>
      </div>

      {/* Table */}
      <div className="bg-neutral-950 border border-neutral-900">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-900">
              {['Patente', 'Modelo', 'Año', 'Km totales', 'Chofer', 'Combustible', 'Próx. service', 'Estado'].map(h => (
                <th key={h} className="px-5 py-3 text-left font-mono text-[10px] text-neutral-600 tracking-wider uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {fleet.map((f) => (
              <tr key={f.patente} className="hover:bg-neutral-900/30 transition-colors">
                <td className="px-5 py-3.5 font-mono text-[12px] text-amber-400 font-bold">{f.patente}</td>
                <td className="px-5 py-3.5 text-[13px] text-neutral-300 font-medium">{f.modelo}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-500">{f.anio}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-400 text-right">{f.km}</td>
                <td className="px-5 py-3.5 text-[12px] text-neutral-400">{f.chofer}</td>
                <td className="px-5 py-3.5 w-36">
                  <div className="flex items-center gap-2">
                    <Fuel className={`w-3.5 h-3.5 flex-shrink-0 ${fuelText(f.combustible)}`} />
                    <div className="flex-1 h-1 bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${fuelColor(f.combustible)}`}
                        style={{ width: `${f.combustible}%` }}
                      />
                    </div>
                    <span className={`font-mono text-[10px] ${fuelText(f.combustible)}`}>{f.combustible}%</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-500">{f.service}</td>
                <td className="px-5 py-3.5">
                  <Badge variant={getEstadoVariant(f.estado)}>{f.estado}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── View: Viajes ───────────────────────────────────────────────────────────────

function ViewViajes() {
  const [tab, setTab] = useState('Todos');
  const tabs = [
    { label: 'Todos', count: 18 },
    { label: 'En curso', count: 11 },
    { label: 'Programados', count: 4 },
    { label: 'Completados', count: 143 },
  ];

  const trips = [
    { id: '#4821', ruta: 'Buenos Aires → Mendoza',      chofer: 'M. Gómez',     camion: 'AE-234-KL', cliente: 'AgroNorte SA',        carga: '24 ton · Cereales',    estado: 'En curso',   progreso: 64  },
    { id: '#4820', ruta: 'Rosario → Córdoba',           chofer: 'L. Fernández', camion: 'BC-789-MN', cliente: 'Logística del Plata', carga: '18 ton · Acero',       estado: 'En curso',   progreso: 89  },
    { id: '#4819', ruta: 'Buenos Aires → Bahía Blanca', chofer: 'J. Peralta',   camion: 'AD-456-QW', cliente: 'Industrias Sur',      carga: '22 ton · Maquinaria',  estado: 'Programado', progreso: 0   },
    { id: '#4818', ruta: 'Mendoza → San Juan',          chofer: 'R. Sosa',      camion: 'CA-112-RT', cliente: 'Vitivinícola Andina', carga: '15 ton · Vino',        estado: 'Completado', progreso: 100 },
    { id: '#4817', ruta: 'Córdoba → Tucumán',           chofer: 'D. Ibáñez',    camion: 'BD-334-YH', cliente: 'Granos del Norte',    carga: '28 ton · Soja',        estado: 'Completado', progreso: 100 },
    { id: '#4816', ruta: 'Santa Fe → Salta',            chofer: 'F. Núñez',     camion: 'AB-998-PO', cliente: 'AgroNorte SA',        carga: '20 ton · Maíz',        estado: 'En curso',   progreso: 35  },
  ];

  return (
    <div className="p-8 space-y-6">
      {/* Tabs */}
      <div className="flex gap-0 border-b border-neutral-900">
        {tabs.map(t => (
          <button
            key={t.label}
            onClick={() => setTab(t.label)}
            className={`flex items-center gap-2 px-4 py-3 font-mono text-[11px] tracking-wider uppercase border-b-2 transition-colors
              ${tab === t.label
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
              }`}
          >
            {t.label}
            <span className={`px-1.5 py-0.5 text-[10px] rounded-sm font-bold
              ${tab === t.label ? 'bg-amber-400 text-black' : 'bg-neutral-900 text-neutral-500'}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Trip cards grid */}
      <div className="grid grid-cols-2 gap-4">
        {trips.map((t) => (
          <div key={t.id} className="bg-neutral-950 border border-neutral-900 p-5 hover:border-neutral-800 transition-colors group">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-mono text-[12px] text-amber-400 font-bold mb-1">{t.id}</div>
                <div className="font-display font-bold text-[15px] text-neutral-100 leading-tight">{t.ruta}</div>
              </div>
              <Badge variant={getEstadoVariant(t.estado)}>{t.estado}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4">
              <div>
                <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider mb-0.5">Chofer</div>
                <div className="text-[12px] text-neutral-400">{t.chofer}</div>
              </div>
              <div>
                <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider mb-0.5">Camión</div>
                <div className="font-mono text-[12px] text-neutral-400">{t.camion}</div>
              </div>
              <div>
                <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider mb-0.5">Cliente</div>
                <div className="text-[12px] text-neutral-400">{t.cliente}</div>
              </div>
              <div>
                <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider mb-0.5">Carga</div>
                <div className="text-[12px] text-neutral-400">{t.carga}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider">Progreso</div>
              <div className="flex-1 h-px bg-neutral-800 relative">
                <div className="absolute left-0 top-0 h-px bg-amber-400" style={{ width: `${t.progreso}%` }} />
              </div>
              <div className="font-mono text-[11px] text-neutral-500">{t.progreso}%</div>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-700 group-hover:text-amber-400 transition-colors" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── View: Choferes ─────────────────────────────────────────────────────────────

function ViewChoferes() {
  const initials = (name) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const hoursColor = (pct) => {
    if (pct >= 90) return 'bg-rose-400';
    if (pct >= 75) return 'bg-amber-400';
    return 'bg-emerald-400';
  };

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {drivers.map((d) => {
          const hoursPct = Math.round((d.horas / d.maxHoras) * 100);
          const licVencida = d.licencia.includes('VENCIDA');
          return (
            <div key={d.legajo} className="bg-neutral-950 border border-neutral-900 p-5 hover:border-neutral-800 transition-colors">
              {/* Header */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-display font-black text-[14px] text-black flex-shrink-0">
                  {initials(d.nombre)}
                </div>
                <div>
                  <div className="font-display font-bold text-[14px] text-neutral-100 leading-tight">{d.nombre}</div>
                  <div className="font-mono text-[11px] text-neutral-600 mt-0.5">{d.legajo}</div>
                  <div className="mt-1">
                    <Badge variant={getEstadoVariant(d.estado)}>{d.estado}</Badge>
                  </div>
                </div>
              </div>

              <div className="border-t border-neutral-900 pt-4 space-y-3">
                {/* Licencia */}
                <div className="flex items-center gap-2">
                  <FileCheck className={`w-3.5 h-3.5 flex-shrink-0 ${licVencida ? 'text-rose-400' : 'text-neutral-600'}`} />
                  <span className={`font-mono text-[11px] ${licVencida ? 'text-rose-400 font-bold' : 'text-neutral-500'}`}>
                    {d.licencia}
                  </span>
                </div>

                {/* Horas */}
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="font-mono text-[10px] text-neutral-700 uppercase tracking-wider">Horas mes</span>
                    <span className="font-mono text-[10px] text-neutral-500">{d.horas} / {d.maxHoras}h</span>
                  </div>
                  <div className="h-1 bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${hoursColor(hoursPct)}`}
                      style={{ width: `${hoursPct}%` }}
                    />
                  </div>
                </div>

                {/* Phone + Viajes */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-neutral-700" />
                    <span className="font-mono text-[10px] text-neutral-600">{d.telefono}</span>
                  </div>
                  <div className="font-mono text-[10px] text-neutral-600">{d.viajes} viajes</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── View: Clientes ─────────────────────────────────────────────────────────────

function ViewClientes() {
  return (
    <div className="p-8">
      <div className="bg-neutral-950 border border-neutral-900">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-900">
              {['Razón social', 'CUIT', 'Contacto', 'Ciudad', 'Viajes', 'Facturado', 'Estado'].map(h => (
                <th key={h} className="px-5 py-3 text-left font-mono text-[10px] text-neutral-600 tracking-wider uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {clients.map((c) => (
              <tr key={c.cuit} className="hover:bg-neutral-900/30 transition-colors">
                <td className="px-5 py-3.5 text-[13px] text-neutral-200 font-medium">{c.razon}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-500">{c.cuit}</td>
                <td className="px-5 py-3.5 text-[12px] text-neutral-400">{c.contacto}</td>
                <td className="px-5 py-3.5 text-[12px] text-neutral-400">{c.ciudad}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-400 text-right">{c.viajes}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-amber-400 font-bold text-right">{c.facturado}</td>
                <td className="px-5 py-3.5">
                  <Badge variant={getEstadoVariant(c.estado)}>{c.estado}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── View: Facturación ──────────────────────────────────────────────────────────

function ViewFacturacion() {
  return (
    <div className="p-8 space-y-6">
      {/* Totals */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border border-emerald-900/40 bg-emerald-950/20 p-5">
          <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-2">Cobrado</div>
          <div className="font-display font-black text-3xl text-emerald-400 tracking-tight mb-1">$ 34.8M</div>
          <div className="font-mono text-[11px] text-neutral-600">18 facturas</div>
        </div>
        <div className="border border-amber-900/40 bg-amber-950/20 p-5">
          <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-2">Pendiente de cobro</div>
          <div className="font-display font-black text-3xl text-amber-400 tracking-tight mb-1">$ 8.2M</div>
          <div className="font-mono text-[11px] text-neutral-600">6 facturas</div>
        </div>
        <div className="border border-rose-900/40 bg-rose-950/20 p-5">
          <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-2">Vencido</div>
          <div className="font-display font-black text-3xl text-rose-400 tracking-tight mb-1">$ 2.1M</div>
          <div className="font-mono text-[11px] text-neutral-600">2 facturas</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-neutral-950 border border-neutral-900">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-900">
              {['Comprobante', 'Cliente', 'Fecha emisión', 'Vencimiento', 'Monto', 'Estado'].map(h => (
                <th key={h} className="px-5 py-3 text-left font-mono text-[10px] text-neutral-600 tracking-wider uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {invoices.map((inv) => (
              <tr key={inv.numero} className="hover:bg-neutral-900/30 transition-colors">
                <td className="px-5 py-3.5 font-mono text-[12px] text-amber-400 font-bold">{inv.numero}</td>
                <td className="px-5 py-3.5 text-[13px] text-neutral-300">{inv.cliente}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-500">{inv.fecha}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-500">{inv.vencimiento}</td>
                <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-200 font-bold text-right">{inv.monto}</td>
                <td className="px-5 py-3.5">
                  <Badge variant={getEstadoVariant(inv.estado)}>{inv.estado}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── View: Tracking GPS ─────────────────────────────────────────────────────────

function ViewTracking() {
  const [trucks, setTrucks] = useState(initialTrucks);
  const [selectedId, setSelectedId] = useState(initialTrucks[0].id);

  useEffect(() => {
    const interval = setInterval(() => {
      setTrucks(prev => prev.map(t => {
        if (t.velocidad === 0) return t;
        const nx = t.x + (Math.random() - 0.3) * 0.4;
        const ny = t.y + (Math.random() - 0.3) * 0.4;
        return {
          ...t,
          x: Math.max(5, Math.min(95, nx)),
          y: Math.max(5, Math.min(95, ny)),
        };
      }));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const selected = trucks.find(t => t.id === selectedId) || trucks[0];

  const cities = [
    { name: 'Salta',        x: '20%', y: '10%' },
    { name: 'Tucumán',      x: '28%', y: '20%' },
    { name: 'Córdoba',      x: '42%', y: '42%' },
    { name: 'Mendoza',      x: '18%', y: '55%' },
    { name: 'Rosario',      x: '52%', y: '38%' },
    { name: 'Buenos Aires', x: '60%', y: '60%' },
    { name: 'Mar del Plata', x: '68%', y: '78%' },
  ];

  const svgRoutes = [
    'M 20 10 Q 35 30 42 42',
    'M 42 42 Q 50 40 52 38',
    'M 52 38 Q 56 50 60 60',
    'M 18 55 Q 40 58 60 60',
    'M 60 60 Q 64 70 68 78',
  ];

  return (
    <div className="flex" style={{ height: 'calc(100vh - 97px)' }}>
      {/* Map pane */}
      <div className="flex-1 bg-neutral-950 relative overflow-hidden"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      >
        {/* SVG routes */}
        <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
          {svgRoutes.map((d, i) => (
            <path
              key={i}
              d={d.replace(/(\d+\.?\d*)/g, (m) => `${parseFloat(m)}%`)}
              fill="none"
              stroke="#262626"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        {/* City labels */}
        {cities.map((c) => (
          <div
            key={c.name}
            className="absolute font-mono text-[10px] text-neutral-700 flex items-center gap-1"
            style={{ left: c.x, top: c.y, transform: 'translate(-50%, -50%)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 inline-block" />
            {c.name}
          </div>
        ))}

        {/* Truck markers */}
        {trucks.map((t) => {
          const isStopped = t.velocidad === 0;
          const isSelected = t.id === selectedId;
          return (
            <div
              key={t.id}
              className="absolute transition-all duration-1000 ease-linear cursor-pointer"
              style={{ left: `${t.x}%`, top: `${t.y}%`, transform: 'translate(-50%, -50%)' }}
              onClick={() => setSelectedId(t.id)}
            >
              {/* Ping ring for moving trucks */}
              {!isStopped && (
                <span className="absolute inset-0 rounded-none animate-ping bg-amber-400/20" style={{ width: 24, height: 24 }} />
              )}
              {/* Selected ring */}
              {isSelected && (
                <span className="absolute -inset-3 border-2 border-amber-400/30" />
              )}
              {/* Truck icon */}
              <div className={`w-6 h-6 flex items-center justify-center z-10 relative ${
                isStopped ? 'bg-rose-500' : isSelected ? 'bg-amber-400' : 'bg-amber-400'
              }`}>
                <Truck className={`w-3.5 h-3.5 ${isStopped ? 'text-white' : 'text-black'}`} />
              </div>
              {/* Plate tag */}
              <div className="absolute top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black border border-neutral-800 px-1.5 py-0.5 font-mono text-[10px] text-amber-400 font-bold">
                {t.id}
              </div>
            </div>
          );
        })}

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-black/80 border border-neutral-800 px-3 py-2 flex gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-amber-400 inline-block" />
            <span className="font-mono text-[10px] text-neutral-500">En movimiento</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-rose-500 inline-block" />
            <span className="font-mono text-[10px] text-neutral-500">Detenido</span>
          </div>
        </div>

        {/* Live indicator */}
        <div className="absolute top-4 right-4 bg-black/80 border border-neutral-800 px-3 py-2 flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse inline-block" />
          <span className="font-mono text-[10px] text-emerald-400 tracking-widest">EN VIVO</span>
        </div>
      </div>

      {/* Right sidebar */}
      <div className="w-80 bg-black border-l border-neutral-900 flex flex-col">
        <div className="px-5 py-4 border-b border-neutral-900">
          <div className="font-mono text-[10px] text-neutral-600 tracking-widest uppercase mb-0.5">Unidades activas</div>
          <div className="font-display font-black text-[15px] text-neutral-100">{trucks.length} camiones</div>
        </div>

        {/* Selected detail */}
        <div className="px-5 py-4 border-b border-neutral-900 bg-neutral-950">
          <div className="font-mono text-[9px] text-amber-400 tracking-widest uppercase mb-3">Seleccionado</div>
          <div className="font-mono text-[16px] text-amber-400 font-bold mb-1">{selected.id}</div>
          <div className="text-[12px] text-neutral-400 mb-0.5">{selected.chofer}</div>
          <div className="text-[11px] text-neutral-600 mb-3">{selected.ruta}</div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider mb-1">Velocidad</div>
              <div className={`font-mono text-xl font-bold ${selected.velocidad === 0 ? 'text-rose-400' : 'text-neutral-100'}`}>
                {selected.velocidad} <span className="text-[11px] text-neutral-600">km/h</span>
              </div>
            </div>
            <div>
              <div className="font-mono text-[9px] text-neutral-700 uppercase tracking-wider mb-1">ETA</div>
              <div className="font-mono text-xl font-bold text-neutral-100">{selected.eta}</div>
            </div>
          </div>
        </div>

        {/* Truck list */}
        <div className="flex-1 overflow-y-auto divide-y divide-neutral-900">
          {trucks.map((t) => {
            const isStopped = t.velocidad === 0;
            const isSelected = t.id === selectedId;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`w-full px-5 py-3.5 text-left flex items-start gap-3 transition-colors
                  ${isSelected ? 'bg-neutral-900' : 'hover:bg-neutral-900/30'}`}
              >
                <div className="mt-0.5 flex-shrink-0">
                  {isStopped
                    ? <span className="w-2 h-2 bg-rose-400 rounded-full inline-block" />
                    : <span className="w-2 h-2 bg-emerald-400 rounded-full inline-block animate-pulse" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-mono text-[12px] font-bold ${isSelected ? 'text-amber-400' : 'text-neutral-300'}`}>{t.id}</div>
                  <div className="text-[11px] text-neutral-600">{t.chofer}</div>
                  <div className="text-[11px] text-neutral-700 truncate">{t.ruta}</div>
                </div>
                <div className={`font-mono text-[12px] font-bold flex-shrink-0 ${isStopped ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {isStopped ? '0' : t.velocidad} <span className="text-[9px] text-neutral-700">km/h</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Action button helper ───────────────────────────────────────────────────────

function PrimaryAction({ label }) {
  return (
    <button className="bg-amber-400 text-black font-bold font-mono text-[11px] tracking-widest uppercase px-4 py-2.5 hover:bg-amber-300 transition-colors">
      {label}
    </button>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function LogisticsPlatform() {
  const [view, setView] = useState('dashboard');

  const viewConfig = {
    dashboard:   { breadcrumb: 'DASHBOARD',    title: 'Dashboard',    action: null,                                     component: <ViewDashboard /> },
    flota:       { breadcrumb: 'FLOTA',        title: 'Flota',        action: <PrimaryAction label="+ Nuevo camión" />,  component: <ViewFlota /> },
    viajes:      { breadcrumb: 'VIAJES',       title: 'Viajes',       action: <PrimaryAction label="+ Nuevo viaje" />,   component: <ViewViajes /> },
    choferes:    { breadcrumb: 'CHOFERES',     title: 'Choferes',     action: <PrimaryAction label="+ Alta de chofer" />, component: <ViewChoferes /> },
    clientes:    { breadcrumb: 'CLIENTES',     title: 'Clientes',     action: <PrimaryAction label="+ Nuevo cliente" />, component: <ViewClientes /> },
    facturacion: { breadcrumb: 'FACTURACIÓN',  title: 'Facturación',  action: <PrimaryAction label="Emitir factura" />,  component: <ViewFacturacion /> },
    tracking:    { breadcrumb: 'TRACKING GPS', title: 'Tracking GPS', action: null,                                     component: <ViewTracking /> },
  };

  const current = viewConfig[view] || viewConfig.dashboard;

  return (
    <div className="flex min-h-screen bg-black">
      <Sidebar view={view} setView={setView} />
      <main className="flex-1 ml-60 flex flex-col min-h-screen">
        <Header breadcrumb={current.breadcrumb} title={current.title} action={current.action} />
        <div className="flex-1">
          {current.component}
        </div>
      </main>
    </div>
  );
}
