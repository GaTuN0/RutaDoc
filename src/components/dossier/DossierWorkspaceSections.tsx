import {
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Paperclip,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import type { Dossier, DossierDocument, Entity, SiafStatus } from '../../types';
import {
  buildMefSiafUrl,
  DOCUMENT_TYPE_META,
  SIAF_STAGES,
  SIAF_STAGE_MAP,
} from '../../utils/constants';
import { formatDateTimePE } from '../../utils/dates';
import { Modal } from '../ui/Modal';

/** Línea de progreso de las 5 fases SIAF */
export function DossierSiafTimeline({
  estadoSiaf,
  compact = false,
}: {
  estadoSiaf: SiafStatus;
  compact?: boolean;
}) {
  const currentStageIndex = SIAF_STAGES.findIndex((s) => s.key === estadoSiaf);

  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-0.5">
      <ol
        className={`flex items-center ${
          compact ? 'min-w-[340px]' : 'min-w-[440px] lg:min-w-[540px]'
        }`}
      >
        {SIAF_STAGES.map((stage, idx) => {
          const isCompleted = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;
          return (
            <li
              key={stage.key}
              className={`relative flex flex-1 flex-col items-center ${
                idx < SIAF_STAGES.length - 1 ? 'pr-1.5' : ''
              }`}
            >
              {idx < SIAF_STAGES.length - 1 ? (
                <div
                  className={`absolute left-1/2 h-0.5 w-full -translate-y-1/2 ${
                    compact ? 'top-3' : 'top-4 h-1'
                  } ${isCompleted ? 'bg-emerald-500' : 'bg-slate-200'}`}
                />
              ) : null}

              <div
                className={`relative z-10 flex items-center justify-center rounded-full border font-bold transition ${
                  compact ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 border-2 text-xs'
                } ${
                  isCompleted
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : isCurrent
                      ? 'border-slate-900 bg-slate-900 text-white ring-3 ring-slate-200'
                      : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <Check className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
                ) : (
                  idx + 1
                )}
              </div>
              <span
                className={`mt-1.5 text-center font-semibold ${
                  compact ? 'text-[10px]' : 'mt-2 text-xs font-bold'
                } ${
                  isCurrent
                    ? 'text-slate-900'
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
  );
}

/** Bitácora cronológica de oficinas y movimientos del expediente */
export function DossierHistoryTimeline({
  dossier,
  compact = false,
}: {
  dossier: Dossier;
  compact?: boolean;
}) {
  if (dossier.historial.length === 0) {
    return (
      <p className="py-6 text-center text-xs text-slate-500 sm:text-sm">
        Aún no se han registrado movimientos.
      </p>
    );
  }

  return (
    <ol
      className={`relative border-l border-slate-200 ${
        compact ? 'space-y-3 pl-4' : 'space-y-5 pl-6'
      }`}
    >
      {dossier.historial.map((entry, idx) => (
        <li key={entry.id} className="relative">
          <span
            className={`absolute flex h-3 w-3 items-center justify-center rounded-full border-2 border-white ${
              compact ? '-left-[22px] top-1.5' : '-left-[30px] top-1.5 h-3.5 w-3.5'
            } ${idx === 0 ? 'bg-slate-900' : 'bg-slate-300'}`}
          />
          <div
            className={`rounded-xl border border-slate-200/80 bg-slate-50/70 ${
              compact ? 'p-3' : 'p-4'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1 text-xs font-semibold text-slate-900">
                <span className="text-slate-500">{entry.oficinaAnterior}</span>
                <ArrowRight className="h-3 w-3 text-slate-400" />
                <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-bold text-slate-900">
                  {entry.oficinaNueva}
                </span>
              </div>
              <span className="text-[11px] font-medium tabular-nums text-slate-500">
                {formatDateTimePE(entry.fecha)}
              </span>
            </div>

            {entry.estadoNuevo && entry.estadoNuevo !== entry.estadoAnterior ? (
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold">
                <span className="text-slate-500">Fase SIAF:</span>
                {entry.estadoAnterior ? (
                  <>
                    <span className="text-slate-600">
                      {SIAF_STAGE_MAP[entry.estadoAnterior].shortLabel}
                    </span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </>
                ) : null}
                <span
                  className={`rounded-full px-2 py-0.5 ${SIAF_STAGE_MAP[entry.estadoNuevo].badgeBg} ${SIAF_STAGE_MAP[entry.estadoNuevo].badgeText}`}
                >
                  {SIAF_STAGE_MAP[entry.estadoNuevo].shortLabel}
                </span>
              </div>
            ) : null}

            <p
              className={`mt-1.5 leading-relaxed text-slate-700 ${
                compact ? 'text-xs' : 'text-sm'
              }`}
            >
              {entry.nota}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
              <span>
                Contacto:{' '}
                <strong className="font-semibold text-slate-700">
                  {entry.responsable}
                </strong>
              </span>
              <span>Por: {entry.usuario}</span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Checklist documental interactivo con modal de adjunto compartido */
export function DossierChecklistPanel({
  dossier,
  compact = false,
}: {
  dossier: Dossier;
  compact?: boolean;
}) {
  const toggleDocumentCompleted = useAppStore((s) => s.toggleDocumentCompleted);
  const updateDocumentAttachment = useAppStore((s) => s.updateDocumentAttachment);

  const [editingDoc, setEditingDoc] = useState<DossierDocument | null>(null);
  const [docFileName, setDocFileName] = useState('');
  const [docUrl, setDocUrl] = useState('');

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

  return (
    <>
      <div className={compact ? 'mb-3.5' : 'mb-5'}>
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>Checklist del expediente</span>
          <span className="tabular-nums text-slate-900">
            {completedDocs} de {totalDocs} completos
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{
              width: `${Math.round((completedDocs / Math.max(1, totalDocs)) * 100)}%`,
            }}
          />
        </div>
      </div>

      <ul className={compact ? 'space-y-1.5' : 'space-y-2.5'}>
        {dossier.documentos.map((doc) => {
          const meta = DOCUMENT_TYPE_META[doc.tipo];
          return (
            <li
              key={doc.id}
              className={`flex items-center justify-between gap-2 rounded-xl border transition ${
                compact ? 'p-2.5' : 'flex-col sm:flex-row p-3.5'
              } ${
                doc.completado
                  ? 'border-emerald-200/80 bg-emerald-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleDocumentCompleted(dossier.id, doc.id)}
                className="flex min-w-0 flex-1 items-start gap-2 text-left"
              >
                <div
                  className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition ${
                    doc.completado
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {doc.completado ? <Check className="h-3 w-3" /> : null}
                </div>
                <div className="min-w-0">
                  <p
                    className={`truncate font-semibold ${
                      compact ? 'text-xs' : 'text-sm'
                    } ${doc.completado ? 'text-emerald-950' : 'text-slate-900'}`}
                  >
                    {meta.label}
                  </p>
                  <p className="line-clamp-1 text-[11px] text-slate-500">
                    {meta.description}
                  </p>
                  {doc.nombreArchivo ? (
                    <p className="mt-1 inline-flex max-w-full items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 sm:text-[11px]">
                      <FileText className="h-3 w-3 shrink-0 text-slate-500" />
                      {doc.url ? (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="truncate text-slate-900 underline decoration-slate-300 hover:decoration-slate-900"
                        >
                          {doc.nombreArchivo}
                        </a>
                      ) : (
                        <span className="truncate">{doc.nombreArchivo}</span>
                      )}
                    </p>
                  ) : null}
                </div>
              </button>

              <button
                type="button"
                onClick={() => openAttachModal(doc)}
                className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-50 sm:px-2.5"
              >
                <Paperclip className="h-3 w-3" />
                <span>{doc.nombreArchivo ? 'Editar' : 'Adjuntar'}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <Modal
        open={Boolean(editingDoc)}
        onClose={() => setEditingDoc(null)}
        title={
          editingDoc
            ? `Adjuntar: ${DOCUMENT_TYPE_META[editingDoc.tipo].label}`
            : 'Adjuntar documento'
        }
        subtitle="En modo MVP se guarda el nombre y enlace de referencia (ej. Google Drive)."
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
    </>
  );
}

/** Accesos externos oficiales (MEF SIAF + Trámite Documentario) */
export function DossierExternalLinks({
  dossier,
  entity,
  compact = false,
}: {
  dossier: Dossier;
  entity?: Entity;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'grid grid-cols-2 gap-2' : 'space-y-2.5'}>
      <a
        href={buildMefSiafUrl(entity?.codigoUE, dossier.anio, dossier.nroSiaf)}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-100/80 ${
          compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
        }`}
      >
        <div className="min-w-0">
          <p className="truncate text-[11px] sm:text-xs">Consulta SIAF (MEF)</p>
          <p className="mt-0.5 truncate text-[10px] font-normal tabular-nums text-slate-500 sm:text-[11px]">
            UE {entity?.codigoUE ?? '—'} · {dossier.nroSiaf}
          </p>
        </div>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </a>

      {entity?.urlTramiteDoc ? (
        <a
          href={entity.urlTramiteDoc}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-100/80 ${
            compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
          }`}
        >
          <div className="min-w-0">
            <p className="truncate text-[11px] sm:text-xs">Trámite Documentario</p>
            <p className="mt-0.5 truncate text-[10px] font-normal text-slate-500 sm:text-[11px]">
              {entity.nombre}
            </p>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </a>
      ) : null}
    </div>
  );
}
