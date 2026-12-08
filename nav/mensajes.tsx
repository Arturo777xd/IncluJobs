
import React, {
  memo,
  useState,
  useMemo,
  useCallback,
  useEffect,
} from 'react';

import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';

import Accesibilidad from '../components/Accesibilidad';
import NavegacionInferior from '../components/NavegacionInferior';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
  useAltoContraste,
} from '../context/AccesibilidadContext';

import {
  obtenerConversaciones,
  enviarMensaje as enviarMensajeAPI,
  marcarConversacionLeida,
} from './api';

import { obtenerToken } from './sesion';

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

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

type Mensaje = {
  id: string;
  texto: string;
  hora: string;
  propio: boolean;
};

type Conversacion = {
  id: string;
  vacanteId: number;
  empresa: string;
  puesto: string;
  ultimoMensaje: string;
  fecha: string;
  noLeidos: number;
  icono: React.ComponentProps<typeof Ionicons>['name'];
  mensajes: Mensaje[];
};

// --------------------------------------------------
// CONVERTIR RESPUESTA DEL SERVIDOR
// --------------------------------------------------

function convertirConversaciones(datos: any[]): Conversacion[] {
  return datos.map((item: any) => {
    const mensajes: Mensaje[] = (item.mensajes || []).map(
      (mensaje: any, index: number) => ({
        id: `${item.id}-${index}-${mensaje.fechaISO || index}`,
        texto: mensaje.texto || '',
        hora: mensaje.hora || '',
        propio: mensaje.tipo === 'enviado',
      })
    );

    const ultimo = mensajes[mensajes.length - 1];

    const fechaISO =
      item.mensajes?.[item.mensajes.length - 1]?.fechaISO;

    let fecha = '';

    if (fechaISO) {
      const fechaMensaje = new Date(fechaISO);
      const hoy = new Date();

      if (
        fechaMensaje.getDate() === hoy.getDate() &&
        fechaMensaje.getMonth() === hoy.getMonth() &&
        fechaMensaje.getFullYear() === hoy.getFullYear()
      ) {
        fecha = ultimo?.hora || 'Hoy';
      } else {
        fecha = fechaISO.substring(8, 10) + '/' +
          fechaISO.substring(5, 7);
      }
    }

    return {
      id: String(item.id),
      vacanteId: Number(item.vacanteId),
      empresa: item.empresa || 'Usuario',
      puesto: item.puesto || 'Conversación',
      ultimoMensaje: ultimo?.texto || 'Aún no hay mensajes.',
      fecha,
      noLeidos: Number(item.noLeidos || 0),
      icono: 'briefcase-outline',
      mensajes,
    };
  });
}

// --------------------------------------------------
// TARJETA DE CONVERSACIÓN
// --------------------------------------------------

interface ConversationCardProps {
  item: Conversacion;
  colores: Palette;
  escala: number;
  onPress: (id: string) => void;
}

