import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useAppStore } from '../../store/useAppStore';
import type { Dossier, Entity, SiafStatus } from '../../types';
import { DEFAULT_OFFICES, SIAF_STAGES, SIAF_STAGE_MAP } from '../../utils/constants';
import { Modal } from '../ui/Modal';

const schema = z.object({
  oficinaNueva: z.string().min(2, 'Selecciona la nueva oficina'),
  estadoNuevo: z.enum(['ORDEN', 'COMPROMISO', 'DEVENGADO', 'GIRADO', 'PAGADO']),
  responsable: z.string().min(2, 'Anota el nombre del funcionario'),
  nota: z.string().min(3, 'Agrega una nota breve del seguimiento'),
});

type FormValues = z.infer<typeof schema>;

interface RegisterMovementModalProps {
  open: boolean;
  onClose: () => void;
  dossier: Dossier;
  entity?: Entity;
}

export function RegisterMovementModal({
  open,
  onClose,
  dossier,
  entity,
}: RegisterMovementModalProps) {
  const registerMovement = useAppStore((s) => s.registerMovement);
  const offices =
    entity?.oficinasFrecuentes && entity.oficinasFrecuentes.length > 0
      ? entity.oficinasFrecuentes
      : DEFAULT_OFFICES;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      oficinaNueva: dossier.oficinaActual,
      estadoNuevo: dossier.estadoSiaf,
      responsable: dossier.responsableOficina,
      nota: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        oficinaNueva: dossier.oficinaActual,
        estadoNuevo: dossier.estadoSiaf,
        responsable: dossier.responsableOficina,
        nota: '',
      });
    }
  }, [open, dossier, reset]);

  const selectedOffice = watch('oficinaNueva');
  const selectedStatus = watch('estadoNuevo');

  const onSubmit = (values: FormValues) => {
    registerMovement(dossier.id, {
      oficinaNueva: values.oficinaNueva,
      estadoNuevo: values.estadoNuevo as SiafStatus,
      responsable: values.responsable,
      nota: values.nota,
    });
    toast.success('Movimiento registrado · Contador reiniciado a Hoy');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar Movimiento"
      subtitle={`${dossier.nroOrden} · SIAF ${dossier.nroSiaf} · Reinicia el contador de días`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {/* Resumen del cambio */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
          <span className="font-medium text-slate-500">De:</span>
          <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-slate-800 shadow-xs">
            {dossier.oficinaActual}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="rounded-md bg-slate-900 px-2 py-0.5 font-semibold text-white">
            {selectedOffice}
          </span>
          {selectedStatus !== dossier.estadoSiaf ? (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
              {SIAF_STAGE_MAP[dossier.estadoSiaf].shortLabel} →{' '}
              {SIAF_STAGE_MAP[selectedStatus].shortLabel}
            </span>
          ) : null}
        </div>

        {/* Selección rápida de oficinas (chips táctiles para celular) */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            ¿A qué oficina pasó el expediente? *
          </label>
          <div className="flex flex-wrap gap-1.5">
            {offices.map((office) => {
              const active = selectedOffice === office;
              return (
                <button
                  key={office}
                  type="button"
                  onClick={() => setValue('oficinaNueva', office, { shouldValidate: true })}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {office}
                </button>
              );
            })}
          </div>
          <input type="hidden" {...register('oficinaNueva')} />
          {errors.oficinaNueva ? (
            <p className="mt-1 text-xs text-red-600">{errors.oficinaNueva.message}</p>
          ) : null}
        </div>

        {/* Fase SIAF opcional */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Actualizar fase SIAF (opcional)
          </label>
          <select
            {...register('estadoNuevo')}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
          >
            {SIAF_STAGES.map((stage) => (
              <option key={stage.key} value={stage.key}>
                {stage.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {SIAF_STAGE_MAP[selectedStatus].description}
          </p>
        </div>

        {/* Funcionario */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            ¿Con quién hablaste / Responsable? *
          </label>
          <input
            type="text"
            placeholder="Ej. Lic. Rosa Condori (Tesorería)"
            {...register('responsable')}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
          />
          {entity && entity.contactos.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {entity.contactos.map((c, idx) => (
                <button
                  key={c.id ?? idx}
                  type="button"
                  onClick={() =>
                    setValue('responsable', c.nombre, { shouldValidate: true })
                  }
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-200"
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          ) : null}
          {errors.responsable ? (
            <p className="mt-1 text-xs text-red-600">{errors.responsable.message}</p>
          ) : null}
        </div>

        {/* Nota */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Nota / Acuerdo / Próximo paso *
          </label>
          <textarea
            rows={2}
            placeholder="Ej. Revisó la factura y dijo que mañana pasa a firma del jefe para giro."
            {...register('nota')}
            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
          />
          {errors.nota ? (
            <p className="mt-1 text-xs text-red-600">{errors.nota.message}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Guardar Movimiento
          </button>
        </div>
      </form>
    </Modal>
  );
}
