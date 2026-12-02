
import React, {
  memo,
  useState,
  useMemo,
  useCallback,
} from 'react';

import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  StatusBar,
  Alert,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';

import Accesibilidad from '../components/Accesibilidad';
import NavegacionInferior from '../components/NavegacionInferior';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
  useAltoContraste,
} from '../context/AccesibilidadContext';

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

type EstadoPostulacion =
  | 'En proceso'
  | 'Entrevista'
  | 'Finalizada';

type Filtro = 'Todas' | 'En proceso' | 'Finalizadas';

type Postulacion = {
  id: string;
  puesto: string;
  empresa: string;
  descripcion: string;
  estado: EstadoPostulacion;
  fecha: string;
  icono: React.ComponentProps<typeof Ionicons>['name'];
};

type Palette = {
  fondo: string;
  tarjeta: string;
  campo: string;
  boton: string;
  textoBoton: string;
  texto: string;
  secundario: string;
  borde: string;
  icono: string;
  morado: string;
  barra: string;
  tarjetaSecundaria: string;
  seleccionado: string;
};

// --------------------------------------------------
// DATOS DE DEMOSTRACIÓN
// --------------------------------------------------

const POSTULACIONES: Postulacion[] = [
  {
    id: '1',
    puesto: 'Asistente administrativo',
    empresa: 'Nova Servicios',
    descripcion: 'En revisión',
    estado: 'En proceso',
    fecha: '12 de noviembre de 2026',
    icono: 'briefcase-outline',
  },
  {
    id: '2',
    puesto: 'Auxiliar de almacén',
    empresa: 'LogiPlus',
    descripcion: 'Entrevista programada',
    estado: 'Entrevista',
    fecha: '15 de noviembre de 2026',
    icono: 'cube-outline',
  },
  {
    id: '3',
    puesto: 'Recepcionista',
    empresa: 'Clínica Vital',
    descripcion: 'Proceso terminado',
    estado: 'Finalizada',
    fecha: '18 de noviembre de 2026',
    icono: 'business-outline',
  },
];

const FILTROS: Filtro[] = [
  'Todas',
  'En proceso',
  'Finalizadas',
];

// --------------------------------------------------
// TARJETA DE POSTULACIÓN
// --------------------------------------------------

interface ApplicationCardProps {
  postulacion: Postulacion;
  colores: Palette;
  escala: number;
  onPress: (postulacion: Postulacion) => void;
}

const ApplicationCard = memo(function ApplicationCard({
  postulacion,
  colores,
  escala,
  onPress,
}: ApplicationCardProps) {
  return (
    <Pressable
      style={[
        styles.applicationCard,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
        },
      ]}
      onPress={() => onPress(postulacion)}
      accessibilityRole="button"
      accessibilityLabel={`${postulacion.puesto}, ${postulacion.empresa}, estado: ${postulacion.estado}`}
      accessibilityHint="Consulta los detalles de esta postulación"
    >
      {/* ICONO */}
      <View
        style={[
          styles.applicationIcon,
          { backgroundColor: colores.campo },
        ]}
      >
        <Ionicons
          name={postulacion.icono}
          size={23}
          color={colores.icono}
        />
      </View>

      {/* INFORMACIÓN */}
      <View style={styles.applicationInfo}>
        <Text
          style={[
            styles.applicationTitle,
            {
              color: colores.texto,
              fontSize: 15 * escala,
            },
          ]}
        >
          {postulacion.puesto}
        </Text>

        <Text
          style={[
            styles.applicationSubtitle,
            {
              color: colores.secundario,
              fontSize: 12 * escala,
            },
          ]}
        >
          {postulacion.empresa} · {postulacion.descripcion}
        </Text>
      </View>

      {/* ESTADO */}
      <View style={styles.statusContainer}>
        <Text
          style={[
            styles.statusText,
            {
              color: colores.texto,
              fontSize: 11 * escala,
            },
          ]}
        >
          {postulacion.estado}
        </Text>

        <Ionicons
          name="chevron-forward"
          size={17}
          color={colores.secundario}
        />
      </View>
    </Pressable>
  );
});

// --------------------------------------------------
// BOTÓN DE FILTRO
// --------------------------------------------------

interface FilterButtonProps {
  nombre: Filtro;
  seleccionado: boolean;
  colores: Palette;
  escala: number;
  onPress: (filtro: Filtro) => void;
}

