
import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
  Keyboard,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';
import Accesibilidad from '../components/Accesibilidad';
import {
  useTemaAccesibilidad,
  useTamañoTexto,
} from '../context/AccesibilidadContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import NavegacionInferior from '../components/NavegacionInferior';
import { obtenerVacantes } from './api';
import { useVacantesGuardadas } from '../context/VacantesGuardadasContext';

type Vacante = {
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

export default function Inicio() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();

  const {
    estaGuardada,
    guardarVacante,
    quitarVacante,
  } = useVacantesGuardadas();

  const oscuro = tema === 'oscuro';

  const [busqueda, setBusqueda] = useState('');

  // Vacantes obtenidas desde la API
  const [vacantes, setVacantes] = useState<Vacante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  // Consultar las vacantes públicas
  const cargarVacantes = async () => {
    try {
      setCargando(true);
      setErrorCarga('');

      const respuesta: any = await obtenerVacantes();

      if (!Array.isArray(respuesta.datos)) {
        throw new Error(
          'La respuesta del servidor no contiene una lista de vacantes.'
        );
      }

      const vacantesRecibidas: Vacante[] = respuesta.datos.map(
        (item: any) => ({
          id: String(item.id),
          puesto: String(item.puesto || 'Puesto sin especificar'),
          empresa: String(item.empresa || 'Empresa no especificada'),
          ubicacion: String(item.ubicacion || 'Ubicación no especificada'),
          salario: String(item.salario || 'Salario no especificado'),
          descripcion: String(item.descripcion || ''),
          modalidad: String(item.modalidad || ''),
          jornada: String(item.jornada || ''),
          contrato: String(item.contrato || ''),
          estadoVacante: String(item.estadoVacante || 'Disponible'),
        })
      );

      setVacantes(vacantesRecibidas);
    } catch (error: any) {
      console.log('ERROR AL CARGAR VACANTES:', error);

      setErrorCarga(
        error.message || 'No se pudieron cargar las vacantes.'
      );
    } finally {
      setCargando(false);
    }
  };

  // Cargar vacantes al entrar a Inicio
  useEffect(() => {
    cargarVacantes();
  }, []);

  const colores = oscuro
    ? {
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
      }
    : {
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

  const texto = (tamaño: number) => ({
    fontSize: tamaño * tamañoTexto,
  });

  // Filtrar las vacantes según la búsqueda
  const vacantesFiltradas = useMemo(() => {
    const textoBusqueda = busqueda.trim().toLowerCase();

    if (!textoBusqueda) {
      return vacantes;
    }

    return vacantes.filter(vacante =>
      `${vacante.puesto} ${vacante.empresa} ${vacante.ubicacion}`
        .toLowerCase()
        .includes(textoBusqueda)
    );
  }, [busqueda, vacantes]);

  const buscar = () => {
    Keyboard.dismiss();
  };

  // Abrir el detalle de una vacante
  const verVacante = (vacante: Vacante) => {
    navigation.navigate('DetalleVacante', {
      vacante,
    });
  };

  // Guardar o quitar una vacante
  const alternarGuardada = async (vacante: Vacante) => {
    try {
      if (estaGuardada(vacante.id)) {
        await quitarVacante(vacante.id);

        Alert.alert(
          'Vacante eliminada',
          'La vacante se quitó de tus guardadas.'
        );
      } else {
        await guardarVacante(vacante);

        Alert.alert(
          'Vacante guardada',
          'Puedes encontrarla en tu sección de vacantes guardadas.'
        );
      }
    } catch (error) {
      console.log('ERROR AL ACTUALIZAR VACANTE GUARDADA:', error);

      Alert.alert(
        'Error',
        'No se pudo actualizar tu lista de vacantes guardadas.'
      );
    }
  };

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

        {/* CONTENIDO */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom: 125 + insets.bottom,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* TARJETA DE EMPLEOS */}
          <View
            style={[
              styles.jobsCard,
              {
                backgroundColor: colores.tarjeta,
                borderColor: colores.borde,
              },
            ]}
          >
            {/* TITULO */}
            <View style={styles.jobsHeader}>
              <Text
                style={[
                  styles.jobsTitle,
                  texto(24),
                  { color: colores.texto },
                ]}
              >
                Empleos
              </Text>

              <TouchableOpacity
                style={[
                  styles.jobsButton,
                  { backgroundColor: colores.boton },
                ]}
                onPress={cargarVacantes}
                accessibilityRole="button"
                accessibilityLabel="Actualizar vacantes"
              >
                <Text style={styles.jobsButtonText}>
                  Ver vacantes
                </Text>
              </TouchableOpacity>
            </View>

            {/* BUSCADOR */}
            <View
              style={[
                styles.searchContainer,
                {
                  backgroundColor: colores.campo,
                  borderColor: colores.borde,
                },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={23}
                color={colores.icono}
              />

              <TextInput
                style={[
                  styles.searchInput,
                  texto(15),
                  { color: colores.texto },
                ]}
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Puesto o empresa"
                placeholderTextColor={colores.secundario}
                returnKeyType="search"
                onSubmitEditing={buscar}
                accessibilityLabel="Buscar vacantes por puesto, empresa o ubicación"
              />

              <TouchableOpacity
                style={[
                  styles.searchButton,
                  { backgroundColor: colores.boton },
                ]}
                onPress={buscar}
              >
                <Text style={styles.searchButtonText}>
                  Buscar
                </Text>
              </TouchableOpacity>
            </View>

            {/* GUARDADAS Y FILTROS */}
            <View style={styles.filtersRow}>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: colores.campo,
                    borderColor: colores.borde,
                  },
                ]}
                onPress={() => navigation.navigate('Guardadas')}
                accessibilityRole="button"
                accessibilityLabel="Ver vacantes guardadas"
              >
                <Ionicons
                  name="bookmark-outline"
                  size={18}
                  color={colores.icono}
                />

                <Text
                  style={[
                    styles.filterText,
                    texto(14),
                    { color: colores.texto },
                  ]}
                >
                  Guardadas
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: colores.campo,
                    borderColor: colores.borde,
                  },
                ]}
                onPress={() =>
                  Alert.alert(
                    'Filtros',
                    'Próximamente podrás filtrar las vacantes por ubicación, salario, modalidad, jornada y contrato.'
                  )
                }
                accessibilityRole="button"
                accessibilityLabel="Filtrar vacantes"
              >
                <Ionicons
                  name="filter-outline"
                  size={18}
                  color={colores.icono}
                />

                <Text
                  style={[
                    styles.filterText,
                    texto(14),
                    { color: colores.texto },
                  ]}
                >
                  Filtros
                </Text>
              </TouchableOpacity>
            </View>

            {/* CONTADOR */}
            <Text
              style={[
                styles.counter,
                texto(14),
                { color: colores.texto },
              ]}
            >
              {cargando
                ? 'Cargando vacantes...'
                : `${vacantesFiltradas.length} ${
                    vacantesFiltradas.length === 1
                      ? 'vacante disponible'
                      : 'vacantes disponibles'
                  }`}
            </Text>

            {/* ESTADO DE CARGA */}
            {cargando ? (
              <View style={styles.emptyContainer}>
                <ActivityIndicator
                  size="large"
                  color={colores.boton}
                />

                <Text
                  style={[
                    styles.emptyText,
                    texto(14),
                    { color: colores.secundario },
                  ]}
                >
                  Estamos buscando vacantes disponibles...
                </Text>
              </View>
            ) : errorCarga ? (
              /* ERROR DE CONEXIÓN */
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={42}
                  color={colores.secundario}
                />

                <Text
                  style={[
                    styles.emptyTitle,
                    texto(17),
                    { color: colores.texto },
                  ]}
                >
                  No se pudieron cargar las vacantes
                </Text>

                <Text
                  style={[
                    styles.emptyText,
                    texto(14),
                    { color: colores.secundario },
                  ]}
                >
                  {errorCarga}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.retryButton,
                    { backgroundColor: colores.boton },
                  ]}
                  onPress={cargarVacantes}
                  accessibilityRole="button"
                  accessibilityLabel="Reintentar cargar vacantes"
                >
                  <Text style={styles.jobsButtonText}>
                    Reintentar
                  </Text>
                </TouchableOpacity>
              </View>
            ) : vacantesFiltradas.length > 0 ? (
              /* LISTA DE VACANTES */
              vacantesFiltradas.map(vacante => {
                const guardada = estaGuardada(vacante.id);

                return (
                  <View
                    key={vacante.id}
                    style={[
                      styles.jobItem,
                      {
                        backgroundColor: colores.tarjetaSecundaria,
                        borderColor: colores.borde,
                      },
                    ]}
                  >
                    <View style={styles.jobInfo}>
                      <Text
                        style={[
                          styles.jobTitle,
                          texto(16),
                          { color: colores.texto },
                        ]}
                      >
                        {vacante.puesto}
                      </Text>

                      <Text
                        style={[
                          styles.jobCompany,
                          texto(13),
                          { color: colores.secundario },
                        ]}
                      >
                        {vacante.empresa} · {vacante.ubicacion}
                      </Text>

                      <Text
                        style={[
                          styles.jobSalary,
                          texto(13),
                          { color: colores.texto },
                        ]}
                      >
                        {vacante.salario}
                      </Text>
                    </View>

                    {/* BOTÓN GUARDAR */}
                    <TouchableOpacity
                      style={[
                        styles.bookmarkButton,
                        {
                          backgroundColor: colores.campo,
                          borderColor: colores.borde,
                        },
                      ]}
                      onPress={() => alternarGuardada(vacante)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        guardada
                          ? `Quitar ${vacante.puesto} de guardadas`
                          : `Guardar ${vacante.puesto}`
                      }
                      accessibilityState={{
                        selected: guardada,
                      }}
                    >
                      <Ionicons
                        name={
                          guardada
                            ? 'bookmark'
                            : 'bookmark-outline'
                        }
                        size={21}
                        color={colores.morado}
                      />
                    </TouchableOpacity>

                    {/* VER VACANTE */}
                    <TouchableOpacity
                      style={[
                        styles.viewJobButton,
                        {
                          backgroundColor: colores.campo,
                          borderColor: colores.borde,
                        },
                      ]}
                      onPress={() => verVacante(vacante)}
                      accessibilityRole="button"
                      accessibilityLabel={`Ver vacante de ${vacante.puesto}`}
                    >
                      <Text
                        style={[
                          styles.viewJobText,
                          { color: colores.texto },
                        ]}
                      >
                        Ver vacante
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            ) : (
              /* SIN RESULTADOS */
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="briefcase-outline"
                  size={42}
                  color={colores.secundario}
                />

                <Text
                  style={[
                    styles.emptyTitle,
                    texto(17),
                    { color: colores.texto },
                  ]}
                >
                  {busqueda.trim()
                    ? 'No se encontraron resultados'
                    : 'No hay vacantes disponibles'}
                </Text>

                <Text
                  style={[
                    styles.emptyText,
                    texto(14),
                    { color: colores.secundario },
                  ]}
                >
                  {busqueda.trim()
                    ? 'Intenta buscar con otro puesto, empresa o ubicación.'
                    : 'Las vacantes publicadas por las empresas aparecerán aquí.'}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* NAVEGACIÓN INFERIOR */}
        <NavegacionInferior
          activa="Inicio"
          colores={colores}
          escala={tamañoTexto}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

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

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 125,
  },

  jobsCard: {
    borderRadius: 27,
    borderWidth: 1,
    padding: 17,
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
  },

  jobsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  jobsTitle: {
    fontSize: 24,
    fontWeight: '800',
  },

  jobsButton: {
    minHeight: 40,
    borderRadius: 22,
    paddingHorizontal: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  jobsButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  searchContainer: {
    height: 57,
    borderRadius: 29,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 5,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 10,
  },

  searchButton: {
    height: 47,
    minWidth: 92,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },

  filterButton: {
    minHeight: 43,
    borderRadius: 23,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  filterText: {
    fontWeight: '700',
    marginLeft: 7,
  },

  counter: {
    fontWeight: '800',
    marginBottom: 10,
  },

  jobItem: {
    minHeight: 112,
    borderRadius: 17,
    borderWidth: 1,
    padding: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  jobInfo: {
    flex: 1,
    paddingRight: 8,
  },

  jobTitle: {
    fontWeight: '800',
    marginBottom: 3,
  },

  jobCompany: {
    marginBottom: 2,
  },

  jobSalary: {
    fontWeight: '700',
  },

  bookmarkButton: {
    width: 38,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 7,
  },

  viewJobButton: {
    minHeight: 39,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  viewJobText: {
    fontSize: 12,
    fontWeight: '800',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 15,
  },

  emptyTitle: {
    fontWeight: '800',
    marginTop: 10,
    textAlign: 'center',
  },

  emptyText: {
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 5,
  },

  retryButton: {
    minHeight: 42,
    borderRadius: 22,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
});
