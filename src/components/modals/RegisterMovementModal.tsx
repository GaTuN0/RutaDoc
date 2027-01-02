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
      footer={
        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-50 lg:flex-none lg:px-4 lg:py-2 lg:text-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="register-movement-form"
            className="inline-flex flex-[1.6] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition active:scale-95 hover:bg-slate-800 lg:flex-none lg:px-5 lg:py-2 lg:text-sm"
          >
            <CheckCircle2 className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            Guardar Movimiento
          </button>
        </div>
      }
    >
      <form
        id="register-movement-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-2.5 lg:space-y-3.5"
      >
        {/* Resumen del cambio */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] lg:gap-2 lg:px-3.5 lg:py-2 lg:text-xs">
          <span className="font-medium text-slate-500">De:</span>
          <span className="rounded-md bg-white px-1.5 py-0.5 font-semibold text-slate-800 shadow-xs lg:px-2">
            {dossier.oficinaActual}
          </span>
          <ArrowRight className="h-3 w-3 text-slate-400 lg:h-3.5 lg:w-3.5" />
          <span className="rounded-md bg-slate-900 px-1.5 py-0.5 font-semibold text-white lg:px-2">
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
          <label className="mb-1 block text-[11px] font-semibold text-slate-700 lg:mb-1.5 lg:text-xs">
            ¿A qué oficina pasó el expediente? *
          </label>
          <div className="flex flex-wrap gap-1 lg:gap-1.5">
            {offices.map((office) => {
              const active = selectedOffice === office;
              return (
                <button
                  key={office}
                  type="button"
                  onClick={() => setValue('oficinaNueva', office, { shouldValidate: true })}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition lg:px-2.5 lg:py-1.5 lg:text-xs ${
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
            <p className="mt-1 text-[11px] text-red-600">{errors.oficinaNueva.message}</p>
          ) : null}
        </div>

        {/* Fase SIAF + Responsable en 2 columnas en móvil/tablet */}
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-3.5">
          <div className="min-w-0">
            <label className="mb-1 block text-[11px] font-semibold text-slate-700 lg:text-xs">
              Fase SIAF (opcional)
            </label>
            <select
              {...register('estadoNuevo')}
              className="w-full min-w-0 truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 lg:rounded-xl lg:px-3 lg:py-2 lg:text-sm"
            >
              {SIAF_STAGES.map((stage) => (
                <option key={stage.key} value={stage.key}>
                  {stage.label}
                </option>
              ))}
            </select>
            <p className="mt-1 hidden text-[11px] text-slate-500 lg:block">
              {SIAF_STAGE_MAP[selectedStatus].description}
            </p>
          </div>

          <div className="min-w-0">
            <label className="mb-1 block text-[11px] font-semibold text-slate-700 lg:text-xs">
              Responsable *
            </label>
            <input
              type="text"
              placeholder="Ej. Lic. Rosa Condori"
              {...register('responsable')}
              className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 lg:rounded-xl lg:px-3 lg:py-2 lg:text-sm"
            />
            {errors.responsable ? (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.responsable.message}</p>
            ) : null}
          </div>
        </div>

        {entity && entity.contactos.length > 0 ? (
          <div className="flex flex-wrap gap-1 lg:gap-1.5">
            {entity.contactos.map((c, idx) => (
              <button
                key={c.id ?? idx}
                type="button"
                onClick={() =>
                  setValue('responsable', c.nombre, { shouldValidate: true })
                }
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 transition hover:bg-slate-200 lg:text-[11px]"
              >
                {c.nombre}
              </button>
            ))}
          </div>
        ) : null}

        {/* Nota */}
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-700 lg:text-xs">
            Nota / Acuerdo / Próximo paso *
          </label>
          <textarea
            rows={2}
            placeholder="Ej. Revisó la factura y mañana pasa a firma para giro."
            {...register('nota')}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 lg:rounded-xl lg:px-3 lg:py-2 lg:text-sm"
          />
          {errors.nota ? (
            <p className="mt-0.5 text-[11px] text-red-600">{errors.nota.message}</p>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