const FilterButton = memo(function FilterButton({
  nombre,
  seleccionado,
  colores,
  escala,
  onPress,
}: FilterButtonProps) {
  return (
    <Pressable
      onPress={() => onPress(nombre)}
      style={[
        styles.filterButton,
        {
          backgroundColor: seleccionado
            ? colores.morado
            : colores.campo,
          borderColor: seleccionado
            ? colores.morado
            : colores.borde,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: seleccionado }}
    >
      <Text
        style={{
          color: seleccionado
            ? colores.seleccionado
            : colores.texto,
          fontSize: 12 * escala,
          fontWeight: '700',
        }}
      >
        {nombre}
      </Text>
    </Pressable>
  );
});

// --------------------------------------------------
// PANTALLA POSTULACIONES
// --------------------------------------------------

export default function Postulaciones() {

  // ACCESIBILIDAD
  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();
  const altoContraste = useAltoContraste();

  const oscuro = tema === 'oscuro';
  const escala = tamañoTexto;

  // COLORES
  const colores = useMemo<Palette>(
    () =>
      oscuro
        ? {
            fondo: '#252D49',
            tarjeta: '#212B49',
            campo: '#394665',
            boton: '#596A9F',
            textoBoton: '#FFFFFF',
            texto: altoContraste ? '#FFFFFF' : '#F1F2FA',
            secundario: altoContraste ? '#FFFFFF' : '#C4CADB',
            borde: altoContraste ? '#FFFFFF' : '#596783',
            icono: '#D5D9EA',
            morado: '#C8B4FF',
            barra: '#202A47',
            tarjetaSecundaria: '#2E395A',
            seleccionado: '#202A47',
          }
        : {
            fondo: '#F0EFFF',
            tarjeta: '#F8F7FF',
            campo: '#FFFFFF',
            boton: '#405078',
            textoBoton: '#FFFFFF',
            texto: altoContraste ? '#000000' : '#1E293B',
            secundario: altoContraste ? '#333333' : '#6B7280',
            borde: altoContraste ? '#394665' : '#E5E7EB',
            icono: '#405078',
            morado: '#405078',
            barra: '#F8F7FF',
            tarjetaSecundaria: '#FFFFFF',
            seleccionado: '#FFFFFF',
          },
    [oscuro, altoContraste]
  );

  // FILTRO
  const [filtro, setFiltro] = useState<Filtro>('Todas');

  const seleccionarFiltro = useCallback((valor: Filtro) => {
    setFiltro(valor);
  }, []);

  // FILTRAR POSTULACIONES
  const postulacionesFiltradas = useMemo(() => {
    if (filtro === 'Todas') {
      return POSTULACIONES;
    }

    if (filtro === 'En proceso') {
      return POSTULACIONES.filter(
        item =>
          item.estado === 'En proceso' ||
          item.estado === 'Entrevista'
      );
    }

    return POSTULACIONES.filter(
      item => item.estado === 'Finalizada'
    );
  }, [filtro]);

  // CONSULTAR POSTULACIÓN
  const consultarPostulacion = useCallback(
    (postulacion: Postulacion) => {
      Alert.alert(
        postulacion.puesto,
        `Empresa: ${postulacion.empresa}\n\nEstado: ${postulacion.estado}\n\nFecha de postulación: ${postulacion.fecha}\n\n${postulacion.descripcion}.`
      );
    },
    []
  );

  // --------------------------------------------------
  // ENCABEZADO
  // --------------------------------------------------

  const encabezadoLista = (
    <View>

      {/* TÍTULO */}
      <View style={styles.titleContainer}>
        <Text
          style={[
            styles.title,
            {
              color: colores.texto,
              fontSize: 24 * escala,
            },
          ]}
        >
          Mis postulaciones
        </Text>

        <Text
          style={[
            styles.subtitle,
            {
              color: colores.secundario,
              fontSize: 13 * escala,
            },
          ]}
        >
          Consulta cómo van tus solicitudes.
        </Text>
      </View>

      {/* FILTROS */}
      <View style={styles.filtersContainer}>
        {FILTROS.map(item => (
          <FilterButton
            key={item}
            nombre={item}
            seleccionado={filtro === item}
            colores={colores}
            escala={escala}
            onPress={seleccionarFiltro}
          />
        ))}
      </View>

    </View>
  );

  // --------------------------------------------------
  // TARJETA SIGUIENTE PASO
  // --------------------------------------------------

  const siguientePaso = (
    <View
      style={[
        styles.nextStepCard,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
        },
      ]}
    >
      <View style={styles.nextStepHeader}>
        <Ionicons
          name="information-circle-outline"
          size={21}
          color={colores.icono}
        />

        <Text
          style={[
            styles.nextStepTitle,
            {
              color: colores.texto,
              fontSize: 16 * escala,
            },
          ]}
        >
          Tu siguiente paso
        </Text>
      </View>

      <Text
        style={[
          styles.nextStepDescription,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        Revisa el estado de una solicitud para conocer más detalles.
      </Text>
    </View>
  );

  // --------------------------------------------------
  // SIN RESULTADOS
  // --------------------------------------------------

  const contenidoVacio = (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="document-text-outline"
        size={45}
        color={colores.secundario}
      />

      <Text
        style={[
          styles.emptyTitle,
          {
            color: colores.texto,
            fontSize: 17 * escala,
          },
        ]}
      >
        No hay postulaciones
      </Text>

      <Text
        style={[
          styles.emptyDescription,
          {
            color: colores.secundario,
            fontSize: 13 * escala,
          },
        ]}
      >
        Cuando te postules a una vacante, aparecerá aquí.
      </Text>
    </View>
  );

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colores.fondo },
      ]}
    >
      <StatusBar
        barStyle={oscuro ? 'light-content' : 'dark-content'}
      />

      <View style={styles.container}>

        {/* ENCABEZADO SUPERIOR */}
        <View style={styles.header}>

          {/* LOGO */}
          <View style={styles.logoContainer}>

            <View style={styles.logoMark}>

              <View
                style={[
                  styles.logoHead,
                  { backgroundColor: colores.texto },
                ]}
              />

              <View
                style={[
                  styles.logoHead,
                  styles.logoHeadRight,
                  { backgroundColor: colores.texto },
                ]}
              />

              <View
                style={[
                  styles.logoBody,
                  { borderColor: colores.texto },
                ]}
              />

            </View>

            <Text
              style={[
                styles.logoText,
                { color: colores.texto },
              ]}
            >
              IncluJobs
            </Text>

          </View>

          {/* ACCESIBILIDAD */}
          <View style={styles.headerActions}>
            <Accesibilidad variant="login" />
          </View>

        </View>

        {/* LISTA DE POSTULACIONES */}
        <FlatList
          data={postulacionesFiltradas}
          keyExtractor={item => item.id}

          renderItem={({ item }) => (
            <ApplicationCard
              postulacion={item}
              colores={colores}
              escala={escala}
              onPress={consultarPostulacion}
            />
          )}

          ListHeaderComponent={encabezadoLista}

          ListEmptyComponent={contenidoVacio}

          ListFooterComponent={
            postulacionesFiltradas.length > 0
              ? siguientePaso
              : undefined
          }

          contentContainerStyle={styles.listContent}

          showsVerticalScrollIndicator={false}

          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={5}
        />

        {/* NAVEGACIÓN INFERIOR */}
        <NavegacionInferior
          activa="Postulaciones"
          colores={colores}
          escala={escala}
        />

      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// ESTILOS
