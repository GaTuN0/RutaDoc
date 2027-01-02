import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAppStore } from '../../store/useAppStore';
import type { SiafStatus } from '../../types';
import { DEFAULT_OFFICES, SIAF_STAGES } from '../../utils/constants';
import { Modal } from '../ui/Modal';

const schema = z.object({
  companyId: z.string().min(1, 'Selecciona una empresa'),
  entityId: z.string().min(1, 'Selecciona una entidad pública'),
  anio: z.number().int().min(2020).max(2035),
  concepto: z.string().min(5, 'Describe brevemente el bien o servicio'),
  monto: z.number().positive('El monto debe ser mayor a 0'),
  nroOrden: z.string().min(2, 'Ingresa el N° OC/OS'),
  nroSiaf: z.string().min(1, 'Ingresa el N° SIAF'),
  nroTramiteInterno: z.string().min(2, 'Ingresa el N° HT/CUT'),
  estadoSiaf: z.enum(['ORDEN', 'COMPROMISO', 'DEVENGADO', 'GIRADO', 'PAGADO']),
  oficinaActual: z.string().min(2, 'Selecciona la oficina actual'),
  responsableOficina: z.string().optional(),
  fechaIngreso: z.string().optional(),
  notaInicial: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface NewDossierModalProps {
  open: boolean;
  onClose: () => void;
}

const INPUT_CLASS =
  'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 lg:rounded-xl lg:px-3 lg:py-2.5 lg:text-sm';

const LABEL_CLASS =
  'mb-1 block text-[11px] font-semibold text-slate-700 lg:mb-1.5 lg:text-xs';

export function NewDossierModal({ open, onClose }: NewDossierModalProps) {
  const navigate = useNavigate();
  const companies = useAppStore((s) => s.companies);
  const entities = useAppStore((s) => s.entities);
  const selectedCompanyId = useAppStore((s) => s.selectedCompanyId);
  const addDossier = useAppStore((s) => s.addDossier);

  const defaultCompany =
    selectedCompanyId !== 'ALL' ? selectedCompanyId : companies[0]?.id ?? '';
  const defaultEntity = entities[0]?.id ?? '';

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyId: defaultCompany,
      entityId: defaultEntity,
      anio: new Date().getFullYear(),
      concepto: '',
      monto: 0,
      nroOrden: '',
      nroSiaf: '',
      nroTramiteInterno: '',
      estadoSiaf: 'ORDEN' as SiafStatus,
      oficinaActual: DEFAULT_OFFICES[0],
      responsableOficina: '',
      fechaIngreso: new Date().toISOString().slice(0, 10),
      notaInicial: '',
    },
  });

  const watchedEntityId = watch('entityId');
  const selectedEntity = useMemo(
    () => entities.find((e) => e.id === watchedEntityId),
    [entities, watchedEntityId]
  );

  const officeOptions = useMemo(() => {
    const list = selectedEntity?.oficinasFrecuentes ?? DEFAULT_OFFICES;
    return list.length > 0 ? list : DEFAULT_OFFICES;
  }, [selectedEntity]);

  useEffect(() => {
    if (open) {
      reset({
        companyId:
          selectedCompanyId !== 'ALL' ? selectedCompanyId : companies[0]?.id ?? '',
        entityId: entities[0]?.id ?? '',
        anio: new Date().getFullYear(),
        concepto: '',
        monto: '' as unknown as number,
        nroOrden: '',
        nroSiaf: '',
        nroTramiteInterno: '',
        estadoSiaf: 'ORDEN',
        oficinaActual: entities[0]?.oficinasFrecuentes?.[0] ?? DEFAULT_OFFICES[0],
        responsableOficina: '',
        fechaIngreso: new Date().toISOString().slice(0, 10),
        notaInicial: '',
      });
    }
  }, [open, reset, selectedCompanyId, companies, entities]);

  useEffect(() => {
    const currentOffice = watch('oficinaActual');
    if (officeOptions.length > 0 && !officeOptions.includes(currentOffice)) {
      setValue('oficinaActual', officeOptions[0]);
    }
  }, [officeOptions, setValue, watch]);

  const onSubmit = (values: FormValues) => {
    const fechaIso = values.fechaIngreso
      ? new Date(`${values.fechaIngreso}T12:00:00`).toISOString()
      : new Date().toISOString();

    const created = addDossier({
      companyId: values.companyId,
      entityId: values.entityId,
      anio: values.anio,
      concepto: values.concepto,
      monto: values.monto,
      nroOrden: values.nroOrden,
      nroSiaf: values.nroSiaf,
      nroTramiteInterno: values.nroTramiteInterno,
      estadoSiaf: values.estadoSiaf,
      oficinaActual: values.oficinaActual,
      responsableOficina: values.responsableOficina ?? '',
      fechaIngresoOficina: fechaIso,
      notaInicial: values.notaInicial,
    });

    toast.success(`Expediente ${created.nroOrden} registrado`);
    onClose();
    navigate(`/expedientes/${created.id}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nuevo Expediente"
      subtitle="Registra la orden, código SIAF y la oficina inicial del trámite."
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-50 lg:flex-none lg:px-4 lg:py-2.5 lg:text-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="new-dossier-form"
            disabled={isSubmitting || companies.length === 0 || entities.length === 0}
            className="inline-flex flex-[1.6] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition active:scale-95 hover:bg-slate-800 disabled:opacity-50 lg:flex-none lg:px-5 lg:py-2.5 lg:text-sm"
          >
            <Check className="h-3.5 w-3.5 lg:hidden" />
            Guardar Expediente
          </button>
        </div>
      }
    >
      <form
        id="new-dossier-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-2.5 lg:space-y-4"
      >
        {/* Fila 1: Empresa + Entidad (2 columnas incluso en móvil y tablet) */}
        <div className="grid grid-cols-2 gap-2 lg:gap-4">
          <div className="min-w-0">
            <label className={LABEL_CLASS}>Empresa (RUC) *</label>
            <select {...register('companyId')} className={`${INPUT_CLASS} truncate`}>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.razonSocial} ({c.ruc})
                </option>
              ))}
            </select>
            {errors.companyId ? (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.companyId.message}</p>
            ) : null}
          </div>

          <div className="min-w-0">
            <label className={LABEL_CLASS}>Entidad / Mun. *</label>
            <select {...register('entityId')} className={`${INPUT_CLASS} truncate`}>
              {entities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre} (UE {e.codigoUE})
                </option>
              ))}
            </select>
            {errors.entityId ? (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.entityId.message}</p>
            ) : null}
          </div>
        </div>

        {/* Fila 2: Concepto */}
        <div>
          <label className={LABEL_CLASS}>Concepto / Descripción *</label>
          <input
            type="text"
            placeholder="Ej. Suministro de materiales de construcción para obra vial"
            {...register('concepto')}
            className={INPUT_CLASS}
          />
          {errors.concepto ? (
            <p className="mt-0.5 text-[11px] text-red-600">{errors.concepto.message}</p>
          ) : null}
        </div>

        {/* Fila 3: Monto + N.° Orden + Año */}
        <div className="grid grid-cols-12 gap-2 lg:gap-4">
          <div className="col-span-5 min-w-0 lg:col-span-4">
            <label className={LABEL_CLASS}>Monto (S/) *</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register('monto', { valueAsNumber: true })}
              className={`${INPUT_CLASS} tabular-nums`}
            />
            {errors.monto ? (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.monto.message}</p>
            ) : null}
          </div>

          <div className="col-span-4 min-w-0 lg:col-span-4">
            <label className={LABEL_CLASS}>N.° Orden *</label>
            <input
              type="text"
              placeholder="OC-00590"
              {...register('nroOrden')}
              className={`${INPUT_CLASS} uppercase tabular-nums`}
            />
            {errors.nroOrden ? (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.nroOrden.message}</p>
            ) : null}
          </div>

          <div className="col-span-3 min-w-0 lg:col-span-4">
            <label className={LABEL_CLASS}>Año *</label>
            <input
              type="number"
              {...register('anio', { valueAsNumber: true })}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        {/* Fila 4: N.° SIAF + HT/CUT */}
        <div className="grid grid-cols-2 gap-2 lg:gap-4">
          <div className="min-w-0">
            <label className={LABEL_CLASS}>N.° SIAF *</label>
            <input
              type="text"
              placeholder="0000003492"
              {...register('nroSiaf')}
              className={`${INPUT_CLASS} tabular-nums`}
            />
            {errors.nroSiaf ? (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.nroSiaf.message}</p>
            ) : null}
          </div>

          <div className="min-w-0">
            <label className={LABEL_CLASS}>Trámite (HT/CUT) *</label>
            <input
              type="text"
              placeholder="HT-2026-023410"
              {...register('nroTramiteInterno')}
              className={`${INPUT_CLASS} uppercase tabular-nums`}
            />
            {errors.nroTramiteInterno ? (
              <p className="mt-0.5 text-[11px] text-red-600">
                {errors.nroTramiteInterno.message}
              </p>
            ) : null}
          </div>
        </div>

        {/* Fila 5 y 6: 2 columnas compactas en móvil/tablet; 3+2 en escritorio */}
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-6 lg:gap-4">
          <div className="col-span-1 min-w-0 lg:col-span-2">
            <label className={LABEL_CLASS}>Fase SIAF *</label>
            <select {...register('estadoSiaf')} className={`${INPUT_CLASS} truncate`}>
              {SIAF_STAGES.map((stage) => (
                <option key={stage.key} value={stage.key}>
                  {stage.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-1 min-w-0 lg:col-span-2">
            <label className={LABEL_CLASS}>Oficina Actual *</label>
            <select {...register('oficinaActual')} className={`${INPUT_CLASS} truncate`}>
              {officeOptions.map((office) => (
                <option key={office} value={office}>
                  {office}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-1 min-w-0 lg:col-span-2">
            <label className={LABEL_CLASS}>Fecha ingreso</label>
            <input
              type="date"
              {...register('fechaIngreso')}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>

          <div className="col-span-1 min-w-0 lg:col-span-3">
            <label className={LABEL_CLASS}>Responsable</label>
            <input
              type="text"
              placeholder="Ej. CPC. Ana Morales"
              {...register('responsableOficina')}
              className={INPUT_CLASS}
            />
          </div>

          <div className="col-span-2 min-w-0 lg:col-span-3">
            <label className={LABEL_CLASS}>Nota inicial (opcional)</label>
            <input
              type="text"
              placeholder="Ej. Se entregó cargo con factura y guía"
              {...register('notaInicial')}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
