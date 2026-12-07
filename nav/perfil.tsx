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
  TextInput,
  StyleSheet,
  ScrollView,
  StatusBar,
  Pressable,
  Alert,
  Modal,
  Switch,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Accesibilidad from '../components/Accesibilidad';
import NavegacionInferior from '../components/NavegacionInferior';

import { obtenerToken } from './sesion';
import {
  obtenerPerfil,
  actualizarPerfil,
  subirArchivoPerfil,
  eliminarArchivoPerfil,
} from './api';

import {
  useTemaAccesibilidad,
  useTamañoTexto,
  useAltoContraste,
} from '../context/AccesibilidadContext';

import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';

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
  textoSeleccionado: string;
};

type ProfileData = {
  nombre: string;
  correo: string;
  telefono: string;
  ciudad: string;
  estado: string;
  codigoPostal: string;
  titular: string;
  resumen: string;
};

type FieldName = keyof ProfileData;

type Entry = {
  id: string;
  titulo: string;
  subtitulo: string;
  periodo: string;
};

type EntryKind = 'experience' | 'education' | 'language';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type CurriculumFile = {
  uri: string;
  name: string;
  type: string;
  size: number | null;
};

// Respaldo de la última versión guardada del perfil
type ProfileSnapshot = {
  datos: ProfileData;
  contactos: string[];
  tecnicas: string[];
  personales: string[];
  idiomas: Entry[];
  experiencias: Entry[];
  educacion: Entry[];
  tiposAccesibilidad: string[];
  adaptaciones: string[];
  compartirAdaptaciones: boolean;
  curriculumGuardado: string | null;
};

// --------------------------------------------------
// OPCIONES
// --------------------------------------------------

const CONTACT_OPTIONS = [
  'Correo electrónico',
  'WhatsApp',
  'Llamada telefónica',
  'Videollamada con subtítulos',
];

const TECHNICAL_SKILLS = [
  'Excel',
  'Programación',
  'Atención al cliente',
  'Captura de datos',
  'Paquetería Office',
  'Herramientas accesibles',
];

const PERSONAL_SKILLS = [
  'Trabajo en equipo',
  'Comunicación',
  'Organización',
  'Resolución de problemas',
  'Adaptabilidad',
  'Responsabilidad',
];

const DISABILITY_OPTIONS = [
  'Física o motriz',
  'Visual',
  'Auditiva',
  'Intelectual',
  'Psicosocial',
  'Otra',
];

const ACCOMMODATION_OPTIONS = [
  'Acceso para silla de ruedas',
  'Horario flexible',
  'Adaptación del puesto',
  'Lector de pantalla',
  'Intérprete de lengua de señas',
  'Subtítulos',
];

// --------------------------------------------------
// COMPONENTE DE CAMPO REUTILIZABLE
// --------------------------------------------------