const ConversationCard = memo(function ConversationCard({
  item,
  colores,
  escala,
  onPress,
}: ConversationCardProps) {
  return (
    <Pressable
      style={[
        styles.conversationCard,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
        },
      ]}
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`Conversación con ${item.empresa}. ${item.noLeidos} mensajes sin leer.`}
    >
      <View
        style={[
          styles.companyIcon,
          { backgroundColor: colores.tarjetaSecundaria },
        ]}
      >
        <Ionicons
          name={item.icono}
          size={24}
          color={colores.morado}
        />
      </View>

      <View style={styles.conversationInfo}>
        <Text
          numberOfLines={1}
          style={[
            styles.companyName,
            {
              color: colores.texto,
              fontSize: 15 * escala,
            },
          ]}
        >
          {item.empresa}
        </Text>

        <Text
          numberOfLines={1}
          style={[
            styles.messagePreview,
            {
              color: colores.secundario,
              fontSize: 11 * escala,
              marginBottom: 3,
            },
          ]}
        >
          {item.puesto}
        </Text>

        <Text
          numberOfLines={2}
          style={[
            styles.messagePreview,
            {
              color: colores.secundario,
              fontSize: 12 * escala,
            },
          ]}
        >
          {item.ultimoMensaje}
        </Text>
      </View>

      <View style={styles.conversationMeta}>
        <Text
          style={[
            styles.messageDate,
            { color: colores.secundario },
          ]}
        >
          {item.fecha}
        </Text>

        {item.noLeidos > 0 && (
          <View
            style={[
              styles.unreadBadge,
              { backgroundColor: colores.morado },
            ]}
          >
            <Text style={styles.unreadText}>
              {item.noLeidos}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
});

// --------------------------------------------------
// BURBUJA DE MENSAJE
// --------------------------------------------------

interface MessageBubbleProps {
  item: Mensaje;
  colores: Palette;
  escala: number;
}

const MessageBubble = memo(function MessageBubble({
  item,
  colores,
  escala,
}: MessageBubbleProps) {
  return (
    <View
      style={[
        styles.messageRow,
        item.propio && styles.ownMessageRow,
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          {
            backgroundColor: item.propio
              ? colores.morado
              : colores.tarjeta,
            borderColor: colores.borde,
          },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            {
              color: item.propio
                ? colores.textoBoton
                : colores.texto,
              fontSize: 14 * escala,
            },
          ]}
        >
          {item.texto}
        </Text>

        <Text
          style={[
            styles.messageTime,
            {
              color: item.propio
                ? colores.textoBoton
                : colores.secundario,
            },
          ]}
        >
          {item.hora}
        </Text>
      </View>
    </View>
  );
});

// --------------------------------------------------
// PANTALLA MENSAJES
// --------------------------------------------------

export default function Mensajes() {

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

  // ESTADOS
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<'Todas' | 'No leídas'>('Todas');

  const [conversacionActiva, setConversacionActiva] = useState<string | null>(null);
  const [nuevoMensaje, setNuevoMensaje] = useState('');

  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // TOTAL DE MENSAJES SIN LEER
  const totalNoLeidos = useMemo(
    () =>
      conversaciones.reduce(
        (total, item) => total + item.noLeidos,
        0
      ),
    [conversaciones]
  );

  // FILTRAR CONVERSACIONES
  const conversacionesFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return conversaciones.filter(item => {
      const coincideTexto =
        item.empresa.toLowerCase().includes(termino) ||
        item.ultimoMensaje.toLowerCase().includes(termino) ||
        item.puesto.toLowerCase().includes(termino);

      const coincideFiltro =
        filtro === 'Todas' || item.noLeidos > 0;

      return coincideTexto && coincideFiltro;
    });
  }, [conversaciones, busqueda, filtro]);

  // CONVERSACIÓN ACTUAL
  const conversacion = conversaciones.find(
    item => item.id === conversacionActiva
  ) ?? null;

  // --------------------------------------------------
  // CONSULTAR CONVERSACIONES
  // --------------------------------------------------

  const cargarConversaciones = useCallback(async (silencioso = false) => {
    try {
      if (silencioso) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      const token = await obtenerToken();

      if (!token) {
        throw new Error('Tu sesión ha expirado. Inicia sesión nuevamente.');
      }

      const respuesta = await obtenerConversaciones(token);

      const datos = convertirConversaciones(
        respuesta.datos || []
      );

      setConversaciones(datos);

    } catch (error: any) {
      console.log('ERROR AL CARGAR MENSAJES:', error);

      if (!silencioso) {
        Alert.alert(
          'No se pudieron cargar los mensajes',
          error.message || 'Ocurrió un error al consultar las conversaciones.'
        );
      }
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  // CARGAR AL ABRIR LA PANTALLA
  useEffect(() => {
    cargarConversaciones();
  }, [cargarConversaciones]);

  // --------------------------------------------------
  // ABRIR CONVERSACIÓN
  // --------------------------------------------------

  const abrirConversacion = useCallback(async (id: string) => {
    setConversacionActiva(id);

    try {
      const token = await obtenerToken();

      if (!token) {
        throw new Error('Tu sesión ha expirado.');
      }

      await marcarConversacionLeida(token, Number(id));

      setConversaciones(actual =>
        actual.map(item =>
          item.id === id
            ? { ...item, noLeidos: 0 }
            : item
        )
      );

    } catch (error: any) {
      console.log('ERROR AL MARCAR MENSAJES:', error);

      Alert.alert(
        'Aviso',
        'No se pudieron marcar los mensajes como leídos.'
      );
    }
  }, []);

  // --------------------------------------------------
  // VOLVER A CONVERSACIONES
  // --------------------------------------------------

  const volverConversaciones = useCallback(() => {
    setConversacionActiva(null);
    setNuevoMensaje('');
    cargarConversaciones(true);
  }, [cargarConversaciones]);

  // --------------------------------------------------
  // ENVIAR MENSAJE REAL
  // --------------------------------------------------

  const enviarMensaje = useCallback(async () => {
    const contenido = nuevoMensaje.trim();

    if (!contenido || !conversacionActiva || enviando) {
      return;
    }

    if (contenido.length > 2000) {
      Alert.alert(
        'Mensaje demasiado largo',
        'El mensaje no puede superar los 2000 caracteres.'
      );
      return;
    }

    try {
      setEnviando(true);

      const token = await obtenerToken();

      if (!token) {
        throw new Error('Tu sesión ha expirado. Inicia sesión nuevamente.');
      }

      const respuesta = await enviarMensajeAPI(
        token,
        Number(conversacionActiva),
        contenido
      );

      const mensajeServidor = respuesta.datos;

      const mensaje: Mensaje = {
        id: `${Date.now()}`,
        texto: mensajeServidor.texto,
        hora: mensajeServidor.hora,
        propio: mensajeServidor.tipo === 'enviado',
      };

      setConversaciones(actual =>
        actual.map(item =>
          item.id === conversacionActiva
            ? {
                ...item,
                mensajes: [...item.mensajes, mensaje],
                ultimoMensaje: mensaje.texto,
                fecha: mensaje.hora,
              }
            : item
        )
      );

      setNuevoMensaje('');

    } catch (error: any) {
      console.log('ERROR AL ENVIAR MENSAJE:', error);

      Alert.alert(
        'No se pudo enviar el mensaje',
        error.message || 'Intenta nuevamente.'
      );
    } finally {
      setEnviando(false);
    }
  }, [nuevoMensaje, conversacionActiva, enviando]);

  // ENCABEZADO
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

        {/* ENCABEZADO */}
        <View style={styles.header}>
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

          <View style={styles.headerActions}>
            <Accesibilidad variant="login" />
          </View>
        </View>

        {/* TÍTULO */}
        <View style={styles.pageHeader}>
          <Text
            style={[
              styles.pageTitle,
              {
                color: colores.texto,
                fontSize: 24 * escala,
              },
            ]}
          >
            {conversacion ? 'Conversación' : 'Mis mensajes'}
          </Text>

          <Text
            style={[
              styles.pageDescription,
              {
                color: colores.secundario,
                fontSize: 13 * escala,
              },
            ]}
          >
            Comunícate con las empresas y consulta novedades sobre tus oportunidades laborales.
          </Text>
        </View>

        {/* AVISO */}
        <View
          style={[
            styles.demoNotice,
            {
              backgroundColor: colores.tarjeta,
              borderColor: colores.borde,
            },
          ]}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={19}
            color={colores.morado}
          />

          <Text
            style={[
              styles.demoText,
              {
                color: colores.secundario,
                fontSize: 11 * escala,
              },
            ]}
          >
            Tus conversaciones están conectadas con tu cuenta de IncluJobs.
          </Text>
        </View>

        {/* LISTA DE CONVERSACIONES */}
        {!conversacion ? (
          <View style={styles.content}>

            <View style={styles.conversationHeading}>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    color: colores.texto,
                    fontSize: 18 * escala,
                  },
                ]}
              >
                Conversaciones
              </Text>

              <View style={styles.headingActions}>
                <Pressable
                  onPress={() => cargarConversaciones(true)}
                  style={styles.refreshButton}
                  accessibilityRole="button"
                  accessibilityLabel="Actualizar conversaciones"
                >
                  <Ionicons
                    name="refresh-outline"
                    size={21}
                    color={colores.icono}
                  />
                </Pressable>

                <View
                  style={[
                    styles.totalBadge,
                    { backgroundColor: colores.morado },
                  ]}
                >
                  <Text style={styles.totalBadgeText}>
                    {conversaciones.length}
                  </Text>
                </View>
              </View>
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
                size={21}
                color={colores.icono}
              />

              <TextInput
                style={[
                  styles.searchInput,
                  {
                    color: colores.texto,
                    fontSize: 14 * escala,
                  },
                ]}
                placeholder="Buscar conversación"
                placeholderTextColor={colores.secundario}
                value={busqueda}
                onChangeText={setBusqueda}
                accessibilityLabel="Buscar conversación"
              />

              {busqueda.length > 0 && (
                <Pressable onPress={() => setBusqueda('')}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={colores.secundario}
                  />
                </Pressable>
              )}
            </View>

            {/* FILTROS */}
            <View style={styles.filtersRow}>
              {(['Todas', 'No leídas'] as const).map(item => {
                const activa = filtro === item;

                return (
                  <Pressable
                    key={item}
                    style={[
                      styles.filterButton,
                      {
                        backgroundColor: activa
                          ? colores.morado
                          : colores.campo,
                        borderColor: activa
                          ? colores.morado
                          : colores.borde,
                      },
                    ]}
                    onPress={() => setFiltro(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activa }}
                  >
                    <Text
                      style={{
                        color: activa
                          ? colores.seleccionado
                          : colores.texto,
                        fontSize: 13 * escala,
                        fontWeight: '800',
                      }}
                    >
                      {item}
                    </Text>

                    {item === 'No leídas' && (
                      <Text
                        style={{
                          color: activa
                            ? colores.seleccionado
                            : colores.secundario,
                          fontSize: 11 * escala,
                        }}
                      >
                        ({totalNoLeidos})
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* CONVERSACIONES */}
            {cargando ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={colores.morado}
                />

                <Text
                  style={[
                    styles.emptyDescription,
                    { color: colores.secundario },
                  ]}
                >
                  Cargando conversaciones...
                </Text>
              </View>
            ) : (
              <FlatList
                data={conversacionesFiltradas}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <ConversationCard
                    item={item}
                    colores={colores}
                    escala={escala}
                    onPress={abrirConversacion}
                  />
                )}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons
                      name="chatbubbles-outline"
                      size={43}
                      color={colores.secundario}
                    />

                    <Text
                      style={[
                        styles.emptyTitle,
                        {
                          color: colores.texto,
                          fontSize: 16 * escala,
                        },
                      ]}
                    >
                      No hay conversaciones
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
                      Aquí aparecerán tus conversaciones con las empresas cuando tengas postulaciones.
                    </Text>
                  </View>
                }
                contentContainerStyle={styles.conversationList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshing={actualizando}
                onRefresh={() => cargarConversaciones(true)}
                initialNumToRender={5}
                windowSize={5}
              />
            )}

          </View>
        ) : (

          /* VISTA DEL CHAT */
          <View style={styles.chatContainer}>

            {/* ENCABEZADO DEL CHAT */}
            <View
              style={[
                styles.chatHeader,
                {
                  backgroundColor: colores.tarjeta,
                  borderColor: colores.borde,
                },
              ]}
            >
              <Pressable
                style={styles.backButton}
                onPress={volverConversaciones}
                accessibilityRole="button"
                accessibilityLabel="Volver a conversaciones"
              >
                <Ionicons
                  name="arrow-back"
                  size={23}
                  color={colores.icono}
                />
              </Pressable>

              <View
                style={[
                  styles.chatCompanyIcon,
                  { backgroundColor: colores.tarjetaSecundaria },
                ]}
              >
                <Ionicons
                  name={conversacion.icono}
                  size={22}
                  color={colores.morado}
                />
              </View>

              <View style={styles.chatCompanyInfo}>
                <Text
                  style={[
                    styles.chatCompanyName,
                    {
                      color: colores.texto,
                      fontSize: 15 * escala,
                    },
                  ]}
                >
                  {conversacion.empresa}
                </Text>

                <Text
                  style={[
                    styles.chatStatus,
                    { color: colores.secundario },
                  ]}
                >
                  {conversacion.puesto}
                </Text>
              </View>

              <Pressable
                onPress={() => cargarConversaciones(true)}
                style={styles.refreshButton}
                accessibilityRole="button"
                accessibilityLabel="Actualizar mensajes"
              >
                <Ionicons
                  name="refresh-outline"
                  size={21}
                  color={colores.icono}
                />
              </Pressable>
            </View>

            {/* MENSAJES */}
            <FlatList
              data={conversacion.mensajes}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <MessageBubble
                  item={item}
                  colores={colores}
                  escala={escala}
                />
              )}
              contentContainerStyle={styles.messagesList}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text
                    style={[
                      styles.emptyDescription,
                      { color: colores.secundario },
                    ]}
                  >
                    Todavía no hay mensajes. Puedes iniciar la conversación.
                  </Text>
                </View>
              }
            />

            {/* CAMPO PARA ESCRIBIR */}
            <View
              style={[
                styles.composer,
                {
                  backgroundColor: colores.tarjeta,
                  borderColor: colores.borde,
                },
              ]}
            >
              <TextInput
                style={[
                  styles.composerInput,
                  {
                    color: colores.texto,
                    fontSize: 14 * escala,
                    backgroundColor: colores.campo,
                    borderColor: colores.borde,
                  },
                ]}
                value={nuevoMensaje}
                onChangeText={setNuevoMensaje}
                placeholder="Escribe un mensaje..."
                placeholderTextColor={colores.secundario}
                multiline
                maxLength={2000}
                accessibilityLabel="Escribir mensaje"
              />

              <Pressable
                style={[
                  styles.sendButton,
                  {
                    backgroundColor: nuevoMensaje.trim() && !enviando
                      ? colores.morado
                      : colores.borde,
                  },
                ]}
                onPress={enviarMensaje}
                disabled={!nuevoMensaje.trim() || enviando}
                accessibilityRole="button"
                accessibilityLabel="Enviar mensaje"
              >
                {enviando ? (
                  <ActivityIndicator
                    size="small"
                    color={colores.textoBoton}
                  />
                ) : (
                  <Ionicons
                    name="send"
                    size={19}
                    color={nuevoMensaje.trim()
                      ? colores.textoBoton
                      : colores.secundario}
                  />
                )}
              </Pressable>
            </View>

          </View>
        )}

        {/* NAVEGACIÓN INFERIOR */}
        <NavegacionInferior
          activa="Mensajes"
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
  },

  // TÍTULO
  pageHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 12,
  },

  pageTitle: {
    fontWeight: '800',
    marginBottom: 5,
  },

  pageDescription: {
    lineHeight: 19,
  },

  // AVISO
  demoNotice: {
    marginHorizontal: 18,
    marginBottom: 15,
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  demoText: {
    flex: 1,
    lineHeight: 17,
  },

  // CONTENIDO
  content: {
    flex: 1,
    paddingHorizontal: 18,
  },

  conversationHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  headingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  refreshButton: {
    width: 35,
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },

  sectionTitle: {
    fontWeight: '800',
  },

  totalBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  // BUSCADOR
  searchContainer: {
    height: 49,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 9,
  },

  searchInput: {
    flex: 1,
    height: '100%',
  },

  // FILTROS
  filtersRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
    marginBottom: 12,
  },

  filterButton: {
    minHeight: 39,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  // CONVERSACIONES
  conversationList: {
    paddingBottom: 10,
    flexGrow: 1,
  },

  conversationCard: {
    minHeight: 87,
    borderRadius: 15,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  companyIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  conversationInfo: {
    flex: 1,
    minWidth: 0,
  },

  companyName: {
    fontWeight: '800',
    marginBottom: 4,
  },

  messagePreview: {
    lineHeight: 17,
  },

  conversationMeta: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 43,
  },

  messageDate: {
    fontSize: 10,
  },

  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  unreadText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  // CARGA
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  // SIN CONVERSACIONES
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 45,
    paddingHorizontal: 15,
  },

  emptyTitle: {
    fontWeight: '800',
    marginTop: 12,
    textAlign: 'center',
  },

  emptyDescription: {
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 5,
  },

  // CHAT
  chatContainer: {
    flex: 1,
    paddingHorizontal: 18,
  },

  chatHeader: {
    minHeight: 67,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  backButton: {
    width: 35,
    height: 43,
    justifyContent: 'center',
    alignItems: 'center',
  },

  chatCompanyIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    marginLeft: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  chatCompanyInfo: {
    flex: 1,
    marginLeft: 10,
  },

  chatCompanyName: {
    fontWeight: '800',
  },

  chatStatus: {
    fontSize: 11,
    marginTop: 3,
  },

  messagesList: {
    paddingVertical: 12,
    flexGrow: 1,
  },

  messageRow: {
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  ownMessageRow: {
    alignItems: 'flex-end',
  },

  messageBubble: {
    maxWidth: '85%',
    borderWidth: 1,
    borderRadius: 17,
    padding: 12,
  },

  messageText: {
    lineHeight: 20,
  },

  messageTime: {
    fontSize: 10,
    textAlign: 'right',
    marginTop: 5,
  },

  // ESCRIBIR MENSAJE
  composer: {
    borderWidth: 1,
    borderRadius: 17,
    padding: 9,
    marginTop: 5,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },

  composerInput: {
    flex: 1,
    minHeight: 43,
    maxHeight: 100,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  sendButton: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

});
