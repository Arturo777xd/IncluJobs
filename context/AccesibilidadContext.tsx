
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';

// TIPOS
type Tema = 'claro' | 'oscuro';

interface AccionesAccesibilidad {
  cambiarTema: (tema: Tema) => void;
  aumentarTexto: () => void;
  disminuirTexto: () => void;
  alternarContraste: () => void;
  alternarMovimiento: () => void;
}

// CONTEXTOS INDEPENDIENTES
const TemaContext = createContext<Tema | undefined>(undefined);
const TamañoTextoContext = createContext<number | undefined>(undefined);
const ContrasteContext = createContext<boolean | undefined>(undefined);
const MovimientoContext = createContext<boolean | undefined>(undefined);

const AccionesContext = createContext<
  AccionesAccesibilidad | undefined
>(undefined);

// PROVEEDOR GLOBAL
export function AccesibilidadProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [tema, setTema] = useState<Tema>('claro');
  const [tamañoTexto, setTamañoTexto] = useState(1);
  const [altoContraste, setAltoContraste] = useState(false);
  const [reducirMovimiento, setReducirMovimiento] = useState(false);

  // CAMBIAR TEMA
  const cambiarTema = useCallback((nuevoTema: Tema) => {
    setTema(actual =>
      actual === nuevoTema ? actual : nuevoTema
    );
  }, []);

  // AUMENTAR TEXTO
  const aumentarTexto = useCallback(() => {
    setTamañoTexto(actual =>
      Math.min(1.5, Math.round((actual + 0.1) * 10) / 10)
    );
  }, []);

  // DISMINUIR TEXTO
  const disminuirTexto = useCallback(() => {
    setTamañoTexto(actual =>
      Math.max(0.8, Math.round((actual - 0.1) * 10) / 10)
    );
  }, []);

  // CONTRASTE
  const alternarContraste = useCallback(() => {
    setAltoContraste(actual => !actual);
  }, []);

  // REDUCIR MOVIMIENTO
  const alternarMovimiento = useCallback(() => {
    setReducirMovimiento(actual => !actual);
  }, []);

  // FUNCIONES ESTABLES
  const acciones = useMemo(
    () => ({
      cambiarTema,
      aumentarTexto,
      disminuirTexto,
      alternarContraste,
      alternarMovimiento,
    }),
    [
      cambiarTema,
      aumentarTexto,
      disminuirTexto,
      alternarContraste,
      alternarMovimiento,
    ]
  );

  return (
    <AccionesContext.Provider value={acciones}>
      <TemaContext.Provider value={tema}>
        <TamañoTextoContext.Provider value={tamañoTexto}>
          <ContrasteContext.Provider value={altoContraste}>
            <MovimientoContext.Provider value={reducirMovimiento}>
              {children}
            </MovimientoContext.Provider>
          </ContrasteContext.Provider>
        </TamañoTextoContext.Provider>
      </TemaContext.Provider>
    </AccionesContext.Provider>
  );
}

// HOOK PARA VALIDAR CONTEXTOS
function useRequiredContext<T>(
  context: React.Context<T | undefined>,
  nombre: string
): T {
  const valor = useContext(context);

  if (valor === undefined) {
    throw new Error(
      `${nombre} debe utilizarse dentro de AccesibilidadProvider`
    );
  }

  return valor;
}

// HOOKS INDIVIDUALES
export function useTemaAccesibilidad() {
  return useRequiredContext(TemaContext, 'useTemaAccesibilidad');
}

export function useTamañoTexto() {
  return useRequiredContext(TamañoTextoContext, 'useTamañoTexto');
}

export function useAltoContraste() {
  return useRequiredContext(ContrasteContext, 'useAltoContraste');
}

export function useReducirMovimiento() {
  return useRequiredContext(MovimientoContext, 'useReducirMovimiento');
}

export function useAccesibilidadAcciones() {
  return useRequiredContext(AccionesContext, 'useAccesibilidadAcciones');
}

// COMPATIBILIDAD CON EL CÓDIGO ANTERIOR
// Lo conservamos mientras migramos las pantallas.
export function useAccesibilidad() {
  return {
    tema: useTemaAccesibilidad(),
    tamañoTexto: useTamañoTexto(),
    altoContraste: useAltoContraste(),
    reducirMovimiento: useReducirMovimiento(),
    ...useAccesibilidadAcciones(),
  };
}