interface FieldProps {
  label: string;
  name: FieldName;
  value: string;
  placeholder: string;
  icon: IconName;
  colors: Palette;
  scale: number;
  onChange: (name: FieldName, value: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
}

const Field = memo(function Field({
  label,
  name,
  value,
  placeholder,
  icon,
  colors,
  scale,
  onChange,
  keyboardType = 'default',
  multiline = false,
  autoCapitalize = 'sentences',
  maxLength,
}: FieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text
        style={[
          styles.label,
          { color: colors.texto, fontSize: 14 * scale },
        ]}
      >
        {label}
      </Text>

      <View
        style={[
          styles.inputContainer,
          multiline && styles.multilineContainer,
          {
            backgroundColor: colors.campo,
            borderColor: colors.borde,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={colors.icono}
          style={multiline ? styles.multilineIcon : styles.fieldIcon}
        />

        <TextInput
          style={[
            styles.input,
            multiline && styles.multilineInput,
            {
              color: colors.texto,
              fontSize: 15 * scale,
            },
          ]}
          value={value}
          onChangeText={valor => onChange(name, valor)}
          placeholder={placeholder}
          placeholderTextColor={colors.secundario}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          multiline={multiline}
          maxLength={maxLength}
          accessibilityLabel={label}
        />
      </View>
    </View>
  );
});

// --------------------------------------------------
// COMPONENTE DE SECCIÓN
// --------------------------------------------------

interface SectionHeaderProps {
  title: string;
  description: string;
  icon: IconName;
  colors: Palette;
  scale: number;
}

const SectionHeader = memo(function SectionHeader({
  title,
  description,
  icon,
  colors,
  scale,
}: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View
        style={[
          styles.sectionIcon,
          { backgroundColor: colors.tarjetaSecundaria },
        ]}
      >
        <Ionicons
          name={icon}
          size={22}
          color={colors.morado}
        />
      </View>

      <View style={styles.sectionHeading}>
        <Text
          style={[
            styles.sectionTitle,
            { color: colors.texto, fontSize: 16 * scale },
          ]}
        >
          {title}
        </Text>

        <Text
          style={[
            styles.sectionDescription,
            { color: colors.secundario, fontSize: 12 * scale },
          ]}
        >
          {description}
        </Text>
      </View>
    </View>
  );
});

// --------------------------------------------------
// COMPONENTE DE OPCIÓN SELECCIONABLE
// --------------------------------------------------

interface ChoiceChipProps {
  label: string;
  selected: boolean;
  colors: Palette;
  scale: number;
  onToggle: (value: string) => void;
}

const ChoiceChip = memo(function ChoiceChip({
  label,
  selected,
  colors,
  scale,
  onToggle,
}: ChoiceChipProps) {
  return (
    <Pressable
      onPress={() => onToggle(label)}
      style={[
        styles.chip,
        {
          backgroundColor: selected
            ? colors.morado
            : colors.campo,
          borderColor: selected
            ? colors.morado
            : colors.borde,
        },
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
    >
      <Text
        style={[
          styles.chipText,
          {
            color: selected
              ? colors.textoSeleccionado
              : colors.texto,
            fontSize: 12 * scale,
          },
        ]}
      >
        {label}
      </Text>

      {selected && (
        <Ionicons
          name="checkmark"
          size={15}
          color={colors.textoSeleccionado}
        />
      )}
    </Pressable>
  );
});

// --------------------------------------------------
// COMPONENTE DE REGISTRO AGREGADO
// --------------------------------------------------

interface EntryRowProps {
  entry: Entry;
  colors: Palette;
  onDelete: (id: string) => void;
}

const EntryRow = memo(function EntryRow({
  entry,
  colors,
  onDelete,
}: EntryRowProps) {
  return (
    <View
      style={[
        styles.entryRow,
        {
          backgroundColor: colors.campo,
          borderColor: colors.borde,
        },
      ]}
    >
      <View style={styles.entryInfo}>
        <Text style={[styles.entryTitle, { color: colors.texto }]}>
          {entry.titulo}
        </Text>

        <Text style={[styles.entrySubtitle, { color: colors.secundario }]}>
          {entry.subtitulo}
        </Text>

        {!!entry.periodo && (
          <Text style={[styles.entryPeriod, { color: colors.secundario }]}>
            {entry.periodo}
          </Text>
        )}
      </View>

      <Pressable
        onPress={() => onDelete(entry.id)}
        accessibilityRole="button"
        accessibilityLabel={`Eliminar ${entry.titulo}`}
        hitSlop={8}
      >
        <Ionicons
          name="trash-outline"
          size={20}
          color="#D75B68"
        />
      </Pressable>
    </View>
  );
});

// --------------------------------------------------
// BOTÓN DE NAVEGACIÓN
// --------------------------------------------------

interface BottomTabProps {
  label: string;
  icon: IconName;
  selected?: boolean;
  colors: Palette;
  scale: number;
  onPress: () => void;
}

const BottomTab = memo(function BottomTab({
  label,
  icon,
  selected = false,
  colors,
  scale,
  onPress,
}: BottomTabProps) {
  return (
    <Pressable
      style={[
        styles.bottomItem,
        selected && styles.bottomItemActive,
        selected && { backgroundColor: colors.tarjetaSecundaria },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
    >
      <Ionicons
        name={selected && label === 'Mi perfil' ? 'person' : icon}
        size={22}
        color={selected ? colors.morado : colors.icono}
      />

      <Text
        style={[
          styles.bottomText,
          {
            color: selected ? colors.morado : colors.texto,
            fontSize: 11 * scale,
            fontWeight: selected ? '800' : '600',
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
});

// --------------------------------------------------
// PERFIL
// --------------------------------------------------

export default function Perfil() {
  const [curriculumGuardado, setCurriculumGuardado] =
    useState<string | null>(null);

  const [curriculumSeleccionado, setCurriculumSeleccionado] =
    useState<CurriculumFile | null>(null);

  const [eliminarCurriculum, setEliminarCurriculum] = useState(false);

  // RESPALDO DE LOS ÚLTIMOS DATOS GUARDADOS
  const [respaldo, setRespaldo] = useState<ProfileSnapshot | null>(null);

  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  // ACCESIBILIDAD
  const tema = useTemaAccesibilidad();
  const tamañoTexto = useTamañoTexto();
  const altoContraste = useAltoContraste();

  const oscuro = tema === 'oscuro';

  // PALETA MEMORIZADA
  const colores = useMemo<Palette>(() => {
    if (oscuro) {
      return {
        fondo: '#252D49',
        tarjeta: '#212B49',
        campo: '#394665',
        boton: '#596A9F',
        textoBoton: '#F1F2FA',
        texto: altoContraste ? '#FFFFFF' : '#F1F2FA',
        secundario: altoContraste ? '#FFFFFF' : '#C4CADB',
        borde: altoContraste ? '#FFFFFF' : '#596783',
        icono: '#D5D9EA',
        morado: '#C8B4FF',
        barra: '#202A47',
        tarjetaSecundaria: '#2E395A',
        textoSeleccionado: '#202A47',
      };
    }

    return {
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
      textoSeleccionado: '#FFFFFF',
    };
  }, [oscuro, altoContraste]);

  const scale = tamañoTexto;

  // DATOS PERSONALES Y PROFESIONALES
  const [datos, setDatos] = useState<ProfileData>({
    nombre: '',
    correo: '',
    telefono: '',
    ciudad: '',
    estado: '',
    codigoPostal: '',
    titular: '',
    resumen: '',
  });

  // CANALES Y HABILIDADES
  const [contactos, setContactos] = useState<string[]>([]);
  const [tecnicas, setTecnicas] = useState<string[]>([]);
  const [personales, setPersonales] = useState<string[]>([]);
  const [idiomas, setIdiomas] = useState<Entry[]>([]);

  // EXPERIENCIA Y EDUCACIÓN
  const [experiencias, setExperiencias] = useState<Entry[]>([]);
  const [educacion, setEducacion] = useState<Entry[]>([]);

  // ACCESIBILIDAD
  const [tiposAccesibilidad, setTiposAccesibilidad] = useState<string[]>([]);
  const [adaptaciones, setAdaptaciones] = useState<string[]>([]);
  const [compartirAdaptaciones, setCompartirAdaptaciones] = useState(false);

  // MODAL PARA AGREGAR INFORMACIÓN
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null);
  const [entryMain, setEntryMain] = useState('');
  const [entrySecondary, setEntrySecondary] = useState('');
  const [entryPeriod, setEntryPeriod] = useState('');

  // CARGAR PERFIL
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        const token = await obtenerToken();

        if (!token) {
          console.log('No hay una sesión guardada.');
          return;
        }

        const respuesta = await obtenerPerfil(token);
        const perfil = respuesta.datos ?? {};
        const cuenta = respuesta.cuenta ?? {};

        const datosIniciales: ProfileData = {
          nombre: perfil.fullName ?? cuenta.nombre ?? '',
          correo: perfil.email ?? cuenta.correo ?? '',
          telefono: perfil.phone ?? perfil.telefono ?? '',
          ciudad: perfil.city ?? '',
          estado: perfil.state ?? '',
          codigoPostal: perfil.postalCode ?? '',
          titular: perfil.professionalHeadline ?? '',
          resumen: perfil.professionalSummary ?? '',
        };

        const contactosIniciales = perfil.contactMethods ?? [];
        const tecnicasIniciales = perfil.skills ?? [];
        const personalesIniciales = perfil.habilidadesPersonalizadas ?? [];

        const tiposIniciales = perfil.disabilityTypes ?? [];
        const adaptacionesIniciales = perfil.adaptaciones ?? [];

        const compartirInicial =
          (perfil.disabilityVisibility ?? []).includes('Compartir');

        const idiomasIniciales: Entry[] =
          (perfil.idiomas ?? []).map((item: any, index: number) => ({
            id: String(index),
            titulo: item.language ?? '',
            subtitulo: item.level ?? '',
            periodo: '',
          }));

        const experienciasIniciales: Entry[] =
          (perfil.experiencia ?? []).map((item: any, index: number) => ({
            id: String(index),
            titulo: item.position ?? '',
            subtitulo: item.organization ?? '',
            periodo: [item.start, item.end].filter(Boolean).join(' - '),
          }));

        const educacionInicial: Entry[] =
          (perfil.educacion ?? []).map((item: any, index: number) => ({
            id: String(index),
            titulo: item.program ?? '',
            subtitulo: item.institution ?? '',
            periodo: [item.start, item.end].filter(Boolean).join(' - '),
          }));

        const curriculumInicial =
          respuesta.archivos?.curriculum ?? null;

        setDatos(datosIniciales);
        setContactos(contactosIniciales);
        setTecnicas(tecnicasIniciales);
        setPersonales(personalesIniciales);

        setTiposAccesibilidad(tiposIniciales);
        setAdaptaciones(adaptacionesIniciales);
        setCompartirAdaptaciones(compartirInicial);

        setIdiomas(idiomasIniciales);
        setExperiencias(experienciasIniciales);
        setEducacion(educacionInicial);

        setCurriculumGuardado(curriculumInicial);
        setCurriculumSeleccionado(null);
        setEliminarCurriculum(false);

        // Guardar una copia de los datos originales
        setRespaldo({
          datos: { ...datosIniciales },
          contactos: [...contactosIniciales],
          tecnicas: [...tecnicasIniciales],
          personales: [...personalesIniciales],
          idiomas: idiomasIniciales.map(item => ({ ...item })),
          experiencias: experienciasIniciales.map(item => ({ ...item })),
          educacion: educacionInicial.map(item => ({ ...item })),
          tiposAccesibilidad: [...tiposIniciales],
          adaptaciones: [...adaptacionesIniciales],
          compartirAdaptaciones: compartirInicial,
          curriculumGuardado: curriculumInicial,
        });

        console.log('Perfil completo cargado.');
      } catch (error) {
        console.log('Error al cargar el perfil:', error);
      }
    };

    cargarPerfil();
  }, []);

  // ACTUALIZAR CAMPOS
  const actualizarCampo = useCallback(
    (name: FieldName, value: string) => {
      setDatos(actual => ({
        ...actual,
        [name]: value,
      }));
    },
    []
  );

  // ALTERNAR OPCIONES
  const toggleContact = useCallback((value: string) => {
    setContactos(actual =>
      actual.includes(value)
        ? actual.filter(item => item !== value)
        : [...actual, value]
    );
  }, []);

  const toggleTechnical = useCallback((value: string) => {
    setTecnicas(actual =>
      actual.includes(value)
        ? actual.filter(item => item !== value)
        : [...actual, value]
    );
  }, []);

  const togglePersonal = useCallback((value: string) => {
    setPersonales(actual =>
      actual.includes(value)
        ? actual.filter(item => item !== value)
        : [...actual, value]
    );
  }, []);

  const toggleDisability = useCallback((value: string) => {
    setTiposAccesibilidad(actual =>
      actual.includes(value)
        ? actual.filter(item => item !== value)
        : [...actual, value]
    );
  }, []);

  const toggleAccommodation = useCallback((value: string) => {
    setAdaptaciones(actual =>
      actual.includes(value)
        ? actual.filter(item => item !== value)
        : [...actual, value]
    );
  }, []);

  // NAVEGACIÓN
  const irInicio = useCallback(() => {
    navigation.navigate('Inicio');
  }, [navigation]);

  const seccionPendiente = useCallback((nombre: string) => {
    Alert.alert(nombre, `La sección ${nombre} estará disponible próximamente.`);
  }, []);

  const irMensajes = useCallback(() => {
    seccionPendiente('Mensajes');
  }, [seccionPendiente]);

  const irPostulaciones = useCallback(() => {
    seccionPendiente('Postulaciones');
  }, [seccionPendiente]);

  // AGREGAR EXPERIENCIA, EDUCACIÓN O IDIOMA
  const abrirFormulario = useCallback((tipo: EntryKind) => {
    setEntryMain('');
    setEntrySecondary('');
    setEntryPeriod('');
    setEntryKind(tipo);
  }, []);

  const guardarEntrada = () => {
    if (!entryMain.trim() || !entrySecondary.trim()) {
      Alert.alert(
        'Información incompleta',
        'Completa los campos solicitados.'
      );
      return;
    }

    const nuevaEntrada: Entry = {
      id: `${Date.now()}`,
      titulo: entryMain.trim(),
      subtitulo: entrySecondary.trim(),
      periodo: entryPeriod.trim(),
    };

    if (entryKind === 'experience') {
      setExperiencias(actual => [...actual, nuevaEntrada]);
    } else if (entryKind === 'education') {
      setEducacion(actual => [...actual, nuevaEntrada]);
    } else if (entryKind === 'language') {
      setIdiomas(actual => [...actual, nuevaEntrada]);
    }

    setEntryKind(null);
  };

  // ELIMINAR ENTRADAS
  const eliminarEntrada = useCallback(
    (tipo: EntryKind, id: string) => {
      if (tipo === 'experience') {
        setExperiencias(actual => actual.filter(item => item.id !== id));
      } else if (tipo === 'education') {
        setEducacion(actual => actual.filter(item => item.id !== id));
      } else {
        setIdiomas(actual => actual.filter(item => item.id !== id));
      }
    },
    []
  );

  // ACCIONES DE DEMOSTRACIÓN
  const elegirFoto = () => {
    Alert.alert(
      'Foto de perfil',
      'La selección de fotografías se integrará posteriormente.'
    );
  };

  // SELECCIONAR CURRÍCULUM
  const elegirCurriculum = async () => {
    try {
      const [archivo] = await pick({
        type: [types.pdf],
        allowMultiSelection: false,
      });

      if (!archivo) return;

      // Validar formato PDF
      if (
        archivo.hasRequestedType === false ||
        !archivo.name ||
        !archivo.name.toLowerCase().endsWith('.pdf')
      ) {
        Alert.alert(
          'Archivo no válido',
          'Selecciona un documento en formato PDF.'
        );
        return;
      }

      // Validar tamaño máximo de 10 MB
      if (
        archivo.size !== null &&
        archivo.size > 10 * 1024 * 1024
      ) {
        Alert.alert(
          'Archivo demasiado grande',
          'El currículum no debe superar los 10 MB.'
        );
        return;
      }

      // Guardar temporalmente el archivo seleccionado
      setCurriculumSeleccionado({
        uri: archivo.uri,
        name: archivo.name,
        type: archivo.type ?? 'application/pdf',
        size: archivo.size,
      });

      setEliminarCurriculum(false);

      Alert.alert(
        'PDF seleccionado',
        'Tu currículum está listo para guardarse.'
      );

    } catch (error) {
      if (
        isErrorWithCode(error) &&
        error.code === errorCodes.OPERATION_CANCELED
      ) {
        return;
      }

      Alert.alert(
        'Error',
        'No se pudo seleccionar el currículum.'
      );

      console.log('Error al seleccionar PDF:', error);
    }
  };

  // DESCARTAR CAMBIOS Y RESTAURAR RESPALDO
  const descartarCambios = () => {
    if (!respaldo) return;

    setDatos({ ...respaldo.datos });

    setContactos([...respaldo.contactos]);
    setTecnicas([...respaldo.tecnicas]);
    setPersonales([...respaldo.personales]);

    setIdiomas(respaldo.idiomas.map(item => ({ ...item })));
    setExperiencias(respaldo.experiencias.map(item => ({ ...item })));
    setEducacion(respaldo.educacion.map(item => ({ ...item })));

    setTiposAccesibilidad([...respaldo.tiposAccesibilidad]);
    setAdaptaciones([...respaldo.adaptaciones]);
    setCompartirAdaptaciones(respaldo.compartirAdaptaciones);

    setCurriculumGuardado(respaldo.curriculumGuardado);
    setCurriculumSeleccionado(null);
    setEliminarCurriculum(false);

    setEntryKind(null);
    setEntryMain('');
    setEntrySecondary('');
    setEntryPeriod('');

    Alert.alert(
      'Cambios descartados',
      'Tu perfil volvió a tener la información de la última vez que lo guardaste.'
    );
  };

  // CONFIRMAR GUARDADO
  const confirmarGuardarPerfil = () => {
    if (!respaldo) {
      Alert.alert(
        'Perfil no disponible',
        'Espera a que termine de cargar tu información antes de guardar.'
      );
      return;
    }

    Alert.alert(
      'Confirmar cambios',
      eliminarCurriculum
        ? '¿Estás seguro de que deseas guardar los cambios y eliminar tu currículum? Si cancelas, se descartarán las modificaciones.'
        : '¿Estás seguro de que deseas guardar los cambios de tu perfil? Si cancelas, se descartarán las modificaciones.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
          onPress: descartarCambios,
        },
        {
          text: 'Sí, guardar',
          onPress: () => guardarPerfil(),
        },
      ]
    );
  };

  // GUARDAR PERFIL
  const guardarPerfil = async () => {
    try {
      const token = await obtenerToken();

      if (!token) {
        Alert.alert('Sesión no encontrada', 'Inicia sesión nuevamente.');
        return;
      }

      // Separa periodos como "2024 - 2026"
      const separarPeriodo = (periodo: string) => {
        const partes = periodo.split(/\s*-\s*/);

        return {
          start: partes[0] ?? '',
          end: partes[1] ?? '',
        };
      };

      const datosAPI = {
        // Datos personales
        fullName: datos.nombre.trim(),
        phone: datos.telefono.trim(),
        city: datos.ciudad.trim(),
        state: datos.estado.trim(),
        postalCode: datos.codigoPostal.trim(),
        professionalHeadline: datos.titular.trim(),
        professionalSummary: datos.resumen.trim(),

        // Contacto
        contactMethods: contactos,

        // Habilidades
        skills: tecnicas,
        habilidadesPersonalizadas: personales,

        // Idiomas
        idiomas: idiomas.map(item => ({
          language: item.titulo,
          level: item.subtitulo,
        })),

        // Experiencia
        experiencia: experiencias.map(item => ({
          position: item.titulo,
          organization: item.subtitulo,
          type: '',
          ...separarPeriodo(item.periodo),
          achievements: '',
        })),

        // Educación
        educacion: educacion.map(item => ({
          program: item.titulo,
          institution: item.subtitulo,
          ...separarPeriodo(item.periodo),
          details: '',
        })),

        // Accesibilidad
        disabilityTypes: tiposAccesibilidad,
        adaptaciones: adaptaciones,
        disabilityVisibility: compartirAdaptaciones
          ? ['Compartir']
          : [],
      };

      // Primero guardar los datos del perfil
      await actualizarPerfil(token, datosAPI);

      // Crear respaldo con los datos que ya se guardaron
      // Si falla la operación del PDF, estos datos seguirán guardados.
      const respaldoActual: ProfileSnapshot = {
        datos: { ...datos },
        contactos: [...contactos],
        tecnicas: [...tecnicas],
        personales: [...personales],
        idiomas: idiomas.map(item => ({ ...item })),
        experiencias: experiencias.map(item => ({ ...item })),
        educacion: educacion.map(item => ({ ...item })),
        tiposAccesibilidad: [...tiposAccesibilidad],
        adaptaciones: [...adaptaciones],
        compartirAdaptaciones,
        curriculumGuardado,
      };

      setRespaldo(respaldoActual);

      // Subir o eliminar currículum si corresponde
      try {
        if (curriculumSeleccionado) {
          await subirArchivoPerfil(token, curriculumSeleccionado);

          setCurriculumGuardado(curriculumSeleccionado.name);
          setCurriculumSeleccionado(null);
          setEliminarCurriculum(false);

          setRespaldo({
            ...respaldoActual,
            curriculumGuardado: curriculumSeleccionado.name,
          });

        } else if (eliminarCurriculum && curriculumGuardado) {
          await eliminarArchivoPerfil(token);

          setCurriculumGuardado(null);
          setEliminarCurriculum(false);

          setRespaldo({
            ...respaldoActual,
            curriculumGuardado: null,
          });
        }

      } catch (error: any) {
        Alert.alert(
          'Perfil guardado parcialmente',
          'Tus datos se guardaron, pero no se pudo actualizar el currículum: ' +
            (error.message || 'Error desconocido.')
        );
        return;
      }

      Alert.alert(
        'Perfil actualizado',
        'Tus cambios se guardaron correctamente.'
      );

    } catch (error: any) {
      console.log('ERROR AL GUARDAR PERFIL:', error);

      Alert.alert(
        'Error',
        error.message || 'No se pudo actualizar tu perfil.'
      );
    }
  };

  // TEXTOS DEL MODAL
  const modalTitle =
    entryKind === 'experience'
      ? 'Agregar experiencia'
      : entryKind === 'education'
        ? 'Agregar educación'
        : 'Agregar idioma';

  const mainLabel =
    entryKind === 'experience'
      ? 'Puesto o actividad'
      : entryKind === 'education'
        ? 'Carrera o grado académico'
        : 'Idioma';

  const secondaryLabel =
    entryKind === 'experience'
      ? 'Empresa u organización'
      : entryKind === 'education'
        ? 'Institución educativa'
        : 'Nivel de dominio';
  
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
          <View style={styles.titleContainer}>
            <Text style={[styles.eyebrow, { color: colores.secundario }]}>
              TU ESPACIO EN INCLUJOBS
            </Text>

            <Text style={[styles.title, { color: colores.texto, fontSize: 26 * scale }]}>
              Mi perfil
            </Text>
          </View>

          <Accesibilidad variant="login" />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 25 + insets.bottom },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <Text style={[styles.description, { color: colores.secundario, fontSize: 14 * scale }]}>
            Administra tu información personal y profesional para encontrar nuevas oportunidades laborales.
          </Text>

          {/* TARJETA PRINCIPAL */}
          <View style={[styles.profileCard, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <View style={[styles.avatar, { backgroundColor: colores.campo, borderColor: colores.borde }]}>
              <Ionicons
                name="person-outline"
                size={48}
                color={colores.icono}
              />
            </View>

            <Text style={[styles.profileCaption, { color: colores.secundario }]}>
              PERFIL PROFESIONAL
            </Text>

            <Text style={[styles.profileName, { color: colores.texto, fontSize: 20 * scale }]}>
              {datos.nombre.trim() || 'Tu nombre completo'}
            </Text>

            <Text style={[styles.profileSubtitle, { color: colores.secundario, fontSize: 14 * scale }]}>
              {datos.titular.trim() || 'Agrega un titular profesional'}
            </Text>

            <View style={[styles.statusBadge, { backgroundColor: colores.tarjetaSecundaria, borderColor: colores.borde }]}>
              <View style={styles.statusDot} />
              <Text style={[styles.statusText, { color: colores.texto }]}>
                Perfil personal
              </Text>
            </View>

          </View>

          {/* DATOS PERSONALES */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Datos personales y de contacto"
              description="Administra tu información básica."
              icon="person-circle-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Fotografía de perfil (opcional)
            </Text>

            <View style={styles.photoActions}>
              <Pressable
                style={[styles.smallButton, { backgroundColor: colores.morado }]}
                onPress={elegirFoto}
              >
                <Ionicons name="image-outline" size={17} color={colores.textoSeleccionado} />
                <Text style={[styles.smallButtonText, { color: colores.textoSeleccionado }]}>
                  Elegir foto
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.helperText, { color: colores.secundario }]}>
              Puedes dejar este espacio vacío si prefieres no utilizar una fotografía.
            </Text>

            <Field
              label="Nombre completo"
              name="nombre"
              value={datos.nombre}
              placeholder="Tu nombre completo"
              icon="person-outline"
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <Field
              label="Correo electrónico"
              name="correo"
              value={datos.correo}
              placeholder="Tu correo electrónico"
              icon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <Field
              label="Teléfono"
              name="telefono"
              value={datos.telefono}
              placeholder="Tu número de teléfono"
              icon="call-outline"
              keyboardType="phone-pad"
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <Field
              label="Ciudad o localidad"
              name="ciudad"
              value={datos.ciudad}
              placeholder="Ej. Guadalajara"
              icon="location-outline"
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <Field
              label="Estado o provincia"
              name="estado"
              value={datos.estado}
              placeholder="Ej. Jalisco"
              icon="map-outline"
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <Field
              label="Código postal"
              name="codigoPostal"
              value={datos.codigoPostal}
              placeholder="Ej. 44100"
              icon="mail-outline"
              keyboardType="numeric"
              maxLength={5}
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Canales de contacto preferidos
            </Text>

            <Text style={[styles.helperText, { color: colores.secundario }]}>
              Selecciona las opciones por las que te resulta cómodo recibir contacto.
            </Text>

            <View style={styles.chipsContainer}>
              {CONTACT_OPTIONS.map(item => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={contactos.includes(item)}
                  colors={colores}
                  scale={scale}
                  onToggle={toggleContact}
                />
              ))}
            </View>

          </View>

          {/* PERFIL PROFESIONAL */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Perfil profesional"
              description="Describe tus fortalezas y objetivos laborales."
              icon="briefcase-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            <Field
              label="Titular profesional"
              name="titular"
              value={datos.titular}
              placeholder="Ej. Auxiliar administrativo | Atención al cliente"
              icon="ribbon-outline"
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

            <Field
              label="Resumen profesional"
              name="resumen"
              value={datos.resumen}
              placeholder="Describe tus conocimientos, fortalezas y objetivos."
              icon="document-text-outline"
              multiline
              colors={colores}
              scale={scale}
              onChange={actualizarCampo}
            />

          </View>

          {/* EXPERIENCIA */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Experiencia laboral"
              description="Incluye empleos, prácticas y voluntariados."
              icon="business-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            {experiencias.length === 0 ? (
              <Text style={[styles.emptyText, { color: colores.secundario }]}>
                Todavía no has agregado experiencia laboral.
              </Text>
            ) : (
              experiencias.map(item => (
                <EntryRow
                  key={item.id}
                  entry={item}
                  colors={colores}
                  onDelete={id => eliminarEntrada('experience', id)}
                />
              ))
            )}

            <Pressable
              style={[styles.addButton, { borderColor: colores.borde }]}
              onPress={() => abrirFormulario('experience')}
            >
              <Ionicons name="add-circle-outline" size={20} color={colores.morado} />
              <Text style={[styles.addButtonText, { color: colores.morado }]}>
                Agregar experiencia
              </Text>
            </Pressable>

          </View>

          {/* EDUCACIÓN */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Educación y certificaciones"
              description="Agrega tus estudios, cursos y certificaciones."
              icon="school-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            {educacion.length === 0 ? (
              <Text style={[styles.emptyText, { color: colores.secundario }]}>
                Todavía no has agregado formación académica.
              </Text>
            ) : (
              educacion.map(item => (
                <EntryRow
                  key={item.id}
                  entry={item}
                  colors={colores}
                  onDelete={id => eliminarEntrada('education', id)}
                />
              ))
            )}

            <Pressable
              style={[styles.addButton, { borderColor: colores.borde }]}
              onPress={() => abrirFormulario('education')}
            >
              <Ionicons name="add-circle-outline" size={20} color={colores.morado} />
              <Text style={[styles.addButtonText, { color: colores.morado }]}>
                Agregar educación
              </Text>
            </Pressable>

          </View>

          {/* HABILIDADES */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Habilidades"
              description="Selecciona las habilidades que te representan."
              icon="bulb-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Habilidades técnicas
            </Text>

            <View style={styles.chipsContainer}>
              {TECHNICAL_SKILLS.map(item => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={tecnicas.includes(item)}
                  colors={colores}
                  scale={scale}
                  onToggle={toggleTechnical}
                />
              ))}
            </View>

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Habilidades personales
            </Text>

            <View style={styles.chipsContainer}>
              {PERSONAL_SKILLS.map(item => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={personales.includes(item)}
                  colors={colores}
                  scale={scale}
                  onToggle={togglePersonal}
                />
              ))}
            </View>

