import React, { useState } from 'react';
import { 
  Building, 
  Smartphone, 
  Layers, 
  ExternalLink, 
  HelpCircle, 
  Info, 
  ArrowRight, 
  Sparkles, 
  Users, 
  ShieldCheck, 
  Database,
  BookOpen 
} from 'lucide-react';
import { Solicitud, StockReport, SerialLote, RequestStatus, MatrixRule, MatrixHistory, Distribucion } from './types';
import { INITIAL_SOLICITUDES, INITIAL_STOCK, INITIAL_SERIALES, INITIAL_DISTRIBUCIONES } from './data';
import MobileApp from './components/MobileApp';
import OdooBackend from './components/OdooBackend';
import AlmacenesGuide from './components/AlmacenesGuide';

export default function App() {
  // Master Synced Datastore States
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(INITIAL_SOLICITUDES);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [stock, setStock] = useState<StockReport[]>(INITIAL_STOCK);
  const [seriales, setSeriales] = useState<SerialLote[]>(INITIAL_SERIALES);
  const [distribuciones, setDistribuciones] = useState<Distribucion[]>(INITIAL_DISTRIBUCIONES);

  // Approval Matrix State for Configuration Tab
  const [matrixRules, setMatrixRules] = useState<MatrixRule[]>([
    {
      id: 'RULE-01',
      aprobador: 'María Gómez',
      solicitantes: ['Carlos Pérez', 'Ana Rivas', 'Luis Mora'],
      activo: true
    },
    {
      id: 'RULE-02',
      aprobador: 'Juan Pérez',
      solicitantes: [],
      activo: true
    }
  ]);

  const [matrixHistory, setMatrixHistory] = useState<MatrixHistory[]>([
    {
      id: 'HIST-01',
      fecha: '2026-06-08 09:12',
      usuario: 'Laura Torres (Director)',
      detalle: 'Laura Torres asignó a María Gómez como aprobadora de Carlos Pérez, Ana Rivas y Luis Mora.'
    }
  ]);

  // Global Interactive Settings UI
  const [activeView, setActiveView] = useState<'app' | 'odoo' | 'comparativa'>('comparativa');
  const [currentUser, setCurrentUser] = useState<'Solicitante' | 'Aprobador' | 'Logistica' | 'Administrador' | 'SuperAprobador' | 'Distribuidor'>('Solicitante');

  // Sync state managers between both screen contexts
  const [currentMobileTab, setCurrentMobileTab] = useState<'inicio' | 'crear' | 'mis-solicitudes' | 'bandeja-aprobaciones' | 'consulta-stock' | 'detalle-solicitud' | 'revision-solicitud' | 'confirmacion'>('inicio');
  const [currentOdooTab, setCurrentOdooTab] = useState<'dashboard' | 'solicitudes' | 'formulario-solicitud' | 'inventario-movimientos' | 'seriales' | 'reporte-stock' | 'configuracion-aprobadores'>('dashboard');

  const [selectedMobileRequestId, setSelectedMobileRequestId] = useState<string | null>(null);
  const [selectedOdooRequestId, setSelectedOdooRequestId] = useState<string | null>(null);
  const [selectedOdooMoveId, setSelectedOdooMoveId] = useState<string | null>(null);

  // Synced notification system for helpful tooltips
  const [notification, setNotification] = useState<string | null>(
    'Bienvenido al Prototipo. Intente crear una solicitud desde la App Móvil o interactuar con el backend de Odoo.'
  );

  // Change user sync logic helper
  const handleUserChange = (user: 'Solicitante' | 'Aprobador' | 'Logistica' | 'Administrador' | 'SuperAprobador' | 'Distribuidor') => {
    setCurrentUser(user);
    if (user === 'Solicitante') {
      setCurrentMobileTab('inicio');
    } else if (user === 'Aprobador') {
      setCurrentMobileTab('bandeja-aprobaciones');
    } else if (user === 'SuperAprobador') {
      setCurrentMobileTab('bandeja-aprobaciones');
    } else if (user === 'Administrador') {
      setSelectedOdooRequestId(null);
      setCurrentOdooTab('solicitudes'); // Default useful Odoo view
    } else if (user === 'Distribuidor') {
      setCurrentMobileTab('consulta-stock');
    } else {
      setSelectedOdooRequestId(null);
      setCurrentOdooTab('inventario-movimientos');
    }
  };

  // CREATE REQUEST ACTION FLOW (Móvil -> Odoo Sync)
  const handleCreateRequest = (reqData: {
    formaRetiro: string;
    direccionEnvio?: string;
    puntoRetiro?: string;
    comentario: string;
    equipos: { producto: string; cantidadSolicitada: number; cantidadAprobada: number }[];
    sims: { operadora: string; cantidadSolicitada: number; cantidadAprobada: number }[];
  }) => {
    const nextIdNum = solicitudes.length + 1;
    const nextId = `SOL-000${nextIdNum}`;
    
    const eqText = reqData.equipos.map(e => `${e.producto} (x${e.cantidadSolicitada})`).join(', ');
    const simText = reqData.sims.map(s => `SIM ${s.operadora} (x${s.cantidadSolicitada})`).join(', ');
    const prodSummary = [eqText, simText].filter(Boolean).join(' y ') || 'Equipos varios';
    
    const totalQty = reqData.equipos.reduce((a, b) => a + b.cantidadSolicitada, 0) + 
                     reqData.sims.reduce((a, b) => a + b.cantidadSolicitada, 0);
    
    const firstOp = reqData.sims.length > 0 ? reqData.sims[0].operadora : 'Ninguna';

    const userFullName = currentUser === 'Solicitante' ? 'Carlos Pérez' : currentUser === 'Aprobador' ? 'María Gómez' : currentUser === 'SuperAprobador' ? 'Jorge Valero' : 'Laura Torres';

    // Find assigned approver from rule matrix
    const activeRule = matrixRules.find(r => r.solicitantes.includes(userFullName) && r.activo);
    const assignedApprover = activeRule ? activeRule.aprobador : (userFullName === 'María Gómez' ? 'Pedro López' : undefined);

    const initialStatus = assignedApprover ? 'Pendiente por aprobación' : 'Sin aprobador asignado';

    const initialHistory = [
      {
        fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
        usuario: userFullName,
        accion: 'Solicitud generada',
        detalle: `${userFullName} creó la solicitud ${nextId}.`
      }
    ];

    if (!assignedApprover) {
      initialHistory.push(
        {
          fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
          usuario: 'Odoo System',
          accion: 'Sin aprobador asignado',
          detalle: `No se encontró un aprobador asignado para el solicitante ${userFullName}.`
        },
        {
          fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
          usuario: 'Odoo System',
          accion: 'Pendiente de configuración por administrador',
          detalle: 'La solicitud queda retenida hasta que un administrador configure el aprobador correspondiente.'
        }
      );
    } else {
      initialHistory.push({
        fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
        usuario: userFullName,
        accion: 'Solicitud enviada para aprobación',
        detalle: `La solicitud fue enviada al supervisor comercial ${assignedApprover} para su revisión.`
      });
    }

    const newSol: Solicitud = {
      id: nextId,
      solicitante: userFullName,
      producto: prodSummary,
      cantidad: totalQty,
      operadora: firstOp,
      formaRetiro: reqData.formaRetiro,
      direccionEnvio: reqData.direccionEnvio,
      puntoRetiro: reqData.puntoRetiro,
      comentario: reqData.comentario,
      estado: initialStatus,
      fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ultimaActualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16),
      almacenOrigen: 'Almacén Principal Caracas',
      almacenDestino: 'Almacén Supervisor CCR',
      creadoComoNuevoDesarrollo: true,
      aprobadorAsignado: assignedApprover,
      equipos: reqData.equipos,
      sims: reqData.sims,
      historial: initialHistory
    };

    setSolicitudes(prev => [newSol, ...prev]);
    setSelectedMobileRequestId(nextId);
    
    if (!assignedApprover) {
      setNotification(`Solicitud ${nextId} creada sin aprobador asignado. Bloqueada hasta configuración de administrador.`);
    } else {
      setNotification(`¡Éxito! Nueva solicitud ${nextId} enviada desde la App Móvil con multiple producto. Sincronizada de inmediato en Odoo Backend CRM.`);
    }
    setTimeout(() => setNotification(null), 9000);
  };

  // CREATE DISTRIBUTION ACTION FLOW (Distribución de Seriales desde Almacén)
  const handleCreateDistribution = (
    selectedSerials: string[],
    almacenDestino: string,
    usuario: string
  ) => {
    if (selectedSerials.length === 0) return;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const nextDistNum = distribuciones.length + 1;
    const distId = `DIST-${String(nextDistNum).padStart(4, '0')}`;

    // Build distribution lines and group by origin warehouse
    const lineas = selectedSerials.map(ns => {
      const serial = seriales.find(s => s.numeroSerie === ns);
      return {
        producto: serial?.producto || 'Desconocido',
        numeroSerie: ns,
        almacenOrigen: serial?.almacenActual || 'Desconocido',
        almacenDestino: almacenDestino,
        estadoSerial: 'Asignado'
      };
    });

    // Group by origin warehouse to generate one transfer per origin
    const origenGroups: Record<string, string[]> = {};
    lineas.forEach(l => {
      if (!origenGroups[l.almacenOrigen]) origenGroups[l.almacenOrigen] = [];
      origenGroups[l.almacenOrigen].push(l.numeroSerie);
    });

    let transferNum = 45 + Math.floor(Math.random() * 10);
    const transferencias = Object.entries(origenGroups).map(([origen, sers]) => ({
      id: `WH/INT/${String(transferNum++).padStart(5, '0')}`,
      almacenOrigen: origen,
      almacenDestino: almacenDestino,
      estado: 'Hecho' as const,
      seriales: sers,
      documentoOrigen: distId
    }));

    const historial = [
      {
        fecha: now,
        usuario: usuario,
        accion: 'Distribución creada',
        detalle: `${usuario} creó la distribución ${distId} con ${selectedSerials.length} serial(es) hacia ${almacenDestino}.`
      },
      {
        fecha: now,
        usuario: 'Odoo System (Sincronizado)',
        accion: 'Transferencias generadas',
        detalle: `Se generaron ${transferencias.length} transferencia(s) interna(s): ${transferencias.map(t => t.id).join(', ')}.`
      }
    ];

    const newDist: Distribucion = {
      id: distId,
      usuario: usuario,
      fecha: now,
      almacenDestino: almacenDestino,
      totalSeriales: selectedSerials.length,
      estado: 'Validada',
      lineas: lineas,
      transferencias: transferencias,
      historial: historial
    };

    setDistribuciones(prev => [newDist, ...prev]);

    // Update serial states to Asignado
    setSeriales(prev => prev.map(s =>
      selectedSerials.includes(s.numeroSerie)
        ? { ...s, estado: 'Asignado' as const }
        : s
    ));

    setNotification(`Distribución ${distId} validada. Se generaron ${transferencias.length} movimiento(s) en Odoo.`);
    setTimeout(() => setNotification(null), 9000);
  };


  // APPROVE REQUEST ACTION FLOW (Dispara Movimiento de Inventario y selección de seriales)
  const handleApproveRequest = (id: string): boolean => {
    const sObj = solicitudes.find(x => x.id === id);
    if (!sObj) return false;

    // RULE 4: Autoaprobación
    const personName = currentUser === 'Solicitante' ? 'Carlos Pérez' : currentUser === 'Aprobador' ? 'María Gómez' : currentUser === 'SuperAprobador' ? 'Jorge Valero' : 'Laura Torres';
    
    if (sObj.solicitante === personName && currentUser !== 'SuperAprobador' && currentUser !== 'Administrador') {
      setNotification('No puedes aprobar una solicitud creada por ti.');
      setTimeout(() => setNotification(null), 8000);
      return false;
    }

    const prefix = sObj.formaRetiro === 'Envío a dirección' ? 'WH/OUT' : 'WH/INT';
    const randomMoveId = `${prefix}/00${Math.floor(300 + Math.random() * 900)}`;

    // Select and map serials for all equipment lines (Done during Logistics preparation in Odoo, empty for now)
    const localEquipos = sObj.equipos || [{ producto: sObj.producto, cantidadSolicitada: sObj.cantidad, cantidadAprobada: sObj.cantidad }];
    const localSims = sObj.sims || [];

    const updatedEquipos = localEquipos.map(eq => {
      const diff = eq.cantidadSolicitada - eq.cantidadAprobada;
      return {
        ...eq,
        diferencia: diff,
        usuarioModifico: diff !== 0 ? personName : eq.usuarioModifico,
        fechaModificacion: diff !== 0 ? new Date().toISOString().replace('T', ' ').substring(0, 16) : eq.fechaModificacion,
        comentarioAjuste: diff !== 0 ? 'Ajustado según disponibilidad real en Odoo.' : eq.comentarioAjuste
      };
    });

    const updatedSims = localSims.map(sim => {
      const diff = sim.cantidadSolicitada - sim.cantidadAprobada;
      return {
        ...sim,
        diferencia: diff,
        usuarioModifico: diff !== 0 ? personName : sim.usuarioModifico,
        fechaModificacion: diff !== 0 ? new Date().toISOString().replace('T', ' ').substring(0, 16) : sim.fechaModificacion,
        comentarioAjuste: diff !== 0 ? 'Ajustado según disponibilidad real en Odoo.' : sim.comentarioAjuste
      };
    });

    const containsAdjustments = updatedEquipos.some(eq => eq.cantidadAprobada !== eq.cantidadSolicitada) ||
                                 updatedSims.some(sim => sim.cantidadAprobada !== sim.cantidadSolicitada);

    const finalStatus: RequestStatus = containsAdjustments ? 'Aprobada con ajustes' : 'Aprobada';

    setSolicitudes(prev => prev.map(s => {
      if (s.id === id) {
        const auditMessage = containsAdjustments 
          ? `${personName} ajustó cantidades antes de aprobar. Cambios: ${updatedEquipos.filter(e => e.cantidadSolicitada !== e.cantidadAprobada).map(e => `${e.producto}: ${e.cantidadSolicitada} → ${e.cantidadAprobada}`).concat(updatedSims.filter(sm => sm.cantidadSolicitada !== sm.cantidadAprobada).map(sm => `SIM ${sm.operadora}: ${sm.cantidadSolicitada} → ${sm.cantidadAprobada}`)).join(', ')}`
          : `${personName} aprobó la solicitud de inmediato.`;

        const pickingLinesDesc = updatedEquipos.map(e => `${e.producto} (${e.cantidadAprobada})`).concat(updatedSims.map(sm => `SIM Card ${sm.operadora} (${sm.cantidadAprobada})`)).join(', ');

        return {
          ...s,
          estado: finalStatus,
          movimientoOdooId: randomMoveId,
          movimientoEstado: 'Confirmado', // Native state (Aprobación comercial doesn't close picking!)
          ultimaActualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16),
          serialesAsignados: [], // Assigned in Odoo during warehouse preparation!
          equipos: updatedEquipos,
          sims: updatedSims,
          historial: [
            ...s.historial,
            {
              fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
              usuario: personName,
              accion: finalStatus,
              detalle: auditMessage
            },
            {
              fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
              usuario: 'Odoo System (Sincronizado)',
              accion: 'Transferencia generada',
              detalle: `Odoo generó un picking ÚNICO ${randomMoveId} que contiene todas las líneas: ${pickingLinesDesc} en estado Confirmado.`
            }
          ]
        };
      }
      return s;
    }));

    // Update stocks limit levels
    setStock(prev => {
      let curStock = [...prev];
      updatedEquipos.forEach(eq => {
        if (eq.cantidadAprobada > 0) {
          curStock = curStock.map(st => {
            if (st.producto === eq.producto) {
              const newDisp = Math.max(0, st.disponible - eq.cantidadAprobada);
              const newRes = st.reservado + eq.cantidadAprobada;
              return { ...st, disponible: newDisp, reservado: newRes, alerta: newDisp <= st.minimo };
            }
            return st;
          });
        }
      });
      updatedSims.forEach(sim => {
        if (sim.cantidadAprobada > 0) {
          const simProduct = `SIM Card ${sim.operadora}`;
          curStock = curStock.map(st => {
            if (st.producto === simProduct) {
              const newDisp = Math.max(0, st.disponible - sim.cantidadAprobada);
              const newRes = st.reservado + sim.cantidadAprobada;
              return { ...st, disponible: newDisp, reservado: newRes, alerta: newDisp <= st.minimo };
            }
            return st;
          });
        }
      });
      return curStock;
    });

    setNotification(`Solicitud ${id} aprobada con éxito. Un único picking ${randomMoveId} con SIM y equipos fue generado.`);
    setTimeout(() => setNotification(null), 8500);
    return true;
  };

  // REJECT REQUEST ACTION FLOW (Registra motivo administrativo obligatorio)
  const handleRejectRequest = (id: string, reason: string) => {
    setSolicitudes(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          estado: 'Rechazada',
          motivoRechazo: reason,
          ultimaActualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16),
          historial: [
            ...s.historial,
            {
              fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
              usuario: 'María Gómez (Aprobador)',
              accion: 'Solicitud rechazada',
              detalle: `María Gómez rechazó la solicitud. Motivo: ${reason}`
            }
          ]
        };
      }
      return s;
    }));

    setNotification(`Solicitud ${id} declarada como 'Rechazada' con justificación sincronizada.`);
    setTimeout(() => setNotification(null), 7000);
  };

  // EDIT REQUEST ACTION FLOW (Traspaso trazabilidad Odoo auditoría)
  const handleEditRequest = (id: string, updatedFields: Partial<Solicitud>) => {
    const isMetadataUpdate = Object.keys(updatedFields).every(k => k === 'revisada');
    
    setSolicitudes(prev => prev.map(s => {
      if (s.id === id) {
        if (isMetadataUpdate) {
          return {
            ...s,
            ...updatedFields
          };
        }
        return {
          ...s,
          ...updatedFields,
          ultimaActualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16),
          historial: [
            ...s.historial,
            {
              fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
              usuario: 'María Gómez (Aprobador)',
              accion: 'Corrección / Edición',
              detalle: `Ajuste en la solicitud para logística comercial. Producto: ${updatedFields.producto}. Cantidad autorizada: ${updatedFields.cantidad}.`
            }
          ]
        };
      }
      return s;
    }));

    if (!isMetadataUpdate) {
      setNotification(`Solicitud ${id} ajustada por la dirección comercial.`);
      setTimeout(() => setNotification(null), 7000);
    }
  };

  // CANCEL REQUEST ACTION FLOW (Rule 16)
  const handleCancelRequest = (id: string): boolean => {
    const sObj = solicitudes.find(x => x.id === id);
    if (!sObj) return false;

    const personName = currentUser === 'Solicitante' ? 'Carlos Pérez' : currentUser === 'Aprobador' ? 'María Gómez' : currentUser === 'SuperAprobador' ? 'Jorge Valero' : 'Laura Torres';

    const isApprovedOrHasPicking = sObj.estado === 'Aprobada' || sObj.estado === 'Aprobada con ajustes' || sObj.estado === 'Transferencia generada' || sObj.estado === 'En preparación' || sObj.estado === 'Lista para retiro' || sObj.estado === 'Entregada' || sObj.movimientoOdooId;

    if (currentUser === 'Solicitante') {
      if (sObj.estado !== 'Pendiente por aprobación' && sObj.estado !== 'Sin aprobador asignado' && sObj.estado !== 'Borrador') {
        setNotification('No puedes cancelar esta solicitud porque ya ha sido procesada.');
        setTimeout(() => setNotification(null), 8000);
        return false;
      }
    } else if (currentUser !== 'Administrador' && currentUser !== 'SuperAprobador') {
      if (isApprovedOrHasPicking) {
        setNotification('Sólo el Administrador o un Super Aprobador pueden cancelar solicitudes procesadas.');
        setTimeout(() => setNotification(null), 8000);
        return false;
      }
    }

    setSolicitudes(prev => prev.map(s => {
      if (s.id === id) {
        let cancelAction = 'Solicitud cancelada por solicitante';
        let cancelDetail = `El solicitante Carlos Pérez canceló la solicitud.`;
        
        if (currentUser === 'Administrador' || currentUser === 'SuperAprobador') {
          cancelAction = 'Solicitud cancelada por administrador';
          cancelDetail = `${personName} (Administrador/SuperAprobador) canceló la solicitud voluntariamente.`;
        }

        const newHist = [
          ...s.historial,
          {
            fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
            usuario: personName,
            accion: 'Cancelada',
            detalle: cancelDetail
          }
        ];

        if (s.movimientoOdooId) {
          newHist.push({
            fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
            usuario: 'Odoo System (Sincronizado)',
            accion: 'Picking cancelado',
            detalle: `Se canceló el picking relacionado ${s.movimientoOdooId} en Odoo.`
          });
        }

        return {
          ...s,
          estado: 'Cancelada',
          movimientoEstado: s.movimientoOdooId ? 'Cancelado' : s.movimientoEstado,
          ultimaActualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16),
          historial: newHist
        };
      }
      return s;
    }));

    setNotification(`Solicitud ${id} cancelada correctamente de forma síncrona.`);
    setTimeout(() => setNotification(null), 8000);
    return true;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F0F2F5] font-sans text-slate-800 antialiased selection:bg-[#875A7B] selection:text-white">
      
      {/* GLOBAL SYSTEM BRAND HEADER */}
      <header className="bg-white border-b border-slate-200 py-3.5 px-6 shrink-0 flex flex-col md:flex-row justify-between items-center gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#875A7B] flex items-center justify-center shadow-md">
            <Building className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <h1 className="font-bold text-base md:text-lg tracking-tight text-slate-800 flex items-center gap-2">
              Gestión de Solicitudes e Inventario
              <span className="text-xs bg-[#e91e63] text-white px-2.5 py-0.5 rounded uppercase font-bold font-mono">
                Odoo 19 Enterprise
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-medium">Prototipo comparativo interactivo de flujo unificado para fuerza de venta</p>
          </div>
        </div>

        {/* CONTROLLER WIDGETS PANEL */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
          
          {/* 1. VIEW TOGGLES SWITCHER */}
          <div className="flex bg-slate-200/60 p-0.5 rounded-lg">
            {(['app', 'odoo', 'comparativa'] as const).map((view) => (
              <button
                key={view}
                onClick={() => setActiveView(view)}
                className={`py-1.5 px-3.5 rounded-md text-xs font-semibold tracking-wide transition-all whitespace-nowrap uppercase ${
                  activeView === view 
                    ? 'bg-[#875A7B] text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {view === 'app' && 'Ver App Móvil'}
                {view === 'odoo' && 'Ver Odoo'}
                {view === 'comparativa' && 'Vista Comparativa'}
              </button>
            ))}
          </div>

          {/* 2. USER PROFILE TOGGLES */}
          <div className="flex items-center gap-0.5 bg-slate-200/60 p-0.5 rounded-lg border border-transparent overflow-x-auto max-w-full">
            <span className="text-[10px] uppercase font-mono px-2 text-slate-500 font-bold hidden xl:inline shrink-0">Usuario Activo:</span>
            {(['Solicitante', 'Aprobador', 'SuperAprobador', 'Logistica', 'Administrador', 'Distribuidor'] as const).map((user) => (
              <button
                key={user}
                onClick={() => handleUserChange(user)}
                className={`py-1 px-2.5 rounded-md text-[10.5px] font-semibold transition-all shrink-0 ${
                  currentUser === user 
                    ? 'bg-[#212529] text-white border-none' 
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {user === 'Solicitante' && 'Carlos Pérez'}
                {user === 'Aprobador' && 'María Gómez'}
                {user === 'SuperAprobador' && 'Jorge Valero'}
                {user === 'Distribuidor' && 'Pedro Distribuidor'}
                {user === 'Logistica' && 'Laura Torres'}
                {user === 'Administrador' && 'Admin'}
              </button>
            ))}
          </div>

        </div>
      </header>

      {/* SYNCHRONOUS FLOW LOG FEEDBACK */}
      {notification && (
        <div className="bg-[#875A7B]/10 border-b border-[#875A7B]/20 transition-all">
          <div className="max-w-7xl mx-auto py-2 px-4 flex items-center justify-between text-xs gap-3">
            <p className="flex items-center gap-2 text-[#875A7B] font-medium text-left">
              <Sparkles className="w-4 h-4 text-[#e91e63] shrink-0 animate-pulse" />
              <span>{notification}</span>
            </p>
            <button 
              onClick={() => setNotification(null)}
              className="text-[#875A7B] hover:text-[#5c3c54] font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* WORKSPACE AREA CONTAINER */}
      <main className="flex-1 overflow-hidden p-4 md:p-6 flex flex-col justify-center items-center">
        
        {/* VIEW 1: ONLY SMARTPHONE MOBILE VIEW */}
        {activeView === 'app' && (
          <div className="flex flex-col items-center justify-center flex-1 animate-fadeIn">
            <MobileApp
              solicitudes={solicitudes}
              setSolicitudes={setSolicitudes}
              stock={stock}
              currentUser={currentUser === 'Logistica' ? 'Solicitante' : currentUser === 'Administrador' ? 'Aprobador' : currentUser} // force mobile visibility preview user
              currentMobileTab={currentMobileTab}
              setCurrentMobileTab={setCurrentMobileTab}
              selectedRequestMobileId={selectedMobileRequestId}
              setSelectedRequestMobileId={setSelectedMobileRequestId}
              onCreateRequest={handleCreateRequest}
              onApproveRequest={handleApproveRequest}
              onRejectRequest={handleRejectRequest}
              onEditRequest={handleEditRequest}
              onCancelRequest={handleCancelRequest}
              seriales={seriales}
              distribuciones={distribuciones}
              onCreateDistribution={handleCreateDistribution}
            />
            <p className="text-[11px] text-slate-500 font-mono mt-4 text-center max-w-[340px]">
              La App Móvil está diseñada con un lenguaje comercial simple, ocultando picking, códigos técnicos, SAP o procurement de Odoo.
            </p>
          </div>
        )}

        {/* VIEW 2: ONLY FULL ODOO BACKEND VIEW */}
        {activeView === 'odoo' && (
          <div className="w-full max-w-6xl flex-1 flex flex-col justify-center animate-fadeIn">
            <OdooBackend
              solicitudes={solicitudes}
              setSolicitudes={setSolicitudes}
              stock={stock}
              setStock={setStock}
              seriales={seriales}
              setSeriales={setSeriales}
              currentUser={currentUser}
              currentOdooTab={currentOdooTab}
              setCurrentOdooTab={setCurrentOdooTab}
              selectedOdooRequestId={selectedOdooRequestId}
              setSelectedOdooRequestId={setSelectedOdooRequestId}
              selectedOdooMoveId={selectedOdooMoveId}
              setSelectedOdooMoveId={setSelectedOdooMoveId}
              onApproveRequest={handleApproveRequest}
              onRejectRequest={handleRejectRequest}
              onEditRequest={handleEditRequest}
              onCancelRequest={handleCancelRequest}
              matrixRules={matrixRules}
              setMatrixRules={setMatrixRules}
              matrixHistory={matrixHistory}
              setMatrixHistory={setMatrixHistory}
            distribuciones={distribuciones}
            setDistribuciones={setDistribuciones}
            />
          </div>
        )}

        {/* VIEW 3: COMPARATIVE SIDE BY SIDE VIEW (El gran valor del prototipo) */}
        {activeView === 'comparativa' && (
          <div className="w-full max-w-[1450px] flex-1 flex flex-col lg:flex-row gap-6 items-stretch justify-center">
            
            {/* Left side: Smartphone */}
            <div className="w-full lg:w-[30%] flex flex-col items-center justify-center shrink-0">
              <div className="flex items-center gap-1.5 mb-2 select-none">
                <Smartphone className="w-4 h-4 text-[#875A7B]" />
                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-600">Pantalla Operativa / Fuerza de Ventas</span>
              </div>
              
              <MobileApp
                solicitudes={solicitudes}
                setSolicitudes={setSolicitudes}
                stock={stock}
                currentUser={currentUser === 'Logistica' ? 'Solicitante' : currentUser === 'Administrador' ? 'Aprobador' : currentUser}
                currentMobileTab={currentMobileTab}
                setCurrentMobileTab={setCurrentMobileTab}
                selectedRequestMobileId={selectedMobileRequestId}
                setSelectedRequestMobileId={setSelectedMobileRequestId}
                onCreateRequest={handleCreateRequest}
                onApproveRequest={handleApproveRequest}
                onRejectRequest={handleRejectRequest}
                onEditRequest={handleEditRequest}
                onCancelRequest={handleCancelRequest}
                seriales={seriales}
                distribuciones={distribuciones}
                onCreateDistribution={handleCreateDistribution}
              />
            </div>

            {/* Middle integration arrow visualizer decoration for desk size */}
            <div className="hidden lg:flex flex-col justify-center items-center">
              <div className="p-2.5 rounded-full bg-white border border-slate-200 text-[#875A7B] font-mono shadow-sm flex flex-col gap-3 select-none text-[10px]">
                <div className="animate-pulse font-bold">⇆</div>
                <div className="text-[9px] uppercase font-bold tracking-widest bg-[#875A7B] text-white px-1.5 py-0.5 rounded">API</div>
              </div>
            </div>

            {/* Right side: ERP Backend desktop view */}
            <div className="w-full lg:w-[68%] flex flex-col justify-center">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 select-none">
                  <Database className="w-4 h-4 text-[#875A7B]" />
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-600">Administración de Inventario Maestro (Odoo ERP)</span>
                </div>
                <div className="bg-[#875A7B] text-white rounded font-mono px-2 py-0.5 text-[9.5px] uppercase font-bold select-none">
                  Odoo 19 ERP
                </div>
              </div>

              <OdooBackend
                solicitudes={solicitudes}
                setStock={setStock}
                setSeriales={setSeriales}
                setSolicitudes={setSolicitudes}
                stock={stock}
                seriales={seriales}
                currentUser={currentUser}
                currentOdooTab={currentOdooTab}
                setCurrentOdooTab={setCurrentOdooTab}
                selectedOdooRequestId={selectedOdooRequestId}
                setSelectedOdooRequestId={setSelectedOdooRequestId}
                selectedOdooMoveId={selectedOdooMoveId}
                setSelectedOdooMoveId={setSelectedOdooMoveId}
                onApproveRequest={handleApproveRequest}
                onRejectRequest={handleRejectRequest}
                onEditRequest={handleEditRequest}
                onCancelRequest={handleCancelRequest}
                matrixRules={matrixRules}
                setMatrixRules={setMatrixRules}
                matrixHistory={matrixHistory}
                setMatrixHistory={setMatrixHistory}
                distribuciones={distribuciones}
                setDistribuciones={setDistribuciones}
              />
            </div>

          </div>
        )}

      </main>

      {/* FOOTER GENERAL LEGEND INFO */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-6 shrink-0 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-3 text-center sm:text-left select-none leading-none">
        <p className="font-mono">
          © 2026 Odoo 19 Enterprise Integrator Prototyping Platform
        </p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-1.5 h-1.5 bg-[#4CAF50] rounded-full"></span>
            Canal Sincronizado
          </span>
          <span className="text-slate-300">•</span>
          <span>Arquitectura unificada</span>
        </div>
      </footer>

      {/* Floating Guide Button */}
      <button
        onClick={() => setIsGuideOpen(true)}
        className="fixed bottom-24 right-4 z-[9999] bg-[#FF8200] text-white py-2 px-4 rounded-full shadow-lg font-bold text-xs flex items-center gap-2 hover:bg-[#e67500] animate-bounce"
      >
        <BookOpen className="w-4 h-4" />
        Guía Dev
      </button>

      {isGuideOpen && <AlmacenesGuide onClose={() => setIsGuideOpen(false)} />}
    </div>
  );
}
