
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type VacanteGuardada = {
  id: string;
  puesto: string;
  empresa: string;
  ubicacion: string;
  salario: string;
  descripcion: string;
  modalidad: string;
  jornada: string;
  contrato: string;
  estadoVacante: string;
};

type VacantesGuardadasContextType = {
  vacantesGuardadas: VacanteGuardada[];
  cargandoGuardadas: boolean;
  estaGuardada: (id: string) => boolean;
  guardarVacante: (vacante: VacanteGuardada) => Promise<void>;
  quitarVacante: (id: string) => Promise<void>;
};

const CLAVE_ALMACENAMIENTO = '@inclujobs_vacantes_guardadas';

const VacantesGuardadasContext =
  createContext<VacantesGuardadasContextType | undefined>(undefined);

export function VacantesGuardadasProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [vacantesGuardadas, setVacantesGuardadas] = useState<
    VacanteGuardada[]
  >([]);

  const [cargandoGuardadas, setCargandoGuardadas] = useState(true);

  // Recuperar las vacantes guardadas al iniciar la aplicación
  useEffect(() => {
    const cargarGuardadas = async () => {
      try {
        const datos = await AsyncStorage.getItem(
          CLAVE_ALMACENAMIENTO
        );

        if (datos) {
          const vacantes = JSON.parse(datos);

          if (Array.isArray(vacantes)) {
            setVacantesGuardadas(vacantes);
          }
        }
      } catch (error) {
        console.log('ERROR AL RECUPERAR VACANTES GUARDADAS:', error);
      } finally {
        setCargandoGuardadas(false);
      }
    };

    cargarGuardadas();
  }, []);

  // Comprobar si una vacante está guardada
  const estaGuardada = (id: string) => {
    return vacantesGuardadas.some(
      vacante => vacante.id === String(id)
    );
  };

  // Guardar una vacante
  const guardarVacante = async (vacante: VacanteGuardada) => {
    const yaExiste = vacantesGuardadas.some(
      item => item.id === String(vacante.id)
    );

    if (yaExiste) return;

    const nuevasVacantes = [
      ...vacantesGuardadas,
      { ...vacante, id: String(vacante.id) },
    ];

    setVacantesGuardadas(nuevasVacantes);

    try {
      await AsyncStorage.setItem(
        CLAVE_ALMACENAMIENTO,
        JSON.stringify(nuevasVacantes)
      );
    } catch (error) {
      console.log('ERROR AL GUARDAR VACANTE:', error);
      setVacantesGuardadas(vacantesGuardadas);
      throw error;
    }
  };

  // Quitar una vacante de guardadas
  const quitarVacante = async (id: string) => {
    const anteriores = vacantesGuardadas;

    const nuevasVacantes = anteriores.filter(
      vacante => vacante.id !== String(id)
    );

    setVacantesGuardadas(nuevasVacantes);

    try {
      await AsyncStorage.setItem(
        CLAVE_ALMACENAMIENTO,
        JSON.stringify(nuevasVacantes)
      );
    } catch (error) {
      console.log('ERROR AL QUITAR VACANTE:', error);
      setVacantesGuardadas(anteriores);
      throw error;
    }
  };

  return (
    <VacantesGuardadasContext.Provider
      value={{
        vacantesGuardadas,
        cargandoGuardadas,
        estaGuardada,
        guardarVacante,
        quitarVacante,
      }}
    >
      {children}
    </VacantesGuardadasContext.Provider>
  );
}

// Hook para utilizar las funciones desde otros componentes
export function useVacantesGuardadas() {
  const context = useContext(VacantesGuardadasContext);

  if (!context) {
    throw new Error(
      'useVacantesGuardadas debe utilizarse dentro de VacantesGuardadasProvider.'
    );
  }

  return context;
}