          </View>

          {/* IDIOMAS */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Idiomas"
              description="Incluye idiomas hablados y lenguas de señas."
              icon="language-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            {idiomas.length === 0 ? (
              <Text style={[styles.emptyText, { color: colores.secundario }]}>
                Todavía no has agregado idiomas.
              </Text>
            ) : (
              idiomas.map(item => (
                <EntryRow
                  key={item.id}
                  entry={item}
                  colors={colores}
                  onDelete={id => eliminarEntrada('language', id)}
                />
              ))
            )}

            <Pressable
              style={[styles.addButton, { borderColor: colores.borde }]}
              onPress={() => abrirFormulario('language')}
            >
              <Ionicons name="add-circle-outline" size={20} color={colores.morado} />
              <Text style={[styles.addButtonText, { color: colores.morado }]}>
                Agregar idioma
              </Text>
            </Pressable>

          </View>

          {/* CURRÍCULUM */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Currículum"
              description="Adjunta tu currículum en formato PDF."
              icon="document-attach-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Seleccionar currículum
            </Text>

            <Pressable
              style={[styles.uploadButton, { backgroundColor: colores.morado }]}
              onPress={elegirCurriculum}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={colores.textoSeleccionado} />
              <Text style={[styles.smallButtonText, { color: colores.textoSeleccionado }]}>
                Seleccionar PDF
              </Text>
            </Pressable>

            <Text style={[styles.helperText, { color: colores.secundario }]}>
              Formato PDF. Tamaño máximo: 10 MB.
            </Text>

            <Text style={[styles.helperText, { color: colores.secundario }]}>
              {eliminarCurriculum
                ? 'El currículum se quitará al guardar los cambios.'
                : curriculumSeleccionado
                  ? `PDF seleccionado: ${curriculumSeleccionado.name}. Se subirá al guardar.`
                  : curriculumGuardado
                    ? `PDF guardado: ${curriculumGuardado}`
                    : 'Todavía no has agregado un currículum.'}
            </Text>

            {(curriculumGuardado || curriculumSeleccionado) && !eliminarCurriculum && (
              <Pressable
                style={[styles.addButton, { borderColor: colores.borde }]}
                onPress={() => {
                  if (curriculumSeleccionado) {
                    setCurriculumSeleccionado(null);
                  } else {
                    setEliminarCurriculum(true);
                  }
                }}
              >
                <Ionicons name="trash-outline" size={18} color="#D75B68" />
                <Text style={[styles.addButtonText, { color: '#D75B68' }]}>
                  Quitar currículum
                </Text>
              </Pressable>
            )}

          </View>

          {/* NECESIDADES DE ACCESIBILIDAD */}
          <View style={[styles.card, { backgroundColor: colores.tarjeta, borderColor: colores.borde }]}>

            <SectionHeader
              title="Necesidades de accesibilidad"
              description="Esta sección es completamente opcional."
              icon="accessibility-outline"
              colors={colores}
              scale={scale}
            />

            <View style={styles.divider} />

            <View style={[styles.privacyNotice, { backgroundColor: colores.campo, borderColor: colores.borde }]}>
              <Ionicons
                name="shield-checkmark-outline"
                size={23}
                color={colores.morado}
              />

              <Text style={[styles.privacyText, { color: colores.secundario, fontSize: 12 * scale }]}>
                Tu privacidad es importante. No necesitas proporcionar diagnósticos ni historiales médicos. Puedes indicar únicamente las adaptaciones que necesitas para trabajar.
              </Text>
            </View>

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Tipo de discapacidad (opcional)
            </Text>

            <View style={styles.chipsContainer}>
              {DISABILITY_OPTIONS.map(item => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={tiposAccesibilidad.includes(item)}
                  colors={colores}
                  scale={scale}
                  onToggle={toggleDisability}
                />
              ))}
            </View>

            <View style={styles.divider} />

            <Text style={[styles.label, { color: colores.texto, fontSize: 14 * scale }]}>
              Adaptaciones laborales
            </Text>

            <Text style={[styles.helperText, { color: colores.secundario }]}>
              Selecciona las condiciones que facilitarían tu trabajo.
            </Text>

            <View style={styles.chipsContainer}>
              {ACCOMMODATION_OPTIONS.map(item => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={adaptaciones.includes(item)}
                  colors={colores}
                  scale={scale}
                  onToggle={toggleAccommodation}
                />
              ))}
            </View>

            <View style={styles.divider} />

            <View style={styles.shareRow}>
              <View style={styles.shareTextContainer}>
                <Text style={[styles.shareTitle, { color: colores.texto, fontSize: 13 * scale }]}>
                  Compartir preferencias de adaptación
                </Text>

                <Text style={[styles.helperText, { color: colores.secundario }]}>
                  Tú decides si deseas compartir esta información con los reclutadores.
                </Text>
              </View>

              <Switch
                value={compartirAdaptaciones}
                onValueChange={setCompartirAdaptaciones}
                trackColor={{
                  false: colores.borde,
                  true: colores.morado,
                }}
                accessibilityLabel="Compartir preferencias de adaptación"
              />
            </View>

          </View>

          {/* GUARDAR PERFIL */}
          <Pressable
            style={[styles.saveButton, { backgroundColor: colores.boton }]}
            onPress={confirmarGuardarPerfil}
            accessibilityRole="button"
          >
            <Ionicons name="save-outline" size={20} color={colores.textoBoton} />

            <Text style={[styles.saveButtonText, { color: colores.textoBoton, fontSize: 16 * scale }]}>
              Guardar cambios
            </Text>
          </Pressable>

        </ScrollView>

        <NavegacionInferior
          activa="Perfil"
          colores={colores}
          escala={scale}
        />

      </View>

      {/* MODAL PARA AGREGAR INFORMACIÓN */}
      <Modal
        visible={entryKind !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setEntryKind(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colores.tarjeta }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colores.texto, fontSize: 19 * scale }]}>
                {modalTitle}
              </Text>

              <Pressable
                onPress={() => setEntryKind(null)}
                accessibilityLabel="Cerrar ventana"
              >
                <Ionicons name="close" size={25} color={colores.icono} />
              </Pressable>
            </View>

            <Text style={[styles.label, { color: colores.texto }]}>
              {mainLabel}
            </Text>

            <TextInput
              style={[styles.modalInput, { color: colores.texto, backgroundColor: colores.campo, borderColor: colores.borde }]}
              value={entryMain}
              onChangeText={setEntryMain}
              placeholder={mainLabel}
              placeholderTextColor={colores.secundario}
            />

            <Text style={[styles.label, { color: colores.texto }]}>
              {secondaryLabel}
            </Text>

            <TextInput
              style={[styles.modalInput, { color: colores.texto, backgroundColor: colores.campo, borderColor: colores.borde }]}
              value={entrySecondary}
              onChangeText={setEntrySecondary}
              placeholder={secondaryLabel}
              placeholderTextColor={colores.secundario}
            />

            {entryKind !== 'language' && (
              <>
                <Text style={[styles.label, { color: colores.texto }]}>
                  Periodo (opcional)
                </Text>

                <TextInput
                  style={[styles.modalInput, { color: colores.texto, backgroundColor: colores.campo, borderColor: colores.borde }]}
                  value={entryPeriod}
                  onChangeText={setEntryPeriod}
                  placeholder="Ej. 2024 - 2026"
                  placeholderTextColor={colores.secundario}
                />
              </>
            )}

            <Pressable
              style={[styles.saveButton, { backgroundColor: colores.boton }]}
              onPress={guardarEntrada}
            >
              <Text style={[styles.saveButtonText, { color: colores.textoBoton }]}>
                Agregar
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setEntryKind(null)}
            >
              <Text style={{ color: colores.morado, fontWeight: '700' }}>
                Cancelar
              </Text>
            </Pressable>

          </View>
        </View>
      </Modal>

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

  header: {
    paddingHorizontal: 22,
    paddingTop: 30,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  titleContainer: {
    flex: 1,
    paddingRight: 8,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },

  title: {
    fontWeight: '800',
  },

  description: {
    lineHeight: 21,
    marginBottom: 18,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  // PERFIL
  profileCard: {
    borderRadius: 23,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  profileCaption: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },

  profileName: {
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 5,
  },

  profileSubtitle: {
    textAlign: 'center',
    marginBottom: 12,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#35B779',
    marginRight: 7,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },

  // TARJETAS
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 17,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  sectionIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  sectionHeading: {
    flex: 1,
  },

  sectionTitle: {
    fontWeight: '800',
    marginBottom: 3,
  },

  sectionDescription: {
    lineHeight: 18,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#8994AA',
    marginVertical: 16,
    opacity: 0.4,
  },

  // CAMPOS
  fieldGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },

  inputContainer: {
    minHeight: 50,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },

  fieldIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 8,
  },

  multilineContainer: {
    minHeight: 115,
    alignItems: 'flex-start',
    paddingVertical: 10,
  },

  multilineIcon: {
    marginRight: 10,
    marginTop: 10,
  },

  multilineInput: {
    minHeight: 95,
    textAlignVertical: 'top',
  },

  helperText: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 12,
  },

  // FOTOGRAFÍA Y ARCHIVOS
  photoActions: {
    flexDirection: 'row',
    marginBottom: 4,
  },

  smallButton: {
    minHeight: 39,
    borderRadius: 12,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  smallButtonText: {
    fontSize: 12,
    fontWeight: '800',
  },

  uploadButton: {
    minHeight: 46,
    borderRadius: 13,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    gap: 8,
  },

  // OPCIONES
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },

  chip: {
    minHeight: 37,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  chipText: {
    fontWeight: '600',
  },

  // EXPERIENCIA Y EDUCACIÓN
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 15,
  },

  entryRow: {
    borderWidth: 1,
    borderRadius: 13,
    padding: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },

  entryInfo: {
    flex: 1,
    paddingRight: 10,
  },

  entryTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },

  entrySubtitle: {
    fontSize: 13,
    marginBottom: 2,
  },

  entryPeriod: {
    fontSize: 12,
  },

  addButton: {
    minHeight: 43,
    borderWidth: 1,
    borderRadius: 12,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  addButtonText: {
    fontSize: 13,
    fontWeight: '800',
  },

  // PRIVACIDAD
  privacyNotice: {
    borderWidth: 1,
    borderRadius: 13,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  privacyText: {
    flex: 1,
    lineHeight: 19,
  },

  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  shareTextContainer: {
    flex: 1,
  },

  shareTitle: {
    fontWeight: '800',
    marginBottom: 4,
  },

  // BOTÓN GUARDAR
  saveButton: {
    minHeight: 52,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    marginTop: 5,
    marginBottom: 15,
  },

  saveButtonText: {
    fontSize: 15,
    fontWeight: '800',
  },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 22,
  },

  modalCard: {
    borderRadius: 22,
    padding: 20,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  modalTitle: {
    fontWeight: '800',
  },

  modalInput: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 15,
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },

  // NAVEGACIÓN INFERIOR
  bottomBar: {
    height: 62,
    borderWidth: 1,
    borderRadius: 22,
    marginHorizontal: 25,
    marginTop: 10,
    paddingHorizontal: 5,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#394665',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.10,
    shadowRadius: 5,
  },

  bottomItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },

  bottomItemActive: {
    borderRadius: 15,
  },

  bottomText: {
    marginTop: 2,
  },

});

