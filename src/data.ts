import { Solicitud, SerialLote, StockReport, Distribucion } from './types';

export const INITIAL_SOLICITUDES: Solicitud[] = [
  {
    id: 'SOL-0001',
    solicitante: 'Carlos Pérez',
    producto: 'POS Android VX-01',
    cantidad: 5,
    operadora: 'Movistar',
    formaRetiro: 'Retiro en almacén',
    puntoRetiro: 'Almacén Principal Caracas',
    comentario: 'Requerido para nueva jornada de afiliación en Banco Aliado.',
    estado: 'Pendiente por aprobación',
    fecha: '2026-06-08 09:00',
    ultimaActualizacion: '2026-06-08 09:00',
    almacenOrigen: 'Almacén Principal Caracas',
    almacenDestino: 'Almacén Supervisor CCR',
    creadoComoNuevoDesarrollo: true,
    equipos: [
      { producto: 'POS Android VX-01', cantidadSolicitada: 5, cantidadAprobada: 5 }
    ],
    sims: [
      { operadora: 'Movistar', cantidadSolicitada: 10, cantidadAprobada: 10 }
    ],
    historial: [
      {
        fecha: '2026-06-08 09:00',
        usuario: 'Carlos Pérez',
        accion: 'Creación de solicitud',
        detalle: 'Solicitud SOL-0001 creada desde Aplicación Móvil de Ventas.'
      }
    ]
  },
  {
    id: 'SOL-0002',
    solicitante: 'Carlos Pérez',
    producto: 'SIM Card Digitel',
    cantidad: 0,
    operadora: 'Digitel',
    formaRetiro: 'Envío a dirección',
    direccionEnvio: 'Av. Francisco de Miranda, Edif. Parque Cristal, Piso 8, Ofic. 8B',
    comentario: 'SIMs para pos-vendedores de la Región Centro.',
    estado: 'Aprobada',
    fecha: '2026-06-07 14:30',
    ultimaActualizacion: '2026-06-07 16:00',
    almacenOrigen: 'Almacén Principal Caracas',
    almacenDestino: 'Almacén Región Centro',
    creadoComoNuevoDesarrollo: true,
    movimientoOdooId: 'WH/OUT/00342',
    movimientoEstado: 'Hecho',
    serialesAsignados: ['SIM-DIG-99881', 'SIM-DIG-99882'],
    equipos: [],
    sims: [
      { operadora: 'Digitel', cantidadSolicitada: 20, cantidadAprobada: 20 }
    ],
    historial: [
      {
        fecha: '2026-06-07 14:30',
        usuario: 'Carlos Pérez',
        accion: 'Creación de solicitud',
        detalle: 'Solicitud SOL-0002 enviada.'
      },
      {
        fecha: '2026-06-07 16:00',
        usuario: 'María Gómez',
        accion: 'Aprobación Comercial',
        detalle: 'Aprobada comercialmente. Se genera transferencia interna WH/OUT/00342 en Odoo.'
      }
    ]
  },
  {
    id: 'SOL-0003',
    solicitante: 'Carlos Pérez',
    producto: 'POS Android VX-02',
    cantidad: 3,
    operadora: 'Movilnet',
    formaRetiro: 'Retiro en almacén',
    puntoRetiro: 'Almacén Principal Caracas',
    comentario: 'Solicitud urgente para contingencia comercial.',
    estado: 'Rechazada',
    motivoRechazo: 'Stock insuficiente en almacén seleccionado y sin cobertura logística inmediata.',
    fecha: '2026-06-06 11:15',
    ultimaActualizacion: '2026-06-06 13:45',
    almacenOrigen: 'Almacén Principal Caracas',
    almacenDestino: 'Almacén Región Occidente',
    creadoComoNuevoDesarrollo: true,
    equipos: [
      { producto: 'POS Android VX-02', cantidadSolicitada: 3, cantidadAprobada: 0 }
    ],
    sims: [
      { operadora: 'Movilnet', cantidadSolicitada: 5, cantidadAprobada: 0 }
    ],
    historial: [
      {
        fecha: '2026-06-06 11:15',
        usuario: 'Carlos Pérez',
        accion: 'Creación de solicitud',
        detalle: 'Solicitud SOL-0003 enviada.'
      },
      {
        fecha: '2026-06-06 13:45',
        usuario: 'María Gómez',
        accion: 'Rechazo Comercial',
        detalle: 'Rechazada. Motivo: Stock insuficiente en almacén seleccionado y sin cobertura logística inmediata.'
      }
    ]
  },
  {
    id: 'SOL-0004',
    solicitante: 'Luis Mora',
    producto: 'POS Android VX-01',
    cantidad: 3,
    operadora: 'Movistar',
    formaRetiro: 'Retiro en almacén',
    puntoRetiro: 'Almacén Principal Caracas',
    comentario: 'URGENTE: Equipos de reemplazo para taquilla comercial.',
    estado: 'Sin aprobador asignado',
    fecha: '2026-06-08 10:15',
    ultimaActualizacion: '2026-06-08 10:15',
    almacenOrigen: 'Almacén Principal Caracas',
    almacenDestino: 'Almacén Supervisor CCR',
    creadoComoNuevoDesarrollo: true,
    aprobadorAsignado: '',
    equipos: [
      { producto: 'POS Android VX-01', cantidadSolicitada: 3, cantidadAprobada: 3 }
    ],
    sims: [
      { operadora: 'Movistar', cantidadSolicitada: 3, cantidadAprobada: 3 }
    ],
    historial: [
      {
        fecha: '2026-06-08 10:15',
        usuario: 'Luis Mora',
        accion: 'Creación de solicitud',
        detalle: 'Solicitud SOL-0004 enviada. Odoo no detectó aprobador configurado en la matriz comercial para Luis Mora.'
      }
    ]
  },
  {
    id: 'SOL-0005',
    solicitante: 'Ana Rivas',
    producto: 'SIM Card Digitel',
    cantidad: 15,
    operadora: 'Digitel',
    formaRetiro: 'Envío a dirección',
    direccionEnvio: 'Av. Las Delicias, CC Las Américas, Piso 2, Local 45, Maracay',
    comentario: 'Requerido de urgencia para cierre de ventas corporativas.',
    estado: 'Pendiente por aprobación',
    fecha: '2026-06-08 11:30',
    ultimaActualizacion: '2026-06-08 11:30',
    almacenOrigen: 'Almacén Principal Caracas',
    almacenDestino: 'Almacén Región Centro',
    creadoComoNuevoDesarrollo: true,
    aprobadorAsignado: 'Pedro López',
    esUrgente: true,
    equipos: [],
    sims: [
      { operadora: 'Digitel', cantidadSolicitada: 15, cantidadAprobada: 15 }
    ],
    historial: [
      {
        fecha: '2026-06-08 11:30',
        usuario: 'Ana Rivas',
        accion: 'Creación de solicitud',
        detalle: 'Solicitud SOL-0005 enviada y asignada a Pedro López.'
      }
    ]
  },
  {
    id: 'SOL-0006',
    solicitante: 'Carlos Pérez',
    producto: 'POS Android VX-02',
    cantidad: 10,
    operadora: 'Movilnet',
    formaRetiro: 'Retiro en almacén',
    puntoRetiro: 'Almacén Principal Caracas',
    comentario: 'Solicitud para la ferias de tecnología del fin de semana.',
    estado: 'Pendiente por aprobación',
    fecha: '2026-06-08 12:45',
    ultimaActualizacion: '2026-06-08 12:45',
    almacenOrigen: 'Almacén Principal Caracas',
    almacenDestino: 'Almacén Región Occidente',
    creadoComoNuevoDesarrollo: true,
    aprobadorAsignado: 'María Gómez',
    esBloqueado: true,
    equipos: [
      { producto: 'POS Android VX-02', cantidadSolicitada: 10, cantidadAprobada: 10 }
    ],
    sims: [
      { operadora: 'Movilnet', cantidadSolicitada: 10, cantidadAprobada: 10 }
    ],
    historial: [
      {
        fecha: '2026-06-08 12:45',
        usuario: 'Carlos Pérez',
        accion: 'Creación de solicitud',
        detalle: 'Solicitud SOL-0006 enviada. Bloqueado automáticamente en Odoo por sobregasto o límite alcanzado para validación comercial extra.'
      }
    ]
  }
];

