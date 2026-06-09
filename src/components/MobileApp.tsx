import React, { useState } from 'react';
import { 
  Plus, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowRight, 
  Search, 
  Building, 
  Smartphone, 
  ChevronRight, 
  ChevronLeft,
  Sliders, 
  Eye, 
  User, 
  Edit, 
  AlertTriangle, 
  Check, 
  TrendingUp, 
  FolderSync, 
  Package, 
  Layers,
  Users,
  Trash2
} from 'lucide-react';
import { Solicitud, StockReport, RequestStatus, SerialLote, Distribucion } from '../types';
import { PRODUCTOS, ALMACENES, OPERADORAS, RETIRO_FORMAS } from '../data';

interface MobileAppProps {
  solicitudes: Solicitud[];
  setSolicitudes: React.Dispatch<React.SetStateAction<Solicitud[]>>;
  stock: StockReport[];
  currentUser: 'Solicitante' | 'Aprobador' | 'Logistica' | 'Administrador' | 'SuperAprobador' | 'Distribuidor';
  currentMobileTab: string;
  setCurrentMobileTab: (tab: any) => void;
  selectedRequestMobileId: string | null;
  setSelectedRequestMobileId: (id: string | null) => void;
  onCreateRequest: (reqData: {
    formaRetiro: string;
    direccionEnvio?: string;
    puntoRetiro?: string;
    comentario: string;
    equipos: { producto: string; cantidadSolicitada: number; cantidadAprobada: number }[];
    sims: { operadora: string; cantidadSolicitada: number; cantidadAprobada: number }[];
  }) => void;
  onApproveRequest: (id: string) => void;
  onRejectRequest: (id: string, reason: string) => void;
  onEditRequest: (id: string, updatedFields: Partial<Solicitud>) => void;
  onCancelRequest?: (id: string) => boolean;
  seriales: SerialLote[];
  distribuciones: Distribucion[];
  onCreateDistribution: (selectedSerials: string[], almacenDestino: string, usuario: string) => void;
}

const getFullName = (user: string) => {
  if (user === 'Solicitante') return 'Carlos Pérez';
  if (user === 'Aprobador') return 'María Gómez';
  if (user === 'SuperAprobador') return 'Jorge Valero';
  if (user === 'Distribuidor') return 'Pedro Distribuidor';
  if (user === 'Logistica' || user === 'Administrador') return 'Laura Torres';
  return 'Carlos Pérez';
};

const getInitials = (user: string) => {
  if (user === 'Solicitante') return 'CP';
  if (user === 'Aprobador') return 'MG';
  if (user === 'SuperAprobador') return 'JV';
  if (user === 'Distribuidor') return 'PD';
  if (user === 'Logistica' || user === 'Administrador') return 'LT';
  return 'CP';
};

const getEmail = (user: string) => {
  if (user === 'Solicitante') return 'cperez@ccrpos.com';
  if (user === 'Aprobador') return 'mgomez@ccrpos.com';
  if (user === 'SuperAprobador') return 'jvalero@ccrpos.com';
  if (user === 'Distribuidor') return 'pdistribuidor@ccrpos.com';
  if (user === 'Logistica' || user === 'Administrador') return 'ltorres@ccrpos.com';
  return 'cperez@ccrpos.com';
};

