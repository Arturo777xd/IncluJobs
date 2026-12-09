
import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';
import { WebView } from 'react-native-webview';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Accesibilidad from '../components/Accesibilidad';
import {
  useTemaAccesibilidad,
  useTamañoTexto,
} from '../context/AccesibilidadContext';

import {
  postularse,
  obtenerVacante,
  obtenerPostulaciones,
} from './api';

import { obtenerToken } from './sesion';

type Vacante = {
  id: string;
  puesto: string;
  empresa: string;
  ubicacion: string;
  salario: string;
  descripcion?: string;
  modalidad?: string;
  jornada?: string;
  contrato?: string;
  estadoVacante?: string;
  disponible?: boolean;
  direccion?: string;
  latitud?: number | string | null;
  longitud?: number | string | null;
};

const crearHTMLMapa = (latitud: number, longitud: number) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  />
  <style>
    html, body, #map {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
    }
  </style>
</head>
<body>
  <div id="map"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const ubicacion = [${latitud}, ${longitud}];

    const mapa = L.map('map', {
      zoomControl: true
    }).setView(ubicacion, 16);

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }
    ).addTo(mapa);

    L.circleMarker(ubicacion, {
      radius: 9,
      color: '#FFFFFF',
      weight: 3,
      fillColor: '#405078',
      fillOpacity: 1
    })
    .addTo(mapa)
    .bindPopup('Ubicación de la empresa')
    .openPopup();
  </script>
