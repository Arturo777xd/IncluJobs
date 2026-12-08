
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import {
  obtenerEmpresasAdmin,
  actualizarEstadoEmpresaAdmin,
  consultarSesion,
  cerrarSesion,
} from './api';

import {
  obtenerToken,
  eliminarToken,
} from './sesion';

type EstadoEmpresa =
  | 'pendiente'
  | 'aprobada'
  | 'rechazada'
  | 'bloqueada';

type Filtro = 'todas' | EstadoEmpresa;

type Empresa = {
  id: number;
  nombre: string;
  correo: string;
  ubicacion?: string;
  documentacion?: string;
  fecha?: string;
  estado: EstadoEmpresa;
};

export default function Admin({ navigation }: any) {
  const [filtro, setFiltro] = useState<Filtro>('pendiente');
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [actualizando, setActualizando] = useState(false);

  // Cargar empresas desde el servidor
  const cargarEmpresas = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const token = await obtenerToken();

      if (!token) {
        throw new Error(
          'No se encontró una sesión. Inicia sesión nuevamente.'
        );
      }

      const respuesta: any = await obtenerEmpresasAdmin(token);

      console.log(
        'RESPUESTA EMPRESAS ADMIN:',
        JSON.stringify(respuesta, null, 2)
      );

      if (!Array.isArray(respuesta.datos)) {
        throw new Error(
          'El servidor no devolvió una lista de empresas válida.'
        );
      }

      setEmpresas(respuesta.datos);
    } catch (error: any) {
      setError(
        error.message || 'No se pudieron cargar las empresas.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  // Cerrar sesión administrativa
  const cerrarSesionAdmin = async () => {
    try {
      const token = await obtenerToken();

      if (token) {
        await cerrarSesion(token);
      }
    } catch (error) {
      console.log(
        'No se pudo cerrar la sesión en el servidor:',
        error
      );
    } finally {
      await eliminarToken();

      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  // Confirmar cierre de sesión
  const confirmarCierreSesion = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que deseas salir del panel administrativo?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: cerrarSesionAdmin,
        },
      ]
    );
  };

  useEffect(() => {
    cargarEmpresas();
  }, [cargarEmpresas]);

  // Opciones de filtrado
  const filtros: { id: Filtro; nombre: string }[] = [
    { id: 'todas', nombre: 'Todas' },
    { id: 'pendiente', nombre: 'Pendientes' },
    { id: 'aprobada', nombre: 'Aprobadas' },
    { id: 'rechazada', nombre: 'Rechazadas' },
    { id: 'bloqueada', nombre: 'Bloqueadas' },
  ];

  const empresasFiltradas =
    filtro === 'todas'
      ? empresas
      : empresas.filter(empresa => empresa.estado === filtro);

  // Cambiar estado de una empresa
  const cambiarEstado = async (
    id: number,
    estado: EstadoEmpresa
  ) => {
    try {
      const token = await obtenerToken();

      if (!token) {
        throw new Error(
          'No se encontró una sesión administrativa.'
        );
      }

      const sesion: any = await consultarSesion(token);

      if (sesion?.usuario?.rol !== 'admin') {
        throw new Error(
          'La sesión no corresponde a un administrador.'
        );
      }

      setActualizando(true);

      await actualizarEstadoEmpresaAdmin(token, id, estado);

      // Actualizar la tarjeta después de la respuesta exitosa
      setEmpresas(actuales =>
        actuales.map(empresa =>
          empresa.id === id
            ? { ...empresa, estado }
            : empresa
        )
      );

      Alert.alert(
        'Estado actualizado',
        `La empresa ahora está ${nombreEstado(estado).toLowerCase()}.`
      );

    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message ||
          'No se pudo actualizar el estado de la empresa.'
      );
    } finally {
      setActualizando(false);
    }
  };

  // Contar empresas por estado
  const contar = (estado: EstadoEmpresa) =>
    empresas.filter(
      empresa => empresa.estado === estado
    ).length;

  // Nombre del estado
  const nombreEstado = (estado: EstadoEmpresa) => {
    const nombres: Record<EstadoEmpresa, string> = {
      pendiente: 'Pendiente',
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
      bloqueada: 'Bloqueada',
    };

    return nombres[estado];
  };

  // Color del estado
  const colorEstado = (estado: EstadoEmpresa) => {
    const colores: Record<EstadoEmpresa, string> = {
      pendiente: '#D69A35',
      aprobada: '#31966B',
      rechazada: '#D65B5B',
      bloqueada: '#858BA0',
    };

    return colores[estado];
  };

  // Acciones disponibles según el estado
  const renderAcciones = (empresa: Empresa) => {
    switch (empresa.estado) {
      case 'pendiente':
        return (
          <View style={estilos.acciones}>
            <Pressable
              style={[
                estilos.botonAccion,
                estilos.botonAprobar,
              ]}
              disabled={actualizando}
              onPress={() =>
                cambiarEstado(empresa.id, 'aprobada')
              }
              accessibilityRole="button"
              accessibilityLabel={`Aprobar a ${empresa.nombre}`}
            >
              <Ionicons
                name="checkmark"
                size={17}
                color="#FFFFFF"
              />
              <Text style={estilos.textoBotonBlanco}>
                Aprobar
              </Text>
            </Pressable>

            <Pressable
              style={[
                estilos.botonAccion,
                estilos.botonRechazar,
              ]}
              disabled={actualizando}
              onPress={() =>
                cambiarEstado(empresa.id, 'rechazada')
              }
              accessibilityRole="button"
              accessibilityLabel={`Rechazar a ${empresa.nombre}`}
            >
              <Ionicons
                name="close"
                size={17}
                color="#FFFFFF"
              />
              <Text style={estilos.textoBotonBlanco}>
                Rechazar
              </Text>
            </Pressable>
          </View>
        );

      case 'aprobada':
        return (
          <Pressable
            style={[
              estilos.botonAccion,
              estilos.botonSecundario,
            ]}
            disabled={actualizando}
            onPress={() =>
              Alert.alert(
                'Bloquear empresa',
                `¿Deseas bloquear a ${empresa.nombre}?`,
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Bloquear',
                    style: 'destructive',
                    onPress: () =>
                      cambiarEstado(empresa.id, 'bloqueada'),
                  },
                ]
              )
            }
            accessibilityRole="button"
          >
            <Ionicons
              name="lock-closed-outline"
              size={17}
              color="#68718D"
            />
            <Text style={estilos.textoBotonSecundario}>
              Bloquear empresa
            </Text>
          </Pressable>
        );

      case 'bloqueada':
        return (
          <Pressable
            style={[
              estilos.botonAccion,
              estilos.botonAprobar,
            ]}
            disabled={actualizando}
            onPress={() =>
              Alert.alert(
                'Desbloquear empresa',
                `¿Deseas permitir nuevamente el acceso de ${empresa.nombre}?`,
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Desbloquear',
                    onPress: () =>
                      cambiarEstado(empresa.id, 'aprobada'),
                  },
                ]
              )
            }
            accessibilityRole="button"
          >
            <Ionicons
              name="lock-open-outline"
              size={17}
              color="#FFFFFF"
            />
            <Text style={estilos.textoBotonBlanco}>
              Desbloquear
            </Text>
          </Pressable>
        );

      case 'rechazada':
        return (
          <Pressable
            style={[
              estilos.botonAccion,
              estilos.botonSecundario,
            ]}
            disabled={actualizando}
            onPress={() =>
              Alert.alert(
                'Reabrir solicitud',
                `¿Deseas cambiar la solicitud de ${empresa.nombre} a pendiente?`,
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Reabrir',
                    onPress: () =>
                      cambiarEstado(empresa.id, 'pendiente'),
                  },
                ]
              )
            }
            accessibilityRole="button"
          >
            <Ionicons
              name="refresh-outline"
              size={17}
              color="#68718D"
            />
            <Text style={estilos.textoBotonSecundario}>
              Reabrir solicitud
            </Text>
          </Pressable>
        );
    }
  };

  return (
    <View style={estilos.contenedor}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Encabezado */}
        <View style={estilos.encabezado}>
          <View>
            <Text style={estilos.etiqueta}>
              INCLUJOBS
            </Text>

            <Text style={estilos.titulo}>
              Panel administrativo
            </Text>

            <Text style={estilos.subtitulo}>
              Gestiona las cuentas y solicitudes de empresas.
            </Text>
          </View>

          <View style={estilos.iconoAdmin}>
            <Ionicons
              name="shield-checkmark-outline"
              size={27}
              color="#414D72"
            />
          </View>
        </View>

        {/* Identificación del administrador */}
        <View style={estilos.tarjetaAdmin}>
          <View style={estilos.iconoUsuario}>
            <Ionicons
              name="person-outline"
              size={25}
              color="#FFFFFF"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={estilos.nombreAdmin}>
              Administrador
            </Text>

            <Text style={estilos.textoAdmin}>
              Cuenta de administración
            </Text>
          </View>

          <Pressable
            onPress={confirmarCierreSesion}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
            style={estilos.botonCerrarSesion}
          >
            <Ionicons
              name="log-out-outline"
              size={23}
              color="#D65B5B"
            />
          </Pressable>
        </View>

        {/* Resumen general */}
        <Text style={estilos.tituloSeccion}>
          Resumen general
        </Text>

        <View style={estilos.resumen}>
          <View style={estilos.tarjetaResumen}>
            <Ionicons
              name="business-outline"
              size={23}
              color="#414D72"
            />
            <Text style={estilos.numeroResumen}>
              {empresas.length}
            </Text>
            <Text style={estilos.textoResumen}>
              Total de empresas
            </Text>
          </View>

          <View style={estilos.tarjetaResumen}>
            <Ionicons
              name="time-outline"
              size={23}
              color="#D69A35"
            />
            <Text style={estilos.numeroResumen}>
              {contar('pendiente')}
            </Text>
            <Text style={estilos.textoResumen}>
              Pendientes
            </Text>
          </View>

          <View style={estilos.tarjetaResumen}>
            <Ionicons
              name="checkmark-circle-outline"
              size={23}
              color="#31966B"
            />
            <Text style={estilos.numeroResumen}>
              {contar('aprobada')}
            </Text>
            <Text style={estilos.textoResumen}>
              Aprobadas
            </Text>
          </View>

          <View style={estilos.tarjetaResumen}>
            <Ionicons
              name="close-circle-outline"
              size={23}
              color="#D65B5B"
            />
            <Text style={estilos.numeroResumen}>
              {contar('rechazada')}
            </Text>
            <Text style={estilos.textoResumen}>
              Rechazadas
            </Text>
          </View>

          <View style={estilos.tarjetaResumen}>
            <Ionicons
              name="lock-closed-outline"
              size={23}
              color="#858BA0"
            />
            <Text style={estilos.numeroResumen}>
              {contar('bloqueada')}
            </Text>
            <Text style={estilos.textoResumen}>
              Bloqueadas
            </Text>
          </View>
        </View>

        {/* Gestión de empresas */}
        <View style={estilos.encabezadoSeccion}>
          <View>
            <Text style={estilos.tituloSeccion}>
              Gestión de empresas
            </Text>

            <Text style={estilos.descripcionSeccion}>
              Revisa y administra las solicitudes.
            </Text>
          </View>

          <Pressable
            onPress={cargarEmpresas}
            disabled={cargando}
            style={estilos.botonActualizar}
            accessibilityRole="button"
            accessibilityLabel="Actualizar empresas"
          >
            <Ionicons
              name="refresh-outline"
              size={23}
              color="#414D72"
            />
          </Pressable>
        </View>

        {/* Filtros */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.listaFiltros}
        >
          {filtros.map(item => (
            <Pressable
              key={item.id}
              style={[
                estilos.botonFiltro,
                filtro === item.id &&
                  estilos.botonFiltroActivo,
              ]}
              onPress={() => setFiltro(item.id)}
              accessibilityRole="button"
              accessibilityState={{
                selected: filtro === item.id,
              }}
            >
              <Text
                style={[
                  estilos.textoFiltro,
                  filtro === item.id &&
                    estilos.textoFiltroActivo,
                ]}
              >
                {item.nombre}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Listado de empresas */}
        <View style={estilos.listaEmpresas}>
          {cargando ? (
            <View style={estilos.tarjetaVacia}>
              <ActivityIndicator
                size="large"
                color="#414D72"
              />
              <Text style={estilos.tituloVacio}>
                Cargando empresas...
              </Text>
            </View>
          ) : error ? (
            <View style={estilos.tarjetaVacia}>
              <Ionicons
                name="alert-circle-outline"
                size={38}
                color="#D65B5B"
              />

              <Text style={estilos.tituloVacio}>
                No se pudieron cargar las empresas
              </Text>

              <Text style={estilos.textoVacio}>
                {error}
              </Text>

              <Pressable
                onPress={cargarEmpresas}
                style={estilos.botonReintentar}
              >
                <Text style={estilos.textoReintentar}>
                  Reintentar
                </Text>
              </Pressable>
            </View>
          ) : empresasFiltradas.length === 0 ? (
            <View style={estilos.tarjetaVacia}>
              <Ionicons
                name="business-outline"
                size={38}
                color="#858BA0"
              />

              <Text style={estilos.tituloVacio}>
                No hay empresas en esta categoría
              </Text>

              <Text style={estilos.textoVacio}>
                Cuando existan empresas con este estado,
                aparecerán aquí.
              </Text>
            </View>
          ) : (
            empresasFiltradas.map(empresa => (
              <View
                key={empresa.id}
                style={estilos.tarjetaEmpresa}
              >
                {/* Datos principales */}
                <View style={estilos.filaEmpresa}>
                  <View style={estilos.iconoEmpresa}>
                    <Ionicons
                      name="business-outline"
                      size={23}
                      color="#414D72"
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={estilos.nombreEmpresa}>
                      {empresa.nombre || 'Empresa sin nombre'}
                    </Text>

                    <Text style={estilos.correoEmpresa}>
                      {empresa.correo || 'Sin correo registrado'}
                    </Text>
                  </View>
                </View>

                {/* Información */}
                <View style={estilos.datosEmpresa}>
                  <View style={estilos.dato}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color="#858BA0"
                    />

                    <Text style={estilos.textoDato}>
                      {empresa.ubicacion || 'Ubicación no disponible'}
                    </Text>
                  </View>

                  <View style={estilos.dato}>
                    <Ionicons
                      name="document-text-outline"
                      size={16}
                      color="#858BA0"
                    />

                    <Text style={estilos.textoDato}>
                      {empresa.documentacion
                        ? `Documento: ${empresa.documentacion}`
                        : 'Sin documentación registrada'}
                    </Text>
                  </View>

                  {empresa.fecha ? (
                    <View style={estilos.dato}>
                      <Ionicons
                        name="calendar-outline"
                        size={16}
                        color="#858BA0"
                      />

                      <Text style={estilos.textoDato}>
                        Solicitud: {empresa.fecha}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Estado */}
                <View style={estilos.filaEstado}>
                  <Text style={estilos.etiquetaEstado}>
                    Estado
                  </Text>

                  <View
                    style={[
                      estilos.insigniaEstado,
                      {
                        backgroundColor:
                          colorEstado(empresa.estado) + '20',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        estilos.textoEstado,
                        {
                          color: colorEstado(empresa.estado),
                        },
                      ]}
                    >
                      {nombreEstado(empresa.estado)}
                    </Text>
                  </View>
                </View>

                <View style={estilos.separador} />

                {/* Acciones */}
                {renderAcciones(empresa)}
              </View>
            ))
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Indicador de actualización */}
      {actualizando && (
        <View style={estilos.capaCarga}>
          <ActivityIndicator
            size="large"
            color="#FFFFFF"
          />
          <Text style={estilos.textoCarga}>
            Actualizando empresa...
          </Text>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F5FC',
  },

  encabezado: {
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  etiqueta: {
    color: '#68718D',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  titulo: {
    color: '#26314F',
    fontSize: 23,
    fontWeight: '700',
    marginTop: 5,
  },

  subtitulo: {
    color: '#858BA0',
    fontSize: 13,
    marginTop: 5,
    maxWidth: 260,
  },

  iconoAdmin: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#E8EAF3',
    justifyContent: 'center',
    alignItems: 'center',
  },

  tarjetaAdmin: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    elevation: 2,
  },

  iconoUsuario: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#414D72',
    justifyContent: 'center',
    alignItems: 'center',
  },

  nombreAdmin: {
    color: '#26314F',
    fontSize: 15,
    fontWeight: '700',
  },

  textoAdmin: {
    color: '#858BA0',
    fontSize: 12,
    marginTop: 4,
  },

  botonCerrarSesion: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tituloSeccion: {
    color: '#26314F',
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: 22,
    marginTop: 25,
    marginBottom: 13,
  },

  resumen: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 20,
    gap: 12,
  },

  tarjetaResumen: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 15,
    elevation: 2,
  },

  numeroResumen: {
    color: '#26314F',
    fontSize: 25,
    fontWeight: '700',
    marginTop: 10,
  },

  textoResumen: {
    color: '#858BA0',
    fontSize: 12,
    marginTop: 3,
  },

  encabezadoSeccion: {
    marginTop: 7,
    marginRight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  descripcionSeccion: {
    color: '#858BA0',
    fontSize: 12,
    marginHorizontal: 22,
    marginTop: -7,
  },

  botonActualizar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E8EAF3',
    justifyContent: 'center',
    alignItems: 'center',
  },

  listaFiltros: {
    paddingHorizontal: 20,
    paddingVertical: 17,
    gap: 8,
  },

  botonFiltro: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E5EF',
  },

  botonFiltroActivo: {
    backgroundColor: '#414D72',
    borderColor: '#414D72',
  },

  textoFiltro: {
    color: '#68718D',
    fontSize: 12,
    fontWeight: '600',
  },

  textoFiltroActivo: {
    color: '#FFFFFF',
  },

  listaEmpresas: {
    paddingHorizontal: 20,
    gap: 13,
  },

  tarjetaEmpresa: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
  },

  filaEmpresa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconoEmpresa: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#E8EAF3',
    justifyContent: 'center',
    alignItems: 'center',
  },

  nombreEmpresa: {
    color: '#26314F',
    fontSize: 15,
    fontWeight: '700',
  },

  correoEmpresa: {
    color: '#858BA0',
    fontSize: 12,
    marginTop: 4,
  },

  datosEmpresa: {
    gap: 9,
    marginTop: 17,
  },

  dato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  textoDato: {
    color: '#68718D',
    fontSize: 12,
    flex: 1,
  },

  filaEstado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 17,
  },

  etiquetaEstado: {
    color: '#858BA0',
    fontSize: 12,
  },

  insigniaEstado: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },

  textoEstado: {
    fontSize: 11,
    fontWeight: '700',
  },

  separador: {
    height: 1,
    backgroundColor: '#ECEEF4',
    marginVertical: 15,
  },

  acciones: {
    flexDirection: 'row',
    gap: 9,
  },

  botonAccion: {
    minHeight: 42,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  botonAprobar: {
    flex: 1,
    backgroundColor: '#31966B',
  },

  botonRechazar: {
    flex: 1,
    backgroundColor: '#D65B5B',
  },

  botonSecundario: {
    backgroundColor: '#F1F2F8',
    alignSelf: 'flex-start',
  },

  textoBotonBlanco: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  textoBotonSecundario: {
    color: '#68718D',
    fontSize: 12,
    fontWeight: '700',
  },

  tarjetaVacia: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },

  tituloVacio: {
    color: '#26314F',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 13,
    textAlign: 'center',
  },

  textoVacio: {
    color: '#858BA0',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },

  botonReintentar: {
    marginTop: 12,
    padding: 10,
  },

  textoReintentar: {
    color: '#414D72',
    fontSize: 15,
    fontWeight: 'bold',
  },

  capaCarga: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(38, 49, 79, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  textoCarga: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
});
