
import React, { useState } from 'react';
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

import { Ionicons } from '@react-native-vector-icons/ionicons';

import {
  obtenerPostulacionesEmpresa,
} from './api';

import { obtenerToken } from './sesion';

type Seccion = 'inicio' | 'vacantes' | 'candidatos';

type Postulacion = {
  id: number;
  vacanteId: number;
  puesto: string;
  nombre: string;
  perfil: Record<string, any>;
  perfilActual: boolean;
  fecha: string;
  estado: string;
};

export default function Empresa({ navigation }: any) {
  const [seccion, setSeccion] = useState<Seccion>('inicio');
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);
  const [cargando, setCargando] = useState(false);

  const colores = {
    fondo: '#F5F5FC',
    tarjeta: '#FFFFFF',
    principal: '#414D72',
    texto: '#26314F',
    secundario: '#858BA0',
    borde: '#E9E9F1',
  };

  // CONSULTAR POSTULACIONES DE LA EMPRESA
  const consultarPostulaciones = async () => {
    try {
      setCargando(true);

      const token = await obtenerToken();

      if (!token) {
        throw new Error('No hay una sesión activa.');
      }

      const respuesta = await obtenerPostulacionesEmpresa(token);

      const datos = respuesta?.datos;

      if (!Array.isArray(datos)) {
        throw new Error('La respuesta del servidor no tiene el formato esperado.');
      }

      setPostulaciones(datos);

      console.log(
        'POSTULACIONES DE LA EMPRESA:',
        JSON.stringify(datos, null, 2)
      );

    } catch (error: any) {
      console.log(
        'ERROR AL CONSULTAR POSTULACIONES:',
        error.message
      );

      Alert.alert(
        'Error',
        error.message || 'No se pudieron consultar las postulaciones.'
      );
    } finally {
      setCargando(false);
    }
  };

  // CAMBIAR DE SECCIÓN
  const cambiarSeccion = (nueva: Seccion) => {
    setSeccion(nueva);

    if (nueva === 'candidatos') {
      consultarPostulaciones();
    }
  };

  // PUBLICAR VACANTE
  const publicarVacante = () => {
    navigation.navigate('CrearVacante');
  };

  // FORMATEAR FECHA
  const formatearFecha = (fecha: string) => {
    if (!fecha) return 'Fecha no disponible';

    const partes = fecha.split('-');

    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
  };

  // TARJETA DE CADA CANDIDATO
