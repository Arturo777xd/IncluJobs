
import React, { memo, useState, useMemo, useCallback } from 'react';

import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Accesibilidad from '../components/Accesibilidad';
import NavegacionInferior from '../components/NavegacionInferior';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
} from '../context/AccesibilidadContext';

import { obtenerPostulaciones } from './api';
import { obtenerToken } from './sesion';

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

type EstadoPostulacion = 'En proceso' | 'Entrevista' | 'Finalizada';

type Filtro = 'Todas' | 'En proceso' | 'Finalizadas';

type Vacante = {
  id: string;
  vacanteId: number;
  puesto: string;
  empresa: string;
  ubicacion?: string;
  salario?: string;
  descripcion?: string;
  modalidad?: string;
  jornada?: string;
  contrato?: string;
  direccion?: string;
  latitud?: number;
  longitud?: number;
  [key: string]: any;
};

type Postulacion = {
  id: string;
  vacanteId: number;
  puesto: string;
  empresa: string;
  descripcion: string;
  estado: EstadoPostulacion;
  fecha: string;
  icono: React.ComponentProps<typeof Ionicons>['name'];
  datosVacante: Vacante;
};

type Palette = {
  fondo: string;
  tarjeta: string;
  campo: string;
  boton: string;
  texto: string;
  secundario: string;
  borde: string;
  icono: string;
  acento: string;
  morado: string;
  barra: string;
  tarjetaSecundaria: string;
};

// --------------------------------------------------
// FILTROS
// --------------------------------------------------

const FILTROS: Filtro[] = [
  'Todas',
  'En proceso',
  'Finalizadas',
];

// --------------------------------------------------
// TARJETA DE POSTULACIÓN
// --------------------------------------------------

type ApplicationCardProps = {
  item: Postulacion;
  colores: Palette;
  escala: number;
  onPress: () => void;
};