</body>
</html>
`;

export default function DetalleVacante() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();

  const [vacante, setVacante] = useState<Vacante | null>(
    route.params?.vacante || null
  );

  const [cargandoDetalle, setCargandoDetalle] = useState(true);
  const [enviando, setEnviando] = useState(false);

  // Estados para controlar las postulaciones
  const [yaPostulado, setYaPostulado] = useState(
    route.params?.desdePostulaciones === true
  );

  const [verificacionPostulacionCompleta, setVerificacionPostulacionCompleta] =
    useState(false);

  const oscuro = tema === 'oscuro';

  const colores = oscuro
    ? {
        fondo: '#252D49',
        tarjeta: '#394665',
        texto: '#F1F2FA',
        secundario: '#AAB7D0',
        borde: '#596A9F',
        boton: '#596A9F',
        acento: '#C4B5FD',
        etiqueta: '#46577D',
      }
    : {
        fondo: '#F1F3F7',
        tarjeta: '#FFFFFF',
        texto: '#1E293B',
        secundario: '#64748B',
        borde: '#D5DCE8',
        boton: '#405078',
        acento: '#405078',
        etiqueta: '#E8EDF7',
      };

  const texto = (tamaño: number) => ({
    fontSize: tamaño * tamañoTexto,
  });

  const latitud = Number(vacante?.latitud);
  const longitud = Number(vacante?.longitud);

  const coordenadasValidas =
    Number.isFinite(latitud) &&
    Number.isFinite(longitud) &&
    latitud >= -90 &&
    latitud <= 90 &&
    longitud >= -180 &&
    longitud <= 180;

  // ==========================================
  // CONSULTAR DETALLE Y POSTULACIONES
  // ==========================================

  useEffect(() => {
    let activo = true;

    const cargarDetalle = async () => {
      try {
        const id = Number(route.params?.vacante?.id);

        if (!Number.isInteger(id) || id <= 0) {
          throw new Error(
            'El identificador de la vacante no es válido.'
          );
        }

        // Obtener información actualizada de la vacante
        const respuesta = await obtenerVacante(id);

        if (activo) {
          setVacante(respuesta);
        }

        // Obtener sesión
        const token = await obtenerToken();

        if (!token) {
          throw new Error(
            'No se encontró el token de sesión.'
          );
        }

        // Consultar postulaciones del usuario
        const misPostulaciones = await obtenerPostulaciones(token);

        console.log(
          'RESULTADO DE MIS POSTULACIONES:',
          JSON.stringify(misPostulaciones, null, 2)
        );

        const listaPostulaciones = Array.isArray(
          misPostulaciones?.datos
        )
          ? misPostulaciones.datos
          : [];

        // Comprobar si ya existe una postulación para esta vacante
        const postulacionExistente = listaPostulaciones.find(
          (item: any) =>
            Number(item.vacanteId) === id
        );

        if (activo) {
          const yaExiste =
            route.params?.desdePostulaciones === true ||
            Boolean(postulacionExistente);

          setYaPostulado(yaExiste);
          setVerificacionPostulacionCompleta(true);

          console.log(
            '¿YA ESTÁ POSTULADO?',
            yaExiste ? 'SÍ' : 'NO'
          );

          console.log(
            'ESTADO DE LA POSTULACIÓN:',
            postulacionExistente?.estado || 'Sin postulación'
          );
        }

        console.log('DETALLE RECIBIDO DE LA API:', respuesta);
        console.log('DISPONIBILIDAD REAL:', respuesta?.disponible);

      } catch (error: any) {
        console.log(
          'ERROR AL CONSULTAR DETALLE:',
          error.message
        );

        if (activo) {
          Alert.alert(
            'No se pudo consultar la información',
            error.message || 'Intenta nuevamente.'
          );
        }
      } finally {
        if (activo) {
          setCargandoDetalle(false);
        }
      }
    };

    cargarDetalle();

    return () => {
      activo = false;
    };
  }, [route.params?.vacante?.id]);

  // ==========================================
  // CONFIRMAR POSTULACIÓN
  // ==========================================

  const confirmarPostulacion = () => {
    if (cargandoDetalle || enviando) {
      return;
    }

    if (yaPostulado) {
      Alert.alert(
        'Ya te postulaste',
        'Ya tienes una solicitud registrada para esta vacante.'
      );
      return;
    }

    if (!verificacionPostulacionCompleta) {
      Alert.alert(
        'No se pudo verificar tu postulación',
        'Por seguridad, no puedes postularte hasta que se compruebe el estado de tus solicitudes.'
      );
      return;
    }

    if (!vacante?.disponible) {
      Alert.alert(
        'Vacante no disponible',
        'Esta vacante no está aceptando postulaciones actualmente.'
      );
      return;
    }

    Alert.alert(
      'Confirmar postulación',
      `¿Deseas postularte a la vacante de ${vacante.puesto}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sí, postularme',
          onPress: enviarPostulacion,
        },
      ]
    );
  };

  // ==========================================
  // ENVIAR POSTULACIÓN
  // ==========================================

  const enviarPostulacion = async () => {
    try {
      setEnviando(true);

      const idVacante = Number(vacante?.id);

      if (!Number.isInteger(idVacante) || idVacante <= 0) {
        throw new Error(
          'El identificador de la vacante no es válido.'
        );
      }

      const token = await obtenerToken();

      if (!token) {
        throw new Error(
          'Tu sesión ha expirado. Inicia sesión nuevamente.'
        );
      }

      // Consultar nuevamente la disponibilidad
      const detalleActualizado = await obtenerVacante(idVacante);

      console.log(
        'DISPONIBILIDAD ANTES DE POSTULARSE:',
        detalleActualizado?.disponible
      );

      if (!detalleActualizado?.disponible) {
        setVacante(detalleActualizado);

        throw new Error(
          'Esta vacante ya no está disponible para recibir postulaciones.'
        );
      }

      // Volver a consultar las postulaciones antes de enviar
      const misPostulaciones = await obtenerPostulaciones(token);

      const listaPostulaciones = Array.isArray(
        misPostulaciones?.datos
      )
        ? misPostulaciones.datos
        : [];

      const postulacionExistente = listaPostulaciones.find(
        (item: any) =>
          Number(item.vacanteId) === idVacante
      );

      // Si ya existe, impedir el envío
      if (postulacionExistente) {
        setYaPostulado(true);

        setVerificacionPostulacionCompleta(true);

        throw new Error(
          'Ya tienes una postulación registrada para esta vacante.'
        );
      }

      console.log('VACANTE COMPLETA:', detalleActualizado);
      console.log('ID DE VACANTE:', idVacante);

      // Enviar postulación
      const respuesta = await postularse(token, idVacante);

      // Actualizar estado para impedir otro intento
      setYaPostulado(true);

      Alert.alert(
        '¡Postulación enviada!',
        respuesta?.mensaje ||
          'Tu postulación se registró correctamente.'
      );

    } catch (error: any) {
      Alert.alert(
        'No se pudo completar la postulación',
        error.message ||
          'Ocurrió un error al enviar tu solicitud.'
      );
    } finally {
      setEnviando(false);
    }
  };

  // ==========================================
  // MOSTRAR INFORMACIÓN
  // ==========================================

  const mostrarDato = (
    icono: React.ComponentProps<typeof Ionicons>['name'],
    etiqueta: string,
    valor?: string
  ) => (
    <View style={styles.datoFila}>
      <View
        style={[
          styles.datoIcono,
          { backgroundColor: colores.etiqueta },
        ]}
      >
        <Ionicons
          name={icono}
          size={20}
          color={colores.acento}
        />
      </View>

      <View style={styles.datoTexto}>
        <Text
          style={[
            styles.datoEtiqueta,
            { color: colores.secundario },
            texto(12),
          ]}
        >
          {etiqueta}
        </Text>

        <Text
          style={[
            styles.datoValor,
            { color: colores.texto },
            texto(14),
          ]}
        >
          {valor?.trim() || 'No especificado'}
        </Text>
      </View>
    </View>
  );

  // ==========================================
  // VALIDAR INFORMACIÓN
  // ==========================================

  if (cargandoDetalle) {
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          {
            backgroundColor: colores.fondo,
            justifyContent: 'center',
            alignItems: 'center',
          },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={colores.acento}
        />

        <Text
          style={{
            color: colores.texto,
            marginTop: 14,
          }}
        >
          Consultando información de la vacante...
        </Text>
      </SafeAreaView>
    );
  }

  if (!vacante) {
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: colores.fondo },
        ]}
      >
        <Text style={{ color: colores.texto }}>
          No se encontró la información de esta vacante.
        </Text>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: colores.acento }}>
            Regresar
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ==========================================
  // INTERFAZ
  // ==========================================

  const botonDeshabilitado =
    enviando ||
    yaPostulado ||
    !verificacionPostulacionCompleta ||
    !vacante.disponible;

  const textoBoton = yaPostulado
    ? 'Ya te postulaste'
    : !verificacionPostulacionCompleta
      ? 'No se pudo verificar tu postulación'
      : vacante.disponible
        ? 'Postularme a esta vacante'
        : 'Postulaciones no disponibles';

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

      {/* ENCABEZADO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[
            styles.backButton,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Regresar a las vacantes"
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color={colores.texto}
          />
        </TouchableOpacity>

        <Text
          style={[
            styles.headerTitle,
            { color: colores.texto },
            texto(17),
          ]}
        >
          Detalle de vacante
        </Text>

        <Accesibilidad variant="login" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contenido,
          { paddingBottom: 30 + insets.bottom },
        ]}
      >
        {/* INFORMACIÓN PRINCIPAL */}
        <View
          style={[
            styles.tarjetaPrincipal,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
        >
          <View style={styles.estadoFila}>
            <View
              style={[
                styles.estadoEtiqueta,
                { backgroundColor: colores.etiqueta },
              ]}
            >
              <View
                style={[
                  styles.estadoPunto,
                  {
                    backgroundColor: vacante.disponible
                      ? '#36A477'
                      : '#D97757',
                  },
                ]}
              />

              <Text
                style={[
                  styles.estadoTexto,
                  { color: colores.acento },
                ]}
              >
                {vacante.disponible
                  ? 'Disponible para postularse'
                  : 'No disponible'}
              </Text>
            </View>

            <Ionicons
              name="briefcase-outline"
              size={27}
              color={colores.acento}
            />
          </View>

          <Text
            style={[
              styles.puesto,
              { color: colores.texto },
              texto(25),
            ]}
          >
            {vacante.puesto}
          </Text>

          <Text
            style={[
              styles.empresa,
              { color: colores.acento },
              texto(16),
            ]}
          >
            {vacante.empresa}
          </Text>

          <View style={styles.ubicacionFila}>
            <Ionicons
              name="location-outline"
              size={19}
              color={colores.secundario}
            />

            <Text
              style={[
                styles.ubicacion,
                { color: colores.secundario },
                texto(14),
              ]}
            >
              {vacante.ubicacion ||
                'Ubicación no especificada'}
            </Text>
          </View>

          <View
            style={[
              styles.separador,
              { backgroundColor: colores.borde },
            ]}
          />

          <Text
            style={[
              styles.salarioEtiqueta,
              { color: colores.secundario },
              texto(13),
            ]}
          >
            Salario ofrecido
          </Text>

          <Text
            style={[
              styles.salario,
              { color: colores.texto },
              texto(21),
            ]}
          >
            {vacante.salario || 'No especificado'}
          </Text>
        </View>

        {/* DESCRIPCIÓN */}
        <View
          style={[
            styles.tarjeta,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
        >
          <Text
            style={[
              styles.tituloSeccion,
              { color: colores.texto },
              texto(18),
            ]}
          >
            Descripción del puesto
          </Text>

          <Text
            style={[
              styles.descripcion,
              { color: colores.secundario },
              texto(14),
            ]}
          >
            {vacante.descripcion?.trim() ||
              'La empresa no ha proporcionado una descripción para esta vacante.'}
          </Text>
        </View>

        {/* INFORMACIÓN DEL EMPLEO */}
        <View
          style={[
            styles.tarjeta,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
        >
          <Text
            style={[
              styles.tituloSeccion,
              { color: colores.texto },
              texto(18),
            ]}
          >
            Información del empleo
          </Text>

          {mostrarDato(
            'business-outline',
            'Modalidad',
            vacante.modalidad
          )}

          {mostrarDato(
            'time-outline',
            'Jornada',
            vacante.jornada
          )}

          {mostrarDato(
            'document-text-outline',
            'Tipo de contrato',
            vacante.contrato
          )}
        </View>

        {/* UBICACIÓN DE LA EMPRESA */}
        <View
          style={[
            styles.tarjeta,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
        >
          <View style={styles.accesibilidadTitulo}>
            <Ionicons
              name="location-outline"
              size={23}
              color={colores.acento}
            />

            <Text
              style={[
                styles.tituloSeccion,
                { color: colores.texto },
                texto(18),
              ]}
            >
              Ubicación de la empresa
            </Text>
          </View>

          {coordenadasValidas ? (
            <>
              <View style={styles.contenedorMapa}>
                <WebView
                  originWhitelist={['*']}
                  source={{
                    html: crearHTMLMapa(latitud, longitud),
                  }}
                  javaScriptEnabled
                  domStorageEnabled
                  scrollEnabled={false}
                  style={styles.mapa}
                />
              </View>

              <Text
                style={[
                  styles.direccion,
                  { color: colores.secundario },
                  texto(13),
                ]}
              >
                {vacante.direccion ||
                  vacante.ubicacion ||
                  'Dirección no especificada'}
              </Text>

              <TouchableOpacity
                style={[
                  styles.abrirMapa,
                  { backgroundColor: colores.etiqueta },
                ]}
                onPress={() => {
                  const url =
                    `https://www.openstreetmap.org/?mlat=${latitud}` +
                    `&mlon=${longitud}#map=16/${latitud}/${longitud}`;

                  Linking.openURL(url).catch(() => {
                    Alert.alert(
                      'No se pudo abrir el mapa',
                      'Intenta nuevamente.'
                    );
                  });
                }}
                accessibilityRole="button"
                accessibilityLabel="Abrir ubicación en el mapa"
              >
                <Ionicons
                  name="navigate-outline"
                  size={19}
                  color={colores.acento}
                />

                <Text
                  style={[
                    styles.abrirMapaTexto,
                    { color: colores.acento },
                    texto(14),
                  ]}
                >
                  Abrir ubicación en el mapa
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text
              style={[
                styles.descripcion,
                { color: colores.secundario },
                texto(14),
              ]}
            >
              La ubicación exacta de esta empresa todavía no está disponible.
            </Text>
          )}
        </View>

        {/* ACCESIBILIDAD */}
        <View
          style={[
            styles.tarjeta,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
        >
          <View style={styles.accesibilidadTitulo}>
            <Ionicons
              name="accessibility-outline"
              size={23}
              color={colores.acento}
            />

            <Text
              style={[
                styles.tituloSeccion,
                { color: colores.texto },
                texto(18),
              ]}
            >
              Accesibilidad
            </Text>
          </View>

          <Text
            style={[
              styles.descripcion,
              { color: colores.secundario },
              texto(14),
            ]}
          >
            La información sobre las condiciones de accesibilidad
            del puesto se mostrará cuando esté disponible.
          </Text>
        </View>
      </ScrollView>

      {/* BOTÓN DE POSTULACIÓN */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colores.fondo,
            borderTopColor: colores.borde,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.postularButton,
            {
              backgroundColor: botonDeshabilitado
                ? colores.secundario
                : colores.boton,
            },
            botonDeshabilitado && styles.botonDeshabilitado,
          ]}
          onPress={confirmarPostulacion}
          disabled={botonDeshabilitado}
          accessibilityRole="button"
          accessibilityLabel={textoBoton}
        >
          {enviando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name={
                  yaPostulado
                    ? 'checkmark-circle-outline'
                    : !verificacionPostulacionCompleta
                      ? 'time-outline'
                      : vacante.disponible
                        ? 'send-outline'
                        : 'lock-closed-outline'
                }
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.postularTexto}>
                {textoBoton}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ==========================================
// ESTILOS
// ==========================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  header: {
    minHeight: 65,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    fontWeight: '800',
  },

  contenido: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 14,
  },

  tarjetaPrincipal: {
    borderRadius: 25,
    borderWidth: 1,
    padding: 21,
    elevation: 3,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 7,
  },

  estadoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },

  estadoEtiqueta: {
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  estadoPunto: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#36A477',
  },

  estadoTexto: {
    fontSize: 12,
    fontWeight: '800',
  },

  puesto: {
    fontWeight: '900',
    lineHeight: 33,
    marginBottom: 7,
  },

  empresa: {
    fontWeight: '800',
    marginBottom: 13,
  },

  ubicacionFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  ubicacion: {
    flex: 1,
  },

  separador: {
    height: 1,
    marginVertical: 18,
  },

  salarioEtiqueta: {
    marginBottom: 5,
  },

  salario: {
    fontWeight: '900',
  },

  tarjeta: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 19,
  },

  tituloSeccion: {
    fontWeight: '900',
    marginBottom: 13,
  },

  descripcion: {
    lineHeight: 23,
  },

  datoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 13,
    gap: 12,
  },

  datoIcono: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  datoTexto: {
    flex: 1,
  },

  datoEtiqueta: {
    marginBottom: 3,
  },

  datoValor: {
    fontWeight: '700',
  },

  accesibilidadTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 13,
    borderTopWidth: 1,
  },

  postularButton: {
    minHeight: 54,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  postularTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },

  botonDeshabilitado: {
    opacity: 0.7,
  },

  contenedorMapa: {
    height: 230,
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 5,
  },

  mapa: {
    flex: 1,
    backgroundColor: '#E8EDF7',
  },

  direccion: {
    marginTop: 13,
    lineHeight: 21,
  },

  abrirMapa: {
    minHeight: 48,
    borderRadius: 13,
    marginTop: 13,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  abrirMapaTexto: {
    fontWeight: '800',
  },
});