export const INITIAL_SERIALES: SerialLote[] = [
  { producto: 'POS Android VX-01', numeroSerie: 'VX01-000123', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'POS Android VX-01', numeroSerie: 'VX01-000124', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'POS Android VX-01', numeroSerie: 'VX01-000125', almacenActual: 'Almacén Principal Caracas', estado: 'Reservado' },
  { producto: 'POS Android VX-01', numeroSerie: 'VX01-000126', almacenActual: 'Almacén Región Centro', estado: 'Disponible' },
  { producto: 'POS Android VX-01', numeroSerie: 'VX01-000127', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'POS Android VX-02', numeroSerie: 'VX02-000221', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'POS Android VX-02', numeroSerie: 'VX02-000222', almacenActual: 'Almacén Supervisor CCR', estado: 'Disponible' },
  { producto: 'POS Android VX-02', numeroSerie: 'VX02-000223', almacenActual: 'Almacén Principal Caracas', estado: 'Reservado' },
  { producto: 'SIM Card Digitel', numeroSerie: 'SIM-DIG-99881', almacenActual: 'Almacén Región Centro', estado: 'Vendido' },
  { producto: 'SIM Card Digitel', numeroSerie: 'SIM-DIG-99882', almacenActual: 'Almacén Región Centro', estado: 'Vendido' },
  { producto: 'SIM Card Digitel', numeroSerie: 'SIM-DIG-99883', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'SIM Card Digitel', numeroSerie: 'SIM-DIG-99884', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'SIM Card Digitel', numeroSerie: 'SIM-DIG-99885', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'SIM Card Movistar', numeroSerie: 'SIM-MOV-11221', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'SIM Card Movistar', numeroSerie: 'SIM-MOV-11222', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'SIM Card Movistar', numeroSerie: 'SIM-MOV-11223', almacenActual: 'Almacén Región Centro', estado: 'Disponible' },
  { producto: 'SIM Card Movilnet', numeroSerie: 'SIM-NET-77661', almacenActual: 'Almacén Principal Caracas', estado: 'Disponible' },
  { producto: 'SIM Card Movilnet', numeroSerie: 'SIM-NET-77662', almacenActual: 'Almacén Región Occidente', estado: 'Disponible' }
];

