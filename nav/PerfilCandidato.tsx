
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';

import { obtenerToken } from './sesion';
import {
  obtenerPerfilPostulacion,
  descargarCurriculumPostulacion,
} from './api';

// Convierte listas recibidas del backend en texto
const formatearLista = (lista: any): string => {
  if (!Array.isArray(lista) || lista.length === 0) {
    return 'El candidato no ha compartido esta información.';
  }

  return lista
    .map((item: any) => {
      if (typeof item === 'string') {
        return item;
      }

      if (item && typeof item === 'object') {
        const texto =
          item.nombre ||
          item.tipo ||
          item.label ||
          item.name ||
          item.titulo ||
          item.valor;

        if (texto) {
          return String(texto);
        }

        return Object.values(item)
          .filter((valor) => typeof valor === 'string')
          .join(' · ');
      }

      return String(item);
    })
    .join('\n');
};

export default function PerfilCandidato({ navigation, route }: any) {
  const candidato = route.params?.candidato;

  const [perfil, setPerfil] = useState<any>(candidato?.perfil || {});
  const [cargandoPerfil, setCargandoPerfil] = useState(true);
  const [descargando, setDescargando] = useState(false);

  // CARGAR PERFIL COMPLETO DESDE LA API

  useEffect(() => {
    let activo = true;

    const cargarPerfil = async () => {
      try {
        const token = await obtenerToken();

        if (!token) {
          throw new Error('No se encontró la sesión.');
        }

        const respuesta = await obtenerPerfilPostulacion(
          token,
          candidato.id
        );

        console.log(
          'RESPUESTA PERFIL COMPLETO:',
          JSON.stringify(respuesta, null, 2)
        );

        if (activo) {
          const perfilNuevo = respuesta?.datos?.perfil || {};

          setPerfil((perfilAnterior: any) => ({
            ...perfilAnterior,
            ...perfilNuevo,
          }));
        }
      } catch (error) {
        console.error('Error al cargar el perfil:', error);

        if (activo) {
          Alert.alert(
            'Error',
            'No se pudo cargar el perfil completo del candidato.'
          );
        }
      } finally {
        if (activo) {
          setCargandoPerfil(false);
        }
      }
    };

    if (candidato?.id) {
      cargarPerfil();
    } else {
      setCargandoPerfil(false);
    }

    return () => {
      activo = false;
    };
  }, [candidato?.id]);

  // INFORMACIÓN GENERAL DEL CANDIDATO

  const nombre =
    perfil.fullName ||
    candidato?.nombre ||
    'Candidato sin nombre';

  const titular =
    perfil.professionalHeadline ||
    'Sin titular profesional';

  const resumen =
    perfil.professionalSummary ||
    'El candidato todavía no ha agregado un resumen profesional.';

  const habilidades = formatearLista(perfil.skills);

  // EDUCACIÓN

  const educacion = Array.isArray(perfil.educacion)
    ? perfil.educacion.length > 0
      ? perfil.educacion
          .map(
            (item: any) =>
              `${item.program || 'Estudios'} · ${
                item.institution || 'Institución no especificada'
              }` +
              `${
                item.start || item.end
                  ? ` (${item.start || '?'} - ${
                      item.end || 'Actualidad'
                    })`
                  : ''
              }` +
              `${item.details ? `\n${item.details}` : ''}`
          )
          .join('\n\n')
      : 'No se ha registrado información educativa.'
    : 'No se ha registrado información educativa.';

  // IDIOMAS

  const idiomas = Array.isArray(perfil.idiomas)
    ? perfil.idiomas.length > 0
      ? perfil.idiomas
          .map(
            (item: any) =>
              `${item.language || 'Idioma'} · ${
                item.level || 'Nivel no especificado'
              }`
          )
          .join('\n')
      : 'No se han registrado idiomas.'
    : 'No se han registrado idiomas.';

  // EXPERIENCIA LABORAL

  const experiencia = Array.isArray(perfil.experiencia)
    ? perfil.experiencia.length > 0
      ? perfil.experiencia
          .map(
            (item: any) =>
              `${item.position || item.puesto || 'Experiencia laboral'}` +
              `${
                item.company || item.empresa
                  ? ` · ${item.company || item.empresa}`
                  : ''
              }` +
              `${
                item.description || item.descripcion
                  ? `\n${item.description || item.descripcion}`
                  : ''
              }`
          )
          .join('\n\n')
      : 'El candidato no ha registrado experiencia laboral.'
    : 'El candidato no ha registrado experiencia laboral.';

  // DISCAPACIDAD Y ACCESIBILIDAD

  const discapacidad = perfil.discapacidad || {};

  const tiposDiscapacidad = formatearLista(
    discapacidad.tipos
  );

  const descripcionDiscapacidad =
    discapacidad.descripcion ||
    'El candidato no ha compartido una descripción.';

  const adaptaciones = formatearLista(
    discapacidad.adaptaciones
  );

  const otrasAdaptaciones =
    discapacidad.otrasAdaptaciones ||
    'El candidato no ha especificado otras adaptaciones.';

  // DESCARGAR CURRÍCULUM

  const descargarCurriculum = async () => {
    if (descargando) {
      return;
    }

    try {
      setDescargando(true);

      const token = await obtenerToken();

      if (!token) {
        throw new Error('No se encontró la sesión.');
      }

      if (!candidato?.id) {
        throw new Error('No se encontró el identificador del candidato.');
      }

      const ruta = await descargarCurriculumPostulacion(
        token,
        candidato.id
      );

      console.log('Currículum descargado en:', ruta);

      Alert.alert(
        'Descarga completada',
        'El currículum se guardó en la carpeta Descargas de tu dispositivo.'
      );

    } catch (error) {
      console.error('Error al descargar el currículum:', error);

      Alert.alert(
        'Error',
        'No se pudo descargar el currículum del candidato. Comprueba tu conexión e inténtalo nuevamente.'
      );

    } finally {
      setDescargando(false);
    }
  };

  // CONTACTAR CANDIDATO

  const contactar = () => {
    Alert.alert(
      'Contactar candidato',
      'La conexión para iniciar una conversación estará disponible cuando integremos la creación de chats desde la empresa.'
    );
  };

  return (
    <View style={styles.contenedor}>
      <StatusBar barStyle="dark-content" />

      {/* ENCABEZADO */}

      <View style={styles.encabezado}>
        <Pressable
          style={styles.botonRegresar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color="#26314F"
          />
        </Pressable>

        <Text style={styles.tituloEncabezado}>
          Perfil del candidato
        </Text>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
      >
        {/* INFORMACIÓN PRINCIPAL */}

        <View style={styles.tarjetaPrincipal}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={43}
              color="#414D72"
            />
          </View>

          <Text style={styles.nombre}>
            {nombre}
          </Text>

          <Text style={styles.titular}>
            {titular}
          </Text>

          <View style={styles.etiquetaEstado}>
            <Text style={styles.textoEstado}>
              Postulación: {candidato?.estado || 'Pendiente'}
            </Text>
          </View>
        </View>

        {/* CARGANDO PERFIL */}

        {cargandoPerfil && (
          <View style={styles.tarjeta}>
            <Text style={styles.textoContenido}>
              Cargando información del candidato...
            </Text>
          </View>
        )}

        {/* VACANTE */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="briefcase-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Vacante a la que se postuló
            </Text>
          </View>

          <Text style={styles.textoContenido}>
            {candidato?.puesto || 'No especificada'}
          </Text>
        </View>

        {/* RESUMEN PROFESIONAL */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="document-text-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Resumen profesional
            </Text>
          </View>

          <Text style={styles.textoContenido}>
            {resumen}
          </Text>
        </View>

        {/* DISCAPACIDAD Y ACCESIBILIDAD */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="accessibility-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Discapacidad y accesibilidad
            </Text>
          </View>

          <Text style={styles.subtituloSeccion}>
            Tipo de discapacidad
          </Text>

          <Text style={styles.textoContenido}>
            {tiposDiscapacidad}
          </Text>

          <Text style={styles.subtituloSeccion}>
            Descripción
          </Text>

          <Text style={styles.textoContenido}>
            {descripcionDiscapacidad}
          </Text>

          <Text style={styles.subtituloSeccion}>
            Adaptaciones necesarias
          </Text>

          <Text style={styles.textoContenido}>
            {adaptaciones}
          </Text>

          <Text style={styles.subtituloSeccion}>
            Otras adaptaciones
          </Text>

          <Text style={styles.textoContenido}>
            {otrasAdaptaciones}
          </Text>
        </View>

        {/* HABILIDADES */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="star-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Habilidades
            </Text>
          </View>

          <Text style={styles.textoContenido}>
            {habilidades}
          </Text>
        </View>

        {/* EXPERIENCIA */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="briefcase-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Experiencia laboral
            </Text>
          </View>

          <Text style={styles.textoContenido}>
            {experiencia}
          </Text>
        </View>

        {/* EDUCACIÓN */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="school-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Educación
            </Text>
          </View>

          <Text style={styles.textoContenido}>
            {educacion}
          </Text>
        </View>

        {/* IDIOMAS */}

        <View style={styles.tarjeta}>
          <View style={styles.encabezadoSeccion}>
            <Ionicons
              name="language-outline"
              size={21}
              color="#414D72"
            />

            <Text style={styles.tituloSeccion}>
              Idiomas
            </Text>
          </View>

          <Text style={styles.textoContenido}>
            {idiomas}
          </Text>
        </View>

        {/* CURRÍCULUM */}

        {perfil.curriculum != null && (
          <Pressable
            style={[
              styles.botonContactar,
              descargando && styles.botonDeshabilitado,
            ]}
            onPress={descargarCurriculum}
            disabled={descargando}
          >
            <Ionicons
              name="document-outline"
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.textoBoton}>
              {descargando
                ? 'Descargando currículum...'
                : 'Descargar currículum'}
            </Text>
          </Pressable>
        )}

        {/* CONTACTAR */}

        <Pressable
          style={styles.botonContactar}
          onPress={contactar}
        >
          <Ionicons
            name="chatbubble-outline"
            size={20}
            color="#FFFFFF"
          />

          <Text style={styles.textoBoton}>
            Contactar candidato
          </Text>
        </Pressable>

      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },

  botonRegresar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tituloEncabezado: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#26314F',
  },

  contenido: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 15,
  },

  tarjetaPrincipal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },

  avatar: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: '#E9EBF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  nombre: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#26314F',
    textAlign: 'center',
  },

  titular: {
    fontSize: 13,
    color: '#858BA0',
    textAlign: 'center',
    marginTop: 6,
  },

  etiquetaEstado: {
    backgroundColor: '#E9EBF4',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 15,
  },

  textoEstado: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#414D72',
    textTransform: 'capitalize',
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },

  encabezadoSeccion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 13,
  },

  tituloSeccion: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#26314F',
  },

  subtituloSeccion: {
    fontSize: 13,
    fontWeight: '600',
    color: '#414D72',
    marginTop: 12,
    marginBottom: 5,
  },

  textoContenido: {
    fontSize: 13,
    lineHeight: 21,
    color: '#626B82',
  },

  botonContactar: {
    backgroundColor: '#414D72',
    borderRadius: 30,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 5,
  },

  botonDeshabilitado: {
    opacity: 0.6,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
