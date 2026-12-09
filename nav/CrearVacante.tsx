
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import { obtenerToken } from './sesion';
import {
  obtenerVacantesEmpresa,
  obtenerPerfilEmpresa,
  publicarVacante as enviarVacante,
} from './api';

type Props = {
  navigation: any;
};

const COLORES = {
  fondo: '#F5F5FC',
  oscuro: '#26314F',
  principal: '#414D72',
  texto: '#333B55',
  secundario: '#858BA0',
  blanco: '#FFFFFF',
  borde: '#E1E3EC',
  verde: '#26845B',
};


const geocodificarDireccion = async (direccion: string) => {
  const consultas = [
    direccion,
    'Lomas de San Agustín, 45650, Tlajomulco de Zúñiga, Jalisco, México',
    '45650, Tlajomulco de Zúñiga, Jalisco, México',
  ];

  for (const consultaTexto of consultas) {
    try {
      console.log('INTENTANDO BUSCAR:', consultaTexto);

      const consulta = encodeURIComponent(consultaTexto);

      const respuesta = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=mx&q=${consulta}`,
        {
          headers: {
            Accept: 'application/json',
            'Accept-Language': 'es',
          },
        }
      );

      if (!respuesta.ok) {
        console.log('ERROR DE NOMINATIM:', respuesta.status);
        continue;
      }

      const resultados = await respuesta.json();

      console.log('RESULTADOS ENCONTRADOS:', resultados);

      if (Array.isArray(resultados) && resultados.length > 0) {
        const resultado = resultados[0];

        const latitud = Number(resultado.lat);
        const longitud = Number(resultado.lon);

        if (
          Number.isFinite(latitud) &&
          Number.isFinite(longitud)
        ) {
          console.log('UBICACIÓN ENCONTRADA:', {
            nombre: resultado.display_name,
            latitud,
            longitud,
            tipo: resultado.type,
          });

          return {
            latitud,
            longitud,
          };
        }
      }
    } catch (error) {
      console.log('ERROR EN LA CONSULTA:', error);
    }
  }

  throw new Error(
    'No encontramos la ubicación. Verifica la dirección o intenta con otra referencia.'
  );
};


export default function CrearVacante({ navigation }: Props) {
  const [puesto, setPuesto] = useState('');
  const [ubicacion, setUbicacion] = useState('');

  const [descripcion, setDescripcion] = useState('');
  const [requisitos, setRequisitos] = useState('');
  const [prestaciones, setPrestaciones] = useState('');
  const [inclusion, setInclusion] = useState('');

  const [jornada, setJornada] = useState('Tiempo completo');
  const [modalidad, setModalidad] = useState('Presencial');
  const [contrato, setContrato] = useState('Tiempo indefinido');

  const [salarioMinimo, setSalarioMinimo] = useState('');
  const [salarioMaximo, setSalarioMaximo] = useState('');

  const [direccionRegistrada, setDireccionRegistrada] = useState('');
  const [direccionAlternativa, setDireccionAlternativa] = useState('');
  const [usarOtraDireccion, setUsarOtraDireccion] = useState(false);

  const [cargandoDireccion, setCargandoDireccion] = useState(true);
  const [procesando, setProcesando] = useState(false);

  // Consultar la dirección registrada de la empresa
  useEffect(() => {
    let activo = true;

    const cargarDireccionEmpresa = async () => {
      try {
        const token = await obtenerToken();

        if (!token) {
          throw new Error('No se encontró una sesión activa.');
        }

        const respuesta = await obtenerPerfilEmpresa(token);

        // Mostrar toda la información que devuelve el backend
        console.log(
          'PERFIL COMPLETO DE EMPRESA:',
          JSON.stringify(respuesta, null, 2)
        );

        if (!activo) return;

        const direccion =
          respuesta?.direccion ||
          respuesta?.datos?.direccion ||
          '';

        setDireccionRegistrada(
          typeof direccion === 'string' ? direccion.trim() : ''
        );

        console.log('DIRECCIÓN RECUPERADA:', direccion);

        if (!direccion || !direccion.trim()) {
          setUsarOtraDireccion(true);
        }
      } catch (error: any) {
        console.log('ERROR AL OBTENER DIRECCIÓN:', error);

        if (activo) {
          setUsarOtraDireccion(true);
        }
      } finally {
        if (activo) {
          setCargandoDireccion(false);
        }
      }
    };

    cargarDireccionEmpresa();

    return () => {
      activo = false;
    };
  }, []);

  const cambiarModalidad = (valor: string) => {
    setModalidad(valor);
  };

  const direccionSeleccionada = usarOtraDireccion
    ? direccionAlternativa
    : direccionRegistrada;

  // Campo de texto
  const Campo = ({
    titulo,
    valor,
    cambiar,
    placeholder,
    multilinea = false,
    teclado = 'default',
  }: any) => (
    <View style={styles.grupo}>
      <Text style={styles.etiqueta}>{titulo}</Text>

      <TextInput
        style={[
          styles.input,
          multilinea && styles.inputMultilinea,
        ]}
        value={valor}
        onChangeText={cambiar}
        placeholder={placeholder}
        placeholderTextColor={COLORES.secundario}
        multiline={multilinea}
        textAlignVertical={multilinea ? 'top' : 'center'}
        keyboardType={teclado}
      />
    </View>
  );

  // Selector de opciones
  const Selector = ({
    titulo,
    opciones,
    seleccionado,
    cambiar,
  }: any) => (
    <View style={styles.grupo}>
      <Text style={styles.etiqueta}>{titulo}</Text>

      <View style={styles.opciones}>
        {opciones.map((opcion: string) => (
          <TouchableOpacity
            key={opcion}
            style={[
              styles.opcion,
              seleccionado === opcion && styles.opcionSeleccionada,
            ]}
            onPress={() => cambiar(opcion)}
          >
            <Text
              style={[
                styles.textoOpcion,
                seleccionado === opcion && styles.textoOpcionSeleccionada,
              ]}
            >
              {opcion}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const publicar = async () => {
    if (
      !puesto.trim() ||
      !ubicacion.trim() ||
      !descripcion.trim() ||
      !requisitos.trim() ||
      !prestaciones.trim() ||
      !inclusion.trim()
    ) {
      Alert.alert(
        'Campos incompletos',
        'Completa todos los campos obligatorios.'
      );
      return;
    }

    const minimo = Number(salarioMinimo);
    const maximo = Number(salarioMaximo);

    if (
      !salarioMinimo.trim() ||
      !salarioMaximo.trim() ||
      !Number.isFinite(minimo) ||
      !Number.isFinite(maximo) ||
      minimo < 0 ||
      maximo < minimo
    ) {
      Alert.alert(
        'Salario incorrecto',
        'Revisa que los salarios sean números válidos y que el máximo no sea menor al mínimo.'
      );
      return;
    }

    if (cargandoDireccion && modalidad !== 'Remoto') {
      Alert.alert(
        'Espera un momento',
        'Estamos consultando la dirección de tu empresa.'
      );
      return;
    }

    if (modalidad !== 'Remoto' && !direccionSeleccionada.trim()) {
      Alert.alert(
        'Dirección necesaria',
        'Escribe la dirección donde se realizará el trabajo.'
      );
      return;
    }

    setProcesando(true);

    try {
      const token = await obtenerToken();

      if (!token) {
        throw new Error('No se encontró una sesión activa.');
      }

      const verificacion = await obtenerVacantesEmpresa(token);

      if (verificacion.verificacion !== 'aprobada') {
        Alert.alert(
          'Cuenta no autorizada',
          'Tu empresa necesita estar aprobada para publicar vacantes.'
        );
        return;
      }

      let coordenadas: {
        latitud: number;
        longitud: number;
      } | null = null;

      // Buscar coordenadas cuando la vacante no es remota
      if (modalidad !== 'Remoto') {
        const direccionCompleta =
          `${direccionSeleccionada.trim()}, México`;

        console.log(
          'DIRECCIÓN QUE SE BUSCARÁ:',
          direccionCompleta
        );

        coordenadas = await geocodificarDireccion(
          direccionCompleta
        );
      }

      const datos = {
        puesto: puesto.trim(),
        ubicacion: ubicacion.trim(),
        modalidad,
        jornada,
        contrato,
        salarioMinimo: minimo,
        salarioMaximo,
        direccion:
          modalidad === 'Remoto'
            ? ''
            : direccionSeleccionada.trim(),
        latitud: coordenadas?.latitud ?? null,
        longitud: coordenadas?.longitud ?? null,
        descripcion: descripcion.trim(),
        requisitos: requisitos.trim(),
        prestaciones: prestaciones.trim(),
        inclusion: inclusion.trim(),
      };

      console.log('DATOS ENVIADOS A LA VACANTE:', datos);

      const respuesta = await enviarVacante(token, datos);

      console.log('RESPUESTA AL PUBLICAR:', respuesta);

      if (!respuesta || respuesta.error || respuesta.success === false) {
        throw new Error(
          respuesta?.mensaje || 'No se pudo publicar la vacante.'
        );
      }

      Alert.alert(
        'Vacante publicada',
        'Tu vacante se publicó correctamente.',
        [
          {
            text: 'Aceptar',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.log('ERROR AL PUBLICAR:', error);

      Alert.alert(
        'No se pudo publicar',
        error.message || 'Ocurrió un error al intentar publicar la vacante.'
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.encabezado}>
        <TouchableOpacity
          style={styles.botonRegresar}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={23}
            color={COLORES.oscuro}
          />
        </TouchableOpacity>

        <View>
          <Text style={styles.titulo}>Crear vacante</Text>
          <Text style={styles.subtitulo}>
            Publica una nueva oportunidad laboral
          </Text>
        </View>
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>Información del puesto</Text>

        {Campo({
          titulo: 'Nombre del puesto *',
          valor: puesto,
          cambiar: setPuesto,
          placeholder: 'Ej. Desarrollador de software',
        })}

        {Campo({
          titulo: 'Ubicación general *',
          valor: ubicacion,
          cambiar: setUbicacion,
          placeholder: 'Ej. Guadalajara, Jalisco',
        })}

        {Campo({
          titulo: 'Descripción del puesto *',
          valor: descripcion,
          cambiar: setDescripcion,
          placeholder: 'Describe las actividades del puesto...',
          multilinea: true,
        })}

        {Campo({
          titulo: 'Requisitos *',
          valor: requisitos,
          cambiar: setRequisitos,
          placeholder: 'Describe los requisitos...',
          multilinea: true,
        })}
      </View>

      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>Condiciones laborales</Text>

        {Selector({
          titulo: 'Modalidad *',
          opciones: ['Presencial', 'Híbrido', 'Remoto'],
          seleccionado: modalidad,
          cambiar: cambiarModalidad,
        })}

        {Selector({
          titulo: 'Jornada *',
          opciones: ['Tiempo completo', 'Medio tiempo', 'Por horas'],
          seleccionado: jornada,
          cambiar: setJornada,
        })}

        {Selector({
          titulo: 'Tipo de contrato *',
          opciones: [
            'Tiempo indefinido',
            'Temporal',
            'Por proyecto',
            'Prácticas',
          ],
          seleccionado: contrato,
          cambiar: setContrato,
        })}

        {Campo({
          titulo: 'Salario mínimo *',
          valor: salarioMinimo,
          cambiar: setSalarioMinimo,
          placeholder: 'Ej. 10000',
          teclado: 'numeric',
        })}

        {Campo({
          titulo: 'Salario máximo *',
          valor: salarioMaximo,
          cambiar: setSalarioMaximo,
          placeholder: 'Ej. 15000',
          teclado: 'numeric',
        })}
      </View>

      {modalidad !== 'Remoto' && (
        <View style={styles.tarjeta}>
          <Text style={styles.tituloSeccion}>
            Ubicación del trabajo
          </Text>

          <Text style={styles.textoAyuda}>
            Selecciona la dirección donde se realizará el trabajo.
          </Text>

          {cargandoDireccion ? (
            <View style={styles.cargando}>
              <ActivityIndicator color={COLORES.principal} />
              <Text style={styles.textoAyuda}>
                Consultando dirección de la empresa...
              </Text>
            </View>
          ) : (
            <>
              {direccionRegistrada !== '' && (
                <TouchableOpacity
                  style={[
                    styles.opcionDireccion,
                    !usarOtraDireccion && styles.opcionDireccionSeleccionada,
                  ]}
                  onPress={() => setUsarOtraDireccion(false)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={
                      !usarOtraDireccion
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={22}
                    color={
                      !usarOtraDireccion
                        ? COLORES.principal
                        : COLORES.secundario
                    }
                  />

                  <View style={styles.contenidoDireccion}>
                    <Text style={styles.tituloDireccion}>
                      Usar dirección registrada
                    </Text>

                    <Text style={styles.textoDireccion}>
                      {direccionRegistrada}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.opcionDireccion,
                  usarOtraDireccion && styles.opcionDireccionSeleccionada,
                ]}
                onPress={() => setUsarOtraDireccion(true)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={
                    usarOtraDireccion
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={22}
                  color={
                    usarOtraDireccion
                      ? COLORES.principal
                      : COLORES.secundario
                  }
                />

                <View style={styles.contenidoDireccion}>
                  <Text style={styles.tituloDireccion}>
                    Usar otra dirección
                  </Text>

                  <Text style={styles.textoDireccion}>
                    Agregar una ubicación diferente para esta vacante.
                  </Text>
                </View>
              </TouchableOpacity>

              {usarOtraDireccion && (
                <View style={styles.campoOtraDireccion}>
                  {Campo({
                    titulo: 'Nueva dirección *',
                    valor: direccionAlternativa,
                    cambiar: setDireccionAlternativa,
                    placeholder: 'Calle, número, colonia, municipio, ciudad, estado y código postal',
                    multilinea: true,
                  })}
                </View>
              )}
            </>
          )}

          <View style={styles.aviso}>
            <Ionicons
              name="map-outline"
              size={21}
              color={COLORES.principal}
            />

            <Text style={styles.textoAviso}>
              La dirección seleccionada se convertirá automáticamente en coordenadas.
            </Text>
          </View>
        </View>
      )}

      {modalidad === 'Remoto' && (
        <View style={styles.avisoRemoto}>
          <Ionicons
            name="laptop-outline"
            size={22}
            color={COLORES.principal}
          />

          <Text style={styles.textoAviso}>
            Esta vacante es remota, por lo que no necesita una dirección física.
          </Text>
        </View>
      )}

      <View style={styles.tarjeta}>
        <Text style={styles.tituloSeccion}>
          Beneficios e inclusión
        </Text>

        {Campo({
          titulo: 'Prestaciones y beneficios *',
          valor: prestaciones,
          cambiar: setPrestaciones,
          placeholder: 'Ej. Seguro médico, vacaciones...',
          multilinea: true,
        })}

        {Campo({
          titulo: 'Adaptaciones y medidas de inclusión *',
          valor: inclusion,
          cambiar: setInclusion,
          placeholder: 'Describe las adaptaciones disponibles para personas con discapacidad...',
          multilinea: true,
        })}
      </View>

      <TouchableOpacity
        style={[
          styles.botonPublicar,
          procesando && styles.botonDeshabilitado,
        ]}
        onPress={publicar}
        disabled={procesando}
      >
        {procesando ? (
          <ActivityIndicator color={COLORES.blanco} />
        ) : (
          <>
            <Ionicons
              name="paper-plane-outline"
              size={20}
              color={COLORES.blanco}
            />

            <Text style={styles.textoBoton}>
              Publicar vacante
            </Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  contenido: {
    padding: 18,
    paddingBottom: 40,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    gap: 14,
  },
  botonRegresar: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORES.blanco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 23,
    fontWeight: 'bold',
    color: COLORES.oscuro,
  },
  subtitulo: {
    color: COLORES.secundario,
    fontSize: 13,
    marginTop: 3,
  },
  tarjeta: {
    backgroundColor: COLORES.blanco,
    borderRadius: 17,
    padding: 17,
    marginBottom: 17,
  },
  tituloSeccion: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORES.oscuro,
    marginBottom: 18,
  },
  grupo: {
    marginBottom: 17,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.texto,
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 11,
    paddingHorizontal: 13,
    color: COLORES.texto,
    fontSize: 14,
    backgroundColor: '#FAFAFD',
  },
  inputMultilinea: {
    minHeight: 105,
    paddingTop: 13,
  },
  opciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  opcion: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 10,
    backgroundColor: COLORES.blanco,
  },
  opcionSeleccionada: {
    backgroundColor: COLORES.principal,
    borderColor: COLORES.principal,
  },
  textoOpcion: {
    fontSize: 13,
    color: COLORES.texto,
  },
  textoOpcionSeleccionada: {
    color: COLORES.blanco,
    fontWeight: '600',
  },
  textoAyuda: {
    color: COLORES.secundario,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 13,
  },
  cargando: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  opcionDireccion: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
  },
  opcionDireccionSeleccionada: {
    borderColor: COLORES.principal,
    backgroundColor: '#F0F2FA',
  },
  contenidoDireccion: {
    flex: 1,
  },
  tituloDireccion: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.texto,
    marginBottom: 5,
  },
  textoDireccion: {
    fontSize: 13,
    color: COLORES.secundario,
    lineHeight: 19,
  },
  campoOtraDireccion: {
    marginTop: 13,
  },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F0F2FA',
    padding: 13,
    borderRadius: 11,
    marginTop: 8,
  },
  avisoRemoto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F0F2FA',
    padding: 15,
    borderRadius: 13,
    marginBottom: 17,
  },
  textoAviso: {
    flex: 1,
    fontSize: 13,
    color: COLORES.principal,
    lineHeight: 19,
  },
  botonPublicar: {
    minHeight: 53,
    backgroundColor: COLORES.principal,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 3,
  },
  botonDeshabilitado: {
    opacity: 0.65,
  },
  textoBoton: {
    color: COLORES.blanco,
    fontSize: 15,
    fontWeight: 'bold',
  },
});
