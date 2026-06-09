import React, { useState } from 'react';
import { 
  Building, 
  Layers, 
  FileText, 
  Boxes, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  Truck, 
  ExternalLink, 
  Search, 
  Grid, 
  LayoutGrid, 
  List, 
  Check, 
  RotateCcw, 
  Plus, 
  Eye, 
  Trash2, 
  TrendingUp, 
  ArrowRight, 
  Maximize, 
  Barcode, 
  ShieldAlert, 
  FileSpreadsheet, 
  Play, 
  Save, 
  UserPlus, 
  UserCheck, 
  Database,
  ChevronLeft,
  Edit,
  FolderSync,
  Package
} from 'lucide-react';
import { Solicitud, StockReport, SerialLote, RequestStatus, MatrixRule, MatrixHistory, Distribucion } from '../types';
import { PRODUCTOS, ALMACENES, OPERADORAS, RETIRO_FORMAS } from '../data';

interface OdooBackendProps {
  solicitudes: Solicitud[];
  setSolicitudes: React.Dispatch<React.SetStateAction<Solicitud[]>>;
  stock: StockReport[];
  setStock: React.Dispatch<React.SetStateAction<StockReport[]>>;
  seriales: SerialLote[];
  setSeriales: React.Dispatch<React.SetStateAction<SerialLote[]>>;
  currentUser: 'Solicitante' | 'Aprobador' | 'Logistica' | 'Administrador' | 'SuperAprobador' | 'Distribuidor';
  currentOdooTab: string;
  setCurrentOdooTab: (tab: any) => void;
  selectedOdooRequestId: string | null;
  setSelectedOdooRequestId: (id: string | null) => void;
  selectedOdooMoveId: string | null;
  setSelectedOdooMoveId: (id: string | null) => void;
  onApproveRequest: (id: string) => void;
  onRejectRequest: (id: string, reason: string) => void;
  onEditRequest: (id: string, updatedFields: Partial<Solicitud>) => void;
  onCancelRequest?: (id: string) => boolean;
  matrixRules: MatrixRule[];
  setMatrixRules: React.Dispatch<React.SetStateAction<MatrixRule[]>>;
  matrixHistory: MatrixHistory[];
  setMatrixHistory: React.Dispatch<React.SetStateAction<MatrixHistory[]>>;
  distribuciones: Distribucion[];
  setDistribuciones: React.Dispatch<React.SetStateAction<Distribucion[]>>;
}

