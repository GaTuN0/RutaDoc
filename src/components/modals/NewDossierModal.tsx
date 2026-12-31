import { zodResolver } from '@hookform/resolvers/zod';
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
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Empresa (RUC) *
            </label>
            <select
              {...register('companyId')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.razonSocial} ({c.ruc})
                </option>
              ))}
            </select>
            {errors.companyId ? (
              <p className="mt-1 text-xs text-red-600">{errors.companyId.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Entidad / Municipalidad *
            </label>
            <select
              {...register('entityId')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            >
              {entities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre} (UE {e.codigoUE})
                </option>
              ))}
            </select>
            {errors.entityId ? (
              <p className="mt-1 text-xs text-red-600">{errors.entityId.message}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Concepto / Descripción del cobro *
          </label>
          <input
            type="text"
            placeholder="Ej. Suministro de materiales de construcción para obra vial"
            {...register('concepto')}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
          />
          {errors.concepto ? (
            <p className="mt-1 text-xs text-red-600">{errors.concepto.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monto (S/) *
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register('monto', { valueAsNumber: true })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
            {errors.monto ? (
              <p className="mt-1 text-xs text-red-600">{errors.monto.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              N.° Orden (OC/OS) *
            </label>
            <input
              type="text"
              placeholder="OC-00590"
              {...register('nroOrden')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm uppercase tabular-nums text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
            {errors.nroOrden ? (
              <p className="mt-1 text-xs text-red-600">{errors.nroOrden.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Año Fiscal *
            </label>
            <input
              type="number"
              {...register('anio', { valueAsNumber: true })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              N.° Expediente SIAF *
            </label>
            <input
              type="text"
              placeholder="0000003492"
              {...register('nroSiaf')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
            {errors.nroSiaf ? (
              <p className="mt-1 text-xs text-red-600">{errors.nroSiaf.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              N.° Trámite Interno (HT/CUT) *
            </label>
            <input
              type="text"
              placeholder="HT-2026-023410"
              {...register('nroTramiteInterno')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm uppercase tabular-nums text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
            {errors.nroTramiteInterno ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.nroTramiteInterno.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Fase SIAF inicial *
            </label>
            <select
              {...register('estadoSiaf')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            >
              {SIAF_STAGES.map((stage) => (
                <option key={stage.key} value={stage.key}>
                  {stage.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Oficina Actual *
            </label>
            <select
              {...register('oficinaActual')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            >
              {officeOptions.map((office) => (
                <option key={office} value={office}>
                  {office}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Fecha ingreso oficina
            </label>
            <input
              type="date"
              {...register('fechaIngreso')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Responsable / Funcionario
            </label>
            <input
              type="text"
              placeholder="Ej. CPC. Ana Morales"
              {...register('responsableOficina')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nota inicial (opcional)
            </label>
            <input
              type="text"
              placeholder="Ej. Se entregó cargo con factura y guía"
              {...register('notaInicial')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting || companies.length === 0 || entities.length === 0}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            Guardar Expediente
          </button>
        </div>
      </form>
    </Modal>
  );
}
