import {
  Building,
  ExternalLink,
  Landmark,
  Pencil,
  Phone,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../components/ui/Modal';
import { useAppStore } from '../store/useAppStore';
import type { Entity, EntityContact } from '../types';
import { DEFAULT_OFFICES } from '../utils/constants';
import { generateId } from '../utils/format';

export function EntitiesPage() {
  const entities = useAppStore((s) => s.entities);
  const dossiers = useAppStore((s) => s.dossiers);
  const addEntity = useAppStore((s) => s.addEntity);
  const updateEntity = useAppStore((s) => s.updateEntity);
  const deleteEntity = useAppStore((s) => s.deleteEntity);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Entity | null>(null);

  const [nombre, setNombre] = useState('');
  const [codigoUE, setCodigoUE] = useState('');
  const [urlTramiteDoc, setUrlTramiteDoc] = useState('');
  const [oficinasText, setOficinasText] = useState('');
  const [contactos, setContactos] = useState<EntityContact[]>([]);

  // Campos temporales para agregar contacto
  const [cNombre, setCNombre] = useState('');
  const [cCargo, setCCargo] = useState('');
  const [cOficina, setCOficina] = useState('');
  const [cTelefono, setCTelefono] = useState('');

  const openCreate = () => {
    setEditing(null);
    setNombre('');
    setCodigoUE('');
    setUrlTramiteDoc('');
    setOficinasText(DEFAULT_OFFICES.join(', '));
    setContactos([]);
    setCNombre('');
    setCCargo('');
    setCOficina('');
    setCTelefono('');
    setModalOpen(true);
  };

  const openEdit = (entity: Entity) => {
    setEditing(entity);
    setNombre(entity.nombre);
    setCodigoUE(entity.codigoUE);
    setUrlTramiteDoc(entity.urlTramiteDoc);
    setOficinasText(entity.oficinasFrecuentes.join(', '));
    setContactos(entity.contactos.map((c) => ({ ...c })));
    setCNombre('');
    setCCargo('');
    setCOficina('');
    setCTelefono('');
    setModalOpen(true);
  };

  const handleAddContact = () => {
    if (!cNombre.trim()) {
      toast.error('Ingresa el nombre del contacto');
      return;
    }
    setContactos((prev) => [
      ...prev,
      {
        id: generateId('cnt'),
        nombre: cNombre.trim(),
        cargo: cCargo.trim() || 'Funcionario',
        oficina: cOficina.trim() || 'Mesa de Partes',
        telefono: cTelefono.trim(),
      },
    ]);
    setCNombre('');
    setCCargo('');
    setCOficina('');
    setCTelefono('');
  };

  const handleRemoveContact = (index: number) => {
    setContactos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !codigoUE.trim()) {
      toast.error('Nombre y Código UE SIAF son obligatorios');
      return;
    }

    const oficinas = oficinasText
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    const payload = {
      nombre: nombre.trim(),
      codigoUE: codigoUE.trim(),
      urlTramiteDoc: urlTramiteDoc.trim(),
      oficinasFrecuentes: oficinas.length > 0 ? oficinas : [...DEFAULT_OFFICES],
      contactos,
    };

    if (editing) {
      updateEntity(editing.id, payload);
      toast.success('Entidad actualizada');
    } else {
      addEntity(payload);
      toast.success('Entidad registrada');
    }
    setModalOpen(false);
  };

  const handleDelete = (entity: Entity) => {
    const confirmed = window.confirm(`¿Eliminar la entidad "${entity.nombre}"?`);
    if (!confirmed) return;
    const result = deleteEntity(entity.id);
    if (!result.ok) {
      toast.error(result.reason ?? 'No se pudo eliminar la entidad');
      return;
    }
    toast.success('Entidad eliminada');
  };

  return (
    <div className="space-y-3.5 sm:space-y-4 lg:space-y-6">
      <div className="flex items-center justify-between gap-2 sm:items-end">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
            Entidades Públicas
          </h1>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 sm:text-xs lg:mt-1 lg:line-clamp-none lg:text-sm">
            Municipalidades, códigos UE SIAF, oficinas frecuentes y contactos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 sm:rounded-xl sm:px-3.5 sm:py-2 lg:gap-2 lg:px-4 lg:py-2.5 lg:text-sm"
        >
          <Plus className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
          <span className="sm:hidden">Nueva</span>
          <span className="hidden sm:inline">Nueva Entidad</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-5">
        {entities.map((entity) => {
          const dossierCount = dossiers.filter((d) => d.entityId === entity.id).length;
          return (
            <article
              key={entity.id}
              className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs sm:p-4 lg:rounded-2xl lg:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Landmark className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {entity.nombre}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-bold tabular-nums text-slate-700">
                        UE {entity.codigoUE}
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {dossierCount} expediente{dossierCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(entity)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    title="Editar entidad"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entity)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    title="Eliminar entidad"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {entity.urlTramiteDoc ? (
                <a
                  href={entity.urlTramiteDoc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  Portal Trámite Documentario
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}

              {/* Oficinas frecuentes */}
              <div className="mt-4">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <Building className="h-3.5 w-3.5" />
                  Oficinas Frecuentes
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {entity.oficinasFrecuentes.map((office) => (
                    <span
                      key={office}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {office}
                    </span>
                  ))}
                </div>
              </div>

              {/* Directorio de contactos */}
              <div className="mt-5 flex-1 border-t border-slate-100 pt-4">
                <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Directorio de Contactos ({entity.contactos.length})
                </p>
                {entity.contactos.length === 0 ? (
                  <p className="text-xs text-slate-400">Sin contactos registrados.</p>
                ) : (
                  <div className="space-y-2">
                    {entity.contactos.map((c, idx) => (
                      <div
                        key={c.id ?? idx}
                        className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-slate-800">{c.nombre}</p>
                          <p className="truncate text-[11px] text-slate-500">
                            {c.cargo} · {c.oficina}
                          </p>
                        </div>
                        {c.telefono ? (
                          <a
                            href={`tel:${c.telefono.replace(/\s+/g, '')}`}
                            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-emerald-700 shadow-xs hover:bg-emerald-50"
                          >
                            <Phone className="h-3 w-3 shrink-0" />
                            {c.telefono}
                          </a>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal CRUD Entidad */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Entidad Pública' : 'Nueva Entidad Pública'}
        subtitle="Registra el Código UE SIAF, portal SGD/SISGEDO, oficinas y contactos."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Nombre de la Municipalidad / Entidad *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Municipalidad Provincial de San Román"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Código UE SIAF *
              </label>
              <input
                type="text"
                value={codigoUE}
                onChange={(e) => setCodigoUE(e.target.value)}
                placeholder="301648"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm tabular-nums outline-none focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              URL Trámite Documentario (SGD / SISGEDO)
            </label>
            <input
              type="url"
              value={urlTramiteDoc}
              onChange={(e) => setUrlTramiteDoc(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Oficinas Frecuentes (separadas por coma)
            </label>
            <textarea
              rows={2}
              value={oficinasText}
              onChange={(e) => setOficinasText(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-900"
            />
          </div>

          {/* Gestión de contactos */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="mb-3 text-xs font-bold text-slate-700">
              Directorio de Contactos
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={cNombre}
                onChange={(e) => setCNombre(e.target.value)}
                placeholder="Nombre completo"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
              <input
                type="text"
                value={cCargo}
                onChange={(e) => setCCargo(e.target.value)}
                placeholder="Cargo (ej. Jefe de Tesorería)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
              <input
                type="text"
                value={cOficina}
                onChange={(e) => setCOficina(e.target.value)}
                placeholder="Oficina"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={cTelefono}
                  onChange={(e) => setCTelefono(e.target.value)}
                  placeholder="Teléfono / Celular"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums outline-none focus:border-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddContact}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Agregar
                </button>
              </div>
            </div>

            {contactos.length > 0 ? (
              <ul className="mt-3 space-y-1.5">
                {contactos.map((c, idx) => (
                  <li
                    key={c.id ?? idx}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <span className="truncate text-slate-700">
                      <strong>{c.nombre}</strong> · {c.cargo} ({c.oficina}){' '}
                      {c.telefono ? `· ${c.telefono}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveContact(idx)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {editing ? 'Guardar Cambios' : 'Crear Entidad'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