const ApplicationCard = memo(
  ({ item, colores, escala, onPress }: ApplicationCardProps) => {

    const colorEstado =
      item.estado === 'Finalizada'
        ? '#C94B4B'
        : item.estado === 'Entrevista'
          ? '#268B54'
          : '#B27A00';

    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.tarjeta,
          {
            backgroundColor: colores.tarjeta,
            borderColor: colores.borde,
            opacity: pressed ? 0.75 : 1,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${item.puesto}, ${item.empresa}. Estado: ${item.estado}. Consultar detalles`}
      >

        <View style={styles.tarjetaSuperior}>

          <View
            style={[
              styles.iconoContenedor,
              { backgroundColor: colores.fondo },
            ]}
          >
            <Ionicons
              name={item.icono}
              size={25}
              color={colores.icono}
            />
          </View>

          <View style={styles.informacion}>

            <Text
              style={[
                styles.puesto,
                {
                  color: colores.texto,
                  fontSize: 16 * escala,
                },
              ]}
            >
              {item.puesto}
            </Text>

            <Text
              style={[
                styles.empresa,
                {
                  color: colores.secundario,
                  fontSize: 13 * escala,
                },
              ]}
            >
              {item.empresa}
            </Text>

          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={colores.secundario}
          />

        </View>

        <View
          style={[
            styles.divisor,
            { backgroundColor: colores.borde },
          ]}
        />

        <View style={styles.tarjetaInferior}>

          <View style={styles.descripcionContenedor}>

            <Ionicons
              name="information-circle-outline"
              size={17}
              color={colores.secundario}
            />

            <Text
              style={[
                styles.descripcion,
                {
                  color: colores.secundario,
                  fontSize: 12 * escala,
                },
              ]}
              numberOfLines={2}
            >
              {item.descripcion}
            </Text>

          </View>

          <View
            style={[
              styles.estadoContenedor,
              { borderColor: colorEstado },
            ]}
          >

            <View
              style={[
                styles.puntoEstado,
                { backgroundColor: colorEstado },
              ]}
            />

            <Text
              style={[
                styles.estadoTexto,
                {
                  color: colorEstado,
                  fontSize: 11 * escala,
                },
              ]}
            >
              {item.estado}
            </Text>

          </View>

        </View>

        <Text
          style={[
            styles.fecha,
            { color: colores.secundario },
          ]}
        >
          Fecha de postulación: {item.fecha || 'No disponible'}
        </Text>

      </Pressable>
    );
  },
);

// --------------------------------------------------
// BOTÓN DE FILTRO
// --------------------------------------------------

type FilterButtonProps = {
  filtro: Filtro;
  seleccionado: boolean;
  colores: Palette;
  escala: number;
  onPress: () => void;
};

const FilterButton = memo(
  ({
    filtro,
    seleccionado,
    colores,
    escala,
    onPress,
  }: FilterButtonProps) => {

    return (
      <Pressable
        onPress={onPress}
        style={[
          styles.filtroBoton,
          {
            backgroundColor: seleccionado
              ? colores.boton
              : colores.campo,
            borderColor: colores.borde,
          },
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: seleccionado }}
      >

        <Text
          style={[
            styles.filtroTexto,
            {
              color: seleccionado ? '#FFFFFF' : colores.texto,
              fontSize: 13 * escala,
            },
          ]}
        >
          {filtro}
        </Text>

      </Pressable>
    );
  },
);

// --------------------------------------------------
// PANTALLA PRINCIPAL
// --------------------------------------------------

export default function Postulaciones() {

  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  // ACCESIBILIDAD

  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();

  const oscuro = tema === 'oscuro';

  const escala = tamañoTexto;

  // COLORES: MISMA PALETA QUE INICIO

  const colores = useMemo<Palette>(() => {

    if (oscuro) {
      return {
        fondo: '#252D49',
        tarjeta: '#394665',
        campo: '#394665',
        boton: '#596A9F',
        texto: '#F1F2FA',
        secundario: '#AAB7D0',
        borde: '#596A9F',
        icono: '#AAB7D0',
        acento: '#AAB7D0',
        morado: '#C4B5FD',
        barra: '#252D49',
        tarjetaSecundaria: '#394665',
      };
    }

    return {
      fondo: '#F1F3F7',
      tarjeta: '#FFFFFF',
      campo: '#FFFFFF',
      boton: '#405078',
      texto: '#1E293B',
      secundario: '#64748B',
      borde: '#D5DCE8',
      icono: '#405078',
      acento: '#405078',
      morado: '#405078',
      barra: '#F1F3F7',
      tarjetaSecundaria: '#FFFFFF',
    };

  }, [oscuro]);

  const texto = (tamaño: number) => ({
    fontSize: tamaño * escala,
  });

  // ESTADOS

  const [filtro, setFiltro] = useState<Filtro>('Todas');

  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);

  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState('');

  // --------------------------------------------------
  // CONSULTAR POSTULACIONES
  // --------------------------------------------------

  const cargarPostulaciones = useCallback(async () => {

    try {

      setCargando(true);
      setError('');

      const token = await obtenerToken();

      if (!token) {
        throw new Error(
          'Tu sesión ha expirado. Inicia sesión nuevamente.'
        );
      }

      console.log('INICIANDO CONSULTA DE POSTULACIONES...');

      const respuesta = await obtenerPostulaciones(token);

      console.log(
        'POSTULACIONES RECIBIDAS:',
        JSON.stringify(respuesta, null, 2)
      );

      const datos = Array.isArray(respuesta?.datos)
        ? respuesta.datos
        : [];

      const adaptadas: Postulacion[] = datos.map((item: any) => {

        const estadoOriginal = String(
          item.estado || ''
        ).toLowerCase();

        let estado: EstadoPostulacion = 'En proceso';

        if (estadoOriginal === 'entrevista') {
          estado = 'Entrevista';
        } else if (
          [
            'finalizada',
            'rechazada',
            'contratada',
            'cancelada',
            'completada',
          ].includes(estadoOriginal)
        ) {
          estado = 'Finalizada';
        }

        const historial = Array.isArray(item.historial)
          ? item.historial
          : [];

        const ultimoHistorial =
          historial.length > 0
            ? historial[historial.length - 1]
            : null;

        return {
          id: String(item.id),
          vacanteId: Number(item.vacanteId),

          puesto: item.puesto || 'Puesto sin especificar',

          empresa: item.empresa || 'Empresa no especificada',

          descripcion:
            ultimoHistorial?.descripcion ||
            'Tu solicitud está en seguimiento.',

          estado,

          fecha: item.fecha || '',

          icono: 'briefcase-outline',

          datosVacante: {
            ...item,
            id: String(item.vacanteId),
          },
        };
      });

      setPostulaciones(adaptadas);

      console.log(
        'RESULTADO DE MIS POSTULACIONES:',
        JSON.stringify(adaptadas, null, 2)
      );

    } catch (error: any) {

      console.log(
        'ERROR AL CARGAR POSTULACIONES:',
        error.message
      );

      setError(
        error.message ||
        'No se pudieron cargar tus postulaciones.'
      );

    } finally {

      setCargando(false);

    }

  }, []);

  // ACTUALIZAR AL ENTRAR A LA PANTALLA

  useFocusEffect(
    useCallback(() => {
      cargarPostulaciones();
    }, [cargarPostulaciones])
  );

  // --------------------------------------------------
  // FILTROS
  // --------------------------------------------------

  const postulacionesFiltradas = useMemo(() => {

    if (filtro === 'Todas') {
      return postulaciones;
    }

    if (filtro === 'En proceso') {
      return postulaciones.filter(
        item =>
          item.estado === 'En proceso' ||
          item.estado === 'Entrevista'
      );
    }

    return postulaciones.filter(
      item => item.estado === 'Finalizada'
    );

  }, [filtro, postulaciones]);

  // --------------------------------------------------
  // ABRIR DETALLES
  // --------------------------------------------------

  const consultarPostulacion = (postulacion: Postulacion) => {

    navigation.navigate('DetalleVacante', {
      vacante: {
        ...postulacion.datosVacante,
        id: String(postulacion.vacanteId),
      },
      desdePostulaciones: true,
    });

  };

  // --------------------------------------------------
  // CONTENIDO VACÍO, CARGANDO O ERROR
  // --------------------------------------------------

  const contenidoVacio = () => {

    if (cargando) {
      return (
        <View style={styles.emptyContainer}>

          <Ionicons
            name="hourglass-outline"
            size={45}
            color={colores.icono}
          />

          <Text
            style={[
              styles.emptyTitle,
              texto(17),
              { color: colores.texto },
            ]}
          >
            Cargando tus postulaciones...
          </Text>

          <Text
            style={[
              styles.emptyText,
              texto(14),
              { color: colores.secundario },
            ]}
          >
            Estamos consultando tus solicitudes.
          </Text>

        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.emptyContainer}>

          <Ionicons
            name="cloud-offline-outline"
            size={45}
            color={colores.secundario}
          />

          <Text
            style={[
              styles.emptyTitle,
              texto(17),
              { color: colores.texto },
            ]}
          >
            No pudimos cargar tus postulaciones
          </Text>

          <Text
            style={[
              styles.emptyText,
              texto(14),
              { color: colores.secundario },
            ]}
          >
            {error}
          </Text>

          <TouchableOpacity
            style={[
              styles.retryButton,
              { backgroundColor: colores.boton },
            ]}
            onPress={cargarPostulaciones}
            accessibilityRole="button"
            accessibilityLabel="Reintentar cargar postulaciones"
          >
            <Text style={styles.retryButtonText}>
              Reintentar
            </Text>
          </TouchableOpacity>

        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>

        <Ionicons
          name="briefcase-outline"
          size={45}
          color={colores.secundario}
        />

        <Text
          style={[
            styles.emptyTitle,
            texto(17),
            { color: colores.texto },
          ]}
        >
          No hay postulaciones
        </Text>

        <Text
          style={[
            styles.emptyText,
            texto(14),
            { color: colores.secundario },
          ]}
        >
          Cuando te postules a una vacante, aparecerá aquí
          para que puedas consultar su seguimiento.
        </Text>

      </View>
    );
  };

  // --------------------------------------------------
  // ENCABEZADO DE LA LISTA
  // --------------------------------------------------

  const encabezado = (

    <View>

      <Text
        style={[
          styles.titulo,
          texto(24),
          { color: colores.texto },
        ]}
      >
        Mis postulaciones
      </Text>

      <Text
        style={[
          styles.subtitulo,
          texto(14),
          { color: colores.secundario },
        ]}
      >
        Consulta el estado de las vacantes a las que te has postulado.
      </Text>

      {/* RESUMEN */}

      <View
        style={[
          styles.resumen,
          {
            backgroundColor: colores.tarjeta,
            borderColor: colores.borde,
          },
        ]}
      >

        <View
          style={[
            styles.resumenIcono,
            { backgroundColor: colores.fondo },
          ]}
        >
          <Ionicons
            name="document-text-outline"
            size={27}
            color={colores.icono}
          />
        </View>

        <View>

          <Text
            style={[
              styles.resumenNumero,
              texto(22),
              { color: colores.texto },
            ]}
          >
            {postulaciones.length}
          </Text>

          <Text
            style={[
              styles.resumenTexto,
              texto(12),
              { color: colores.secundario },
            ]}
          >
            Postulaciones registradas
          </Text>

        </View>

      </View>

      {/* FILTROS */}

      <Text
        style={[
          styles.seccionTitulo,
          texto(17),
          { color: colores.texto },
        ]}
      >
        Mis solicitudes
      </Text>

      <View style={styles.filtros}>

        {FILTROS.map(opcion => (

          <FilterButton
            key={opcion}
            filtro={opcion}
            seleccionado={filtro === opcion}
            colores={colores}
            escala={escala}
            onPress={() => setFiltro(opcion)}
          />

        ))}

      </View>

    </View>
  );

  // --------------------------------------------------
  // RENDER PRINCIPAL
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

      <View
        style={[
          styles.container,
          { backgroundColor: colores.fondo },
        ]}
      >

        {/* ENCABEZADO */}

        <View style={styles.header}>

          <View style={styles.logoSection}>

            <View style={styles.logo}>

              <View
                style={[
                  styles.logoCabeza,
                  { backgroundColor: colores.texto },
                ]}
              />

              <View
                style={[
                  styles.logoCabeza,
                  {
                    backgroundColor: colores.texto,
                    left: undefined,
                    right: 3,
                  },
                ]}
              />

              <View
                style={[
                  styles.logoCuerpo,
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

        </View>

        {/* NOTIFICACIONES + ACCESIBILIDAD */}

        <View style={styles.actionsRow}>

          <TouchableOpacity
            style={[
              styles.notificationButton,
              {
                backgroundColor: colores.campo,
                borderColor: colores.borde,
              },
            ]}
            onPress={() =>
              Alert.alert(
                'Notificaciones',
                'Aquí aparecerán tus notificaciones.'
              )
            }
            accessibilityRole="button"
            accessibilityLabel="Notificaciones"
          >

            <Ionicons
              name="notifications-outline"
              size={21}
              color={colores.icono}
            />

            <Text
              style={[
                styles.notificationText,
                texto(14),
                { color: colores.texto },
              ]}
            >
              Notificaciones
            </Text>

            <View
              style={[
                styles.notificationBadge,
                { backgroundColor: colores.boton },
              ]}
            >
              <Text style={styles.badgeText}>0</Text>
            </View>

          </TouchableOpacity>

          <Accesibilidad variant="login" />

        </View>

        {/* CONTENIDO DE POSTULACIONES */}

        <FlatList
          data={postulacionesFiltradas}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (

            <ApplicationCard
              item={item}
              colores={colores}
              escala={escala}
              onPress={() => consultarPostulacion(item)}
            />

          )}
          ListHeaderComponent={encabezado}
          ListEmptyComponent={contenidoVacio}
          contentContainerStyle={[
            styles.lista,
            {
              paddingBottom: 125 + insets.bottom,
            },
          ]}
          showsVerticalScrollIndicator={false}
        />

        {/* NAVEGACIÓN INFERIOR */}

        <NavegacionInferior
          activa="Postulaciones"
          colores={colores}
          escala={tamañoTexto}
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
    paddingHorizontal: 24,
    paddingTop: 20,
  },

  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },

  logo: {
    width: 38,
    height: 35,
    position: 'relative',
    marginRight: 8,
  },

  logoCabeza: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    left: 3,
    top: 1,
  },

  logoCuerpo: {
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

  // ACCIONES SUPERIORES

  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 10,
  },

  notificationButton: {
    minHeight: 48,
    borderRadius: 25,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    marginTop: 20,
  },

  notificationText: {
    fontWeight: '700',
    marginLeft: 9,
  },

  notificationBadge: {
    position: 'absolute',
    right: -4,
    top: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  // LISTA

  lista: {
    paddingHorizontal: 24,
    paddingTop: 8,
    flexGrow: 1,
  },

  titulo: {
    fontWeight: '800',
    marginBottom: 7,
  },

  subtitulo: {
    lineHeight: 21,
    marginBottom: 20,
  },

  // RESUMEN

  resumen: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 17,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 25,
    elevation: 3,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
  },

  resumenIcono: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  resumenNumero: {
    fontWeight: '800',
  },

  resumenTexto: {
    marginTop: 2,
  },

  seccionTitulo: {
    fontWeight: '800',
    marginBottom: 13,
  },

  // FILTROS

  filtros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 15,
  },

  filtroBoton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 22,
    borderWidth: 1,
  },

  filtroTexto: {
    fontWeight: '700',
  },

  // TARJETAS

  tarjeta: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
  },

  tarjetaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconoContenedor: {
    width: 48,
    height: 48,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  informacion: {
    flex: 1,
  },

  puesto: {
    fontWeight: '800',
    marginBottom: 4,
  },

  empresa: {
    fontWeight: '500',
  },

  divisor: {
    height: 1,
    marginVertical: 14,
  },

  tarjetaInferior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  descripcionContenedor: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  descripcion: {
    flex: 1,
    lineHeight: 17,
  },

  estadoContenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
  },

  puntoEstado: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  estadoTexto: {
    fontWeight: '700',
  },

  fecha: {
    fontSize: 11,
    marginTop: 13,
  },

  // ESTADOS VACÍOS

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontWeight: '800',
    marginTop: 12,
    textAlign: 'center',
  },

  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 7,
  },

  retryButton: {
    minHeight: 42,
    borderRadius: 22,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

});

