export type RequestStatus =
  | 'Borrador'
  | 'Pendiente por aprobación'
  | 'Sin aprobador asignado'
  | 'Aprobada'
  | 'Aprobada con ajustes'
  | 'Rechazada'
  | 'Transferencia generada'
  | 'En preparación'
  | 'Lista para retiro'
  | 'Entregada'
  | 'Cancelada';

export type DistributionStatus =
  | 'Borrador'
  | 'Validada'
  | 'Parcial'
  | 'Completada'
  | 'Cancelada'
  | 'Error';

export type TransferStatus =
  | 'Confirmado'
  | 'En espera'
  | 'Listo'
  | 'Hecho'
  | 'Cancelado';

export interface LineaSolicitudEquipo {
  producto: string;
  cantidadSolicitada: number;
  cantidadAprobada: number;
  estado?: 'Pendiente' | 'Aprobado' | 'Rechazado';
  diferencia?: number;
  usuarioModifico?: string;
  fechaModificacion?: string;
  comentarioAjuste?: string;
}

export interface LineaSolicitudSim {
  operadora: string;
  cantidadSolicitada: number;
  cantidadAprobada: number;
  estado?: 'Pendiente' | 'Aprobado' | 'Rechazado';
  diferencia?: number;
  usuarioModifico?: string;
  fechaModificacion?: string;
  comentarioAjuste?: string;
}

export interface Solicitud {
  id: string;
  solicitante: string;
  producto: string;
  cantidad: number;
  operadora: string;
  formaRetiro: string;
  direccionEnvio?: string;
  puntoRetiro?: string;
  comentario: string;
  estado: RequestStatus;
  motivoRechazo?: string;
  fecha: string;
  ultimaActualizacion: string;
  almacenOrigen: string;
  almacenDestino: string;
  creadoComoNuevoDesarrollo: boolean;
  movimientoOdooId?: string;
  movimientoEstado?: 'Confirmado' | 'En espera' | 'Listo' | 'Hecho' | 'Cancelado';
  serialesAsignados?: string[];
  equipos?: LineaSolicitudEquipo[];
  sims?: LineaSolicitudSim[];
  historial: {
    fecha: string;
    usuario: string;
    accion: string;
    detalle: string;
  }[];
  revisada?: boolean;
  aprobadorAsignado?: string;
  esUrgente?: boolean;
  esBloqueado?: boolean;
}

export interface SerialLote {
  producto: string;
  numeroSerie: string;
  almacenActual: string;
  estado: 'Disponible' | 'Reservado' | 'Vendido' | 'Asignado';
}

export interface StockReport {
  id: string;
  producto: string;
  almacen: string;
  disponible: number;
  reservado: number;
  minimo: number;
  maximo: number;
  alerta: boolean;
}

export interface UserSession {
  nombre: string;
  perfil: 'Solicitante' | 'Aprobador' | 'Logistica';
}

export interface MatrixRule {
  id: string;
  aprobador: string;
  solicitantes: string[];
  activo: boolean;
}

export interface MatrixHistory {
  id: string;
  fecha: string;
  usuario: string;
  detalle: string;
}

export interface LineaDistribucion {
  producto: string;
  numeroSerie: string;
  almacenOrigen: string;
  almacenDestino: string;
  estadoSerial: string;
}

export interface TransferenciaDistribucion {
  id: string;
  almacenOrigen: string;
  almacenDestino: string;
  estado: TransferStatus;
  seriales: string[];
  documentoOrigen: string;
}

export interface Distribucion {
  id: string;
  usuario: string;
  fecha: string;
  almacenDestino: string;
  totalSeriales: number;
  estado: DistributionStatus;
  lineas: LineaDistribucion[];
  transferencias: TransferenciaDistribucion[];
  historial: {
    fecha: string;
    usuario: string;
    accion: string;
    detalle: string;
  }[];
}