export default function OdooBackend({
  solicitudes,
  setSolicitudes,
  stock,
  setStock,
  seriales,
  setSeriales,
  currentUser,
  currentOdooTab,
  setCurrentOdooTab,
  selectedOdooRequestId,
  setSelectedOdooRequestId,
  selectedOdooMoveId,
  setSelectedOdooMoveId,
  onApproveRequest,
  onRejectRequest,
  onEditRequest,
  onCancelRequest,
  matrixRules,
  setMatrixRules,
  matrixHistory,
  distribuciones,
  setDistribuciones,
  setMatrixHistory,
}: OdooBackendProps) {
  // View mode inside Solicitudes Module ('kanban' or 'list')
  const [odooViewMode, setOdooViewMode] = useState<'kanban' | 'list'>('kanban');
  const [selectedDistributionId, setSelectedDistributionId] = useState<string | null>(null);
  const [formActiveTab, setFormActiveTab] = useState<'operaciones' | 'adicional' | 'notas' | 'historial'>('operaciones');

  // local stock editing parameters
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [stockMinVal, setStockMinVal] = useState(0);
  const [stockMaxVal, setStockMaxVal] = useState(0);

  // local reject state
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [manualRejectReason, setManualRejectReason] = useState('');

  // Barcode simulation state
  const [barcodeScanLog, setBarcodeScanLog] = useState<string | null>(null);
  const [scannedSerialInput, setScannedSerialInput] = useState('');
  const [selectedBarcodeWarehouse, setSelectedBarcodeWarehouse] = useState(ALMACENES[0]);

  // Local form state for rule editing/creation
  const [isEditingRuleId, setIsEditingRuleId] = useState<string | null>(null);
  const [isCreatingNewRule, setIsCreatingNewRule] = useState(false);
  const [ruleFormAprobador, setRuleFormAprobador] = useState('María Gómez');
  const [ruleFormSolicitantes, setRuleFormSolicitantes] = useState<string[]>(['Carlos Pérez']);
  const [ruleFormActivo, setRuleFormActivo] = useState(true);

  const handleSaveMatrixRule = (ruleIdToSave: string | null) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const editorName = 'Laura Torres'; // Admin user doing the work

    if (ruleIdToSave) {
      // Editing
      const oldRule = matrixRules.find(r => r.id === ruleIdToSave);
      if (!oldRule) return;

      let detailString = '';
      if (oldRule.aprobador === 'María Gómez' && ruleFormAprobador === 'Juan Pérez' && oldRule.solicitantes.includes('Carlos Pérez')) {
        detailString = 'Carlos Pérez pasó de María Gómez a Juan Pérez.';
      } else {
        const addedSol = ruleFormSolicitantes.filter(x => !oldRule.solicitantes.includes(x));
        const removedSol = oldRule.solicitantes.filter(x => !ruleFormSolicitantes.includes(x));
        let details = [];
        if (oldRule.aprobador !== ruleFormAprobador) {
          details.push(`Aprobador anterior: ${oldRule.aprobador}, Aprobador nuevo: ${ruleFormAprobador}`);
        }
        if (addedSol.length > 0) {
          details.push(`Solicitantes agregados: ${addedSol.join(', ')}`);
        }
        if (removedSol.length > 0) {
          details.push(`Solicitantes removidos: ${removedSol.join(', ')}`);
        }
        if (oldRule.activo !== ruleFormActivo) {
          details.push(`Estado activo pasó de ${oldRule.activo ? 'Sí' : 'No'} a ${ruleFormActivo ? 'Sí' : 'No'}`);
        }
        detailString = details.length > 0 ? details.join('. ') : 'Sin cambios.';
      }

      setMatrixRules(prev => prev.map(r => r.id === ruleIdToSave ? {
        ...r,
        aprobador: ruleFormAprobador,
        solicitantes: ruleFormSolicitantes,
        activo: ruleFormActivo
      } : r));

      setMatrixHistory(prev => [
        {
          id: `HIST-${Math.floor(1000 + Math.random() * 9000)}`,
          fecha: timestamp,
          usuario: editorName,
          detalle: `${editorName} modificó la asignación: ${detailString}`
        },
        ...prev
      ]);

      setIsEditingRuleId(null);
    } else {
      // Creating
      const newRuleId = `RULE-${Math.floor(1000 + Math.random() * 9000)}`;
      const newRule: MatrixRule = {
        id: newRuleId,
        aprobador: ruleFormAprobador,
        solicitantes: ruleFormSolicitantes,
        activo: ruleFormActivo
      };

      setMatrixRules(prev => [...prev, newRule]);

      setMatrixHistory(prev => [
        {
          id: `HIST-${Math.floor(1000 + Math.random() * 9000)}`,
          fecha: timestamp,
          usuario: editorName,
          detalle: `${editorName} asignó a ${ruleFormAprobador} como aprobadora de ${ruleFormSolicitantes.join(', ')}.`
        },
        ...prev
      ]);

      setIsCreatingNewRule(false);
    }
  };

  // Handle Approve
  const handleApprove = (id: string) => {
    return (onApproveRequest as any)(id);
  };

  // Handle Reject Click
  const handleRejectClick = (id: string) => {
    if (!manualRejectReason.trim()) return;
    onRejectRequest(id, manualRejectReason);
    setManualRejectReason('');
    setShowRejectionForm(false);
  };

  // Real-time odoo order line quantity editor with audit trailing
  const handleUpdateLineQuantity = (requestId: string, type: 'equipo' | 'sim', index: number, newQty: number) => {
    setSolicitudes(prev => prev.map(s => {
      if (s.id === requestId) {
        let changedLineLabel = '';
        let oldQty = 0;
        let finalEquipos = s.equipos ? [...s.equipos] : [];
        let finalSims = s.sims ? [...s.sims] : [];

        if (type === 'equipo') {
          const line = finalEquipos[index];
          if (line) {
            oldQty = line.cantidadAprobada;
            line.cantidadAprobada = Math.max(0, newQty);
            changedLineLabel = line.producto;
          }
        } else {
          const line = finalSims[index];
          if (line) {
            oldQty = line.cantidadAprobada;
            line.cantidadAprobada = Math.max(0, newQty);
            changedLineLabel = `SIM Card ${line.operadora}`;
          }
        }

        // Only commit if actual changes occur
        if (oldQty === newQty) return s;

        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
        const originalQty = type === 'equipo' ? finalEquipos[index].cantidadSolicitada : finalSims[index].cantidadSolicitada;
        const detailMessage = `María Gómez modificó cantidades antes de aprobar.`;

        return {
          ...s,
          equipos: finalEquipos,
          sims: finalSims,
          ultimaActualizacion: timestamp,
          historial: [
            ...s.historial,
            {
              fecha: timestamp,
              usuario: 'María Gómez (Aprobador)',
              accion: 'Solicitud editada',
              detalle: detailMessage
            }
          ]
        };
      }
      return s;
    }));
  };

  // Save stock min max limits parameters
  const saveStockParameters = (id: string) => {
    setStock(prev => prev.map(item => {
      if (item.id === id) {
        const triggersAlert = item.disponible <= stockMinVal;
        return {
          ...item,
          minimo: stockMinVal,
          maximo: stockMaxVal,
          alerta: triggersAlert
        };
      }
      return item;
    }));
    setEditingStockId(null);
  };

  // Barcode Scanning Simulation Handler
  const simulateBarcodeScan = () => {
    if (!scannedSerialInput.trim()) {
      // Pick a random available serial to scan
      const avail = seriales.filter(s => s.estado === 'Disponible');
      if (avail.length === 0) {
        setBarcodeScanLog('Error: No hay números seriales disponibles para escanear en Odoo.');
        return;
      }
      const randomS = avail[Math.floor(Math.random() * avail.length)];
      
      // Update serial status & move it to selected area
      setSeriales(prev => prev.map(s => {
        if (s.numeroSerie === randomS.numeroSerie) {
          return {
            ...s,
            almacenActual: selectedBarcodeWarehouse,
            estado: 'Reservado'
          };
        }
        return s;
      }));
      setBarcodeScanLog(`Escaneo con Éxito: [Código de Barras] Serial ${randomS.numeroSerie} ({${randomS.producto}}) asignado a ${selectedBarcodeWarehouse}.`);
    } else {
      // User typed serial physically
      const cleanSerial = scannedSerialInput.trim();
      const match = seriales.find(s => s.numeroSerie.toLowerCase() === cleanSerial.toLowerCase());
      if (match) {
        setSeriales(prev => prev.map(s => {
          if (s.numeroSerie.toLowerCase() === cleanSerial.toLowerCase()) {
            return {
              ...s,
              almacenActual: selectedBarcodeWarehouse,
              estado: 'Reservado'
            };
          }
          return s;
        }));
        setBarcodeScanLog(`Escaneo Manual con Éxito: Serial ${match.numeroSerie} transferido con éxito.`);
      } else {
        setBarcodeScanLog(`Error: El serial '${cleanSerial}' no existe en la base maestra de Odoo.`);
      }
      setScannedSerialInput('');
    }
  };

  // Move flow helper (Logistics advancing state inside Odoo backend)
  const advanceLogisticsState = (id: string, nextState: RequestStatus) => {
    let allApprovedSerials: string[] = [];

    if (nextState === 'En preparación') {
      const sObj = solicitudes.find(x => x.id === id);
      if (sObj) {
        const localEquipos = sObj.equipos || [];
        const localSims = sObj.sims || [];

        localEquipos.forEach(eq => {
          if (eq.cantidadAprobada > 0) {
            const eqSerials = seriales
              .filter(ser => ser.producto === eq.producto && ser.estado === 'Disponible' && !allApprovedSerials.includes(ser.numeroSerie))
              .slice(0, eq.cantidadAprobada)
              .map(ser => ser.numeroSerie);
            allApprovedSerials.push(...eqSerials);
          }
        });

        localSims.forEach(sim => {
          if (sim.cantidadAprobada > 0) {
            const simProduct = `SIM Card ${sim.operadora}`;
            const simSerials = seriales
              .filter(ser => ser.producto === simProduct && ser.estado === 'Disponible' && !allApprovedSerials.includes(ser.numeroSerie))
              .slice(0, sim.cantidadAprobada)
              .map(ser => ser.numeroSerie);
            allApprovedSerials.push(...simSerials);
          }
        });

        if (allApprovedSerials.length > 0) {
          setSeriales(prev => prev.map(ser => {
            if (allApprovedSerials.includes(ser.numeroSerie)) {
              return { ...ser, estado: 'Reservado' };
            }
            return ser;
          }));
        }
      }
    }

    setSolicitudes(prev => prev.map(s => {
      if (s.id === id) {
        let odId = s.movimientoOdooId;
        let odSt = s.movimientoEstado;
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
        const newHistoryEntries = [...s.historial];
        let assignedSerials = s.serialesAsignados || [];
        
        if (nextState === 'En preparación') {
          odId = s.movimientoOdooId || `WH/OUT/00${Math.floor(100 + Math.random() * 900)}`;
          odSt = 'Listo'; // Native Listo state
          assignedSerials = allApprovedSerials;
          newHistoryEntries.push(
            {
              fecha: timestamp,
              usuario: 'Laura Torres (Inventario)',
              accion: 'Transferencia en preparación',
              detalle: `Laura Torres inició la preparación de los equipos en el almacén. El picking unificado pasa a Listo.`
            },
            {
              fecha: timestamp,
              usuario: 'Odoo System',
              accion: 'Seriales asignados',
              detalle: `Se identificaron y reservaron de forma única los seriales en Odoo durante la preparación del picking: ${allApprovedSerials.length > 0 ? allApprovedSerials.join(', ') : 'Ninguno'}`
            }
          );
        } else if (nextState === 'Lista para retiro') {
          odSt = 'Listo';
          newHistoryEntries.push(
            {
              fecha: timestamp,
              usuario: 'Laura Torres (Inventario)',
              accion: 'Solicitud lista para retirar',
              detalle: `La solicitud está armada y lista para retiro en el almacén.`
            }
          );
        } else if (nextState === 'Entregada') {
          odSt = 'Hecho'; // Native Hecho state
          newHistoryEntries.push(
            {
              fecha: timestamp,
              usuario: 'Laura Torres (Inventario)',
              accion: 'Transferencia aprobada / validada',
              detalle: `Laura Torres validó la transferencia física ${odId} en Odoo. El picking pasa a Hecho.`
            },
            {
              fecha: timestamp,
              usuario: 'Laura Torres (Inventario)',
              accion: 'Solicitud entregada',
              detalle: `Se completó la entrega física de los equipos y SIM cards al solicitante. Solicitud Entregada.`
            }
          );

          // Mark serials as sold when physical delivery is marked done
          const serialsToSell = s.serialesAsignados || [];
          if (serialsToSell.length > 0) {
            setSeriales(prev => prev.map(ser => {
              if (serialsToSell.includes(ser.numeroSerie)) {
                return { ...ser, estado: 'Vendido' };
              }
              return ser;
            }));
          }
        }

        return {
          ...s,
          estado: nextState,
          movimientoOdooId: odId,
          movimientoEstado: odSt,
          serialesAsignados: assignedSerials,
          ultimaActualizacion: timestamp,
          historial: newHistoryEntries
        };
      }
      return s;
    }));
  };

  // Render Badges Helpers
  const getStatusOdooStyle = (status: RequestStatus) => {
    switch (status) {
      case 'Pendiente por aprobación':
        return 'bg-amber-100/80 text-amber-900 border border-amber-300';
      case 'Aprobada':
        return 'bg-green-100/85 text-green-900 border border-green-300';
      case 'Rechazada':
        return 'bg-red-100/85 text-red-900 border border-red-300';
      case 'En preparación':
        return 'bg-blue-100/85 text-blue-900 border border-blue-300';
      case 'Lista para retiro':
        return 'bg-indigo-100/85 text-indigo-950 border border-indigo-300';
      case 'Entregada':
        return 'bg-emerald-150 text-emerald-950 border border-emerald-300';
      default:
        return 'bg-slate-100 text-slate-800 border border-slate-300';
    }
  };

  // Counts for dashboard
  const pendingCount = solicitudes.filter(s => s.estado === 'Pendiente por aprobación').length;
  const approvedCount = solicitudes.filter(s => s.estado !== 'Pendiente por aprobación' && s.estado !== 'Rechazada').length;
  const alertCount = stock.filter(item => item.alerta).length;

  return (
    <div className="w-full h-[780px] bg-slate-100 border border-slate-350 rounded-2xl overflow-hidden flex flex-col font-sans text-slate-800 shadow-xl">
      
      {/* Odoo Web Desktop Top Header Bar */}
      <header className="h-11 bg-[#714B67] text-white flex items-center justify-between px-3 select-none shrink-0 border-b border-[#5e3e56] z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="hover:bg-white/15 p-1 rounded-md cursor-pointer transition-colors" title="Aplicaciones Odoo">
            <Grid className="w-5 h-5 text-purple-100" />
          </div>
          <div className="flex items-center gap-1.5 mr-3">
            <span className="font-extrabold text-sm tracking-wide text-white flex items-center">
              odoo <span className="text-purple-200 font-normal ml-1">19 Enterprise ERP</span>
            </span>
          </div>

          {/* Odoo Native Horizontal Navbar Menus */}
          <nav className="flex items-center gap-0.5 text-xs text-purple-100">
            <button
              onClick={() => {
                setSelectedOdooRequestId(null);
                setCurrentOdooTab('dashboard');
              }}
              className={`hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md font-medium transition-all ${
                currentOdooTab === 'dashboard' ? 'bg-white/15 text-white font-bold' : ''
              }`}
            >
              Tablero
            </button>
            <button
              onClick={() => {
                setSelectedOdooRequestId(null);
                setCurrentOdooTab('solicitudes');
              }}
              className={`hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1 ${
                currentOdooTab === 'solicitudes' || currentOdooTab === 'formulario-solicitud' ? 'bg-white/15 text-white font-bold' : ''
              }`}
            >
              Solicitudes de Equipos
            </button>
            <button
              onClick={() => {
                setSelectedOdooMoveId(null);
                setCurrentOdooTab('inventario-movimientos');
              }}
              className={`hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md font-medium transition-all ${
                currentOdooTab === 'inventario-movimientos' ? 'bg-white/15 text-white font-bold' : ''
              }`}
            >
              Transferencias
            </button>
            <button
              onClick={() => setCurrentOdooTab('seriales')}
              className={`hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md font-medium transition-all ${
                currentOdooTab === 'seriales' ? 'bg-white/15 text-white font-bold' : ''
              }`}
            >
              Números de Serie
            </button>
            <button
              onClick={() => setCurrentOdooTab('reporte-stock')}
              className={`hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md font-medium transition-all ${
                currentOdooTab === 'reporte-stock' ? 'bg-white/15 text-white font-bold' : ''
              }`}
            >
              Control de Stock
            </button>
            <button
              onClick={() => setCurrentOdooTab('distribuciones')}
              className={`hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1 ${
                currentOdooTab === 'distribuciones' ? 'bg-white/15 text-white font-bold' : ''
              }`}
            >
              Distribuciones
            </button>
          </nav>
        </div>

        {/* Global User status & configuration indicators */}
        <div className="flex items-center gap-3">
          <span className="text-[9.5px] bg-purple-950/40 text-purple-200 font-mono font-medium px-2 py-0.5 rounded-full border border-purple-800/30 select-none hidden sm:inline">
            DB: CC_PROD_CRM
          </span>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[11px] text-purple-100 font-mono">
              Role: <strong className="text-white font-bold">{currentUser}</strong>
            </span>
          </div>
        </div>
      </header>

      {/* Odoo 19 Enterprise Control Panel (Search, Filters, Breadcrumbs, Action triggers) */}
      <div className="bg-[#fcfcfd] border-b border-slate-200/90 py-2.5 px-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 select-none text-xs shrink-0 shadow-2xs">
        
        {/* Left: Dynamic Breadcrumbs and active button controls */}
        <div className="flex flex-col gap-1.5 items-start text-left">
          <div className="flex items-center gap-1 text-[13px] text-slate-500 font-medium">
            <span className="hover:text-[#714B67] cursor-pointer" onClick={() => { setSelectedOdooRequestId(null); setCurrentOdooTab('dashboard'); }}>Inventario</span>
            <span className="text-slate-300 font-light mx-0.5">/</span>
            <span className="font-extrabold text-slate-800 text-sm">
              {currentOdooTab === 'dashboard' && 'Tablero General'}
              {currentOdooTab === 'solicitudes' && 'Solicitudes de Equipos'}
              {currentOdooTab === 'formulario-solicitud' && 'Ficha de Solicitud'}
              {currentOdooTab === 'inventario-movimientos' && 'Transferencias / Entregas'}
              {currentOdooTab === 'seriales' && 'Números de Serie'}
              {currentOdooTab === 'reporte-stock' && 'Control de Stock'}
              {currentOdooTab === 'configuracion-aprobadores' && 'Asignación de Aprobadores'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {currentOdooTab === 'solicitudes' && (
              <button 
                onClick={() => {
                  const newId = `SOL-${Math.floor(1000 + Math.random() * 9000)}`;
                  const newRequest: Solicitud = {
                    id: newId,
                    solicitante: 'Promotor Directo POS',
                    operadora: 'Movistar',
                    producto: 'POS PAX S920',
                    cantidad: 1,
                    formaRetiro: 'Envío Courier',
                    almacenOrigen: 'Almacén Principal Caracas',
                    almacenDestino: 'CCRPOS Despacho',
                    fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
                    ultimaActualizacion: new Date().toISOString().replace('T', ' ').substring(0, 16),
                    creadoComoNuevoDesarrollo: false,
                    estado: 'Pendiente por aprobación',
                    historial: [{
                      fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
                      usuario: 'Administrador ERP',
                      accion: 'Creación de Ficha',
                      detalle: 'Se creó una solicitud directa en borrador desde Odoo Backend CRM.'
                    }],
                    comentario: 'Solicitud administrativa complementaria para fuerza de venta móvil.'
                  };
                  setSolicitudes(prev => [newRequest, ...prev]);
                  setSelectedOdooRequestId(newId);
                  setCurrentOdooTab('formulario-solicitud');
                }}
                className="bg-[#243746] hover:bg-[#1b2b37] text-white font-bold py-1 px-3 rounded text-[11px] border border-slate-300 transition-colors shadow-2xs leading-none"
              >
                Nuevo
              </button>
            )}

            {currentOdooTab === 'formulario-solicitud' && (
              <>
                <button 
                  onClick={() => {
                    setSelectedOdooRequestId(null);
                    setCurrentOdooTab('solicitudes');
                  }}
                  className="bg-[#243746] hover:bg-[#1b2b37] text-white font-bold py-1 px-3 rounded text-[11px] border border-slate-300 transition-colors shadow-2xs leading-none"
                >
                  Guardar
                </button>
                <button 
                  onClick={() => {
                    setSelectedOdooRequestId(null);
                    setCurrentOdooTab('solicitudes');
                  }}
                  className="bg-white hover:bg-slate-50 text-slate-700 font-bold py-1 px-3 rounded text-[11px] border border-slate-300 transition-colors shadow-2xs leading-none"
                >
                  Descartar
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Real Odoo Search & Filter indicators & view modes selector */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Buscar registros..." 
              className="bg-white border border-slate-300/80 px-2 md:px-3 py-1 pl-8 rounded text-xs focus:outline-none focus:border-[#714B67] w-36 md:w-44 font-sans select-all"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1.5" />
          </div>

          <div className="flex items-center gap-1">
            <button className="bg-white hover:bg-slate-50 border border-slate-300 rounded px-2 py-1 text-[11px] font-bold text-slate-700 flex items-center gap-1 font-sans cursor-pointer">
              Filtros
            </button>
            <button className="bg-white hover:bg-slate-50 border border-slate-300 rounded px-2 py-1 text-[11px] font-bold text-slate-700 flex items-center gap-1 font-sans cursor-pointer">
              Agrupar Por
            </button>
            <button className="bg-white hover:bg-slate-50 border border-slate-300 rounded px-2 py-1 text-[11px] font-bold text-slate-700 flex items-center gap-1 font-sans cursor-pointer">
              Favoritos
            </button>
          </div>
          
          {(currentOdooTab === 'solicitudes' || currentOdooTab === 'inventario-movimientos') && (
            <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200">
              <button
                onClick={() => setOdooViewMode('kanban')}
                className={`p-1 rounded cursor-pointer ${odooViewMode === 'kanban' ? 'bg-[#714B67] text-white shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setOdooViewMode('list')}
                className={`p-1 rounded cursor-pointer ${odooViewMode === 'list' ? 'bg-[#714B67] text-white shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Odoo Body Frame */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Dynamic Inner Right ERP Screen */}
        <main className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
          
          {/* Sub-navbar Odoo style */}
          {(currentOdooTab === 'solicitudes' || currentOdooTab === 'formulario-solicitud' || currentOdooTab === 'configuracion-aprobadores') && (
            <div className="bg-[#f8f9fa] border-b border-slate-200 px-4 py-2 flex items-center justify-between shrink-0 text-slate-700 text-xs font-semibold select-none shadow-3xs">
              <div className="flex items-center gap-5">
                <button 
                  onClick={() => setCurrentOdooTab('solicitudes')}
                  className={`hover:text-[#714B67] transition-all pb-1 ${currentOdooTab === 'solicitudes' ? 'text-[#714B67] border-b-2 border-[#714B67] font-bold' : 'text-slate-600'}`}
                >
                  Solicitudes
                </button>

                {/* Configuration Menu Button visible for Admin */}
                {currentUser === 'Administrador' && (
                  <div className="relative group">
                    <button className="flex items-center gap-1 hover:text-[#714B67] text-slate-600 pb-1">
                      <span className="font-bold">Configuración</span>
                      <span className="text-[8px]">▼</span>
                    </button>
                    
                    {/* Dropdown Menu on Click/Hover */}
                    <div className="absolute left-0 mt-1 w-52 bg-white border border-slate-200 rounded-lg shadow-lg hidden group-hover:block z-50 py-1 text-left">
                      <button
                        onClick={() => {
                          setSelectedOdooRequestId(null);
                          setCurrentOdooTab('configuracion-aprobadores');
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-[#714B67] hover:text-white text-slate-700 font-semibold"
                      >
                        Asignación de aprobadores
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="text-[10px] font-mono tracking-wide font-extrabold flex items-center gap-1.5 uppercase">
                {currentUser === 'Administrador' ? (
                  <span className="bg-purple-100 text-[#714B67] border border-purple-200 px-2.5 py-0.5 rounded-md">
                    ★ Administrador de solicitudes
                  </span>
                ) : (
                  <span className="text-slate-400 italic">
                    Configuración restringida para administradores
                  </span>
                )}
              </div>
            </div>
          )}

          {/* CONTENT TABS */}

          {/* ODOO TAB 1: DASHBOARD */}
          {currentOdooTab === 'dashboard' && (
            <div className="p-4 flex flex-col gap-4 animate-fadeIn">
              
              {/* Dashboard Hero Introduction Info */}
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Validación e Inventario Backend - Odoo 19</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                    Este panel simula el módulo maestro de inventario donde Odoo es la base de datos central de productos, series, reglas y stocks mínimos.
                  </p>
                </div>
                <div className="bg-purple-50 p-2.5 rounded-lg border border-purple-100/50 flex flex-col items-end whitespace-nowrap">
                  <span className="text-[10px] text-purple-800 font-extrabold uppercase">Base de Sincronización</span>
                  <span className="text-xs font-mono font-bold text-slate-700">Odoo API v19.0.2</span>
                </div>
              </div>

              {/* ERP Key Indicator cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-xl border-t-4 border-t-amber-550 border border-slate-200 shadow-xs text-left">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight block">Solicitudes Pendientes</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-amber-600 font-mono">{pendingCount}</span>
                    <span className="text-xs font-semibold text-slate-400">Verificables</span>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedOdooRequestId(null);
                      setCurrentOdooTab('solicitudes');
                    }}
                    className="text-[10.5px] font-bold text-blue-600 hover:underline mt-2 block"
                  >
                    Examinar bandeja de solicitudes →
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border-t-4 border-t-green-550 border border-slate-200 shadow-xs text-left">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight block">Solicitudes Aprobadas</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-green-600 font-mono">{approvedCount}</span>
                    <span className="text-xs font-semibold text-slate-400">En preparación / Listo</span>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedOdooRequestId(null);
                      setCurrentOdooTab('solicitudes');
                    }}
                    className="text-[10.5px] font-bold text-blue-600 hover:underline mt-2 block"
                  >
                    Ver solicitudes procesadas →
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border-t-4 border-t-purple-550 border border-slate-200 shadow-xs text-left col-span-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight block">Movimientos de Inventario</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-[#875A7B] font-mono">
                      {solicitudes.filter(s => s.movimientoOdooId).length}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Generados ERP</span>
                  </div>
                  <button 
                    onClick={() => setCurrentOdooTab('inventario-movimientos')}
                    className="text-[10.5px] font-bold text-blue-600 hover:underline mt-2 block"
                  >
                    Ir a Traslados y Despacho →
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border-t-4 border-t-red-550 border border-slate-200 shadow-xs text-left">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight block">Alertas de Stock Almacén</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-red-650 font-mono">{alertCount}</span>
                    <span className="text-xs font-semibold text-red-700 font-bold bg-red-100 rounded-full px-1.5 py-0.2 text-[9px]">Límite mín</span>
                  </div>
                  <button 
                    onClick={() => setCurrentOdooTab('reporte-stock')}
                    className="text-[10.5px] font-bold text-blue-600 hover:underline mt-2 block"
                  >
                    Revisar reglas de stock mínimo →
                  </button>
                </div>
              </div>

              {/* INTEGRATION FLOW MAP VISUALIZER */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs text-left">
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 mb-3">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1">
                    <Database className="w-4 h-4 text-indigo-500" />
                    Flujo de Conectividad en Tiempo Real (App Móvil ⇆ Odoo CRM Backend)
                  </h4>
                  <span className="rounded-full bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.2 text-[9px] uppercase font-bold">Desarrollo nuevo</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1 mb-2">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 flex flex-col gap-1 text-[11px]">
                    <span className="text-[9px] uppercase font-bold text-blue-600">Palo 1: Solicitud Móvil</span>
                    <strong className="text-slate-800 text-xs">Fuerza de Ventas</strong>
                    <p className="text-slate-500">Un promotor crea un pedido simple de POS o SIMs desde su dispositivo.</p>
                  </div>

                  <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100 flex flex-col gap-1 text-[11px]">
                    <span className="text-[9px] uppercase font-bold text-indigo-700">Palo 2: Creación ERP</span>
                    <strong className="text-slate-800 text-xs">Módulo "Solicitudes"</strong>
                    <p className="text-slate-500">Se genera de inmediato un registro borrador en Odoo con trazabilidad automática.</p>
                  </div>

                  <div className="bg-purple-50/50 p-3 rounded-lg border border-purple-150 flex flex-col gap-1 text-[11px]">
                    <span className="text-[9px] uppercase font-bold text-purple-700">Palo 3: Aprobación</span>
                    <strong className="text-slate-800 text-xs">Odoo / App Móvil</strong>
                    <p className="text-slate-500">Al aprobar, Odoo genera una Transferencia Interna en estado "Listo para procesar".</p>
                  </div>

                  <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-150 flex flex-col gap-1 text-[11px]">
                    <span className="text-[9px] uppercase font-bold text-emerald-700">Palo 4: Despacho Lotes</span>
                    <strong className="text-slate-800 text-xs">Inventario Odoo</strong>
                    <p className="text-slate-500">Se escanean los seriales con Barcode en Odoo, cambiando a "Entregado" en la App.</p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ODOO TAB 2: SOLICITUDES DE EQUIPOS LIST/KANBAN (DESARROLLO NUEVO!) */}
          {currentOdooTab === 'solicitudes' && (
            <div className="p-4 flex flex-col gap-4 animate-fadeIn">
              
              {/* breadcrumbs + list selectors */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="text-left">
                  <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                    Modificado: Solicitudes de Equipos
                    <span className="bg-amber-100 text-amber-800 border border-amber-250 font-bold px-1.5 py-0.1 rounded text-[9px] uppercase">Desarrollo nuevo</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">Gestión integrada de solicitudes para despacho de terminales móviles.</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                    <button
                      onClick={() => setOdooViewMode('kanban')}
                      className={`p-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                        odooViewMode === 'kanban' 
                          ? 'bg-purple-950 text-white shadow-xs' 
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" /> <span className="hidden md:inline">Kanban</span>
                    </button>
                    <button
                      onClick={() => setOdooViewMode('list')}
                      className={`p-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1 ${
                        odooViewMode === 'list' 
                          ? 'bg-purple-950 text-white shadow-xs' 
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" /> <span className="hidden md:inline">Lista</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LIST VIEW */}
              {odooViewMode === 'list' ? (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs text-left">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-[#f9f9fb] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                        <tr>
                          <th className="p-3 text-left">Número</th>
                          <th className="p-3 text-left">Solicitante</th>
                          <th className="p-3 text-left">Producto</th>
                          <th className="p-3 text-left">Cantidad</th>
                          <th className="p-3 text-left">Operadora</th>
                          <th className="p-3 text-left">Retiro</th>
                          <th className="p-3 text-left">Estado</th>
                          <th className="p-3 text-left">Asignación Odoo</th>
                          <th className="p-3 text-center">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {solicitudes.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 font-mono font-bold text-blue-600 select-all">{s.id}</td>
                            <td className="p-3 font-semibold text-slate-800">{s.solicitante}</td>
                            <td className="p-3 font-semibold text-slate-700">{s.producto}</td>
                            <td className="p-3 font-mono font-bold text-slate-800">{s.cantidad}</td>
                            <td className="p-3">{s.operadora}</td>
                            <td className="p-3 text-slate-500">{s.formaRetiro}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold inline-block leading-normal ${getStatusOdooStyle(s.estado)}`}>
                                {s.estado}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-purple-750 font-bold">
                              {s.movimientoOdooId ? s.movimientoOdooId : <span className="text-slate-400 italic">No generado</span>}
                            </td>
                            <td className="p-3 text-center whitespace-nowrap">
                              <button
                                onClick={() => {
                                  setSelectedOdooRequestId(s.id);
                                  setCurrentOdooTab('formulario-solicitud');
                                }}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-2.5 py-1 rounded-md text-[10.5px] border border-slate-250 inline-flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" /> Abrir Ficha
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* KANBAN VIEW */
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 select-none text-left">
                  
                  {/* Column 1: Borrador / Pendiente */}
                  <div className="flex flex-col bg-slate-200/50 p-2.5 rounded-xl border border-slate-300/40 min-h-[350px]">
                    <div className="flex justify-between items-center mb-2 px-1">
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Pendientes ({solicitudes.filter(s=>s.estado === 'Pendiente por aprobación').length})</span>
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    </div>

                    <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                      {solicitudes.filter(s => s.estado === 'Pendiente por aprobación').map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setSelectedOdooRequestId(s.id);
                            setCurrentOdooTab('formulario-solicitud');
                          }}
                          className="bg-white p-3 rounded-lg border border-slate-200 hover:border-blue-500 cursor-pointer shadow-xs hover:shadow-sm transition-all"
                        >
                          <span className="font-mono text-[10px] font-bold text-blue-600 block">{s.id}</span>
                          <h4 className="font-bold text-slate-800 text-[11px] truncate mt-0.5">{s.producto}</h4>
                          <div className="flex justify-between items-center text-[10px] mt-1.5 text-slate-500">
                            <span>Prom: <strong>{s.solicitante.split(' ')[0]}</strong></span>
                            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1 py-0.2 rounded">Qty: {s.cantidad}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 2: Aprobada */}
                  <div className="flex flex-col bg-slate-200/50 p-2.5 rounded-xl border border-slate-300/40 min-h-[350px]">
                    <div className="flex justify-between items-center mb-2 px-1">
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Aprobadas ({solicitudes.filter(s=>s.estado === 'Aprobada').length})</span>
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    </div>

                    <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                      {solicitudes.filter(s => s.estado === 'Aprobada').map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setSelectedOdooRequestId(s.id);
                            setCurrentOdooTab('formulario-solicitud');
                          }}
                          className="bg-white p-3 rounded-lg border border-slate-200 hover:border-emerald-500 cursor-pointer shadow-xs hover:shadow-sm transition-all animate-fadeIn"
                        >
                          <span className="font-mono text-[10px] font-bold text-emerald-600 block">{s.id}</span>
                          <h4 className="font-bold text-slate-800 text-[11px] truncate mt-0.5">{s.producto}</h4>
                          <span className="text-[9px] font-mono font-bold text-purple-750 block mt-1">{s.movimientoOdooId}</span>
                          <div className="flex justify-between items-center text-[10px] mt-1.5 text-slate-500">
                            <span>Prom: <strong>{s.solicitante.split(' ')[0]}</strong></span>
                            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1 py-0.2 rounded">Qty: {s.cantidad}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: En preparación */}
                  <div className="flex flex-col bg-slate-200/50 p-2.5 rounded-xl border border-slate-300/40 min-h-[350px]">
                    <div className="flex justify-between items-center mb-2 px-1">
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Preparación ({solicitudes.filter(s=>s.estado === 'En preparación').length})</span>
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    </div>

                    <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                      {solicitudes.filter(s => s.estado === 'En preparación').map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setSelectedOdooRequestId(s.id);
                            setCurrentOdooTab('formulario-solicitud');
                          }}
                          className="bg-white p-3 rounded-lg border border-slate-200 hover:border-blue-500 cursor-pointer shadow-xs hover:shadow-sm transition-all"
                        >
                          <span className="font-mono text-[10px] font-bold text-blue-600 block">{s.id}</span>
                          <h4 className="font-bold text-slate-800 text-[11px] truncate mt-0.5">{s.producto}</h4>
                          <span className="text-[9px] font-mono font-bold text-purple-750 block mt-1">{s.movimientoOdooId}</span>
                          <div className="flex justify-between items-center text-[10px] mt-1.5 text-slate-500">
                            <span>Prom: {s.solicitante.split(' ')[0]}</span>
                            <span className="font-mono font-bold text-blue-600">Qty: {s.cantidad}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 4: Lista para retiro */}
                  <div className="flex flex-col bg-slate-200/50 p-2.5 rounded-xl border border-slate-300/40 min-h-[350px]">
                    <div className="flex justify-between items-center mb-2 px-1">
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Listo Retiro ({solicitudes.filter(s=>s.estado === 'Lista para retiro').length})</span>
                      <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    </div>

                    <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                      {solicitudes.filter(s => s.estado === 'Lista para retiro').map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setSelectedOdooRequestId(s.id);
                            setCurrentOdooTab('formulario-solicitud');
                          }}
                          className="bg-white p-3 rounded-lg border border-slate-200 hover:border-indigo-500 cursor-pointer shadow-xs hover:shadow-sm transition-all"
                        >
                          <span className="font-mono text-[10px] font-bold text-indigo-600 block">{s.id}</span>
                          <h4 className="font-bold text-slate-800 text-[11px] truncate mt-0.5">{s.producto}</h4>
                          <span className="text-[9px] font-mono font-bold text-purple-750 block mt-1">{s.movimientoOdooId}</span>
                          <div className="flex justify-between items-center text-[10px] mt-1.5 text-slate-500">
                            <span>Retiro: Caracas</span>
                            <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-1 py-0.2 rounded">Qty: {s.cantidad}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 5: Entregada */}
                  <div className="flex flex-col bg-slate-200/50 p-2.5 rounded-xl border border-slate-300/40 min-h-[350px]">
                    <div className="flex justify-between items-center mb-2 px-1">
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Entregadas ({solicitudes.filter(s=>s.estado === 'Entregada').length})</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    </div>

                    <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                      {solicitudes.filter(s => s.estado === 'Entregada').map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setSelectedOdooRequestId(s.id);
                            setCurrentOdooTab('formulario-solicitud');
                          }}
                          className="bg-white p-2.5 rounded-lg border border-slate-200 opacity-80 cursor-pointer shadow-inner shadow-slate-50 hover:shadow-sm transition-all"
                        >
                          <span className="font-mono text-[10px] font-bold text-emerald-600 block">{s.id}</span>
                          <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-150 px-1.5 rounded inline-block mt-0.5 font-bold">Done</span>
                          <h4 className="font-bold text-slate-850 text-[10.5px] truncate mt-1">{s.producto}</h4>
                          <span className="text-[9px] font-mono text-purple-750 block">{s.movimientoOdooId}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 6: Rechazada */}
                  <div className="flex flex-col bg-slate-200/50 p-2.5 rounded-xl border border-slate-300/40 min-h-[350px]">
                    <div className="flex justify-between items-center mb-2 px-1">
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">Rechazadas ({solicitudes.filter(s=>s.estado === 'Rechazada').length})</span>
                      <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    </div>

                    <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                      {solicitudes.filter(s => s.estado === 'Rechazada').map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setSelectedOdooRequestId(s.id);
                            setCurrentOdooTab('formulario-solicitud');
                          }}
                          className="bg-white p-3 rounded-lg border border-slate-200 hover:border-red-500 cursor-pointer shadow-xs hover:shadow-sm transition-all"
                        >
                          <span className="font-mono text-[10px] font-bold text-red-600 block">{s.id}</span>
                          <h4 className="font-bold text-slate-800 text-[11px] truncate mt-0.5">{s.producto}</h4>
                          <p className="text-[9.5px] text-red-700 italic truncate mt-1">"{s.motivoRechazo}"</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* ODOO TAB 3: FORMULARIO DE FICHA DE SOLICITUD (MODAL/EDITOR MAESTRO ERP) */}
          {currentOdooTab === 'formulario-solicitud' && (() => {
            const f = solicitudes.find(x => x.id === selectedOdooRequestId);
            if (!f) return <div className="p-4 text-left">Selecciona una solicitud desde el módulo "Solicitudes de Equipos" para examinar.</div>;

            return (
              <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left">
                
                {/* Back button and breadcrumb */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setSelectedOdooRequestId(null);
                      setCurrentOdooTab('solicitudes');
                    }}
                    className="p-1 hover:bg-slate-200 rounded-full transition-colors text-slate-700"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-slate-400 font-mono text-xs">Atrás a solicitudes / Ficha actual</span>
                </div>

                {/* Form header with state and button rules mapping */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center p-4 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50/50 border border-indigo-200 flex items-center justify-center font-extrabold text-indigo-700 font-mono">
                      SOL
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-extrabold text-slate-900 text-sm font-mono select-all">{f.id}</h3>
                        <span className="bg-amber-100 text-amber-800 border border-amber-250 text-[8.5px] font-extrabold px-1 py-0.1 rounded uppercase">Desarrollo nuevo</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Última actualización informática: {f.ultimaActualizacion}</p>
                    </div>
                  </div>

                  {/* Status header representation state odoo (statusbar) */}
                  <div className="flex flex-wrap items-center bg-slate-100/80 p-0.5 rounded border border-slate-200 text-[10px] font-bold uppercase select-none">
                    {(['Pendiente por aprobación', 'Aprobada', 'Rechazada', 'En preparación', 'Lista para retiro', 'Entregada'] as RequestStatus[]).map((st, idx) => {
                      const isCurrent = f.estado === st;
                      return (
                        <div key={st} className="flex items-center">
                          {idx > 0 && <span className="text-slate-350 px-1 font-extralight text-xs">➔</span>}
                          <span className={`px-2 py-0.5 rounded transition-all ${
                            isCurrent 
                              ? 'bg-[#714B67] text-white font-extrabold shadow-3xs' 
                              : 'text-slate-400 font-medium'
                          }`}>
                            {st === 'Pendiente por aprobación' ? 'Pendiente' : st.split(' ')[0]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Form action buttons bar */}
                <div className="flex flex-wrap items-center gap-2 bg-white px-4 py-2 border border-slate-200 rounded-lg shadow-3xs">
                  <button 
                    onClick={() => {
                      setSelectedOdooRequestId(null);
                      setCurrentOdooTab('solicitudes');
                    }}
                    className="bg-[#243746] hover:bg-[#1a2d3c] text-white font-bold py-1.5 px-3 rounded text-[11px] border border-slate-300 transition-colors shadow-2xs cursor-pointer"
                  >
                    Guardar
                  </button>

                  <button 
                    onClick={() => {
                      setSelectedOdooRequestId(null);
                      setCurrentOdooTab('solicitudes');
                    }}
                    className="bg-white hover:bg-slate-50 text-slate-700 font-bold py-1.5 px-3 rounded text-[11px] border border-slate-300 transition-colors shadow-2xs cursor-pointer"
                  >
                    Descartar
                  </button>

                  <div className="w-[1px] h-5 bg-slate-200 mx-1"></div>

                  {f.estado === 'Pendiente por aprobación' && (
                    <>
                      <button
                        onClick={() => handleApprove(f.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" /> Aprobar
                      </button>

                      <button
                        onClick={() => setShowRejectionForm(!showRejectionForm)}
                        className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold py-1.5 px-3 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Rechazar
                      </button>
                    </>
                  )}

                  {f.estado !== 'Cancelada' && f.estado !== 'Entregada' && (
                    (() => {
                      const canCancel = (currentUser === 'Solicitante' && 
                                         ['Pendiente por aprobación', 'Sin aprobador asignado', 'Borrador'].includes(f.estado)) ||
                                        currentUser === 'SuperAprobador' || 
                                        currentUser === 'Administrador';

                      if (!canCancel) return null;

                      return (
                        <button
                          onClick={() => {
                            if (onCancelRequest) {
                              onCancelRequest(f.id);
                            }
                          }}
                          className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold py-1.5 px-3 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Cancelar Solicitud
                        </button>
                      );
                    })()
                  )}

                  {f.estado === 'Aprobada' && (
                    <button
                      onClick={() => advanceLogisticsState(f.id, 'En preparación')}
                      className="bg-[#714B67] hover:bg-purple-900 text-white font-bold py-1.5 px-3.5 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                    >
                      <Play className="w-3.5 h-3.5" /> Generar Transferencia
                    </button>
                  )}

                  {f.estado === 'En preparación' && (
                    <>
                      <button
                        onClick={() => {
                          const allApprovedSerials: string[] = [];
                          const localEquipos = f.equipos || [];
                          const localSims = f.sims || [];

                          localEquipos.forEach(eq => {
                            if (eq.cantidadAprobada > 0) {
                              const eqSerials = seriales
                                .filter(ser => ser.producto === eq.producto && ser.estado === 'Disponible' && !allApprovedSerials.includes(ser.numeroSerie))
                                .slice(0, eq.cantidadAprobada)
                                .map(ser => ser.numeroSerie);
                              allApprovedSerials.push(...eqSerials);
                            }
                          });

                          localSims.forEach(sim => {
                            if (sim.cantidadAprobada > 0) {
                              const simProduct = `SIM Card ${sim.operadora}`;
                              const simSerials = seriales
                                .filter(ser => ser.producto === simProduct && ser.estado === 'Disponible' && !allApprovedSerials.includes(ser.numeroSerie))
                                .slice(0, sim.cantidadAprobada)
                                .map(ser => ser.numeroSerie);
                              allApprovedSerials.push(...simSerials);
                            }
                          });

                          setSolicitudes(prev => prev.map(s => {
                            if (s.id === f.id) {
                              const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
                              return {
                                ...s,
                                serialesAsignados: allApprovedSerials,
                                ultimaActualizacion: timestamp,
                                historial: [
                                  ...s.historial,
                                  {
                                    fecha: timestamp,
                                    usuario: 'Laura Torres (Inventario)',
                                    accion: 'Seriales asignados',
                                    detalle: `Seriales físicamente reservados y asignados en Odoo: ${allApprovedSerials.join(', ')}`
                                  }
                                ]
                              };
                            }
                            return s;
                          }));
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                      >
                        <Barcode className="w-3.5 h-3.5" /> Asignar Seriales
                      </button>

                      <button
                        onClick={() => advanceLogisticsState(f.id, 'Lista para retiro')}
                        className="bg-[#FF8200] hover:bg-[#E66F00] text-white font-bold py-1.5 px-3.5 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                      >
                        <Check className="w-3.5 h-3.5" /> Marcar Lista para Retiro
                      </button>
                    </>
                  )}

                  {f.estado === 'Lista para retiro' && (
                    <button
                      onClick={() => advanceLogisticsState(f.id, 'Entregada')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Validar y Entregar (Marcar Entregada)
                    </button>
                  )}

                  {f.movimientoOdooId && (
                    <button
                      onClick={() => {
                        setSelectedOdooMoveId(f.movimientoOdooId);
                        setCurrentOdooTab('inventario-movimientos');
                      }}
                      className="text-[#714B67] bg-purple-50 hover:bg-purple-100 border border-purple-200 font-bold py-1.5 px-3 rounded text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Ver Transferencia
                    </button>
                  )}
                </div>

                {/* Optional Rejection entry form drawer */}
                {showRejectionForm && (
                  <div className="bg-red-50 border border-red-250 p-4 rounded-xl flex flex-col gap-3 animate-slideIn">
                    <span className="font-extrabold text-red-900 text-xs uppercase flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" /> Motivo de Rechazo Requerido en Odoo 19
                    </span>
                    <textarea
                      value={manualRejectReason}
                      onChange={(e) => setManualRejectReason(e.target.value)}
                      placeholder="Indica el motivo obligatorio del rechazo del registro..."
                      className="w-full text-xs p-2.5 border border-red-200 rounded-lg bg-white"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRejectClick(f.id)}
                        disabled={!manualRejectReason.trim()}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs disabled:opacity-40"
                      >
                        Confirmar Rechazo
                      </button>
                      <button
                        onClick={() => {
                          setManualRejectReason('');
                          setShowRejectionForm(false);
                        }}
                        className="bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded-lg text-xs"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                {/* Main Odoo Sheet layout document styling */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col text-slate-800">
                  
                  {/* Odoo Style Document Tabs */}
                  <div className="flex border-b border-slate-200 bg-slate-50/50 px-4 text-xs font-semibold select-none">
                    <button
                      onClick={() => setFormActiveTab('operaciones')}
                      className={`py-3 px-4 border-b-2 -mb-[1px] transition-colors cursor-pointer ${
                        formActiveTab === 'operaciones' 
                          ? 'border-[#714B67] text-[#714B67] font-extrabold' 
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Operaciones
                    </button>
                    <button
                      onClick={() => setFormActiveTab('adicional')}
                      className={`py-3 px-4 border-b-2 -mb-[1px] transition-colors cursor-pointer ${
                        formActiveTab === 'adicional' 
                          ? 'border-[#714B67] text-[#714B67] font-extrabold' 
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Información adicional
                    </button>
                    <button
                      onClick={() => setFormActiveTab('notas')}
                      className={`py-3 px-4 border-b-2 -mb-[1px] transition-colors cursor-pointer ${
                        formActiveTab === 'notas' 
                          ? 'border-[#714B67] text-[#714B67] font-extrabold' 
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Notas
                    </button>
                    <button
                      onClick={() => setFormActiveTab('historial')}
                      className={`py-3 px-4 border-b-2 -mb-[1px] transition-colors cursor-pointer ${
                        formActiveTab === 'historial' 
                          ? 'border-[#714B67] text-[#714B67] font-extrabold' 
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Historial
                    </button>
                  </div>

                  <div className="p-6">
                    {formActiveTab === 'operaciones' && (() => {
                      const localEquipos = f.equipos && f.equipos.length > 0
                        ? f.equipos
                        : [{ producto: f.producto, cantidadSolicitada: f.cantidad, cantidadAprobada: f.cantidad }];
                      const localSims = f.sims || [];

                      return (
                        <div className="flex flex-col gap-5 text-xs animate-fadeIn text-left">
                          
                          {/* EQUIPOS TABLE */}
                          <div>
                            <h4 className="text-[#714B67] font-bold text-[11.5px] uppercase mb-2.5 border-b border-purple-100 pb-1 flex items-center justify-between font-mono">
                              <span>Pestaña: Equipos solicitados</span>
                              <span className="text-[10px] bg-purple-50 text-purple-700 font-normal px-2 py-0.5 rounded-full border border-purple-150">CCRPOS Móvil API</span>
                            </h4>
                            <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-3xs">
                              <table className="w-full text-left text-xs text-slate-700">
                                <thead className="bg-[#f8f9fa] text-slate-500 font-bold uppercase text-[9px] border-b border-slate-200">
                                  <tr>
                                    <th className="p-2.5">Producto / Modelo</th>
                                    <th className="p-2.5 text-center">Cantidad Solicitada</th>
                                    <th className="p-2.5 text-center">Cantidad Aprobada</th>
                                    <th className="p-2.5 text-center">Diferencia</th>
                                    <th className="p-2.5">Estado de Línea</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-150 bg-white">
                                  {localEquipos.map((eq, idx) => {
                                    const diff = eq.cantidadSolicitada - eq.cantidadAprobada;
                                    const lineStatus = eq.cantidadAprobada === 0 
                                      ? 'Cancelada' 
                                      : diff > 0 
                                        ? 'Ajustada' 
                                        : 'Aprobada';
                                    return (
                                      <tr key={idx} className="hover:bg-slate-50/45 transition">
                                        <td className="p-2.5 font-bold text-slate-900 font-sans">{eq.producto}</td>
                                        <td className="p-2.5 text-center font-mono font-bold text-slate-550">{eq.cantidadSolicitada}</td>
                                        <td className="p-2.5 text-center">
                                          {f.estado === 'Pendiente por aprobación' ? (
                                            <div className="flex items-center justify-center gap-1">
                                              <button
                                                type="button"
                                                onClick={() => handleUpdateLineQuantity(f.id, 'equipo', idx, eq.cantidadAprobada - 1)}
                                                className="w-5 h-5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 font-bold rounded flex items-center justify-center text-xs text-slate-700 transition select-none cursor-pointer"
                                              >
                                                -
                                              </button>
                                              <input
                                                type="number"
                                                min="0"
                                                value={eq.cantidadAprobada}
                                                onChange={(e) => handleUpdateLineQuantity(f.id, 'equipo', idx, parseInt(e.target.value) || 0)}
                                                className="w-12 h-5.5 border border-slate-250 text-center rounded font-mono text-xs bg-white text-slate-800 focus:outline-none focus:border-purple-600"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => handleUpdateLineQuantity(f.id, 'equipo', idx, eq.cantidadAprobada + 1)}
                                                className="w-5 h-5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 font-bold rounded flex items-center justify-center text-xs text-slate-700 transition select-none cursor-pointer"
                                              >
                                                +
                                              </button>
                                            </div>
                                          ) : (
                                            <strong className="text-[#714B67] font-mono font-black text-sm">{eq.cantidadAprobada}</strong>
                                          )}
                                        </td>
                                        <td className="p-2.5 text-center font-mono font-bold">
                                          {diff > 0 ? (
                                            <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 text-[10px]">- {diff}</span>
                                          ) : (
                                            <span className="text-slate-400 font-normal text-[10px]">Sin cambios</span>
                                          )}
                                        </td>
                                        <td className="p-2.5">
                                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold border uppercase ${
                                            lineStatus === 'Cancelada' 
                                              ? 'bg-red-50 text-red-700 border-red-250' 
                                              : lineStatus === 'Ajustada' 
                                                ? 'bg-amber-50 text-amber-700 border-amber-250' 
                                                : 'bg-emerald-50 text-emerald-700 border-emerald-250'
                                          }`}>
                                            {lineStatus}
                                          </span>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* SIM CARDS TABLE */}
                          <div>
                            <h4 className="text-[#714B67] font-bold text-[11.5px] uppercase mb-2.5 border-b border-purple-100 pb-1 flex items-center justify-between font-mono">
                              <span>Pestaña: SIM Card solicitadas</span>
                              <span className="text-[10px] bg-purple-50 text-purple-700 font-normal px-2 py-0.5 rounded-full border border-purple-150">Líneas Móviles</span>
                            </h4>
                            {localSims.length > 0 ? (
                              <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-3xs">
                                <table className="w-full text-left text-xs text-slate-700">
                                  <thead className="bg-[#f8f9fa] text-slate-500 font-bold uppercase text-[9px] border-b border-slate-200">
                                    <tr>
                                      <th className="p-2.5">Operadora / Producto SIM</th>
                                      <th className="p-2.5 text-center">Cantidad Solicitada</th>
                                      <th className="p-2.5 text-center">Cantidad Aprobada</th>
                                      <th className="p-2.5 text-center">Diferencia</th>
                                      <th className="p-2.5">Estado de Línea</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-150 bg-white">
                                    {localSims.map((sim, idx) => {
                                      const diff = sim.cantidadSolicitada - sim.cantidadAprobada;
                                      const lineStatus = sim.cantidadAprobada === 0 
                                        ? 'Cancelada' 
                                        : diff > 0 
                                          ? 'Ajustada' 
                                          : 'Aprobada';
                                      return (
                                        <tr key={idx} className="hover:bg-slate-50/45 transition">
                                          <td className="p-2.5 font-bold text-slate-900 font-sans">SIM Card {sim.operadora}</td>
                                          <td className="p-2.5 text-center font-mono font-bold text-slate-550">{sim.cantidadSolicitada}</td>
                                          <td className="p-2.5 text-center">
                                            {f.estado === 'Pendiente por aprobación' ? (
                                              <div className="flex items-center justify-center gap-1">
                                                <button
                                                  type="button"
                                                  onClick={() => handleUpdateLineQuantity(f.id, 'sim', idx, sim.cantidadAprobada - 1)}
                                                  className="w-5 h-5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 font-bold rounded flex items-center justify-center text-xs text-slate-700 transition select-none cursor-pointer"
                                                >
                                                  -
                                                </button>
                                                <input
                                                  type="number"
                                                  min="0"
                                                  value={sim.cantidadAprobada}
                                                  onChange={(e) => handleUpdateLineQuantity(f.id, 'sim', idx, parseInt(e.target.value) || 0)}
                                                  className="w-12 h-5.5 border border-slate-250 text-center rounded font-mono text-xs bg-white text-slate-800 focus:outline-none focus:border-purple-600"
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() => handleUpdateLineQuantity(f.id, 'sim', idx, sim.cantidadAprobada + 1)}
                                                  className="w-5 h-5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 font-bold rounded flex items-center justify-center text-xs text-slate-700 transition select-none cursor-pointer"
                                                >
                                                  +
                                                </button>
                                              </div>
                                            ) : (
                                              <strong className="text-[#714B67] font-mono font-black text-sm">{sim.cantidadAprobada}</strong>
                                            )}
                                          </td>
                                          <td className="p-2.5 text-center font-mono font-bold">
                                            {diff > 0 ? (
                                              <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 text-[10px]">- {diff}</span>
                                            ) : (
                                              <span className="text-slate-400 font-normal text-[10px]">Sin cambios</span>
                                            )}
                                          </td>
                                          <td className="p-2.5">
                                            <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold border uppercase ${
                                              lineStatus === 'Cancelada' 
                                                ? 'bg-red-50 text-red-700 border-red-250' 
                                                : lineStatus === 'Ajustada' 
                                                  ? 'bg-amber-50 text-amber-700 border-amber-250' 
                                                  : 'bg-emerald-50 text-emerald-700 border-emerald-250'
                                            }`}>
                                              {lineStatus}
                                            </span>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-center text-slate-400 italic">
                                No se asociaron líneas SIM Card a esta solicitud.
                              </div>
                            )}
                          </div>

                          {/* LOGISTICS CRITERIA */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pt-4 border-t border-slate-150 text-xs">
                            <div>
                              <span className="text-slate-400 font-bold block mb-1 flex items-center gap-1 uppercase text-[9px]">Almacén Origen <Building className="w-3.5 h-3.5 text-slate-400" /></span>
                              <strong className="text-slate-900 font-medium">{f.almacenOrigen}</strong>
                            </div>
                            <div>
                              <span className="text-slate-400 font-bold block mb-1 flex items-center gap-1 uppercase text-[9px]">Almacén Destino <Truck className="w-3.5 h-3.5 text-slate-400" /></span>
                              <strong className="text-slate-900 font-medium">{f.almacenDestino}</strong>
                            </div>

                            <div className="border-t border-slate-100 pt-2.5">
                              <span className="text-slate-400 font-bold block mb-1 uppercase text-[9px]">Forma de Retiro / Despacho</span>
                              <strong className="text-slate-900 bg-slate-50 border border-slate-200 px-2 py-1 rounded inline-block mt-0.5">{f.formaRetiro}</strong>
                            </div>
                            <div className="border-t border-slate-100 pt-2.5">
                              {f.direccionEnvio ? (
                                <div>
                                  <span className="text-red-700 font-extrabold block mb-1 uppercase text-[9px]">Dirección de Envío</span>
                                  <p className="text-slate-900 font-semibold italic bg-red-50/10 p-2 border border-red-150 rounded">{f.direccionEnvio}</p>
                                </div>
                              ) : f.puntoRetiro ? (
                                <div>
                                  <span className="text-slate-400 font-bold block mb-1 uppercase text-[9px]">Punto de Retiro</span>
                                  <strong className="text-slate-900 bg-slate-50 border border-slate-250 px-2.5 py-1 rounded inline-block mt-0.5">{f.puntoRetiro}</strong>
                                </div>
                              ) : (
                                <div>
                                  <span className="text-slate-400 font-bold block mb-1 uppercase text-[9px]">Logística de Recepción</span>
                                  <strong className="text-slate-500 italic">No se indicaron complementos de entrega</strong>
                                </div>
                              )}
                            </div>
                          </div>

                        </div>
                      );
                    })()}

                    {formActiveTab === 'adicional' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-xs animate-fadeIn">
                        <div>
                          <span className="text-slate-400 font-semibold block mb-1">Solicitante Promotor</span>
                          <strong className="text-slate-900 text-sm font-semibold">{f.solicitante}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold block mb-1">Fecha de la Solicitud</span>
                          <strong className="text-slate-900 font-mono">{f.fecha}</strong>
                        </div>

                        <div className="border-t border-slate-100 pt-3">
                          <span className="text-slate-400 font-semibold block mb-1">Canal de Creación</span>
                          <strong className="text-slate-800">Aplicativo móvil CCRPOS (Sincronizado)</strong>
                        </div>
                        <div className="border-t border-slate-100 pt-3">
                          <span className="text-slate-400 font-semibold block mb-1">Referencia Informática</span>
                          <strong className="text-[#714B67] font-mono">{f.id}</strong>
                        </div>
                      </div>
                    )}

                    {formActiveTab === 'notas' && (
                      <div className="flex flex-col gap-3 text-xs animate-fadeIn text-left">
                        <div>
                          <span className="text-slate-400 font-semibold block mb-1">Comentarios del solicitante</span>
                          {f.comentario ? (
                            <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg text-xs italic text-slate-600">
                              "{f.comentario}"
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">No hay comentarios adicionales del solicitante móvil.</span>
                          )}
                        </div>

                        {f.estado === 'Rechazada' && f.motivoRechazo && (
                          <div className="border-t border-red-100 pt-3">
                            <span className="text-red-700 font-semibold block mb-1">Motivo del Rechazo Comercial</span>
                            <div className="p-3 bg-red-50 border border-red-150 rounded-lg text-xs text-red-950 font-medium">
                              "{f.motivoRechazo}"
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {formActiveTab === 'historial' && (
                      <div className="flex flex-col gap-4 text-xs animate-fadeIn">
                        <span className="text-slate-400 font-semibold block">Trazabilidad del Documento en Odoo</span>
                        <div className="flex flex-col gap-3">
                          {f.historial.map((ev, i) => (
                            <div key={i} className="flex gap-2.5 items-start text-left border-b border-slate-50 pb-2">
                              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-[10px] uppercase">
                                {ev.usuario.substring(0, 2)}
                              </div>
                              <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-800">{ev.usuario}</span>
                                  <span className="text-[10px] text-slate-400 font-mono">{ev.fecha}</span>
                                </div>
                                <span className="font-bold text-[#714B67] text-[10px] mt-0.5">{ev.accion}</span>
                                <p className="text-slate-500 text-[11px] mt-0.5">{ev.detalle}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* CHATTER TRAZABILIDAD ODOO CHAT (HISTORIAL) */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs flex flex-col text-xs text-slate-700">
                  <div className="bg-[#f9f9fb] px-4 py-2.5 border-b border-slate-200/80 flex justify-between items-center select-none">
                    <span className="font-extrabold text-slate-800 tracking-tight uppercase text-[10.5px]">
                      Chatter de Trazabilidad & Auditoría Odoo
                    </span>
                    <span className="text-[10px] bg-purple-900 text-purple-100 font-bold px-1.5 rounded uppercase border border-purple-800 shrink-0">
                      Nativo
                    </span>
                  </div>

                  <div className="p-4 flex flex-col gap-3">
                    {f.historial.map((ev, i) => (
                      <div key={i} className="flex gap-2.5 items-start">
                        <div className="w-7 h-7 rounded-full bg-slate-200 border border-slate-350/55 flex items-center justify-center font-bold text-slate-600 text-[10px] shrink-0 uppercase select-none shadow-inner">
                          {ev.usuario.substring(0, 2)}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">{ev.usuario}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{ev.fecha}</span>
                          </div>
                          <span className="text-[10.5px] font-bold text-purple-750">{ev.accion}</span>
                          <p className="text-slate-600 mt-0.5 leading-relaxed">{ev.detalle}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            );
          })()}

          {/* ODOO TAB 4: HISTORICO DE MOVIMIENTOS GENERADOS NATIVOS */}
          {currentOdooTab === 'inventario-movimientos' && (() => {
            // Pick available movements or simulated ones
            const withMoves = solicitudes.filter(s => s.movimientoOdooId);
            const selectedMoveRecord = withMoves.find(m => m.movimientoOdooId === selectedOdooMoveId) || withMoves[0];

            return (
              <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left text-xs">
                
                <div className="bg-white p-3.5 rounded-xl border border-slate-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      Inventario Odoo: Transferencias e Internas
                      <span className="bg-purple-900 text-purple-100 border border-purple-800 font-bold px-1.5 py-0.1 rounded text-[9px] uppercase">Odoo nativo</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">Documento base para transferencia física de seriales y despachadores logísticos.</p>
                  </div>
                </div>

                {withMoves.length === 0 ? (
                  <div className="bg-white p-8 text-center rounded-xl border border-slate-150">
                    <Boxes className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500">No se han generado movimientos de inventario en Odoo.</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-[350px] mx-auto">
                      Las transferencias de inventario se disparan automáticamente en Odoo una vez que un Aprobador autoriza una solicitud desde la aplicación.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    
                    {/* Left Move items list */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block px-1">Histórico de Movimientos ERP</span>
                      {withMoves.map(m => (
                        <div
                          key={m.id}
                          onClick={() => setSelectedOdooMoveId(m.movimientoOdooId || null)}
                          className={`p-3 rounded-lg border cursor-pointer text-left transition-all relative overflow-hidden flex flex-col gap-1 bg-white ${
                            selectedMoveRecord?.movimientoOdooId === m.movimientoOdooId 
                              ? 'border-purple-650 bg-purple-50/15 ring-1 ring-purple-600' 
                              : 'border-slate-200 hover:bg-slate-100/50'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-bold text-[#875A7B] text-xs">{m.movimientoOdooId}</span>
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold border border-emerald-250 px-1.5 rounded">{m.movimientoEstado || 'Hecho'}</span>
                          </div>
                          <p className="font-semibold text-slate-800 truncate mt-0.5">{m.producto}</p>
                          <p className="text-[10px] text-slate-500">Origen: {m.almacenOrigen.split(' ')[1]} {"→"} {m.almacenDestino.split(' ')[1]}</p>
                        </div>
                      ))}
                    </div>

                    {/* Right Move item detail display picking document Odoo */}
                    {selectedMoveRecord && (
                      <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-220 flex flex-col gap-4 text-slate-850">
                        <div className="flex justify-between items-start pb-3 border-b border-slate-100 shadow-slate-50">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-[#875A7B] tracking-wider block">Documento de Transferencia Externa</span>
                            <h4 className="font-extrabold text-slate-900 text-sm font-mono mt-0.5">{selectedMoveRecord.movimientoOdooId}</h4>
                          </div>
                          <span className="bg-slate-100 text-slate-800 border border-slate-250 font-bold py-1 px-2.5 rounded text-[10px] uppercase font-mono">
                            Referencia: {selectedMoveRecord.id}
                          </span>
                        </div>

                        {/* General move criteria */}
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-slate-400 block mb-0.5">Ubicación de Origen</span>
                            <strong className="text-slate-850">{selectedMoveRecord.almacenOrigen}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5">Ubicación de Destino</span>
                            <strong className="text-slate-850">{selectedMoveRecord.almacenDestino}</strong>
                          </div>
                          
                          <div className="border-t border-slate-100 pt-2.5">
                            <span className="text-slate-400 block mb-0.5">Responsable Operación</span>
                            <strong className="text-slate-800">Laura Torres (Inventario)</strong>
                          </div>
                          <div className="border-t border-slate-100 pt-2.5">
                            <span className="text-slate-400 block mb-0.5">Fecha Operada</span>
                            <strong className="text-slate-800 font-mono">{selectedMoveRecord.ultimaActualizacion}</strong>
                          </div>
                        </div>

                        {/* Products list items on table native */}
                        <div className="border border-slate-200 rounded-lg overflow-hidden mt-2">
                          <table className="w-full text-[11px] text-left">
                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[9.5px]">
                              <tr>
                                <th className="p-2.5">Producto</th>
                                <th className="p-2.5 text-center">Demanda</th>
                                <th className="p-2.5 text-center">Hecho ERP</th>
                                <th className="p-2.5">Números Seriales Asignados (Odoo Nativo)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              <tr>
                                <td className="p-2.5 font-semibold text-slate-800">{selectedMoveRecord.producto}</td>
                                <td className="p-2.5 text-center font-bold font-mono text-slate-500">{selectedMoveRecord.cantidad}</td>
                                <td className="p-2.5 text-center font-bold font-mono text-emerald-800 bg-emerald-50/50">{selectedMoveRecord.cantidad}</td>
                                <td className="p-2.5">
                                  {selectedMoveRecord.serialesAsignados && selectedMoveRecord.serialesAsignados.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {selectedMoveRecord.serialesAsignados.map(s => (
                                        <span key={s} className="bg-indigo-50 border border-indigo-150 text-indigo-800 font-mono px-1.5 py-0.2 rounded text-[10px]">
                                          {s}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="flex flex-wrap gap-1">
                                      {/* Assigned automatically from stock seriales or pick based on index */}
                                      {seriales
                                        .filter(s => s.producto === selectedMoveRecord.producto && s.estado === 'Reservado')
                                        .slice(0, selectedMoveRecord.cantidad)
                                        .map(s => s.numeroSerie)
                                        .map(ser => (
                                          <span key={ser} className="bg-purple-50 border border-purple-150 text-[#875A7B] font-mono px-1.5 py-0.2 rounded text-[10px]">
                                            {ser}
                                          </span>
                                        ))}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {/* Trazabiliti tracker indicator */}
                        <div className="bg-purple-50 text-[11px] text-purple-900 border border-purple-200/50 p-3 rounded-lg flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-extrabold block">Trazabilidad de Serializado</span>
                            Los códigos de barra e individuales de equipos están integrados en Odoo Enterprise. Esto reduce el error de despacho del operador de logística significativamente.
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })()}

          {/* ODOO TAB 5: VISTA DE SERIALES / LOTES E INTERACCION DE BARCODE */}
          {currentOdooTab === 'seriales' && (
            <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left text-xs">
              
              {/* Header bar and info seriales */}
              <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-extrabold text-sm text-[#875A7B] flex items-center gap-1.5">
                    Odoo Nativo: Gestión de Seriales / Lotes
                    <span className="bg-purple-950 text-purple-100 border border-purple-800 font-bold px-1.5 py-0.1 rounded text-[9px] uppercase">Nativo</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">Inventario maestro trazado individualmente. POS y Sim Cards poseen seriales únicos para auditorías.</p>
                </div>
              </div>

              {/* BARCODE ODOO SCANNER SIMULATOR (MODULO BARCODE INTEGRADO) */}
              <div className="bg-white p-4 rounded-xl border border-indigo-200 shadow-sm">
                <div className="flex justify-between items-center pb-2 border-b border-indigo-100 mb-3 select-none">
                  <span className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 uppercase font-mono">
                    <Barcode className="w-5 h-5 text-indigo-600" />
                    Simulador Interno de Escáner Mávil (Odoo Barcode)
                  </span>
                  <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded-md font-bold text-[8.5px] uppercase">
                    Mapeo visual / Opcional
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">1. Seleccionar Almacén de Entrada</label>
                    <select
                      value={selectedBarcodeWarehouse}
                      onChange={e => setSelectedBarcodeWarehouse(e.target.value)}
                      className="w-full border border-slate-200 bg-slate-50 p-2.5 rounded-lg font-medium"
                    >
                      {ALMACENES.map(a => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">2. Ingresar Serial Manual (U opcional automático)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ej: VX01-000123"
                        value={scannedSerialInput}
                        onChange={e => setScannedSerialInput(e.target.value)}
                        className="flex-1 border border-slate-200 bg-slate-50 p-2 rounded-lg font-mono text-xs uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={simulateBarcodeScan}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2"
                    >
                      <Barcode className="w-4 h-4" /> Ejecutar Escaneo
                    </button>
                  </div>
                </div>

                {/* Log display feedback output scanner */}
                {barcodeScanLog && (
                  <div className={`mt-3 p-3 rounded-lg text-xs leading-relaxed border font-mono ${
                    barcodeScanLog.startsWith('Error') 
                      ? 'bg-rose-50 border-rose-200 text-rose-800' 
                      : 'bg-emerald-50 border-emerald-150 text-emerald-850'
                  }`}>
                    {barcodeScanLog}
                  </div>
                )}
              </div>

              {/* Table list of master serial numbers */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#f9f9fb] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                    <tr>
                      <th className="p-3">Producto</th>
                      <th className="p-3">Número de Serie único</th>
                      <th className="p-3">Almacén Actual</th>
                      <th className="p-3">Estado del Serial en Odoo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {seriales.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold text-slate-800">{s.producto}</td>
                        <td className="p-3 font-mono font-bold select-all">{s.numeroSerie}</td>
                        <td className="p-3 text-slate-650">{s.almacenActual}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold font-mono border ${
                            s.estado === 'Disponible' 
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-250' 
                              : s.estado === 'Reservado'
                                ? 'bg-amber-100 text-amber-900 border border-amber-250' 
                                : 'bg-slate-100 text-slate-600 border border-slate-300'
                          }`}>
                            {s.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* ODOO TAB 6: VISTA DE REPORTE DE STOCK Y PARAMETRIZACION DE ALERTAS */}
          {currentOdooTab === 'reporte-stock' && (
            <div className="p-4 flex flex-col gap-4 animate-fadeIn text-left text-xs">
              
              {/* Header description block */}
              <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-extrabold text-sm text-[#875A7B] flex items-center gap-1.5">
                    Odoo Nativo: Reporte de Stock por Almacén y Reglas de Abastecimiento
                    <span className="bg-purple-950 text-purple-100 border border-purple-800 font-bold px-1.5 py-0.1 rounded text-[9px] uppercase">Nativo</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">Manejo centralizado de existencias máximas y mínimas. Alertas configurables por ubicación.</p>
                </div>
              </div>

              {/* Informative alert explaining parameters limits rule */}
              <div className="bg-purple-50 text-purple-950 border border-purple-100 p-3.5 rounded-xl leading-normal text-xs flex items-start gap-2.5 shadow-xs">
                <AlertTriangle className="w-5 h-5 text-purple-800 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-slate-900 block mb-0.5">Alerta Parametrizables de Mínimos y Máximos (Modificado en Odoo)</span>
                  En esta pantalla puedes hacer doble clic en el botón **"Configurar Reglas"** de cualquier producto para ajustar sus valores mínimos y máximos. Odoo disparará alertas en tiempo real en los tableros generales si los valores disponibles disminuyen.
                </div>
              </div>

              {/* Inventario List Table representation */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#f9f9fb] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                      <tr>
                        <th className="p-3">ID Stock</th>
                        <th className="p-3">Producto</th>
                        <th className="p-3">Ubicación / Almacén</th>
                        <th className="p-3 text-center">Disponible</th>
                        <th className="p-3 text-center">Reservado</th>
                        <th className="p-3 text-center">Mínimo (Regla)</th>
                        <th className="p-3 text-center">Máximo (Regla)</th>
                        <th className="p-3 text-center">Estatus Físico</th>
                        <th className="p-3 text-center">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150">
                      {stock.map((item) => {
                        const isEditingThis = editingStockId === item.id;

                        return (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 font-mono text-slate-500">{item.id}</td>
                            <td className="p-3 font-semibold text-slate-800">{item.producto}</td>
                            <td className="p-3 text-slate-650">{item.almacen}</td>
                            <td className="p-3 text-center font-bold font-mono text-slate-900 text-sm">{item.disponible}</td>
                            <td className="p-3 text-center font-mono text-slate-500">{item.reservado}</td>
                            
                            {/* Editable or normal minimum */}
                            <td className="p-3 text-center font-mono font-bold text-slate-700">
                              {isEditingThis ? (
                                <input
                                  type="number"
                                  value={stockMinVal}
                                  onChange={e => setStockMinVal(Math.max(0, parseInt(e.target.value) || 0))}
                                  className="w-16 border rounded bg-white text-slate-900 text-center font-bold font-mono py-1 block mx-auto text-xs"
                                />
                              ) : (
                                <span>{item.minimo}</span>
                              )}
                            </td>

                            {/* Editable or normal maximum */}
                            <td className="p-3 text-center font-mono font-bold text-slate-700">
                              {isEditingThis ? (
                                <input
                                  type="number"
                                  value={stockMaxVal}
                                  onChange={e => setStockMaxVal(Math.max(0, parseInt(e.target.value) || 0))}
                                  className="w-16 border rounded bg-white text-slate-900 text-center font-bold font-mono py-1 block mx-auto text-xs"
                                />
                              ) : (
                                <span>{item.maximo}</span>
                              )}
                            </td>

                            <td className="p-3 text-center">
                              {item.alerta ? (
                                <span className="bg-rose-100 text-rose-800 border border-rose-220 rounded-full px-2.5 py-0.5 text-[9px] font-extrabold inline-flex items-center gap-1 leading-normal uppercase">
                                  <AlertTriangle className="w-2.5 h-2.5" /> Abastecer (Bajo)
                                </span>
                              ) : (
                                <span className="bg-emerald-100 text-emerald-800 border border-emerald-220 rounded-full px-2.5 py-0.5 text-[9px] font-extrabold inline-flex items-center leading-normal uppercase">
                                  Optimo
                                </span>
                              )}
                            </td>

                            <td className="p-3 text-center whitespace-nowrap">
                              {isEditingThis ? (
                                <button
                                  onClick={() => saveStockParameters(item.id)}
                                  className="bg-green-600 hover:bg-green-700 text-white font-bold px-2 py-1 rounded inline-flex items-center gap-1"
                                >
                                  <Save className="w-3 h-3" /> Guardar
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingStockId(item.id);
                                    setStockMinVal(item.minimo);
                                    setStockMaxVal(item.maximo);
                                  }}
                                  className="bg-slate-150 hover:bg-slate-200 border border-slate-250 text-slate-700 font-bold px-2 py-1 rounded inline-flex items-center gap-1"
                                >
                                  <Edit className="w-3 h-3" /> Configurar Reglas
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ODOO TAB 7: CONFIGURACIÓN - ASIGNACIÓN DE APROBADORES */}
          {currentOdooTab === 'configuracion-aprobadores' && currentUser === 'Administrador' && (
            <div className="p-4 flex flex-col gap-5 animate-fadeIn text-left text-xs">
              
              {/* Header Title block */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-extrabold text-sm text-[#875A7B] flex items-center gap-1.5">
                    Configuración: Asignación de aprobadores
                    <span className="bg-purple-950 text-purple-100 border border-purple-800 font-bold px-1.5 py-0.1 rounded text-[9px] uppercase">Administrador</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Define la matriz de aprobación comercial. Indica qué aprobador revisa las solicitudes de cada solicitante de la fuerza de venta móvil.
                  </p>
                </div>
                
                {!isCreatingNewRule && !isEditingRuleId && (
                  <button
                    onClick={() => {
                      setRuleFormAprobador('Juan Pérez');
                      setRuleFormSolicitantes(['Carlos Pérez']);
                      setRuleFormActivo(true);
                      setIsCreatingNewRule(true);
                    }}
                    className="bg-[#714B67] hover:bg-[#5c3c54] text-white px-3.5 py-1.5 rounded font-bold transition-all flex items-center gap-1.5 shadow-sm text-xs"
                  >
                    <UserPlus className="w-4 h-4" /> Nueva regla
                  </button>
                )}
              </div>

              {/* Form block for Creating / Editing */}
              {(isCreatingNewRule || isEditingRuleId) && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 animate-fadeIn max-w-2xl">
                  <h4 className="font-extrabold text-slate-900 border-b pb-2 mb-4 text-xs flex items-center gap-1">
                    <span>{isEditingRuleId ? 'Editar Asignación' : 'Crear Nueva Asignación'}</span>
                    <span className="text-slate-400 font-normal">| Matriz de Aprobaciones</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Aprobador Responsable:</label>
                      <select
                        value={ruleFormAprobador}
                        onChange={(e) => setRuleFormAprobador(e.target.value)}
                        className="w-full border border-slate-300 rounded p-2 bg-slate-50 font-medium"
                      >
                        <option value="María Gómez">María Gómez (Jefe Comercial POS)</option>
                        <option value="Juan Pérez">Juan Pérez (Supervisor de Zona)</option>
                        <option value="Sonia Rojas">Sonia Rojas (Coordinadora Regional)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">Estatus Regla:</label>
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="checkbox"
                          id="rule-active"
                          checked={ruleFormActivo}
                          onChange={(e) => setRuleFormActivo(e.target.checked)}
                          className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                        />
                        <label htmlFor="rule-active" className="text-slate-700 font-medium cursor-pointer">
                          Activo / Regla militarmente habilitada
                        </label>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-slate-700 font-bold mb-1">Solicitantes asignados:</label>
                      <p className="text-[10px] text-slate-500 mb-2">Selecciona qué solicitantes de la fuerza de venta móvil serán aprobados por este usuario.</p>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-250">
                        {['Carlos Pérez', 'Ana Rivas', 'Luis Mora', 'Andrea Rivas', 'Jorge Valero'].map((name) => {
                          const isChecked = ruleFormSolicitantes.includes(name);
                          return (
                            <label key={name} className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded cursor-pointer select-none">
                              <input
                                type="checkbox"
                                value={name}
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setRuleFormSolicitantes(prev => [...prev, name]);
                                  } else {
                                    setRuleFormSolicitantes(prev => prev.filter(x => x !== name));
                                  }
                                }}
                                className="w-3.5 h-3.5 rounded text-purple-600 focus:ring-purple-500"
                              />
                              <span className="font-semibold text-slate-700">{name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end mt-5 border-t pt-3">
                    <button
                      onClick={() => {
                        setIsCreatingNewRule(false);
                        setIsEditingRuleId(null);
                      }}
                      className="px-3.5 py-1.5 border border-slate-300 rounded font-bold hover:bg-slate-50"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => handleSaveMatrixRule(isEditingRuleId)}
                      disabled={ruleFormSolicitantes.length === 0}
                      className="bg-[#714B67] hover:bg-[#5c3c54] disabled:opacity-50 text-white px-4 py-1.5 rounded font-bold"
                    >
                      Guardar Regla en Odoo
                    </button>
                  </div>
                </div>
              )}

              {/* Data Grid table listing existing active/inactive rules */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
                
                {/* Rules List (Left 2 cols) */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <span className="font-extrabold text-slate-700">Reglas Activas de Enlace Comercial</span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 rounded px-2 py-0.5 font-bold font-mono">
                      {matrixRules.length} Reglas definidas
                    </span>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#fcfdfd] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                        <tr>
                          <th className="p-3">Aprobador</th>
                          <th className="p-3">Solicitantes asignados</th>
                          <th className="p-3 text-center">Estado</th>
                          <th className="p-3 text-center">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {matrixRules.map((rule) => (
                          <tr key={rule.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-[#714B67]/10 text-[#714B67] flex items-center justify-center font-bold text-xs select-none uppercase">
                                  {rule.aprobador.substring(0, 2)}
                                </div>
                                <div>
                                  <span className="font-extrabold text-slate-800 block">{rule.aprobador}</span>
                                  <span className="text-[10px] text-slate-500">{rule.aprobador === 'María Gómez' ? 'Jefe Comercial POS' : 'Supervisor de Zona'}</span>
                                </div>
                              </div>
                            </td>
                            
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1">
                                {rule.solicitantes.map(sol => (
                                  <span key={sol} className="bg-slate-100 border border-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded text-[10px]">
                                    {sol}
                                  </span>
                                ))}
                              </div>
                            </td>

                            <td className="p-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${
                                rule.activo
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-250'
                              }`}>
                                {rule.activo ? 'Activo' : 'Inactivo'}
                              </span>
                            </td>

                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => {
                                    setIsEditingRuleId(rule.id);
                                    setRuleFormAprobador(rule.aprobador);
                                    setRuleFormSolicitantes(rule.solicitantes);
                                    setRuleFormActivo(rule.activo);
                                    setIsCreatingNewRule(false);
                                  }}
                                  className="text-[#714B67] hover:bg-[#714B67]/10 p-1.5 rounded transition-colors"
                                  title="Editar regla"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    // Toggle rule active state as standard deactivate workflow
                                    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
                                    setMatrixRules(prev => prev.map(r => r.id === rule.id ? { ...r, activo: !r.activo } : r));
                                    setMatrixHistory(prev => [
                                      {
                                        id: `HIST-${Math.floor(1000 + Math.random() * 9000)}`,
                                        fecha: timestamp,
                                        usuario: 'Laura Torres',
                                        detalle: `Laura Torres cambió estado activo de regla ${rule.aprobador} a: ${!rule.activo ? 'Activo' : 'Inactivo'}.`
                                      },
                                      ...prev
                                    ]);
                                  }}
                                  className="p-1.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                                  title={rule.activo ? "Desactivar Regla" : "Activar Regla"}
                                >
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Audit trail visualization logs (Right 1 col) */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col font-sans">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center select-none text-[11px]">
                    <span className="font-extrabold text-slate-700">Trazabilidad y Log de Auditoría (Odoo Ledger)</span>
                    <span className="bg-[#714B67]/10 text-[#714B67] rounded font-bold px-2 py-0.5">Sincronizado</span>
                  </div>

                  <div className="p-4 flex flex-col gap-4 max-h-[350px] overflow-y-auto">
                    {matrixHistory.length === 0 ? (
                      <div className="text-center text-slate-400 py-8">
                        No hay registros de trazabilidad registrados.
                      </div>
                    ) : (
                      <div className="relative border-l border-slate-200 pl-4 ml-2 flex flex-col gap-4 text-left">
                        {matrixHistory.map((hist) => (
                          <div key={hist.id} className="relative text-[11px] leading-relaxed">
                            {/* Visual bullet on timeline */}
                            <div className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-[#714B67] ring-4 ring-[#714B67]/15"></div>
                            
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-slate-900">{hist.usuario}</span>
                              <span className="text-[9px] text-slate-400 font-mono">{hist.fecha}</span>
                            </div>
                            <p className="text-slate-600 bg-slate-50/50 border border-slate-100 rounded p-2 text-[10.5px]">
                              {hist.detalle}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB: DISTRIBUCIONES */}
          {currentOdooTab === 'distribuciones' && (
            <div className="p-4 md:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-lg text-slate-800">Distribuciones</h2>
                  <p className="text-xs text-slate-500">Transferencias internas generadas desde la App Móvil</p>
                </div>
                <span className="text-xs bg-[#875A7B] text-white px-2.5 py-1 rounded font-bold">{distribuciones.length} registro(s)</span>
              </div>

              {distribuciones.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <p className="text-slate-500 text-sm">No hay distribuciones registradas todavía.</p>
                  <p className="text-slate-400 text-xs mt-1">Las distribuciones creadas desde la App Móvil aparecerán aquí.</p>
                </div>
              ) : selectedDistributionId ? (
                <div className="flex flex-col gap-4">
                  <button onClick={() => setSelectedDistributionId(null)} className="text-xs text-[#875A7B] font-bold flex items-center gap-1 hover:underline">← Volver a la lista</button>
                  {(() => {
                    const dist = distribuciones.find(d => d.id === selectedDistributionId);
                    if (!dist) return null;
                    return (
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-[#875A7B]/10 flex items-center justify-center">
                                <FolderSync className="w-5 h-5 text-[#875A7B]" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-[#875A7B] text-sm">{dist.id}</span>
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${dist.estado === 'Validada' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : dist.estado === 'Cancelada' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'} uppercase`}>{dist.estado}</span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">{dist.fecha} · {dist.usuario}</p>
                              </div>
                            </div>
                            <div className="text-right text-xs text-slate-500">
                              <p>Destino: <strong className="text-slate-700">{dist.almacenDestino}</strong></p>
                              <p>{dist.totalSeriales} serial(es) · {dist.transferencias.length} transferencia(s)</p>
                            </div>
                          </div>

                          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Transferencias */}
                            <div>
                              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Transferencias Internas</h4>
                              <div className="flex flex-col gap-2">
                                {dist.transferencias.map(t => (
                                  <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-mono font-bold text-[#875A7B]">{t.id}</span>
                                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${t.estado === 'Hecho' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : t.estado === 'Confirmado' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-600 border-slate-200'} uppercase`}>{t.estado}</span>
                                    </div>
                                    <p className="text-slate-500 text-[10px]">{t.almacenOrigen} → {t.almacenDestino}</p>
                                    <p className="text-slate-400 text-[9px] mt-0.5">Doc. origen: {t.documentoOrigen}</p>
                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                      {t.seriales.map(ns => <span key={ns} className="text-[9px] font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded">{ns}</span>)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Líneas y Historial */}
                            <div>
                              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Líneas de distribución</h4>
                              <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="bg-slate-100 text-slate-500">
                                      <th className="text-left p-2 font-bold">Serial</th>
                                      <th className="text-left p-2 font-bold">Producto</th>
                                      <th className="text-left p-2 font-bold">Origen</th>
                                      <th className="text-left p-2 font-bold">Estado</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {dist.lineas.map((linea, idx) => (
                                      <tr key={idx} className="border-t border-slate-100">
                                        <td className="p-2 font-mono text-[10px] font-bold text-slate-700">{linea.numeroSerie}</td>
                                        <td className="p-2 text-slate-600">{linea.producto}</td>
                                        <td className="p-2 text-slate-500">{linea.almacenOrigen}</td>
                                        <td className="p-2">
                                          <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">{linea.estadoSerial}</span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2 mt-3">Historial / Chatter</h4>
                              <div className="flex flex-col gap-1.5">
                                {dist.historial.map((h, idx) => (
                                  <div key={idx} className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-[10px]">
                                    <div className="flex items-center justify-between mb-0.5">
                                      <span className="font-bold text-slate-700">{h.usuario}</span>
                                      <span className="text-slate-400 font-mono">{h.fecha}</span>
                                    </div>
                                    <p className="text-slate-500 font-medium">{h.accion}</p>
                                    <p className="text-slate-400 mt-0.5">{h.detalle}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {distribuciones.map(dist => (
                    <div key={dist.id} onClick={() => setSelectedDistributionId(dist.id)} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs cursor-pointer hover:border-[#875A7B] transition-colors">
                      <div className="p-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#875A7B]/10 flex items-center justify-center">
                            <FolderSync className="w-5 h-5 text-[#875A7B]" />
                          </div>
                          <div>
                            <div className="font-mono font-bold text-[#875A7B] text-sm">{dist.id}</div>
                            <p className="text-xs text-slate-500 mt-0.5">{dist.fecha} · {dist.usuario}</p>
                          </div>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <p>Destino: <strong className="text-slate-700">{dist.almacenDestino}</strong></p>
                          <p>{dist.totalSeriales} serial(es)</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </main>

      </div>

    </div>
  );
}
