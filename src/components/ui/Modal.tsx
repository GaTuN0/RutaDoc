import { ArrowLeft, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  footer,
  children,
}: ModalProps) {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setDragOffsetY(0);
      touchStartYRef.current = null;
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null) return;
    const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
    const delta = Math.max(0, currentY - touchStartYRef.current);
    setDragOffsetY(delta);
  };

  const handleTouchEnd = () => {
    if (dragOffsetY > 75) {
      setDragOffsetY(0);
      touchStartYRef.current = null;
      onClose();
      return;
    }
    setDragOffsetY(0);
    touchStartYRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Cerrar ventana"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
      />
      <div
        style={
          dragOffsetY > 0
            ? { transform: `translateY(${dragOffsetY}px)`, transition: 'none' }
            : undefined
        }
        className={`relative z-10 flex max-h-[90dvh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/10 transition-transform duration-200`}
      >
        {/* Barra superior + gesto deslizar hacia abajo en móvil/tablet */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="shrink-0 touch-none border-b border-slate-100 bg-slate-50/50 px-3.5 py-2.5 lg:bg-white lg:px-6 lg:py-4"
        >
          <div className="flex items-center justify-between gap-2 lg:items-start lg:gap-4">
            {/* Botón dinámico Atrás para móvil y tablet */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Atrás"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-50 lg:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Atrás</span>
            </button>

            <div className="min-w-0 flex-1 text-center lg:text-left">
              <h2 className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base lg:text-lg">
                {title}
              </h2>
              {subtitle ? (
                <p className="mt-0.5 hidden truncate text-xs text-slate-500 lg:block lg:text-sm">
                  {subtitle}
                </p>
              ) : null}
            </div>

            {/* Espaciador equilibrado en móvil/tablet + botón cerrar en escritorio */}
            <div className="w-[62px] shrink-0 lg:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={onClose}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 lg:inline-flex"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-3 lg:px-6 lg:py-5">
          {children}
        </div>

        {footer ? (
          <div className="shrink-0 border-t border-slate-100 bg-slate-50/50 px-3.5 py-2.5 lg:bg-white lg:px-6 lg:py-3.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
