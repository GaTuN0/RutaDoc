import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FileText,
  History,
  Landmark,
  MapPin,
  Paperclip,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { RegisterMovementModal } from '../components/modals/RegisterMovementModal';
import {
  CompanyBadge,
  SiafBadge,
  TrafficLightBadge,
} from '../components/ui/Badges';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../store/useAppStore';
import type { DossierDocument } from '../types';
import {
  buildMefSiafUrl,
  DOCUMENT_TYPE_META,
  SIAF_STAGES,
  SIAF_STAGE_MAP,
} from '../utils/constants';
import {
  calculateDaysInOffice,
  formatDatePE,
  formatDateTimePE,
  formatDaysLabel,
  getTrafficLightLevel,
  getTrafficLightMeta,
} from '../utils/dates';
import { formatPEN } from '../utils/format';

type DetailTab = 'historial' | 'documentos';

export function DossierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const thresholds = useAppStore((s) => s.thresholds);
  const toggleDocumentCompleted = useAppStore((s) => s.toggleDocumentCompleted);
  const updateDocumentAttachment = useAppStore((s) => s.updateDocumentAttachment);
  const deleteDossier = useAppStore((s) => s.deleteDossier);

  const [activeTab, setActiveTab] = useState<DetailTab>('historial');
  const [movementModalOpen, setMovementModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DossierDocument | null>(null);
  const [docFileName, setDocFileName] = useState('');
  const [docUrl, setDocUrl] = useState('');

  const dossier = useMemo(
    () => dossiers.find((d) => d.id === id),
    [dossiers, id]
  );

  const company = useMemo(
    () => companies.find((c) => c.id === dossier?.companyId),
    [companies, dossier?.companyId]
  );

  const entity = useMemo(
    () => entities.find((e) => e.id === dossier?.entityId),
    [entities, dossier?.entityId]
  );

  if (!dossier) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-bold text-slate-900">
          Expediente no encontrado
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Es posible que haya sido eliminado o que los datos se hayan restablecido.
        </p>
        <Link
          to="/expedientes"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Expedientes
        </Link>
      </div>
    );
  }

  const currentStageIndex = SIAF_STAGES.findIndex(
    (s) => s.key === dossier.estadoSiaf
  );
  const days = calculateDaysInOffice(dossier.fechaIngresoOficina);
  const lightLevel = getTrafficLightLevel(days, dossier.estadoSiaf, thresholds);
  const lightMeta = getTrafficLightMeta(lightLevel);
  const completedDocs = dossier.documentos.filter((d) => d.completado).length;
  const totalDocs = dossier.documentos.length;

  const openAttachModal = (doc: DossierDocument) => {
    setEditingDoc(doc);
    setDocFileName(doc.nombreArchivo ?? '');
    setDocUrl(doc.url ?? '');
  };

  const handleSaveAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc || !docFileName.trim()) {
      toast.error('Ingresa el nombre del archivo o referencia');
      return;
    }
    updateDocumentAttachment(dossier.id, editingDoc.id, docFileName, docUrl);
    toast.success('Referencia documental guardada');
    setEditingDoc(null);
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el expediente ${dossier.nroOrden} (SIAF ${dossier.nroSiaf})?`
    );
    if (!confirmed) return;
    deleteDossier(dossier.id);
    toast.success('Expediente eliminado');
    navigate('/expedientes');
  };

  const handleCopyCode = (label: string, value: string) => {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(value);
    toast.success(`${label} copiado: ${value}`);
  };

  return (
    <div className="space-y-6">
      {/* Navegación superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/expedientes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Expedientes
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </button>
          <button
            id="btn-register-movement"
            type="button"
            onClick={() => setMovementModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Registrar Movimiento
          </button>
        </div>
      </div>

      {/* Encabezado del expediente */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <CompanyBadge company={company} />
              <SiafBadge status={dossier.estadoSiaf} />
              <TrafficLightBadge
                fechaIngresoOficina={dossier.fechaIngresoOficina}
                estadoSiaf={dossier.estadoSiaf}
                thresholds={thresholds}
                showLabel
              />
            </div>

            <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {dossier.concepto}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Landmark className="h-3.5 w-3.5 text-slate-400" />
                {entity?.nombre ?? 'Entidad'}
              </span>
              {entity?.codigoUE ? (
                <button
                  type="button"
                  onClick={() => handleCopyCode('Código UE', entity.codigoUE)}
                  className="font-mono tabular-nums text-slate-500 underline decoration-dotted hover:text-slate-900"
                >
                  UE {entity.codigoUE}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => handleCopyCode('OC/OS', dossier.nroOrden)}
                className="font-mono font-semibold tabular-nums text-slate-700 hover:text-blue-600"
              >
                {dossier.nroOrden}
              </button>
              <button
                type="button"
                onClick={() => handleCopyCode('N° SIAF', dossier.nroSiaf)}
                className="font-mono font-semibold tabular-nums text-slate-700 hover:text-blue-600"
              >
                SIAF {dossier.nroSiaf}
              </button>
              <span className="tabular-nums text-slate-500">Año {dossier.anio}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 lg:text-right">
            <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Monto a Cobrar
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 sm:text-3xl">
              {formatPEN(dossier.monto)}
            </p>
          </div>
        </div>

        {/* Línea de tiempo horizontal del progreso SIAF */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <p className="mb-4 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Progreso Financiero SIAF
          </p>
          <div className="-mx-2 overflow-x-auto px-2 pb-1">
            <ol className="flex min-w-[540px] items-center">
              {SIAF_STAGES.map((stage, idx) => {
                const isCompleted = idx < currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                return (
                  <li
                    key={stage.key}
                    className={`relative flex flex-1 flex-col items-center ${
                      idx < SIAF_STAGES.length - 1 ? 'pr-2' : ''
                    }`}
                  >
                    {/* Línea conectora */}
                    {idx < SIAF_STAGES.length - 1 ? (
                      <div
                        className={`absolute top-4 left-1/2 h-1 w-full -translate-y-1/2 ${
                          isCompleted ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    ) : null}

                    {/* Nodo */}
                    <div
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                        isCompleted
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : isCurrent
                            ? 'border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100'
                            : 'border-slate-300 bg-white text-slate-400'
                      }`}
                    >
                      {isCompleted ? <Check className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span
                      className={`mt-2 text-center text-xs font-bold ${
                        isCurrent
                          ? 'text-blue-700'
                          : isCompleted
                            ? 'text-emerald-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {stage.shortLabel}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Grid principal: Ubicación Actual (izquierda) + Pestañas (derecha) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Columna izquierda: Ubicación física del papel + enlaces externos */}
        <div className="space-y-4 lg:col-span-5">
          <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="border-b border-slate-100 bg-slate-900 px-5 py-4 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-blue-400" />
                  Ubicación Actual del Papel
                </span>
                {dossier.estadoSiaf !== 'PAGADO' ? (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      lightLevel === 'critical'
                        ? 'bg-red-500 text-white'
                        : lightLevel === 'warning'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-500 text-white'
                    }`}
                  >
                    {formatDaysLabel(days)}
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Cobrado
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                {dossier.oficinaActual}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Estado semáforo:{' '}
                <strong className="text-white">{lightMeta.shortLabel}</strong>
              </p>
            </div>

            <div className="divide-y divide-slate-100 px-5 py-2 text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <ClipboardList className="h-4 w-4 text-slate-400" />
                  N.° Trámite (HT/CUT)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyCode('HT/CUT', dossier.nroTramiteInterno)
                  }
                  className="font-mono text-xs font-bold tabular-nums text-slate-900 hover:text-blue-600"
                >
                  {dossier.nroTramiteInterno}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <UserCheck className="h-4 w-4 text-slate-400" />
                  Responsable / Contacto
                </span>
                <span className="text-right text-xs font-bold text-slate-900">
                  {dossier.responsableOficina || 'Sin asignar'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Fecha de ingreso
                </span>
                <span className="text-xs font-bold tabular-nums text-slate-900">
                  {formatDatePE(dossier.fechaIngresoOficina)}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 p-4">
              <button
                type="button"
                onClick={() => setMovementModalOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Registrar Movimiento
              </button>
            </div>
          </section>

          {/* Accesos rápidos externos */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Accesos Rápidos Externos
            </h3>
            <div className="mt-3 space-y-2.5">
              <a
                href={buildMefSiafUrl(
                  entity?.codigoUE,
                  dossier.anio,
                  dossier.nroSiaf
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800"
              >
                <div>
                  <p>Consulta de Expediente SIAF (MEF)</p>
                  <p className="mt-0.5 text-[11px] font-medium tabular-nums text-slate-500">
                    UE {entity?.codigoUE ?? '—'} · Año {dossier.anio} · SIAF{' '}
                    {dossier.nroSiaf}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
              </a>

              {entity?.urlTramiteDoc ? (
                <a
                  href={entity.urlTramiteDoc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800"
                >
                  <div className="min-w-0">
                    <p>Trámite Documentario (SGD / SISGEDO)</p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                      {entity.nombre}
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
                </a>
              ) : null}
            </div>
          </section>
        </div>

        {/* Columna derecha: Tabs Bitácora / Documentos */}
        <div className="lg:col-span-7">
          <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="flex border-b border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('historial')}
                className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition ${
                  activeTab === 'historial'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <History className="h-4 w-4" />
                Bitácora ({dossier.historial.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('documentos')}
                className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3.5 text-sm font-bold transition ${
                  activeTab === 'documentos'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileCheck2 className="h-4 w-4" />
                Documentos ({completedDocs}/{totalDocs})
              </button>
            </div>

            {activeTab === 'historial' ? (
              <div className="p-5 sm:p-6">
                {dossier.historial.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    Aún no se han registrado movimientos.
                  </p>
                ) : (
                  <ol className="relative space-y-6 border-l-2 border-slate-200 pl-6">
                    {dossier.historial.map((entry, idx) => (
                      <li key={entry.id} className="relative">
                        <span
                          className={`absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white shadow-xs ${
                            idx === 0 ? 'bg-blue-600' : 'bg-slate-400'
                          }`}
                        />
                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-900">
                              <span className="text-slate-500">
                                {entry.oficinaAnterior}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                              <span className="rounded-md bg-white px-2 py-0.5 text-slate-900 shadow-xs">
                                {entry.oficinaNueva}
                              </span>
                            </div>
                            <span className="text-[11px] font-medium tabular-nums text-slate-500">
                              {formatDateTimePE(entry.fecha)}
                            </span>
                          </div>

                          {entry.estadoNuevo &&
                          entry.estadoNuevo !== entry.estadoAnterior ? (
                            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold">
                              <span className="text-slate-500">Fase SIAF:</span>
                              {entry.estadoAnterior ? (
                                <>
                                  <span className="text-slate-600">
                                    {SIAF_STAGE_MAP[entry.estadoAnterior].shortLabel}
                                  </span>
                                  <ArrowRight className="h-3 w-3 text-slate-400" />
                                </>
                              ) : null}
                              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">
                                {SIAF_STAGE_MAP[entry.estadoNuevo].shortLabel}
                              </span>
                            </div>
                          ) : null}

                          <p className="mt-2 text-sm leading-relaxed text-slate-700">
                            {entry.nota}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                            <span>
                              Contacto:{' '}
                              <strong className="text-slate-700">
                                {entry.responsable}
                              </strong>
                            </span>
                            <span>Registrado por: {entry.usuario}</span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ) : (
              <div className="p-5 sm:p-6">
                {/* Barra de progreso checklist */}
                <div className="mb-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Checklist del expediente</span>
                    <span className="tabular-nums text-slate-900">
                      {completedDocs} de {totalDocs} completos
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{
                        width: `${Math.round((completedDocs / Math.max(1, totalDocs)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <ul className="space-y-3">
                  {dossier.documentos.map((doc) => {
                    const meta = DOCUMENT_TYPE_META[doc.tipo];
                    return (
                      <li
                        key={doc.id}
                        className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition sm:flex-row sm:items-center ${
                          doc.completado
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleDocumentCompleted(dossier.id, doc.id)}
                          className="flex flex-1 items-start gap-3 text-left"
                        >
                          <div
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              doc.completado
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {doc.completado ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-bold ${
                                doc.completado
                                  ? 'text-emerald-900'
                                  : 'text-slate-900'
                              }`}
                            >
                              {meta.label}
                            </p>
                            <p className="text-xs text-slate-500">
                              {meta.description}
                            </p>
                            {doc.nombreArchivo ? (
                              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 shadow-xs">
                                <FileText className="h-3.5 w-3.5 text-blue-600" />
                                {doc.url ? (
                                  <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-blue-700 underline hover:text-blue-900"
                                  >
                                    {doc.nombreArchivo}
                                  </a>
                                ) : (
                                  doc.nombreArchivo
                                )}
                              </p>
                            ) : null}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => openAttachModal(doc)}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          <Paperclip className="h-3.5 w-3.5" />
                          {doc.nombreArchivo ? 'Editar' : 'Adjuntar'}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modal rápido de movimiento */}
      <RegisterMovementModal
        open={movementModalOpen}
        onClose={() => setMovementModalOpen(false)}
        dossier={dossier}
        entity={entity}
      />

      {/* Modal para adjuntar referencia documental */}
      <Modal
        open={Boolean(editingDoc)}
        onClose={() => setEditingDoc(null)}
        title={
          editingDoc
            ? `Adjuntar: ${DOCUMENT_TYPE_META[editingDoc.tipo].label}`
            : 'Adjuntar documento'
        }
        subtitle="En modo MVP se guarda el nombre y enlace de referencia (ej. Google Drive). Con Firebase Storage podrás subir PDFs directos."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveAttachment} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nombre del archivo / referencia *
            </label>
            <input
              type="text"
              value={docFileName}
              onChange={(e) => setDocFileName(e.target.value)}
              placeholder="Ej. F001-0000489-firmada.pdf"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              URL opcional (Drive, nube, etc.)
            </label>
            <input
              type="url"
              value={docUrl}
              onChange={(e) => setDocUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingDoc(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              Guardar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