// --------------------------------------------------

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  // ENCABEZADO
  header: {
    paddingHorizontal: 18,
    paddingTop: 30,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    transform: [{ translateY: 12 }],
  },

  logoMark: {
    width: 38,
    height: 35,
    position: 'relative',
    marginRight: 8,
  },

  logoHead: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    left: 3,
    top: 1,
  },

  logoHeadRight: {
    left: undefined,
    right: 3,
  },

  logoBody: {
    position: 'absolute',
    width: 34,
    height: 20,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 7,
    borderBottomWidth: 0,
    bottom: 2,
    left: 2,
  },

  logoText: {
    fontSize: 21,
    fontWeight: '800',
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    transform: [{ translateY: 2 }],
  },

  // LISTA
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 25,
    flexGrow: 1,
  },

  // TÍTULO
  titleContainer: {
    marginTop: 8,
    marginBottom: 18,
  },

  title: {
    fontWeight: '800',
    marginBottom: 5,
  },

  subtitle: {
    lineHeight: 20,
  },

  // FILTROS
  filtersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },

  filterButton: {
    minHeight: 42,
    paddingHorizontal: 15,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // TARJETAS
  applicationCard: {
    minHeight: 78,
    borderRadius: 15,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 10,
  },

  applicationIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  applicationInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  applicationTitle: {
    fontWeight: '800',
    marginBottom: 4,
  },

  applicationSubtitle: {
    lineHeight: 17,
  },

  statusContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
    maxWidth: 95,
  },

  statusText: {
    fontWeight: '700',
    textAlign: 'right',
  },

  // SIGUIENTE PASO
  nextStepCard: {
    borderRadius: 19,
    borderWidth: 1,
    padding: 17,
    marginTop: 18,
  },

  nextStepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 9,
  },

  nextStepTitle: {
    fontWeight: '800',
  },

  nextStepDescription: {
    lineHeight: 21,
  },

  // SIN RESULTADOS
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 45,
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontWeight: '800',
    marginTop: 12,
    textAlign: 'center',
  },

  emptyDescription: {
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
  },

});