export default function MobileApp({
  solicitudes,
  setSolicitudes,
  stock,
  currentUser,
  currentMobileTab,
  setCurrentMobileTab,
  selectedRequestMobileId,
  setSelectedRequestMobileId,
  onCreateRequest,
  onApproveRequest,
  onRejectRequest,
  onEditRequest,
  onCancelRequest,
  seriales,
  distribuciones,
  onCreateDistribution,
}: MobileAppProps) {
  // Mobile app visual top modules state
  const [selectedModule, setSelectedModule] = useState<'home' | 'clientes' | 'ventas' | 'almacenes' | 'facturacion' | 'perfil'>('ventas');

  // Keep selected tab in sync if role swaps or actions are fired from mother dashboard controls
  React.useEffect(() => {
    setSelectedRequestMobileId(null);
    setSelectedModule('ventas');
    setCurrentMobileTab('inicio');
  }, [currentUser]);

  // Local state for forms and search
  const [successToast, setSuccessToast] = useState<string | null>(null);

  React.useEffect(() => {
    if (successToast) {
      const timer = setTimeout(() => setSuccessToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successToast]);

  // Reactive state for modern multi-product wizard starting clean and simple
  const [newEquipos, setNewEquipos] = useState<{ producto: string; cantidadSolicitada: number; cantidadAprobada: number }[]>([
    { producto: 'POS Android VX-01', cantidadSolicitada: 2, cantidadAprobada: 2 }
  ]);
  const [newSims, setNewSims] = useState<{ operadora: string; cantidadSolicitada: number; cantidadAprobada: number }[]>([
    { operadora: 'Movistar', cantidadSolicitada: 10, cantidadAprobada: 10 }
  ]);
  const [newFormaRetiro, setNewFormaRetiro] = useState('Retiro en almacén');
  const [newDireccionEnvio, setNewDireccionEnvio] = useState('');
  const [newPuntoRetiro, setNewPuntoRetiro] = useState(ALMACENES[0]);
  const [newComentario, setNewComentario] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // Modals for adding/editing Equipos
  const [showAddEquipoModal, setShowAddEquipoModal] = useState(false);
  const [showEditEquipoModal, setShowEditEquipoModal] = useState(false);
  const [selectedEquipoIdx, setSelectedEquipoIdx] = useState<number | null>(null);
  const [modalEquipoProduct, setModalEquipoProduct] = useState('POS Android VX-01');
  const [modalEquipoQty, setModalEquipoQty] = useState(1);

  // Modals for adding/editing SIMs
  const [showAddSimModal, setShowAddSimModal] = useState(false);
  const [showEditSimModal, setShowEditSimModal] = useState(false);
  const [selectedSimIdx, setSelectedSimIdx] = useState<number | null>(null);
  const [modalSimOperadora, setModalSimOperadora] = useState('Movistar');
  const [modalSimQty, setModalSimQty] = useState(10);

  // Equipment modal action helpers
  const openAddEquipo = () => {
    setModalEquipoProduct('POS Android VX-01');
    setModalEquipoQty(1);
    setShowAddEquipoModal(true);
  };

  const handleAddEquipoConfirm = () => {
    const existingIdx = newEquipos.findIndex(eq => eq.producto === modalEquipoProduct);
    if (existingIdx > -1) {
      setNewEquipos(newEquipos.map((eq, i) => i === existingIdx ? { ...eq, cantidadSolicitada: eq.cantidadSolicitada + modalEquipoQty, cantidadAprobada: eq.cantidadSolicitada + modalEquipoQty } : eq));
    } else {
      setNewEquipos([...newEquipos, { producto: modalEquipoProduct, cantidadSolicitada: modalEquipoQty, cantidadAprobada: modalEquipoQty }]);
    }
    setShowAddEquipoModal(false);
  };

  const openEditEquipo = (idx: number) => {
    const eq = newEquipos[idx];
    if (eq) {
      setSelectedEquipoIdx(idx);
      setModalEquipoProduct(eq.producto);
      setModalEquipoQty(eq.cantidadSolicitada);
      setShowEditEquipoModal(true);
    }
  };

  const handleEditEquipoConfirm = () => {
    if (selectedEquipoIdx !== null) {
      setNewEquipos(newEquipos.map((eq, i) => i === selectedEquipoIdx ? { ...eq, producto: modalEquipoProduct, cantidadSolicitada: modalEquipoQty, cantidadAprobada: modalEquipoQty } : eq));
      setShowEditEquipoModal(false);
      setSelectedEquipoIdx(null);
    }
  };

  const handleDeleteEquipoItem = (idx: number) => {
    setNewEquipos(newEquipos.filter((_, i) => i !== idx));
  };

  // SIM Card modal action helpers
  const openAddSim = () => {
    setModalSimOperadora('Movistar');
    setModalSimQty(10);
    setShowAddSimModal(true);
  };

  const handleAddSimConfirm = () => {
    const existingIdx = newSims.findIndex(s => s.operadora === modalSimOperadora);
    if (existingIdx > -1) {
      setNewSims(newSims.map((s, i) => i === existingIdx ? { ...s, cantidadSolicitada: s.cantidadSolicitada + modalSimQty, cantidadAprobada: s.cantidadSolicitada + modalSimQty } : s));
    } else {
      setNewSims([...newSims, { operadora: modalSimOperadora, cantidadSolicitada: modalSimQty, cantidadAprobada: modalSimQty }]);
    }
    setShowAddSimModal(false);
  };

  const openEditSim = (idx: number) => {
    const s = newSims[idx];
    if (s) {
      setSelectedSimIdx(idx);
      setModalSimOperadora(s.operadora);
      setModalSimQty(s.cantidadSolicitada);
      setShowEditSimModal(true);
    }
  };

  const handleEditSimConfirm = () => {
    if (selectedSimIdx !== null) {
      setNewSims(newSims.map((s, i) => i === selectedSimIdx ? { ...s, operadora: modalSimOperadora, cantidadSolicitada: modalSimQty, cantidadAprobada: modalSimQty } : s));
      setShowEditSimModal(false);
      setSelectedSimIdx(null);
    }
  };

  const handleDeleteSimItem = (idx: number) => {
    setNewSims(newSims.filter((_, i) => i !== idx));
  };

  // Search simple stock state
  const [stockFilterProduct, setStockFilterProduct] = useState('');
  const [stockFilterWarehouse, setStockFilterWarehouse] = useState('');

  // Distribution and serial selection state
  const [selectedSerials, setSelectedSerials] = React.useState<string[]>([]);
  const [distStep, setDistStep] = React.useState<'seleccion' | 'destino' | 'resumen' | 'confirmado'>('seleccion');
  const [distAlmacenDestino, setDistAlmacenDestino] = React.useState<string>('');
  const [expandedStockGroup, setExpandedStockGroup] = React.useState<string | null>(null);
  const [distFromDisponibilidad, setDistFromDisponibilidad] = React.useState<boolean>(false);

  // Rejection modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editProduct, setEditProduct] = useState('');
  const [editQty, setEditQty] = useState(1);
  const [editComentario, setEditComentario] = useState('');

  // Filter for approvals tab
  const [approvalFilter, setApprovalFilter] = useState<'Pendientes' | 'Aprobadas' | 'Rechazadas' | 'Modificadas' | 'Todas'>('Pendientes');

  // Filter for my requests tab
  const [myRequestsFilter, setMyRequestsFilter] = useState<'Todas' | 'Pendientes' | 'Aprobadas' | 'En preparación' | 'Listas para retirar' | 'Entregadas' | 'Rechazadas' | 'Modificadas'>('Todas');

  // Track expanded "Ver cambios" inside the timeline
  const [expandedChanges, setExpandedChanges] = useState<{[key: string]: boolean}>({});

  // Handle Request Submit (Multiproduco)
  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check mandatory fields
    if (newFormaRetiro === 'Envío a dirección' || newFormaRetiro === 'Envío interno') {
      if (!newDireccionEnvio.trim()) {
        alert('Debe especificar la Dirección de envío.');
        return;
      }
    }

    onCreateRequest({
      formaRetiro: newFormaRetiro,
      direccionEnvio: (newFormaRetiro === 'Envío a dirección' || newFormaRetiro === 'Envío interno') ? newDireccionEnvio : undefined,
      puntoRetiro: newFormaRetiro === 'Retiro en almacén' ? newPuntoRetiro : undefined,
      comentario: newComentario,
      equipos: newEquipos,
      sims: newSims,
    });

    // Clean up forms
    setNewEquipos([{ producto: 'POS Android VX-01', cantidadSolicitada: 1, cantidadAprobada: 1 }]);
    setNewSims([{ operadora: 'Movistar', cantidadSolicitada: 10, cantidadAprobada: 10 }]);
    setNewFormaRetiro('Retiro en almacén');
    setNewPuntoRetiro(ALMACENES[0]);
    setNewDireccionEnvio('');
    setNewComentario('');
    
    setSubmittedId('PENDING_CONF');
    setCurrentMobileTab('confirmacion');
  };

  // Trigger rejection submission
  const handleRejectSubmit = () => {
    if (!rejectReason.trim() || !rejectId) return;
    onRejectRequest(rejectId, rejectReason);
    setShowRejectModal(false);
    setRejectReason('');
    setRejectId(null);
    setCurrentMobileTab('bandeja-aprobaciones');
  };

  // Trigger edit save
  const handleSaveEdit = (id: string) => {
    onEditRequest(id, {
      producto: editProduct,
      cantidad: editQty,
      comentario: editComentario,
    });
    setIsEditing(false);
  };

  // UI Helpers
  const getStatusBadgeClass = (status: RequestStatus) => {
    switch (status) {
      case 'Pendiente por aprobación':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Aprobada':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Rechazada':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'En preparación':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Lista para retiro':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Entregada':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: RequestStatus) => {
    switch (status) {
      case 'Pendiente por aprobación':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'Aprobada':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'Rechazada':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'En preparación':
        return <Layers className="w-4 h-4 text-blue-600" />;
      case 'Lista para retiro':
        return <ChevronRight className="w-4 h-4 text-indigo-600" />;
      case 'Entregada':
        return <Check className="w-4 h-4 text-teal-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  // Count requests helper
  const countByStatus = (status: 'Pendiente por aprobación' | 'Aprobada' | 'Rechazada') => {
    return solicitudes.filter((s) => s.estado === status).length;
  };

  // Filtered requests lists
  const myRequestsBase = solicitudes.filter(s => s.solicitante === getFullName(currentUser));
  
  const filteredMyRequests = myRequestsBase.filter(s => {
    const modified = s.equipos?.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) || s.sims?.some(sim => sim.cantidadAprobada !== sim.cantidadSolicitada);
    if (myRequestsFilter === 'Todas') return true;
    if (myRequestsFilter === 'Pendientes') return s.estado === 'Pendiente por aprobación';
    if (myRequestsFilter === 'Aprobadas') return s.estado === 'Aprobada';
    if (myRequestsFilter === 'En preparación') return s.estado === 'En preparación';
    if (myRequestsFilter === 'Listas para retirar') return s.estado === 'Lista para retiro';
    if (myRequestsFilter === 'Entregadas') return s.estado === 'Entregada';
    if (myRequestsFilter === 'Rechazadas') return s.estado === 'Rechazada';
    if (myRequestsFilter === 'Modificadas') return modified;
    return true;
  });

  const pendingApprovals = solicitudes.filter(s => {
    if (currentUser === 'SuperAprobador') {
      return s.estado === 'Pendiente por aprobación' || s.estado === 'Sin aprobador asignado';
    }
    const isAssigned = s.aprobadorAsignado === 'María Gómez';
    const isOwnRequest = s.solicitante === 'María Gómez';
    return s.estado === 'Pendiente por aprobación' && isAssigned && !isOwnRequest;
  });

  const filteredApprovals = solicitudes.filter(s => {
    if (currentUser === 'SuperAprobador') {
      const modified = s.equipos?.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) || s.sims?.some(sim => sim.cantidadAprobada !== sim.cantidadSolicitada);
      if (approvalFilter === 'Pendientes') return s.estado === 'Pendiente por aprobación' || s.estado === 'Sin aprobador asignado';
      if (approvalFilter === 'Aprobadas') return (s.estado === 'Aprobada' || s.estado === 'En preparación' || s.estado === 'Lista para retiro' || s.estado === 'Entregada');
      if (approvalFilter === 'Rechazadas') return s.estado === 'Rechazada';
      if (approvalFilter === 'Modificadas') return !!modified;
      if (approvalFilter === 'Todas') return s.estado !== 'Borrador';
      return true;
    }

    const isAssigned = s.aprobadorAsignado === 'María Gómez';
    if (!isAssigned) return false;

    const isOwnRequest = s.solicitante === 'María Gómez';
    if (isOwnRequest) return false;

    const modified = s.equipos?.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) || s.sims?.some(sim => sim.cantidadAprobada !== sim.cantidadSolicitada);
    if (approvalFilter === 'Pendientes') return s.estado === 'Pendiente por aprobación';
    if (approvalFilter === 'Aprobadas') return (s.estado === 'Aprobada' || s.estado === 'En preparación' || s.estado === 'Lista para retiro' || s.estado === 'Entregada');
    if (approvalFilter === 'Rechazadas') return s.estado === 'Rechazada';
    if (approvalFilter === 'Modificadas') return !!modified;
    if (approvalFilter === 'Todas') return true;
    return true;
  });

  return (
    <div className="w-full max-w-[390px] h-[780px] bg-slate-900 rounded-[40px] border-8 border-slate-800 shadow-2xl overflow-hidden flex flex-col relative text-slate-800">
      
      {/* Smartphone Notch Area */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-5 bg-slate-800 rounded-b-2xl z-50 flex items-center justify-center">
        <div className="w-3 h-3 rounded-full bg-slate-900 mr-2"></div>
        <div className="w-12 h-1 bg-slate-700 rounded-full"></div>
      </div>

      {/* App Header Area */}
      <div className="pt-7 pb-3 px-4 bg-gradient-to-r from-[#FF8200] to-[#E66F00] text-white flex flex-col justify-between shadow-md shrink-0">
        <div className="flex justify-between items-center text-xs opacity-90 mb-1">
          <span>CCRPOS</span>
          <span>10:42 AM</span>
        </div>
        <div className="flex justify-between items-center bg-transparent">
          <div 
            onClick={() => {
              setSelectedModule('home');
              setSelectedRequestMobileId(null);
              setCurrentMobileTab('inicio');
            }}
            className="flex items-center gap-1.5 cursor-pointer hover:opacity-85"
            id="mobile-logo-back-home"
          >
            <Smartphone className="w-5 h-5 text-orange-200" />
            <h2 className="font-black tracking-widest text-[#FFFFFF] text-sm">CCRPOS</h2>
            {selectedModule !== 'home' && (
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full capitalize font-semibold text-white">
                {selectedModule}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 bg-[#1a1a1a]/40 px-2 py-0.5 rounded-full text-[10px]">
            <User className="w-3 h-3 text-orange-100" />
            <span className="font-mono max-w-[100px] truncate">{getFullName(currentUser)}</span>
          </div>
        </div>
      </div>

      {/* Screen Container */}
      <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col pb-20 relative">
        {successToast && (
          <div className="mx-4 mt-3 p-3 bg-emerald-600 text-white rounded-xl text-left font-bold text-[11px] shadow-sm animate-fadeIn flex items-center justify-between z-50 shrink-0">
            <span>{successToast}</span>
            <button onClick={() => setSuccessToast(null)} className="ml-2 text-white/80 hover:text-white font-black text-[10px]">✕</button>
          </div>
        )}

        {/* VIEW: HOME / DASHBOARD SENCILLO */}
        {selectedModule === 'home' && (
          <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left text-xs" id="mobile-home-dashboard">
            {/* Greeting section */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-sm text-slate-800">¡Hola, {getFullName(currentUser).split(' ')[0]}!</h3>
              <p className="text-xs text-slate-500 mt-1">
                Bienvenido a <strong className="text-[#FF8200]">CCRPOS</strong>. Selecciona un módulo en la barra inferior o accede rápido desde el tablero.
              </p>
            </div>

            {/* Resumen de actividad widget */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <h4 className="font-bold text-slate-700 text-xs mb-3 flex items-center gap-1 font-sans">
                <TrendingUp className="w-4 h-4 text-[#FF8200]" /> Resumen de Actividad
              </h4>
              <div className="flex flex-col gap-2.5">
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                  <span className="text-slate-500 font-medium">Meta Mensual de Ventas</span>
                  <strong className="text-slate-800 font-bold">84% ($12,450 / $15,000)</strong>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-2.5 rounded-lg text-center">
                    <span className="text-[10px] text-slate-500 block">Clientes Activos</span>
                    <strong className="text-sm font-extrabold text-slate-800">32</strong>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg text-center">
                    <span className="text-[10px] text-slate-500 block">Facturas Vigentes</span>
                    <strong className="text-sm font-extrabold text-slate-800">12</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Tarjetas rápidas grid (para los 4 módulos) */}
            <div className="flex flex-col gap-2">
              <span className="text-[10.5px] uppercase font-semibold text-slate-400 tracking-tight px-1 font-sans">Módulos del Sistema</span>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setSelectedModule('clientes')}
                  className="bg-white hover:bg-slate-50 border border-slate-200/80 p-3 rounded-xl shadow-xs text-left cursor-pointer transition-all flex flex-col gap-2 group"
                  id="dashboard-card-clientes"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF8200] group-hover:scale-105 transition-transform shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-[11px]">Clientes</h4>
                    <p className="text-[10px] text-slate-500">Gestión de contactos</p>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedModule('ventas')}
                  className="bg-white hover:bg-slate-50 border border-slate-200/80 p-3 rounded-xl shadow-xs text-left cursor-pointer transition-all flex flex-col gap-2 group"
                  id="dashboard-card-ventas"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF8200] group-hover:scale-105 transition-transform shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-[11px]">Ventas</h4>
                    <p className="text-[10px] text-slate-500">Pedidos y cotizaciones</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setSelectedModule('almacenes');
                    setSelectedRequestMobileId(null);
                    setCurrentMobileTab('inicio');
                  }}
                  className="bg-white hover:bg-slate-50 border border-slate-200/80 p-3 rounded-xl shadow-xs text-left cursor-pointer transition-all flex flex-col gap-2 group"
                  id="dashboard-card-almacenes"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-[#FF8200] group-hover:scale-105 transition-transform shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-[11px]">Almacenes</h4>
                    <p className="text-[10px] text-slate-500">Solicitud de equipos</p>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedModule('facturacion')}
                  className="bg-white hover:bg-slate-50 border border-slate-200/80 p-3 rounded-xl shadow-xs text-left cursor-pointer transition-all flex flex-col gap-2 group"
                  id="dashboard-card-facturacion"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF8200] group-hover:scale-105 transition-transform shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-[11px]">Facturación</h4>
                    <p className="text-[10px] text-slate-500">Comprobantes y cobros</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: GESTIÓN DE CLIENTES */}
        {selectedModule === 'clientes' && (
          <div className="p-4 flex flex-col gap-3.5 animate-fadeIn text-left text-xs" id="mobile-module-clientes">
            <h3 className="font-bold text-base text-slate-900 font-sans">Gestión de Clientes</h3>

            <div className="relative font-sans text-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar cliente..."
                className="w-full text-xs border border-slate-200 rounded-lg p-2 pl-9 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
                id="search-clientes-input"
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                { name: "Inversiones del Centro, C.A.", rif: "J-30492841-9", phone: "0414-1234567", status: "Activo" },
                { name: "Telecomunicaciones del Oriente", rif: "J-40827394-0", phone: "0412-7654321", status: "Activo" },
                { name: "Ferretería El Candado", rif: "J-28491023-2", phone: "0416-5551212", status: "Inactivo" },
                { name: "Supermercados El Rey", rif: "J-19284758-5", phone: "0424-9876543", status: "Activo" }
              ].map((client, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-150 shadow-xs flex flex-col gap-1.5 text-[11px]">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-slate-800">{client.name}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${client.status === 'Activo' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-150 text-slate-600 border border-slate-200'}`}>
                      {client.status}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-slate-500 leading-normal font-mono">
                    <p>RIF: {client.rif}</p>
                    <p>Tlf: {client.phone}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {}}
              className="w-full bg-[#FF8200] hover:bg-[#E66F00] text-white text-xs font-bold py-2.5 rounded-lg shadow-sm font-sans mt-1 cursor-pointer"
              id="btn-registar-cliente"
            >
              + Registrar Nuevo Cliente
            </button>
          </div>
        )}

        {/* VIEW: VENTAS */}
        {selectedModule === 'ventas' && (
          <div className="p-4 flex flex-col gap-3.5 animate-fadeIn text-left text-xs" id="mobile-module-ventas">
            <h3 className="font-bold text-base text-slate-900 font-sans">Módulo de Ventas</h3>

            <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-sm">
              <span className="text-[10px] text-slate-400 font-mono uppercase block">Logro de Ventas Diario</span>
              <div className="flex justify-between items-baseline mt-1">
                <strong className="text-xl font-extrabold text-slate-800">14 / 20 POS Colocados</strong>
                <span className="text-xs font-mono text-slate-500 font-bold">70% de la meta</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
                <div className="bg-[#FF8200] h-full" style={{ width: '70%' }}></div>
              </div>
            </div>

            <span className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-tight px-1">Pedidos de Venta Recientes</span>

            <div className="flex flex-col gap-2.5">
              {[
                { ref: "PED-2026-003", client: "Inversiones del Centro", items: "2 POS VX-01", status: "Entregado", total: "$350.00" },
                { ref: "PED-2026-002", client: "Telecomunicaciones del Oriente", items: "5 SIMs Movistar", status: "Procesado", total: "$25.00" },
                { ref: "PED-2026-001", client: "Ferretería El Candado", items: "1 POS VX-02", status: "Facturado", total: "$280.00" },
              ].map((ped, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-150 shadow-xs flex justify-between items-center text-[11px]">
                  <div>
                    <span className="font-mono font-bold text-[#FF8200]">{ped.ref}</span>
                    <h4 className="font-bold text-slate-800 text-[11.5px] mt-0.5">{ped.client}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{ped.items}</p>
                  </div>
                  <div className="text-right flex flex-col gap-1 items-end">
                    <span className="font-mono text-xs font-bold text-slate-800">{ped.total}</span>
                    <span className="bg-orange-50 text-orange-700 text-[9px] font-bold px-2 py-0.5 rounded border border-orange-100">
                      {ped.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: FACTURACIÓN */}
        {selectedModule === 'facturacion' && (
          <div className="p-4 flex flex-col gap-3.5 animate-fadeIn text-left text-xs" id="mobile-module-facturacion">
            <h3 className="font-bold text-base text-slate-900 font-sans">Facturación y Cobranzas</h3>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white p-3 rounded-xl border border-slate-150 shadow-xs text-center">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Total Cobrado</span>
                <strong className="text-sm font-extrabold text-emerald-600 block mt-1">$4,580.00</strong>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-150 shadow-xs text-center">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Balance Pendiente</span>
                <strong className="text-sm font-extrabold text-red-600 block mt-1">$340.00</strong>
              </div>
            </div>

            <span className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-tight px-1 font-sans">Comprobantes Registrados</span>

            <div className="flex flex-col gap-2.5 font-sans">
              {[
                { ref: "FAC-2026-981", date: "08/06/2026", amt: "$1,250.00", status: "Cobrada" },
                { ref: "FAC-2026-980", date: "07/06/2026", amt: "$340.00", status: "Pendiente" },
                { ref: "FAC-2026-979", date: "06/06/2026", amt: "$89.50", status: "Cobrada" }
              ].map((fac, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-150 shadow-xs flex justify-between items-center text-[11px]">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-slate-800">{fac.ref}</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Fecha de Emisión: {fac.date}</p>
                  </div>
                  <div className="text-right flex flex-col gap-1 items-end">
                    <span className="font-mono font-bold text-slate-800">{fac.amt}</span>
                    <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded border ${fac.status === 'Cobrada' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                      {fac.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: PERFIL */}
        {selectedModule === 'perfil' && (
          <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left text-xs" id="mobile-module-perfil">
            <h3 className="font-bold text-base text-slate-900 font-sans">Mi Perfil</h3>

            <div className="bg-white p-4 rounded-2xl border border-slate-150 shadow-xs text-center flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-orange-100 text-[#FF8200] flex items-center justify-center font-extrabold text-xl shadow-inner border border-orange-200 font-sans">
                {getInitials(currentUser)}
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 text-sm font-sans">{getFullName(currentUser)}</h4>
                <p className="text-xs text-[#FF8200] font-bold mt-0.5">{currentUser}</p>
              </div>
              <div className="w-full border-t border-slate-100 pt-3 mt-2 grid grid-cols-2 gap-2 text-center text-[11px]">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Sucursal</span>
                  <strong className="text-slate-700 font-bold text-[11px]">Caracas Principal</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Código Promotor</span>
                  <strong className="text-slate-500 font-mono font-bold text-[11px]">CCRP-00431</strong>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-xs flex flex-col gap-2.5 text-[11px]">
              <div>
                <span className="text-[9.5px] uppercase font-bold text-slate-400 font-mono">Correo Electrónico</span>
                <p className="text-slate-800 font-semibold mt-0.5">{getEmail(currentUser)}</p>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <span className="text-[9.5px] uppercase font-bold text-slate-400 font-mono">Dispositivo Registrado</span>
                <p className="text-slate-800 font-semibold mt-0.5 font-sans">Samsung Galaxy S22 • ID: #9842A</p>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <span className="text-[9.5px] uppercase font-bold text-slate-400 font-mono">Versión de la App</span>
                <p className="text-slate-500 font-mono mt-0.5">v3.4.1 (Producción)</p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW MODULE: ALMACENES (CONTENEDOR DE LA BÚSQUEDA / FLUJO ESPECÍFICO) */}
        {selectedModule === 'almacenes' && (
          <>
            {/* TAB 1: INICIO (Menú Almacén) */}
            {currentMobileTab === 'inicio' && (
          <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left text-xs" id="mobile-module-almacenes">
            {/* Upper profile card widget */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-[#FF8200] font-bold text-sm shadow-inner shrink-0">
                {currentUser === 'Solicitante' ? 'CP' : 'MG'}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-800">¡Hola, {currentUser === 'Solicitante' ? 'Carlos' : 'María'}!</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Módulo de Almacenes • Rol: <strong className="text-[#FF8200]">{currentUser}</strong>
                </p>
              </div>
            </div>

            {/* Simplified Persona-based menu list */}
            <div className="flex flex-col gap-3">
              <span className="text-[10.5px] uppercase font-bold text-slate-400 font-sans tracking-tight px-1 block mb-1">
                Operaciones Disponibles
              </span>

              {/* TODOS (Solicitantes) */}
              <button
                onClick={() => setCurrentMobileTab('crear')}
                className="w-full text-left bg-white hover:bg-slate-50 border-2 border-orange-200 p-4 rounded-xl flex justify-between items-center transition-all shadow-sm group cursor-pointer"
                id="menu-almacen-solicitar"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-[#FF8200] shrink-0 font-bold">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-800">Pedir equipos</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">Solicita equipos o SIM Card para tu operación.</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#FF8200] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => setCurrentMobileTab('mis-solicitudes')}
                className="w-full text-left bg-white hover:bg-slate-50 border border-slate-200 p-4 rounded-xl flex justify-between items-center transition-all shadow-sm group cursor-pointer"
                id="menu-almacen-mis-solicitudes"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF8200] shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-800">Mis solicitudes ({myRequestsBase.length})</h4>
                    <p className="text-[10.5px] text-slate-500 mt-0.5 leading-snug">Consulta si están pendientes, aprobadas o rechazadas.</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* APROBADORES */}
              {(currentUser === 'Aprobador' || currentUser === 'SuperAprobador') && (
                <button
                  onClick={() => {
                    setApprovalFilter('Pendientes');
                    setCurrentMobileTab('bandeja-aprobaciones');
                  }}
                  className={`w-full text-left bg-white hover:bg-slate-50 p-4 rounded-xl flex justify-between items-center transition-all shadow-sm group cursor-pointer ${
                    pendingApprovals.length > 0
                      ? 'border-2 border-[#FF8200]'
                      : 'border border-slate-200'
                  }`}
                  id="menu-almacen-solicitudes-aprobaciones"
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF8200] shrink-0 font-bold relative">
                      <Clock className="w-5 h-5 animate-pulse" />
                      {pendingApprovals.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-[#FF8200] text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                          {pendingApprovals.length}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-extrabold text-sm text-slate-800 font-sans">Aprobaciones</h4>
                        {pendingApprovals.length > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-orange-100 text-orange-800 text-[9px] font-extrabold font-sans">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8200] animate-ping"></span>
                            Nuevas
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-slate-500 mt-0.5 leading-snug font-medium font-sans">
                        {pendingApprovals.length > 0
                          ? `Tienes ${pendingApprovals.length} ${pendingApprovals.length === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'} por revisar.`
                          : 'No tienes solicitudes pendientes.'
                        }
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#FF8200] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
              
              {/* DISPONIBILIDAD */}
              <button
                onClick={() => {
                  setStockFilterProduct('');
                  setStockFilterWarehouse('');
                  setCurrentMobileTab('consulta-stock');
                }}
                className="w-full text-left bg-white hover:bg-slate-50 border border-slate-200 p-4 rounded-xl flex justify-between items-center transition-all shadow-sm group cursor-pointer"
                id="menu-almacen-consultar-stock"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                    <Search className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-800">Disponibilidad</h4>
                    <p className="text-[10.5px] text-slate-500 mt-0.5 leading-snug font-sans">Consulta stock disponible en almacenes Odoo.</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* DISTRIBUCIÓN */}
              {['Distribuidor', 'Administrador', 'SuperAprobador'].includes(currentUser) && (
                <button
                  onClick={() => {
                    setDistStep('seleccion');
                    setSelectedSerials([]);
                    setDistAlmacenDestino('');
                    setCurrentMobileTab('distribucion');
                  }}
                  className="w-full text-left bg-white hover:bg-slate-50 border border-orange-200 p-4 rounded-xl flex justify-between items-center transition-all shadow-sm shadow-orange-100 group cursor-pointer"
                  id="menu-almacen-distribucion"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                      <FolderSync className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">Distribución</h4>
                      <p className="text-[10.5px] text-slate-500 mt-0.5 leading-snug font-sans">Gestiona transferencias entre almacenes.</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-purple-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CREAR SOLICITUD */}
        {currentMobileTab === 'crear' && (
          <div className="flex-1 flex flex-col p-4 gap-4 animate-fadeIn pb-32">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  setCurrentMobileTab('inicio');
                }}
                className="p-1 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700" />
              </button>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight">Crear solicitud</h3>
                <p className="text-[11px] text-slate-500 font-medium">Solicita equipos y SIM Card para tu operación.</p>
              </div>
            </div>

            {/* SECTION 1: EQUIPOS SOLICITADOS */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-150 shadow-3xs">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h4 className="font-semibold text-xs text-slate-800 font-sans uppercase tracking-tight">Equipos solicitados</h4>
                  <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Total de unidades: <strong className="text-slate-800">{newEquipos.reduce((acc, e) => acc + e.cantidadSolicitada, 0)}</strong></p>
                </div>
                <button
                  type="button"
                  onClick={openAddEquipo}
                  className="flex items-center gap-1 text-[10px] bg-[#FF8200] hover:bg-[#E66F00] text-white px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-3xs cursor-pointer active:scale-97"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar equipo
                </button>
              </div>

              {newEquipos.length === 0 ? (
                <div className="py-5 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
                  No has solicitado equipos aún.
                </div>
              ) : (
                <div className="flex flex-col gap-2 mt-1">
                  {newEquipos.map((eq, idx) => (
                    <div key={idx} className="bg-slate-50 p-2 py-1.5 rounded-lg border border-slate-150 flex items-center justify-between gap-2.5 animate-fadeIn">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded bg-orange-100 flex items-center justify-center text-[#FF8200] font-sans font-bold text-xs">
                          {eq.cantidadSolicitada}
                        </div>
                        <div>
                          <strong className="text-xs text-slate-800 block leading-tight">{eq.producto}</strong>
                          <span className="text-[9.5px] text-slate-400 font-medium font-sans">Equipos de venta</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditEquipo(idx)}
                          className="p-1 text-slate-500 hover:text-[#FF8200] hover:bg-white rounded transition cursor-pointer"
                          title="Editar cantidad"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEquipoItem(idx)}
                          className="p-1 text-slate-400 hover:text-red-650 hover:bg-white rounded transition cursor-pointer"
                          title="Eliminar ítem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SECTION 2: SIM CARD SOLICITADAS */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-150 shadow-3xs">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h4 className="font-semibold text-xs text-slate-800 font-sans uppercase tracking-tight">SIM Card solicitadas</h4>
                  <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Total de chips: <strong className="text-slate-800">{newSims.reduce((acc, s) => acc + s.cantidadSolicitada, 0)}</strong></p>
                </div>
                <button
                  type="button"
                  onClick={openAddSim}
                  className="flex items-center gap-1 text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-3xs cursor-pointer active:scale-97"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar SIM Card
                </button>
              </div>

              {newSims.length === 0 ? (
                <div className="py-5 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
                  No has solicitado SIM Cards aún.
                </div>
              ) : (
                <div className="flex flex-col gap-2 mt-1">
                  {newSims.map((sim, idx) => (
                    <div key={idx} className="bg-slate-50 p-2 py-1.5 rounded-lg border border-slate-150 flex items-center justify-between gap-2.5 animate-fadeIn">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded bg-blue-100 flex items-center justify-center text-blue-600 font-sans font-bold text-xs">
                          {sim.cantidadSolicitada}
                        </div>
                        <div>
                          <strong className="text-xs text-slate-800 block leading-tight">SIM Card {sim.operadora}</strong>
                          <span className="text-[9.5px] text-slate-400 font-medium font-sans">Línea operadora móvil</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditSim(idx)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-white rounded transition cursor-pointer"
                          title="Editar cantidad"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSimItem(idx)}
                          className="p-1 text-slate-400 hover:text-red-650 hover:bg-white rounded transition cursor-pointer"
                          title="Eliminar ítem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SECTION 3: FORMA DE ENTREGA */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-150 shadow-3xs flex flex-col gap-2.5">
              <h4 className="font-semibold text-xs text-slate-800 font-sans uppercase tracking-tight">Forma de entrega</h4>
              
              <div>
                <select
                  value={newFormaRetiro}
                  onChange={(e) => setNewFormaRetiro(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-250 p-2 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
                >
                  <option value="Retiro en almacén">Retiro en almacén</option>
                  <option value="Envío a dirección">Envío a dirección</option>
                  <option value="Envío interno">Envío interno</option>
                </select>
              </div>

              {/* Conditional fields based on delivery select */}
              {(newFormaRetiro === 'Envío a dirección' || newFormaRetiro === 'Envío interno') && (
                <div className="animate-slideIn">
                  <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-wider mb-1">
                    Dirección de envío <span className="font-bold text-red-500 font-sans">*</span>
                  </label>
                  <textarea
                    value={newDireccionEnvio}
                    onChange={(e) => setNewDireccionEnvio(e.target.value)}
                    rows={2}
                    placeholder="Ej: Av. Francisco de Miranda, Edificio Imperial, Oficina 4B, Caracas."
                    className="w-full text-xs border border-slate-250 rounded-lg p-2 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200] placeholder-slate-400 font-medium"
                  />
                </div>
              )}

              {newFormaRetiro === 'Retiro en almacén' && (
                <div className="animate-slideIn">
                  <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-wider mb-1">
                    Almacén de retiro
                  </label>
                  <select
                    value={newPuntoRetiro}
                    onChange={(e) => setNewPuntoRetiro(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-250 p-2 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
                  >
                    {ALMACENES.map((wh) => (
                      <option key={wh} value={wh}>{wh}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* SECTION 4: COMENTARIO ADICIONAL */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-150 shadow-3xs flex flex-col gap-1.5">
              <h4 className="font-semibold text-xs text-slate-800 font-sans uppercase tracking-tight">Comentario adicional</h4>
              <textarea
                value={newComentario}
                onChange={(e) => setNewComentario(e.target.value)}
                rows={1.5}
                maxLength={100}
                placeholder="Referencia de despacho, urgencia, persona de contacto..."
                className="w-full text-xs border border-slate-250 rounded-lg p-2 bg-slate-50 text-slate-800 focus:outline-none placeholder-slate-400 font-medium"
              />
            </div>
          </div>
        )}

        {/* SCREEN: CONFIRMACIÓN */}
        {currentMobileTab === 'confirmacion' && (
          <div className="p-6 flex flex-col justify-center items-center text-center flex-1 animate-fadeIn text-slate-800" id="screen-almacenes-confirmacion">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            
            <h3 className="font-extrabold text-slate-900 text-base mb-1.5">¡Solicitud enviada!</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-6 px-4">
              Solicitud enviada. Te avisaremos cuando sea revisada.
            </p>

            <div className="flex flex-col gap-2 w-full">
              <button
                onClick={() => setCurrentMobileTab('mis-solicitudes')}
                className="w-full bg-[#FF8200] text-white font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer active:scale-95 transition-transform"
              >
                Ver "Mis solicitudes"
              </button>
              <button
                onClick={() => setCurrentMobileTab('inicio')}
                className="w-full bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer active:scale-95 transition-transform"
              >
                Volver al menú
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: MIS SOLICITUDES */}
        {currentMobileTab === 'mis-solicitudes' && (
          <div className="p-4 flex flex-col gap-3.5 animate-fadeIn">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentMobileTab('inicio')}
                className="p-1 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700" />
              </button>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 leading-none">Mis solicitudes</h3>
                <p className="text-[11px] text-slate-500 font-medium font-sans mt-1 leading-none">Consulta el estado actual de tus pedidos de equipos.</p>
              </div>
            </div>

            {/* Stage filter chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none select-none -mx-4 px-4">
              {(['Todas', 'Pendientes', 'Aprobadas', 'En preparación', 'Listas para retirar', 'Entregadas', 'Rechazadas', 'Modificadas'] as const).map((filter) => {
                const isActive = myRequestsFilter === filter;
                return (
                  <button
                    key={filter}
                    onClick={() => {
                      setMyRequestsFilter(filter);
                    }}
                    className={`py-1.5 px-3 text-[10px] font-bold rounded-full transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                      isActive 
                        ? 'bg-[#FF8200] text-white shadow-3xs' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5">
              {filteredMyRequests.length === 0 ? (
                <div className="text-center p-8 bg-white rounded-2xl border border-slate-150 shadow-3xs">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">No hay solicitudes en esta categoría.</p>
                </div>
              ) : (
                filteredMyRequests.map((req) => {
                  const totalEq = req.equipos?.reduce((acc, e) => acc + e.cantidadSolicitada, 0) || 0;
                  const totalSim = req.sims?.reduce((acc, s) => acc + s.cantidadSolicitada, 0) || 0;
                  const isModDetail = req.equipos?.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) || req.sims?.some(sim => sim.cantidadAprobada !== sim.cantidadSolicitada);

                  return (
                    <div 
                      key={req.id}
                      onClick={() => {
                        setSelectedRequestMobileId(req.id);
                        setCurrentMobileTab('detalle-solicitud');
                      }}
                      className="bg-white hover:bg-slate-50/80 cursor-pointer p-4 rounded-xl border border-slate-150 shadow-3xs transition-all text-left flex flex-col gap-2 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="font-mono text-xs text-[#FF8200] font-bold">{req.id}</span>
                          <span className="text-[10px] text-slate-400 font-medium mt-0.5">{req.fecha}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClass(req.estado)}`}>
                            {req.estado === 'Pendiente por aprobación' ? 'Pendiente' : req.estado}
                          </span>
                          {isModDetail && (
                            <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded-md text-[8px] font-extrabold uppercase font-sans tracking-wide">
                              Modificada
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-2 flex flex-col gap-1">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 font-sans block">Total de equipos</span>
                            <span className="font-bold text-slate-700">{totalEq} {totalEq === 1 ? 'unidad' : 'unidades'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-sans block">Total de SIM Cards</span>
                            <span className="font-bold text-slate-700">{totalSim} {totalSim === 1 ? 'chip' : 'chips'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-2 mt-1 font-sans">
                        <span>Última act.: {req.ultimaActualizacion}</span>
                        <span className="text-[#FF8200] flex items-center font-bold">Ver detalle <ChevronRight className="w-3.5 h-3.5 ml-0.5" /></span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* SCREEN: DETALLE DE SOLICITUD */}
        {currentMobileTab === 'detalle-solicitud' && (() => {
          const s = solicitudes.find((r) => r.id === selectedRequestMobileId);
          if (!s) return <div className="p-4 text-xs text-slate-500">No se encontró la solicitud.</div>;

          // 5-step simplified timeline corresponding to physical operations
          const timelineSteps = [
            { key: 'enviada', label: 'Solicitud enviada', desc: 'Tu pedido ha sido recibido.' },
            { key: 'revision', label: 'En revisión', desc: 'La solicitud está siendo evaluada de forma administrativa.' },
            { key: 'aprobada', label: s.estado === 'Rechazada' ? 'Rechazada' : 'Aprobada', desc: s.estado === 'Rechazada' ? 'La solicitud ha sido rechazada.' : 'La solicitud ha sido aprobada.' },
            { key: 'preparacion', label: 'En preparación', desc: 'El almacén está preparando tus equipos.' },
            { key: 'entrega', label: s.estado === 'Entregada' ? 'Entregada' : 'Lista para retirar', desc: s.estado === 'Entregada' ? 'Los equipos han sido entregados con éxito.' : 'Equipos listos para retirar en el almacén.' }
          ];

          // Determine step active indexes for 5-step layout
          let activeIndex = 0;
          if (s.estado === 'Pendiente por aprobación') activeIndex = 1;
          else if (s.estado === 'Aprobada' || s.estado === 'Rechazada') activeIndex = 2;
          else if (s.estado === 'En preparación') activeIndex = 3;
          else if (s.estado === 'Lista para retiro' || s.estado === 'Entregada') activeIndex = 4;

          return (
            <div className="p-4 flex flex-col gap-3 animate-fadeIn text-left text-xs" id="screen-almacenes-detalle-solicitud">
              <div className="flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      if (currentUser === 'Aprobador') setCurrentMobileTab('bandeja-aprobaciones');
                      else setCurrentMobileTab('mis-solicitudes');
                      setSelectedRequestMobileId(null);
                    }}
                    className="p-1 hover:bg-slate-200 rounded-full cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-slate-700" />
                  </button>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900">Estado de Solicitud</h3>
                    <p className="text-[10px] text-orange-600 font-mono font-bold">{s.id}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(s.estado)}`}>
                  {s.estado === 'Pendiente por aprobación' ? 'Pendiente' : s.estado}
                </span>
              </div>

              {/* Odoo synchronization status banner */}
              <div className="bg-slate-50 border border-slate-150 py-2 px-3 rounded-xl flex items-center justify-between text-[10px] text-slate-500 select-none font-sans">
                <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  Actualizado desde Odoo hace 1 minuto
                </span>
                <span className="text-slate-400 font-mono font-bold">
                  Ref: {s.ultimaActualizacion?.split(' ')[1] || '10:06 AM'}
                </span>
              </div>

              {s.estado === 'Sin aprobador asignado' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col gap-1.5 text-amber-900 mt-0.5 shadow-2xs">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-extrabold text-[10px] uppercase text-amber-800 tracking-wider">Permiso Administrativo Pendiente</span>
                  </div>
                  <p className="text-[11px] leading-relaxed font-semibold text-amber-700 font-sans">
                    “No tienes un aprobador asignado. Notifica al administrador para que configure tu aprobación.”
                  </p>
                  <p className="text-[9.5px] text-slate-500 leading-normal">
                    La solicitud quedó registrada en Odoo y está visible para el Administrador de Solicitudes. No se procesará hasta que tu cuenta sea asignada a un aprobador.
                  </p>
                </div>
              )}

              {/* Solicitud info card */}
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col gap-2.5">
                {s.equipos && s.equipos.length > 0 ? (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#FF8200] block tracking-tight mb-1.5">Equipos Solicitados</span>
                    <div className="flex flex-col gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                      {s.equipos.map((e, index) => (
                        <div key={index} className="flex justify-between items-center text-[11px] border-b border-slate-200/55 last:border-b-0 pb-1.5 last:pb-0 pt-1.5 first:pt-0">
                          <span className="font-bold text-slate-800">{e.producto}</span>
                          <span className="font-mono text-slate-600">
                            Pedida: <strong>{e.cantidadSolicitada}</strong> 
                            {['Aprobada', 'En preparación', 'Lista para retiro', 'Entregada'].includes(s.estado) && (
                              <> | Aprobada: <strong className="text-[#FF8200]">{e.cantidadAprobada}</strong></>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-tight">Artículos</span>
                    <p className="font-extrabold text-sm text-slate-800 mt-0.5">{s.producto}</p>
                  </div>
                )}

                {s.sims && s.sims.length > 0 && (
                  <div className="border-t border-slate-50 pt-2">
                    <span className="text-[10px] uppercase font-bold text-[#FF8200] block tracking-tight mb-1.5">SIM Cards Solicitadas</span>
                    <div className="flex flex-col gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                      {s.sims.map((sim, index) => (
                        <div key={index} className="flex justify-between items-center text-[11px] border-b border-slate-200/55 last:border-b-0 pb-1.5 last:pb-0 pt-1.5 first:pt-0">
                          <span className="font-bold text-slate-800">SIM {sim.operadora}</span>
                          <span className="font-mono text-slate-600">
                            Pedida: <strong>{sim.cantidadSolicitada}</strong> 
                            {['Aprobada', 'En preparación', 'Lista para retiro', 'Entregada'].includes(s.estado) && (
                              <> | Aprobada: <strong className="text-[#FF8200]">{sim.cantidadAprobada}</strong></>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 border-t border-slate-50 pt-2.5">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-tight">Entrega</span>
                    <strong className="text-slate-700 text-xs">{s.formaRetiro}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-tight">Fecha de la Solicitud</span>
                    <strong className="text-slate-700 text-xs font-mono">{s.fecha}</strong>
                  </div>
                </div>

                {(s.direccionEnvio || s.puntoRetiro) && (
                  <div className="border-t border-slate-50 pt-2.5 flex flex-col gap-2">
                    {s.direccionEnvio && (
                      <div>
                        <span className="text-[9.5px] uppercase font-bold text-red-600 block tracking-tight">Dirección de Envío</span>
                        <p className="text-slate-700 text-[11px] font-medium bg-red-50/50 p-2 border border-red-100 rounded mt-0.5 leading-snug">{s.direccionEnvio}</p>
                      </div>
                    )}
                    {s.puntoRetiro && (
                      <div>
                        <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-tight">Punto de Retiro</span>
                        <strong className="text-slate-800 text-[11.5px] font-medium block mt-0.5">{s.puntoRetiro}</strong>
                      </div>
                    )}
                  </div>
                )}

                {s.comentario && (
                  <div className="border-t border-slate-50 pt-2.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Nota Adicional</span>
                    <p className="text-slate-600 italic bg-amber-50/50 p-2 rounded-lg border border-slate-100 mt-1 leading-relaxed text-[11px]">{s.comentario}</p>
                  </div>
                )}

                {s.estado === 'Rechazada' && s.motivoRechazo && (
                  <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-red-900 mt-1">
                    <span className="text-[10px] uppercase font-extrabold text-red-700 font-bold flex items-center mb-0.5 gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Motivo del Rechazo
                    </span>
                    <p className="font-medium text-[11px] leading-relaxed">{s.motivoRechazo}</p>
                  </div>
                )}
              </div>

              {/* Cancel button according to Rule 16 */}
              {s.estado !== 'Cancelada' && s.estado !== 'Entregada' && (
                (() => {
                  const canCancel = (currentUser === 'Solicitante' && 
                                     ['Pendiente por aprobación', 'Sin aprobador asignado', 'Borrador'].includes(s.estado)) ||
                                    currentUser === 'SuperAprobador' || 
                                    currentUser === 'Administrador';

                  if (!canCancel) return null;

                  return (
                    <button
                      onClick={() => {
                        if (onCancelRequest) {
                          const ok = onCancelRequest(s.id);
                          if (ok) {
                            setSuccessToast('Solicitud cancelada con éxito.');
                          }
                        }
                      }}
                      className="w-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform text-xs"
                    >
                      <Trash2 className="w-4 h-4" /> Cancelar Solicitud
                    </button>
                  );
                })()
              )}

              {/* TIMELINE VIEW (LÍNEA DE TIEMPO) */}
              <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-3xs text-left">
                <h4 className="text-[10.5px] font-bold text-[#875A7B] uppercase tracking-wider mb-3 font-sans">Seguimiento</h4>

                <div className="flex flex-col gap-4 relative pl-4 border-l-2 border-slate-150">
                  {s.historial && s.historial.map((step, idx) => {
                    const isRejectedNode = step.accion === 'Solicitud rechazada';
                    const isEditNode = step.accion === 'Solicitud editada';
                    const isApprovalNode = step.accion === 'Solicitud aprobada';
                    const isDeliveredNode = step.accion === 'Solicitud entregada';

                    // Bullet color matching the action type
                    const bulletBgClass = isRejectedNode 
                      ? 'bg-red-500 border-red-500 text-white' 
                      : isEditNode 
                        ? 'bg-amber-500 border-amber-500 text-white' 
                        : isApprovalNode 
                          ? 'bg-green-600 border-green-600 text-white' 
                          : isDeliveredNode 
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-slate-700 border-slate-700 text-white';

                    const hasModifications = (s.equipos?.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) || s.sims?.some(s => s.cantidadAprobada !== s.cantidadSolicitada));

                    return (
                      <div key={idx} className="relative text-xs">
                        {/* Bullet circle with small utility icon */}
                        <div className={`absolute -left-[23px] top-0.5 rounded-full w-4 h-4 border flex items-center justify-center shadow-3xs ${bulletBgClass}`}>
                          {isRejectedNode ? (
                            <XCircle className="w-2.5 h-2.5 shrink-0" />
                          ) : isEditNode ? (
                            <Edit className="w-2.5 h-2.5 shrink-0" />
                          ) : isApprovalNode ? (
                            <Check className="w-2.5 h-2.5 font-bold shrink-0" />
                          ) : (
                            <CheckCircle className="w-2.5 h-2.5 shrink-0" />
                          )}
                        </div>

                        {/* Text */}
                        <div className="flex flex-col">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-slate-800 font-sans leading-tight">{step.accion}</span>
                            <span className="text-[9px] text-slate-400 font-mono shrink-0 whitespace-nowrap">{step.fecha}</span>
                          </div>
                          
                          <span className="text-[9.5px] text-slate-400 font-medium leading-none mt-0.5">
                            Por: <strong className="text-slate-600 font-bold">{step.usuario}</strong>
                          </span>
                          
                          <p className="text-[10.5px] text-slate-600 leading-normal font-sans mt-1">
                            {step.detalle}
                          </p>

                          {/* Ver cambios dropdown */}
                          {step.accion === 'Solicitud editada' && hasModifications && (
                            <div className="mt-1.5 pl-0.5">
                              <button
                                onClick={() => {
                                  const key = `${s.id}-${idx}`;
                                  setExpandedChanges(prev => ({
                                    ...prev,
                                    [key]: !prev[key]
                                  }));
                                }}
                                className="text-[#FF8200] hover:text-[#E66F00] font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                {expandedChanges[`${s.id}-${idx}`] ? 'Ocultar cambios' : 'Ver cambios'} 
                                <span className={`transform transition-transform text-[8px] ${expandedChanges[`${s.id}-${idx}`] ? 'rotate-90' : ''}`}>▶</span>
                              </button>
                              
                              {expandedChanges[`${s.id}-${idx}`] && (
                                <div className="mt-1.5 p-2 bg-amber-50/50 rounded-lg border border-amber-100 flex flex-col gap-1 text-[10px] text-slate-700 animate-slideIn">
                                  {s.equipos?.map((eq, eqIdx) => {
                                    if (eq.cantidadSolicitada !== eq.cantidadAprobada) {
                                      return (
                                        <div key={`eq-${eqIdx}`} className="flex justify-between font-medium">
                                          <span className="font-semibold text-slate-700">{eq.producto}:</span>
                                          <span className="font-mono">{eq.cantidadSolicitada} → <strong className="text-orange-600 font-extrabold">{eq.cantidadAprobada}</strong></span>
                                        </div>
                                      );
                                    }
                                    return null;
                                  })}
                                  {s.sims?.map((sim, simIdx) => {
                                    if (sim.cantidadSolicitada !== sim.cantidadAprobada) {
                                      return (
                                        <div key={`sim-${simIdx}`} className="flex justify-between font-medium">
                                          <span className="font-semibold text-slate-700">SIM {sim.operadora}:</span>
                                          <span className="font-mono">{sim.cantidadSolicitada} → <strong className="text-orange-600 font-extrabold">{sim.cantidadAprobada}</strong></span>
                                        </div>
                                      );
                                    }
                                    return null;
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* SCREEN: BANDEJA DE APROBACIONES */}
        {currentMobileTab === 'bandeja-aprobaciones' && (
          <div className="p-4 flex flex-col gap-3.5 animate-fadeIn">
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentMobileTab('inicio')}
                  className="p-1 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-700" />
                </button>
                <div>
                  <h3 className="font-extrabold text-[#875A7B] text-base leading-none">Bandeja de Aprobación</h3>
                  <p className="text-[11px] text-slate-500 font-medium font-sans mt-1 leading-none">Gestiona y revisa solicitudes de fuerza de venta.</p>
                </div>
              </div>
            </div>

            {/* Sub-tabs Filters */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none select-none -mx-4 px-4">
              {(['Pendientes', 'Aprobadas', 'Rechazadas', 'Modificadas', 'Todas'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setApprovalFilter(filter)}
                  className={`py-1.5 px-3 text-center font-bold text-[10px] rounded-full transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                    approvalFilter === filter 
                      ? 'bg-[#FF8200] text-white shadow-3xs' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="flex flex-col gap-2.5">
              {filteredApprovals.length === 0 ? (
                <div className="text-center p-8 bg-white rounded-2xl border border-slate-150 shadow-3xs">
                  <CheckCircle className="w-8 h-8 text-green-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-sans">Sin solicitudes en esta categoría.</p>
                </div>
              ) : (
                filteredApprovals.map((req) => {
                  const totalEq = req.equipos?.reduce((acc, e) => acc + e.cantidadSolicitada, 0) || 0;
                  const totalSim = req.sims?.reduce((acc, s) => acc + s.cantidadSolicitada, 0) || 0;
                  const isModDetail = req.equipos?.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) || req.sims?.some(sim => sim.cantidadAprobada !== sim.cantidadSolicitada);

                  return (
                    <div 
                      key={req.id}
                      className="bg-white p-4 rounded-xl border border-slate-150 shadow-3xs transition-all text-left flex flex-col gap-2.5"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-mono text-xs font-extrabold text-slate-800 block">{req.id}</span>
                          <span className="text-[10px] text-slate-400 font-medium">Por: <strong className="text-slate-700 font-bold">{req.solicitante}</strong> • {req.fecha}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClass(req.estado)}`}>
                            {req.estado === 'Pendiente por aprobación' ? 'Pendiente' : req.estado}
                          </span>
                          {!req.revisada && req.estado === 'Pendiente por aprobación' && (
                            <span className="bg-[#FF8200] text-white border border-[#FF8200] px-1.5 py-0.5 rounded-md text-[8px] font-extrabold uppercase font-sans tracking-wide">
                              Nueva
                            </span>
                          )}
                          {req.esUrgente && (
                            <span className="bg-red-500 text-white border border-red-600 px-1.5 py-0.5 rounded-md text-[8px] font-black uppercase font-sans tracking-wide animate-pulse">
                              🔥 URGENTE
                            </span>
                          )}
                          {req.esBloqueado && (
                            <span className="bg-slate-800 text-white border border-slate-900 px-1.5 py-0.5 rounded-md text-[8px] font-extrabold uppercase font-sans tracking-wide flex items-center gap-0.5">
                              🔒 Bloqueado
                            </span>
                          )}
                          {isModDetail && (
                            <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-md text-[8px] font-extrabold uppercase font-sans tracking-wide">
                              Modificada
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-2 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-sans">Total de equipos</span>
                          <strong className="text-slate-700 font-bold">{totalEq} {totalEq === 1 ? 'unidad' : 'unidades'}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-sans">Total de SIM Cards</span>
                          <strong className="text-slate-700 font-bold">{totalSim} {totalSim === 1 ? 'chip' : 'chips'}</strong>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-2 flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 italic truncate max-w-[150px] font-sans">
                          "{req.comentario || 'Sin comentario'}"
                        </span>
                        {req.estado === 'Pendiente por aprobación' ? (
                          <button
                            onClick={() => {
                              setSelectedRequestMobileId(req.id);
                              setEditProduct(req.producto);
                              setEditQty(req.cantidad);
                              setEditComentario(req.comentario);
                              setIsEditing(false); // Default view mode
                              
                              // Quietly mark as reviewed on click
                              onEditRequest(req.id, { revisada: true });
                              
                              setCurrentMobileTab('revision-solicitud');
                            }}
                            className="bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-3xs cursor-pointer active:scale-97 transition-all leading-none"
                          >
                            <Eye className="w-3.5 h-3.5" /> Revisar
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedRequestMobileId(req.id);
                              setCurrentMobileTab('detalle-solicitud');
                            }}
                            className="text-slate-600 border border-slate-200 hover:bg-slate-50 font-bold text-[10px] px-3 py-1.5 rounded-lg cursor-pointer transition-all leading-none"
                          >
                            Ver detalle
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* SCREEN: REVISIÓN DE SOLICITUD (Aprobador) */}
        {currentMobileTab === 'revision-solicitud' && (() => {
          const r = solicitudes.find(x => x.id === selectedRequestMobileId);
          if (!r) return <div className="p-4 text-xs text-slate-500">No se encuentra solicitud para revisión.</div>;

          return (
            <div className="p-4 flex flex-col gap-3.5 animate-fadeIn text-left text-xs" id="screen-almacenes-revision-solicitud">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentMobileTab('bandeja-aprobaciones')}
                  className="p-1 hover:bg-slate-200 rounded-full cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-700" />
                </button>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Revisión de Solicitud</h3>
                  <p className="text-[10px] text-orange-600 font-mono font-bold">{r.id}</p>
                </div>
              </div>

              {isEditing ? (
                <div className="bg-white p-4 rounded-xl border border-orange-100 flex flex-col gap-3.5 shadow-sm">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-800 text-xs">Editar cantidades del pedido</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">Producto / Equipo (Lectura)</label>
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-600 leading-snug">
                      {r.producto}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-tight mb-1">Cantidad Autorizada</label>
                    <input
                      type="number"
                      min="1"
                      value={editQty}
                      onChange={e => setEditQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-tight mb-1">Comentario sobre el Cambio</label>
                    <textarea
                      value={editComentario}
                      onChange={e => setEditComentario(e.target.value)}
                      rows={2}
                      placeholder="Indica el motivo de la modificación de cantidades..."
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200] placeholder-slate-400"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => {
                        handleSaveEdit(r.id);
                        setSuccessToast('Cambios guardados con éxito.');
                      }}
                      className="flex-1 bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold py-2.5 px-3 rounded-lg text-center cursor-pointer active:scale-95 transition-transform"
                    >
                      Guardar
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-3 rounded-lg text-center cursor-pointer active:scale-95 transition-transform"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Solicitante</span>
                    <strong className="text-slate-800 text-xs">{r.solicitante}</strong>
                  </div>

                  <div className="border-t border-slate-50 pt-2.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Artículos</span>
                    <p className="font-extrabold text-sm text-slate-850 mt-0.5">{r.producto}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-50 pt-2.5 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Cantidad</span>
                      <strong className="text-slate-800 text-xs">{r.cantidad} unidades</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Operadora</span>
                      <strong className="text-slate-800 text-xs">{r.operadora}</strong>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 pt-2.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Forma de entrega</span>
                    <strong className="text-slate-700 text-xs">{r.formaRetiro}</strong>
                  </div>

                  {r.comentario && (
                    <div className="border-t border-slate-50 pt-2.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400 font-sans block tracking-tight">Comentario de vendedor</span>
                      <p className="text-slate-600 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-1 leading-relaxed">{r.comentario}</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => {
                        const success = (onApproveRequest as any)(r.id);
                        if (success !== false) {
                          setSuccessToast('Solicitud aprobada. Inventario preparará los equipos.');
                          setCurrentMobileTab('bandeja-aprobaciones');
                        }
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-transform"
                    >
                      <Check className="w-4 h-4" /> Aprobar Solicitud
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setEditProduct(r.producto);
                          setEditQty(r.cantidad);
                          setEditComentario(r.comentario);
                          setIsEditing(true);
                        }}
                        className="bg-orange-50 border border-orange-200 text-[#FF8200] font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                      >
                        <Edit className="w-4 h-4" /> Editar
                      </button>

                      <button
                        onClick={() => {
                          setRejectId(r.id);
                          setRejectReason('');
                          setShowRejectModal(true);
                        }}
                        className="bg-red-50 border border-red-200 text-red-700 font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                      >
                        <XCircle className="w-4 h-4" /> Rechazar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
                    {/* SCREEN: DISPONIBILIDAD */}
        {currentMobileTab === 'consulta-stock' && (
          <div className="p-4 flex flex-col gap-3 animate-fadeIn pb-28">
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentMobileTab('inicio')} className="p-1 hover:bg-slate-200 rounded-full">
                  <ChevronLeft className="w-5 h-5 text-slate-700" />
                </button>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Disponibilidad</h3>
                  <p className="text-[11px] text-slate-500 font-mono">Consulta productos y seriales disponibles.</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <select value={stockFilterProduct} onChange={(e) => setStockFilterProduct(e.target.value)} className="flex-1 border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none">
                <option value="">Todos los productos</option>
                {PRODUCTOS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <select value={stockFilterWarehouse} onChange={(e) => setStockFilterWarehouse(e.target.value)} className="flex-1 border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none">
                <option value="">Todos los almacenes</option>
                {ALMACENES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            {selectedSerials.length > 0 && ['Distribuidor', 'Administrador', 'SuperAprobador'].includes(currentUser) && (
              <div className="bg-[#FF8200] text-white p-3 rounded-xl flex items-center justify-between shadow-md">
                <span className="font-bold text-xs">{selectedSerials.length} serial(es) seleccionado(s)</span>
                <button
                  onClick={() => { setDistFromDisponibilidad(true); setDistStep('destino'); setCurrentMobileTab('distribucion'); }}
                  className="bg-white text-[#FF8200] text-xs font-bold px-3 py-1.5 rounded-lg"
                >
                  Distribuir
                </button>
              </div>
            )}

            <div className="flex flex-col gap-3">
              {stock
                .filter(item => {
                  if (stockFilterProduct && item.producto !== stockFilterProduct) return false;
                  if (stockFilterWarehouse && item.almacen !== stockFilterWarehouse) return false;
                  return true;
                })
                .map((item) => {
                  const groupKey = item.producto + '|' + item.almacen;
                  const isExpanded = expandedStockGroup === groupKey;
                  const isLowStock = item.disponible <= item.minimo && item.disponible > 0;
                  const isNoStock = item.disponible === 0;
                  const statusLabel = isNoStock ? 'No disponible' : isLowStock ? 'Bajo stock' : 'Disponible';
                  const statusColor = isNoStock ? 'bg-red-50 text-red-700 border-red-200' : isLowStock ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  const groupSerials = (seriales || []).filter(s => s.producto === item.producto && s.almacenActual === item.almacen);
                  return (
                    <div key={item.id} className="bg-white rounded-xl border border-slate-150 shadow-xs overflow-hidden">
                      <div className="p-3">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-extrabold text-slate-800 text-sm">{item.producto}</h4>
                            <p className="text-[10px] text-slate-500">{item.almacen}</p>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${statusColor} uppercase`}>{statusLabel}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1 text-center text-[11px] border-t border-slate-50 pt-2">
                          <div><span className="text-[9px] text-slate-400 block uppercase font-mono">Disp.</span><strong className="text-slate-800 text-sm font-extrabold">{item.disponible}</strong></div>
                          <div><span className="text-[9px] text-slate-400 block uppercase font-mono">Res.</span><strong className="text-slate-600 text-sm font-semibold">{item.reservado}</strong></div>
                          <div><span className="text-[9px] text-slate-400 block uppercase font-mono">Total</span><strong className="text-slate-800 text-sm font-semibold">{item.disponible + item.reservado}</strong></div>
                          <div><span className="text-[9px] text-slate-400 block uppercase font-mono">Mín.</span><strong className="text-slate-500 text-sm font-semibold">{item.minimo}</strong></div>
                        </div>
                        <button
                          onClick={() => setExpandedStockGroup(isExpanded ? null : groupKey)}
                          className="mt-2 w-full text-[10px] text-[#FF8200] font-bold uppercase tracking-wide border border-[#FF8200]/30 rounded-lg py-1 hover:bg-[#FF8200]/5"
                        >
                          {isExpanded ? 'Ocultar seriales' : `Ver seriales (${groupSerials.length})`}
                        </button>
                      </div>
                      {isExpanded && (
                        <div className="bg-slate-50 border-t border-slate-100 px-3 py-2 flex flex-col gap-1.5">
                          {groupSerials.length === 0 ? (
                            <p className="text-[10px] text-slate-400 text-center italic py-2">Sin seriales registrados</p>
                          ) : (
                            groupSerials.map(serial => {
                              const isSelected = selectedSerials.includes(serial.numeroSerie);
                              const canSelect = serial.estado === 'Disponible' && ['Distribuidor', 'Administrador', 'SuperAprobador'].includes(currentUser);
                              const stateColor = serial.estado === 'Disponible' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : serial.estado === 'Reservado' ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-slate-500 bg-slate-100 border-slate-200';
                              return (
                                <div
                                  key={serial.numeroSerie}
                                  onClick={() => {
                                    if (!canSelect) return;
                                    setSelectedSerials(prev => isSelected ? prev.filter(s => s !== serial.numeroSerie) : [...prev, serial.numeroSerie]);
                                  }}
                                  className={`flex items-center justify-between p-2 rounded-lg border text-xs ${isSelected ? 'border-[#FF8200] bg-[#FF8200]/5' : 'border-slate-100 bg-white'} ${canSelect ? 'cursor-pointer hover:border-[#FF8200]/40' : 'opacity-60 cursor-default'}`}
                                >
                                  <div className="flex items-center gap-2">
                                    {canSelect && (
                                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#FF8200] border-[#FF8200]' : 'border-slate-300'}`}>
                                        {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                                      </div>
                                    )}
                                    <span className="font-mono font-bold text-[10px] text-slate-700">{serial.numeroSerie}</span>
                                  </div>
                                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${stateColor}`}>{serial.estado}</span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* TAB 8: DISTRIBUCIÓN */}
        {currentMobileTab === 'distribucion' && (
          <div className="h-full flex flex-col animate-fadeIn text-left text-xs" id="mobile-module-distribucion">
            <div className="p-4 flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setCurrentMobileTab('consulta-stock'); setDistStep('seleccion'); }}
                  className="p-1 hover:bg-slate-200 rounded-full"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-700" />
                </button>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Distribución</h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {distStep === 'seleccion' ? 'Paso 1: Seleccionar seriales' : distStep === 'destino' ? 'Paso 2: Almacén destino' : distStep === 'resumen' ? 'Paso 3: Confirmar' : 'Distribución validada'}
                  </p>
                </div>
              </div>
            </div>

            {/* Step Rendering (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-4 pt-0 pb-32">
              {/* Step Rendering Content... */}
            {distStep === 'seleccion' && (
              <div className="flex flex-col gap-3">
                <p className="text-[11px] text-slate-500">Selecciona los seriales disponibles para distribuir:</p>
                <select value={stockFilterProduct} onChange={(e) => setStockFilterProduct(e.target.value)} className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none">
                  <option value="">Todos los productos</option>
                  {PRODUCTOS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <div className="flex flex-col gap-2">
                  {(seriales || [])
                    .filter(s => s.estado === 'Disponible' && (!stockFilterProduct || s.producto === stockFilterProduct))
                    .map(serial => {
                      const isSelected = selectedSerials.includes(serial.numeroSerie);
                      return (
                        <div
                          key={serial.numeroSerie}
                          onClick={() => setSelectedSerials(prev => isSelected ? prev.filter(s => s !== serial.numeroSerie) : [...prev, serial.numeroSerie])}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-all ${isSelected ? 'border-[#FF8200] bg-[#FF8200]/5' : 'border-slate-150 bg-white hover:border-[#FF8200]/40'}`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#FF8200] border-[#FF8200]' : 'border-slate-300'}`}>
                              {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            <div>
                              <div className="font-mono font-bold text-[10px] text-slate-700">{serial.numeroSerie}</div>
                              <div className="text-[9px] text-slate-400">{serial.producto} · {serial.almacenActual}</div>
                            </div>
                          </div>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border bg-emerald-50 text-emerald-700 border-emerald-200">Disponible</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {distStep === 'destino' && (
              <div className="flex flex-col gap-3">
                <div className="bg-white border border-slate-150 p-3 rounded-xl flex flex-col gap-2">
                  <h4 className="font-bold text-sm text-slate-800">{selectedSerials.length} serial(es) seleccionado(s)</h4>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                    {selectedSerials.map(ns => <span key={ns} className="text-[9px] font-mono bg-slate-100 px-1.5 py-0.5 rounded">{ns}</span>)}
                  </div>
                </div>
                <div className="bg-white border border-slate-150 p-3 rounded-xl flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Almacén destino</label>
                  <select
                    value={distAlmacenDestino}
                    onChange={(e) => setDistAlmacenDestino(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none"
                  >
                    <option value="">Seleccionar almacén destino...</option>
                    {ALMACENES.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              </div>
            )}

            {distStep === 'resumen' && (
              <div className="flex flex-col gap-3">
                <div className="bg-white border border-slate-150 rounded-xl p-3 flex flex-col gap-2">
                  <h4 className="font-bold text-sm text-slate-800 mb-1">Resumen de distribución</h4>
                  <div className="flex justify-between text-xs"><span className="text-slate-500">Destino:</span><strong className="text-slate-800">{distAlmacenDestino}</strong></div>
                  <div className="flex justify-between text-xs"><span className="text-slate-500">Total seriales:</span><strong className="text-slate-800">{selectedSerials.length}</strong></div>
                  <div className="border-t border-slate-100 pt-2 mt-1 flex flex-col gap-1">
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Por almacén origen:</p>
                    {(() => {
                      const grupos: Record<string, number> = {};
                      selectedSerials.forEach(ns => {
                        const s = (seriales || []).find(x => x.numeroSerie === ns);
                        const origen = s?.almacenActual || 'Desconocido';
                        grupos[origen] = (grupos[origen] || 0) + 1;
                      });
                      return Object.entries(grupos).map(([origen, count]) => (
                        <div key={origen} className="text-[10px] text-slate-600">· <strong>{origen}:</strong> {count} serial(es)</div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            )}

            {distStep === 'confirmado' && (
              <div className="flex flex-col gap-3">
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex flex-col items-center gap-2 text-center">
                  <CheckCircle className="w-10 h-10 text-emerald-600" />
                  <h4 className="font-bold text-sm text-emerald-800">Distribución Validada</h4>
                  <p className="text-[11px] text-emerald-700">Se generaron los movimientos en Odoo. Los seriales han sido marcados como Asignados.</p>
                </div>
              </div>
            )}
            </div>
            {/* End Step Rendering Content */}

            <div className="bg-white border-t border-slate-200 p-3 mt-auto">
              {distStep === 'confirmado' && (
                <button
                  onClick={() => { setDistStep('seleccion'); setSelectedSerials([]); setDistAlmacenDestino(''); }}
                  className="w-full py-3 bg-[#FF8200] text-white rounded-xl font-bold text-sm"
                >
                  Volver a Disponibilidad
                </button>
              )}

              {distStep === 'resumen' && (
                <div className="flex gap-2">
                  <button onClick={() => setDistStep('destino')} className="flex-1 py-3 border border-slate-300 text-slate-700 rounded-xl font-bold text-sm">← Volver</button>
                  <button
                    onClick={() => {
                      const usuario = currentUser === 'Distribuidor' ? 'Distribuidor App' : currentUser;
                      onCreateDistribution(selectedSerials, distAlmacenDestino, usuario);
                      setDistStep('confirmado');
                    }}
                    className="flex-1 py-3 bg-[#FF8200] text-white rounded-xl font-bold text-sm"
                  >
                    Validar distribución ✓
                  </button>
                </div>
              )}

              {distStep === 'destino' && (
                <button
                  disabled={!distAlmacenDestino}
                  onClick={() => setDistStep('resumen')}
                  className="w-full py-3 bg-[#FF8200] text-white rounded-xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ir a resumen →
                </button>
              )}

              {distStep === 'seleccion' && selectedSerials.length > 0 && (
                <button
                  onClick={() => setDistStep('destino')}
                  className="w-full py-3 bg-[#FF8200] text-white rounded-xl font-bold text-sm"
                >
                  Continuar → ({selectedSerials.length})
                </button>
              )}
            </div>

          </div>
        )}


        {/* TAB 9: ESTADO DE RETIRO O ENTREGA */}
        {currentMobileTab === 'estado-entrega' && (
          <div className="p-4 flex flex-col gap-3.5 animate-fadeIn text-left text-xs" id="mobile-module-estado-entrega">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentMobileTab('inicio')}
                className="p-1 hover:bg-slate-200 rounded-full"
                id="btn-back-estado-entrega"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700" />
              </button>
              <div>
                <h3 className="font-bold text-base text-slate-900 font-sans">Estado del Pedido</h3>
                <p className="text-[11px] text-slate-500 font-mono">Trazabilidad comercial de entrega</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-xs flex flex-col gap-2 text-xs text-left">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Estatus del inventario operativo</span>
              <p className="text-slate-600 leading-relaxed font-sans">
                Consulta el estado de preparación y despacho de los equipos solicitados por la fuerza de venta.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                { ref: "SOL-0002", prod: "SIM Card Digitel (20 unds)", status: "Entregada", desc: "La mercancía fue entregada y firmada de conformidad" },
                { ref: "SOL-0001", prod: "POS Android VX-01 (5 unds)", status: "En preparación", desc: "Equipos autorizados. Central realiza control y asignación de seriales" }
              ].map((ent, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-150 shadow-xs text-left flex flex-col gap-1.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-[#FF8200]">{ent.ref}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${ent.status === 'Entregada' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                      {ent.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 mt-0.5">{ent.prod}</h4>
                  <p className="text-[10.5px] text-slate-500 leading-normal italic">"{ent.desc}"</p>
                </div>
              ))}
            </div>
          </div>
        )}




      {/* FLOAT STICKY SUMMARY BOTTOM PANEL (Pined above navigation bar) */}
      {selectedModule === 'almacenes' && currentMobileTab === 'crear' && (
        <div className="absolute bottom-16 left-0 right-0 bg-white border-t border-slate-200/90 p-3 z-45 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-1.5 rounded-t-xl animate-slideUp">
          <div className="bg-orange-50/50 rounded-lg p-2 flex justify-between items-center text-[10.5px] border border-orange-100/60 font-sans">
            <div className="flex gap-3">
              <span>Equipos: <strong className="text-slate-800">{newEquipos.reduce((acc, e) => acc + e.cantidadSolicitada, 0)}</strong></span>
              <span>SIM Cards: <strong className="text-slate-800">{newSims.reduce((acc, s) => acc + s.cantidadSolicitada, 0)}</strong></span>
            </div>
            <div>
              <span className="text-slate-400 font-medium font-sans">Entrega: </span>
              <strong className="text-[#FF8200]">{newFormaRetiro.split(' ')[0]}</strong>
            </div>
          </div>
          <button
            onClick={() => {
              // Trigger validation and submission
              if (newEquipos.length === 0 && newSims.length === 0) {
                alert('Debe solicitar al menos un Equipo o una SIM Card.');
                return;
              }
              if (newFormaRetiro === 'Envío a dirección' || newFormaRetiro === 'Envío interno') {
                if (!newDireccionEnvio.trim()) {
                  alert('Debe especificar la Dirección de envío.');
                  return;
                }
              }

              onCreateRequest({
                formaRetiro: newFormaRetiro,
                direccionEnvio: (newFormaRetiro === 'Envío a dirección' || newFormaRetiro === 'Envío interno') ? newDireccionEnvio : undefined,
                puntoRetiro: newFormaRetiro === 'Retiro en almacén' ? newPuntoRetiro : undefined,
                comentario: newComentario,
                equipos: newEquipos,
                sims: newSims,
              });

              // Clean up forms
              setNewEquipos([{ producto: 'POS Android VX-01', cantidadSolicitada: 2, cantidadAprobada: 2 }]);
              setNewSims([{ operadora: 'Movistar', cantidadSolicitada: 10, cantidadAprobada: 10 }]);
              setNewFormaRetiro('Retiro en almacén');
              setNewPuntoRetiro(ALMACENES[0]);
              setNewDireccionEnvio('');
              setNewComentario('');
              
              setSubmittedId('PENDING_CONF');
              setCurrentMobileTab('confirmacion');
            }}
            className="w-full bg-[#FF8200] hover:bg-[#E66F00] text-white text-xs font-bold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-97 cursor-pointer"
          >
            <span>Enviar solicitud</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* POPUP MODAL: AGREGAR EQUIPO */}
      {showAddEquipoModal && (
        <div className="absolute inset-0 bg-slate-950/70 z-55 flex items-end justify-center animate-fadeIn text-left text-xs">
          <div className="bg-white rounded-t-2xl p-4 pb-6 w-full max-h-[350px] overflow-y-auto flex flex-col gap-4 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900 text-sm">Agregar Equipo</h4>
              <button onClick={() => setShowAddEquipoModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-sm cursor-pointer p-1">✕</button>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Modelo de Equipo</label>
              <select
                value={modalEquipoProduct}
                onChange={(e) => setModalEquipoProduct(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
              >
                <option value="POS Android VX-01">POS Android VX-01</option>
                <option value="POS Android VX-02">POS Android VX-02</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cantidad a Solicitar</label>
              <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-lg border border-slate-200/80 w-32">
                <button
                  type="button"
                  onClick={() => setModalEquipoQty(Math.max(1, modalEquipoQty - 1))}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-200 text-slate-800 transition cursor-pointer"
                >
                  -
                </button>
                <span className="flex-1 text-center font-bold text-xs text-slate-800 font-mono">{modalEquipoQty}</span>
                <button
                  type="button"
                  onClick={() => setModalEquipoQty(modalEquipoQty + 1)}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-200 text-slate-800 transition cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleAddEquipoConfirm}
                className="flex-1 bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center shadow-xs transition-colors cursor-pointer"
              >
                Agregar
              </button>
              <button
                type="button"
                onClick={() => setShowAddEquipoModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center border border-slate-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: EDITAR EQUIPO */}
      {showEditEquipoModal && (
        <div className="absolute inset-0 bg-slate-950/70 z-55 flex items-end justify-center animate-fadeIn text-left text-xs">
          <div className="bg-white rounded-t-2xl p-4 pb-6 w-full max-h-[350px] overflow-y-auto flex flex-col gap-4 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900 text-sm">Editar Equipo</h4>
              <button onClick={() => setShowEditEquipoModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-sm cursor-pointer p-1">✕</button>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Modelo de Equipo</label>
              <select
                value={modalEquipoProduct}
                onChange={(e) => setModalEquipoProduct(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
              >
                <option value="POS Android VX-01">POS Android VX-01</option>
                <option value="POS Android VX-02">POS Android VX-02</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cantidad a Solicitar</label>
              <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-lg border border-slate-200/80 w-32">
                <button
                  type="button"
                  onClick={() => setModalEquipoQty(Math.max(1, modalEquipoQty - 1))}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-200 text-slate-800 transition cursor-pointer"
                >
                  -
                </button>
                <span className="flex-1 text-center font-bold text-xs text-slate-800 font-mono">{modalEquipoQty}</span>
                <button
                  type="button"
                  onClick={() => setModalEquipoQty(modalEquipoQty + 1)}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-200 text-slate-800 transition cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleEditEquipoConfirm}
                className="flex-1 bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center shadow-xs transition-colors cursor-pointer"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowEditEquipoModal(false);
                  setSelectedEquipoIdx(null);
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center border border-slate-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: AGREGAR SIM */}
      {showAddSimModal && (
        <div className="absolute inset-0 bg-slate-950/70 z-55 flex items-end justify-center animate-fadeIn text-left text-xs">
          <div className="bg-white rounded-t-2xl p-4 pb-6 w-full max-h-[350px] overflow-y-auto flex flex-col gap-4 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900 text-sm">Agregar SIM Card</h4>
              <button onClick={() => setShowAddSimModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-sm cursor-pointer p-1">✕</button>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Operadora / Línea</label>
              <select
                value={modalSimOperadora}
                onChange={(e) => setModalSimOperadora(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
              >
                <option value="Movistar">Movistar</option>
                <option value="Digitel">Digitel</option>
                <option value="Movilnet">Movilnet</option>
                <option value="Otra">Otra</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cantidad de Tarjetas</label>
              <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-lg border border-slate-200/80 w-32">
                <button
                  type="button"
                  onClick={() => setModalSimQty(Math.max(1, modalSimQty - 1))}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-202 text-slate-800 transition cursor-pointer"
                >
                  -
                </button>
                <span className="flex-1 text-center font-bold text-xs text-slate-800 font-mono">{modalSimQty}</span>
                <button
                  type="button"
                  onClick={() => setModalSimQty(modalSimQty + 1)}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-202 text-slate-800 transition cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleAddSimConfirm}
                className="flex-1 bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center shadow-xs transition-colors cursor-pointer"
              >
                Agregar
              </button>
              <button
                type="button"
                onClick={() => setShowAddSimModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center border border-slate-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: EDITAR SIM */}
      {showEditSimModal && (
        <div className="absolute inset-0 bg-slate-950/70 z-55 flex items-end justify-center animate-fadeIn text-left text-xs">
          <div className="bg-white rounded-t-2xl p-4 pb-6 w-full max-h-[350px] overflow-y-auto flex flex-col gap-4 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900 text-sm">Editar SIM Card</h4>
              <button onClick={() => setShowEditSimModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-sm cursor-pointer p-1">✕</button>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Operadora / Línea</label>
              <select
                value={modalSimOperadora}
                onChange={(e) => setModalSimOperadora(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-200 p-2.5 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#FF8200]"
              >
                <option value="Movistar">Movistar</option>
                <option value="Digitel">Digitel</option>
                <option value="Movilnet">Movilnet</option>
                <option value="Otra">Otra</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Cantidad de Tarjetas</label>
              <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-lg border border-slate-200/80 w-32">
                <button
                  type="button"
                  onClick={() => setModalSimQty(Math.max(1, modalSimQty - 1))}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-202 text-slate-800 transition cursor-pointer"
                >
                  -
                </button>
                <span className="flex-1 text-center font-bold text-xs text-slate-800 font-mono">{modalSimQty}</span>
                <button
                  type="button"
                  onClick={() => setModalSimQty(modalSimQty + 1)}
                  className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center text-xs font-bold hover:bg-slate-202 text-slate-800 transition cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleEditSimConfirm}
                className="flex-1 bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center shadow-xs transition-colors cursor-pointer"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowEditSimModal(false);
                  setSelectedSimIdx(null);
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold py-2.5 px-4 rounded-lg text-xs leading-none text-center border border-slate-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL inside mobile */}
      {showRejectModal && (
        <div className="absolute inset-0 bg-slate-950/75 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl p-5 w-full max-w-[310px] flex flex-col gap-3.5 shadow-xl text-left">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-extrabold text-slate-900 text-sm">Registrar Rechazo</h4>
              <button onClick={() => setShowRejectModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-sm">✕</button>
            </div>

            <p className="text-xs text-slate-600 leading-normal">
              Indica en forma obligatoria el motivo técnico o de negocio por el cual se rechaza esta solicitud.
            </p>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Motivo de Rechazo *</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Ej: Stock insuficiente en almacén Caracas o falta de validación de firma."
                rows={3}
                required
                className="w-full text-xs border border-slate-200 p-2 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500 placeholder-slate-400"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={!rejectReason.trim()}
                onClick={handleRejectSubmit}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-lg text-xs leading-none disabled:opacity-40 disabled:cursor-not-allowed text-center"
              >
                Confirmar Rechazo
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setRejectId(null);
                }}
                className="flex-1 bg-slate-150 hover:bg-slate-200 text-slate-700 font-bold py-2 px-3 rounded-lg text-xs leading-none text-center border border-slate-200"
              >
                Volver
              </button>
            </div>
          </div>
        </div>
      )}
      </>
    )}
      </div>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-250 flex justify-around items-center px-1 z-40">
        <button 
          onClick={() => {
            setSelectedModule('ventas');
          }}
          className={`flex-1 flex flex-col items-center gap-1 text-[9.5px] font-extrabold ${selectedModule === 'ventas' ? 'text-[#FF8200]' : 'text-slate-400 hover:text-[#FF8200]'}`}
          id="nav-ventas"
        >
          <TrendingUp className="w-[18px] h-[18px]" />
          <span>Ventas</span>
        </button>

        <button 
          onClick={() => {
            setSelectedModule('clientes');
          }}
          className={`flex-1 flex flex-col items-center gap-1 text-[9.5px] font-extrabold ${selectedModule === 'clientes' ? 'text-[#FF8200]' : 'text-slate-400 hover:text-[#FF8200]'}`}
          id="nav-clientes"
        >
          <Users className="w-[18px] h-[18px]" />
          <span>Clientes</span>
        </button>

        <button 
          onClick={() => {
            setSelectedModule('almacenes');
            setSelectedRequestMobileId(null);
            setCurrentMobileTab('inicio');
          }}
          className={`flex-1 flex flex-col items-center gap-1 text-[9.5px] font-extrabold ${selectedModule === 'almacenes' ? 'text-[#FF8200]' : 'text-slate-400 hover:text-[#FF8200]'}`}
          id="nav-almacenes"
        >
          <div className="relative">
            <Package className="w-[18px] h-[18px]" />
            {(currentUser === 'Aprobador' || currentUser === 'SuperAprobador') && pendingApprovals.length > 0 && (
              <span className="absolute -top-[5px] -right-[5px] bg-[#FF8200] text-white text-[7.5px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold border border-white">
                {pendingApprovals.length}
              </span>
            )}
          </div>
          <span>Almacenes {(currentUser === 'Aprobador' || currentUser === 'SuperAprobador') && pendingApprovals.length > 0 ? `(${pendingApprovals.length})` : ''}</span>
        </button>

        <button 
          onClick={() => {
            setSelectedModule('facturacion');
          }}
          className={`flex-1 flex flex-col items-center gap-1 text-[9.5px] font-extrabold ${selectedModule === 'facturacion' ? 'text-[#FF8200]' : 'text-slate-400 hover:text-[#FF8200]'}`}
          id="nav-facturacion"
        >
          <FileText className="w-[18px] h-[18px]" />
          <span>Facturación</span>
        </button>

        <button 
          onClick={() => {
            setSelectedModule('perfil');
          }}
          className={`flex-1 flex flex-col items-center gap-1 text-[9.5px] font-extrabold ${selectedModule === 'perfil' ? 'text-[#FF8200]' : 'text-slate-400 hover:text-[#FF8200]'}`}
          id="nav-perfil"
        >
          <User className="w-[18px] h-[18px]" />
          <span>Perfil</span>
        </button>
      </nav>

      {/* Bottom Screen Indicator Home Button */}
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-300 rounded-full z-50"></div>
    </div>
  );
}