const renderPostulacion = (item: Postulacion) => {
  const perfil = item.perfil || {};

  const titular =
    perfil['Titular profesional'] ||
    'Sin titular profesional';

  const habilidades =
    perfil['Habilidades'] ||
    'No se han registrado habilidades.';

  return (
    <Pressable
      key={item.id}
      style={styles.tarjetaCandidato}
      onPress={() =>
        navigation.navigate('PerfilCandidato', {
          candidato: item,
        })
      }
    >
      <View style={styles.encabezadoCandidato}>
        <View style={styles.avatarCandidato}>
          <Ionicons
            name="person-outline"
            size={25}
            color={colores.principal}
          />
        </View>

        <View style={styles.infoCandidato}>
          <Text style={styles.nombreCandidato}>
            {item.nombre}
          </Text>

          <Text style={styles.titularCandidato}>
            {titular}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={colores.secundario}
        />
      </View>

      <View style={styles.separadorCandidato} />

      <View style={styles.datoCandidato}>
        <Ionicons
          name="briefcase-outline"
          size={17}
          color={colores.principal}
        />
        <Text style={styles.textoDato}>
          Vacante: {item.puesto}
        </Text>
      </View>

      <View style={styles.datoCandidato}>
        <Ionicons
          name="star-outline"
          size={17}
          color={colores.principal}
        />
        <Text style={styles.textoDato}>
          Habilidades: {habilidades}
        </Text>
      </View>

      <View style={styles.pieCandidato}>
        <View style={styles.estadoPostulacion}>
          <Text style={styles.textoEstado}>
            {item.estado}
          </Text>
        </View>

        <Text style={styles.textoPerfilActual}>
          {formatearFecha(item.fecha)}
        </Text>
      </View>
    </Pressable>
  );
};

  const renderContenido = () => {
    if (seccion === 'vacantes') {
      return (
        <View style={styles.tarjeta}>
          <Text style={styles.tituloTarjeta}>Mis vacantes</Text>

          <Text style={styles.descripcion}>
            Administra las oportunidades laborales de tu empresa.
          </Text>

          <Pressable
            style={styles.botonPrincipal}
            onPress={publicarVacante}
          >
            <Ionicons name="add" size={21} color="#FFFFFF" />

            <Text style={styles.textoBoton}>
              Publicar una vacante
            </Text>
          </Pressable>

          <View style={styles.vacio}>
            <Ionicons
              name="briefcase-outline"
              size={38}
              color={colores.secundario}
            />

            <Text style={styles.textoVacio}>
              Aquí aparecerán tus vacantes publicadas.
            </Text>
          </View>
        </View>
      );
    }

    if (seccion === 'candidatos') {
      return (
        <View style={styles.tarjeta}>
          <Text style={styles.tituloTarjeta}>Candidatos</Text>

          <Text style={styles.descripcion}>
            Revisa las solicitudes recibidas para tus vacantes.
          </Text>

          <Pressable
            style={styles.botonPrincipal}
            onPress={consultarPostulaciones}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={18}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.textoBoton}>
              {cargando ? 'Actualizando...' : 'Actualizar postulaciones'}
            </Text>
          </Pressable>

          {cargando && postulaciones.length === 0 ? (
            <View style={styles.vacio}>
              <ActivityIndicator
                size="large"
                color={colores.principal}
              />

              <Text style={styles.textoVacio}>
                Cargando postulaciones...
              </Text>
            </View>
          ) : postulaciones.length === 0 ? (
            <View style={styles.vacio}>
              <Ionicons
                name="people-outline"
                size={38}
                color={colores.secundario}
              />

              <Text style={styles.textoVacio}>
                Todavía no has recibido postulaciones.
              </Text>
            </View>
          ) : (
            <View style={styles.listaCandidatos}>
              <Text style={styles.contadorCandidatos}>
                {postulaciones.length}{' '}
                {postulaciones.length === 1
                  ? 'postulación recibida'
                  : 'postulaciones recibidas'}
              </Text>

              {postulaciones.map(renderPostulacion)}
            </View>
          )}
        </View>
      );
    }

    return (
      <>
        <View style={styles.tarjetaEmpresa}>
          <Text style={styles.nombreEmpresa}>
            Nova Servicios
          </Text>

          <Text style={styles.tipoCuenta}>
            Cuenta de organización
          </Text>

          <Pressable
            style={styles.botonPrincipal}
            onPress={publicarVacante}
          >
            <Text style={styles.textoBoton}>
              Publicar una vacante
            </Text>
          </Pressable>
        </View>

        <View style={styles.tarjeta}>
          <Pressable
            style={styles.opcion}
            onPress={() => cambiarSeccion('vacantes')}
          >
            <View style={styles.iconoOpcion}>
              <Ionicons
                name="briefcase-outline"
                size={21}
                color={colores.principal}
              />
            </View>

            <View style={styles.infoOpcion}>
              <Text style={styles.tituloOpcion}>
                Mis vacantes
              </Text>

              <Text style={styles.descripcionOpcion}>
                Administra tus oportunidades publicadas
              </Text>
            </View>

            <Text style={styles.ver}>Ver</Text>
          </Pressable>

          <View style={styles.separador} />

          <Pressable
            style={styles.opcion}
            onPress={() => cambiarSeccion('candidatos')}
          >
            <View style={styles.iconoOpcion}>
              <Ionicons
                name="people-outline"
                size={21}
                color={colores.principal}
              />
            </View>

            <View style={styles.infoOpcion}>
              <Text style={styles.tituloOpcion}>
                Candidatos
              </Text>

              <Text style={styles.descripcionOpcion}>
                Revisa las solicitudes recibidas
              </Text>
            </View>

            <Text style={styles.ver}>Ver</Text>
          </Pressable>

          <View style={styles.separador} />

          <Pressable
            style={styles.opcion}
            onPress={() =>
              Alert.alert(
                'Seguimiento',
                'Aquí mostraremos el estado de los procesos.'
              )
            }
          >
            <View style={styles.iconoOpcion}>
              <Ionicons
                name="list-outline"
                size={21}
                color={colores.principal}
              />
            </View>

            <View style={styles.infoOpcion}>
              <Text style={styles.tituloOpcion}>
                Seguimiento
              </Text>

              <Text style={styles.descripcionOpcion}>
                Consulta el estado de tus procesos
              </Text>
            </View>

            <Text style={styles.ver}>Ver</Text>
          </Pressable>
        </View>
      </>
    );
  };

  return (
    <View style={styles.contenedor}>
      <StatusBar barStyle="dark-content" />

      {/* ENCABEZADO */}
      <View style={styles.encabezado}>
        <View style={styles.logo}>
          <Ionicons
            name="happy-outline"
            size={25}
            color={colores.principal}
          />

          <Text style={styles.nombreLogo}>
            IncluJobs
          </Text>
        </View>

        <Pressable
          style={styles.botonAccesibilidad}
          onPress={() =>
            Alert.alert(
              'Accesibilidad',
              'Aquí agregaremos las opciones de accesibilidad.'
            )
          }
        >
          <Ionicons
            name="accessibility-outline"
            size={17}
            color="#FFFFFF"
          />

          <Text style={styles.textoAccesibilidad}>
            Accesibilidad
          </Text>
        </Pressable>
      </View>

      {/* CONTENIDO */}
      <ScrollView
        style={styles.contenido}
        contentContainerStyle={styles.contenidoScroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.tituloPrincipal}>
          Espacio para empresas
        </Text>

        <Text style={styles.subtitulo}>
          Gestiona tus vacantes y candidatos.
        </Text>

        {renderContenido()}
      </ScrollView>

      {/* NAVEGACIÓN INFERIOR */}
      <View style={styles.barraInferior}>
        <Pressable
          style={styles.botonNavegacion}
          onPress={() => cambiarSeccion('inicio')}
        >
          <Ionicons
            name="home-outline"
            size={22}
            color={
              seccion === 'inicio'
                ? colores.principal
                : colores.secundario
            }
          />

          <Text
            style={[
              styles.textoNavegacion,
              seccion === 'inicio' && styles.navegacionActiva,
            ]}
          >
            Inicio
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonNavegacion}
          onPress={() => cambiarSeccion('vacantes')}
        >
          <Ionicons
            name="briefcase-outline"
            size={22}
            color={
              seccion === 'vacantes'
                ? colores.principal
                : colores.secundario
            }
          />

          <Text
            style={[
              styles.textoNavegacion,
              seccion === 'vacantes' && styles.navegacionActiva,
            ]}
          >
            Vacantes
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonNavegacion}
          onPress={() => cambiarSeccion('candidatos')}
        >
          <Ionicons
            name="people-outline"
            size={22}
            color={
              seccion === 'candidatos'
                ? colores.principal
                : colores.secundario
            }
          />

          <Text
            style={[
              styles.textoNavegacion,
              seccion === 'candidatos' && styles.navegacionActiva,
            ]}
          >
            Candidatos
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ESTILOS
const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F5FC',
  },

  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 12,
  },

  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  nombreLogo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#26314F',
  },

  botonAccesibilidad: {
    backgroundColor: '#414D72',
    borderRadius: 22,
    paddingHorizontal: 11,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  textoAccesibilidad: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },

  contenido: {
    flex: 1,
  },

  contenidoScroll: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 25,
  },

  tituloPrincipal: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 5,
  },

  subtitulo: {
    fontSize: 13,
    color: '#858BA0',
    marginBottom: 23,
  },

  tarjetaEmpresa: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 19,
    marginBottom: 17,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },

  nombreEmpresa: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 9,
  },

  tipoCuenta: {
    fontSize: 12,
    color: '#858BA0',
    marginBottom: 16,
  },

  botonPrincipal: {
    backgroundColor: '#414D72',
    borderRadius: 30,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 15,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },

  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 76,
    gap: 11,
  },

  iconoOpcion: {
    width: 39,
    height: 39,
    borderRadius: 14,
    backgroundColor: '#F5F5FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoOpcion: {
    flex: 1,
  },

  tituloOpcion: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 5,
  },

  descripcionOpcion: {
    fontSize: 10,
    color: '#858BA0',
  },

  ver: {
    color: '#414D72',
    fontSize: 11,
    fontWeight: 'bold',
  },

  separador: {
    height: 1,
    backgroundColor: '#E9E9F1',
  },

  tituloTarjeta: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 7,
  },

  descripcion: {
    fontSize: 13,
    color: '#858BA0',
    marginBottom: 18,
  },

  vacio: {
    alignItems: 'center',
    paddingVertical: 35,
    gap: 12,
  },

  textoVacio: {
    color: '#858BA0',
    fontSize: 12,
    textAlign: 'center',
  },

  barraInferior: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 17,
    marginBottom: 10,
    borderRadius: 20,
    paddingVertical: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  botonNavegacion: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 48,
  },

  textoNavegacion: {
    fontSize: 10,
    color: '#858BA0',
  },

  navegacionActiva: {
    color: '#414D72',
    fontWeight: 'bold',
  },

  // NUEVOS ESTILOS DE CANDIDATOS

  listaCandidatos: {
    marginTop: 20,
    gap: 13,
  },

  contadorCandidatos: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#414D72',
    marginBottom: 3,
  },

  tarjetaCandidato: {
    backgroundColor: '#F9F9FD',
    borderWidth: 1,
    borderColor: '#E9E9F1',
    borderRadius: 17,
    padding: 14,
    gap: 12,
  },

  encabezadoCandidato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  avatarCandidato: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#E9EBF4',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoCandidato: {
    flex: 1,
  },

  nombreCandidato: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#26314F',
    marginBottom: 4,
  },

  titularCandidato: {
    fontSize: 12,
    color: '#858BA0',
  },

  separadorCandidato: {
    height: 1,
    backgroundColor: '#E9E9F1',
  },

  datoCandidato: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },

  textoDato: {
    flex: 1,
    fontSize: 12,
    color: '#626B82',
    lineHeight: 18,
  },

  pieCandidato: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },

  estadoPostulacion: {
    backgroundColor: '#E9EBF4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  textoEstado: {
    fontSize: 11,
    color: '#414D72',
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },

  textoPerfilActual: {
    fontSize: 10,
    color: '#858BA0',
  },
});