export const INITIAL_STOCK: StockReport[] = [
  { id: 'ST-001', producto: 'POS Android VX-01', almacen: 'Almacén Principal Caracas', disponible: 45, reservado: 5, minimo: 10, maximo: 100, alerta: false },
  { id: 'ST-002', producto: 'POS Android VX-01', almacen: 'Almacén Región Centro', disponible: 8, reservado: 2, minimo: 15, maximo: 50, alerta: true },
  { id: 'ST-003', producto: 'POS Android VX-02', almacen: 'Almacén Principal Caracas', disponible: 15, reservado: 3, minimo: 5, maximo: 30, alerta: false },
  { id: 'ST-004', producto: 'POS Android VX-02', almacen: 'Almacén Supervisor CCR', disponible: 2, reservado: 0, minimo: 5, maximo: 15, alerta: true },
  { id: 'ST-005', producto: 'SIM Card Digitel', almacen: 'Almacén Principal Caracas', disponible: 150, reservado: 20, minimo: 50, maximo: 500, alerta: false },
  { id: 'ST-006', producto: 'SIM Card Digitel', almacen: 'Almacén Región Centro', disponible: 40, reservado: 10, minimo: 30, maximo: 200, alerta: false },
  { id: 'ST-007', producto: 'SIM Card Movistar', almacen: 'Almacén Principal Caracas', disponible: 95, reservado: 5, minimo: 40, maximo: 300, alerta: false },
  { id: 'ST-008', producto: 'SIM Card Movilnet', almacen: 'Almacén Principal Caracas', disponible: 12, reservado: 0, minimo: 20, maximo: 100, alerta: true }
];

export const INITIAL_DISTRIBUCIONES: Distribucion[] = [];

export const PRODUCTOS = [
  'POS Android VX-01',
  'POS Android VX-02',
  'SIM Card Movistar',
  'SIM Card Digitel',
  'SIM Card Movilnet'
];

export const ALMACENES = [
  'Almacén Principal Caracas',
  'Almacén Región Centro',
  'Almacén Región Occidente',
  'Almacén Banco Aliado',
  'Almacén Supervisor CCR'
];

export const OPERADORAS = ['Movistar', 'Digitel', 'Movilnet'];

export const RETIRO_FORMAS = ['Retiro en almacén', 'Envío a dirección', 'Envío interno'];
