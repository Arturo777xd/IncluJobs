
import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';

import { Ionicons } from '@react-native-vector-icons/ionicons';

type ColoresRegistro = {
  tarjeta: string;
  campo: string;
  boton: string;
  textoBoton: string;
  texto: string;
  textoSecundario: string;
  borde: string;
  icono: string;
  morado: string;
};

type Props = {
  colores: ColoresRegistro;
  texto: (tamaño: number) => { fontSize: number };
};

type ErroresEmpresa = {
  nombreEmpresa: boolean;
  rfc: boolean;
  nombreContacto: boolean;
  correo: boolean;
  telefono: boolean;
  calle: boolean;
  numeroExterior: boolean;
  colonia: boolean;
  codigoPostal: boolean;
  ciudad: boolean;
  municipio: boolean;
  estado: boolean;
  password: boolean;
  confirmarPassword: boolean;
};

export default function RegistroEmpresa({ colores, texto }: Props) {

  // Datos de la empresa
  const [nombreEmpresa, setNombreEmpresa] = React.useState('');
  const [rfc, setRfc] = React.useState('');
  const [nombreContacto, setNombreContacto] = React.useState('');
  const [correo, setCorreo] = React.useState('');
  const [telefono, setTelefono] = React.useState('');

  // Dirección
  const [calle, setCalle] = React.useState('');
  const [numeroExterior, setNumeroExterior] = React.useState('');
  const [numeroInterior, setNumeroInterior] = React.useState('');
  const [colonia, setColonia] = React.useState('');
  const [codigoPostal, setCodigoPostal] = React.useState('');
  const [ciudad, setCiudad] = React.useState('');
  const [municipio, setMunicipio] = React.useState('');
  const [estado, setEstado] = React.useState('');

  // Contraseñas
  const [password, setPassword] = React.useState('');
  const [confirmarPassword, setConfirmarPassword] = React.useState('');

  // Mostrar u ocultar contraseñas
  const [verPassword, setVerPassword] = React.useState(false);
  const [verConfirmarPassword, setVerConfirmarPassword] = React.useState(false);

  // Estados de error
  const [errores, setErrores] = React.useState<ErroresEmpresa>({
    nombreEmpresa: false,
    rfc: false,
    nombreContacto: false,
    correo: false,
    telefono: false,
    calle: false,
    numeroExterior: false,
    colonia: false,
    codigoPostal: false,
    ciudad: false,
    municipio: false,
    estado: false,
    password: false,
    confirmarPassword: false,
  });

  // Actualizar campos y quitar errores al escribir
  const actualizarCampo = (
    campo: keyof ErroresEmpresa,
    valor: string,
    actualizar: (valor: string) => void
  ) => {
    actualizar(valor);

    if (errores[campo]) {
      setErrores(actual => ({
        ...actual,
        [campo]: !valor.trim(),
      }));
    }
  };

  // Validar formulario
  const validarFormulario = () => {

    const nuevosErrores: ErroresEmpresa = {
      nombreEmpresa: !nombreEmpresa.trim(),
      rfc: !rfc.trim(),
      nombreContacto: !nombreContacto.trim(),
      correo: !correo.trim(),
      telefono: !telefono.trim(),
      calle: !calle.trim(),
      numeroExterior: !numeroExterior.trim(),
      colonia: !colonia.trim(),
      codigoPostal: !codigoPostal.trim(),
      ciudad: !ciudad.trim(),
      municipio: !municipio.trim(),
      estado: !estado.trim(),
      password: !password,
      confirmarPassword: !confirmarPassword,
    };

    setErrores(nuevosErrores);

    const hayCamposVacios = Object.values(nuevosErrores).some(Boolean);

    if (hayCamposVacios) {
      Alert.alert(
        'Campos incompletos',
        'Por favor, revisa los campos marcados en rojo.'
      );
      return;
    }

    // Validar correo
    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(correo.trim())) {
      setErrores(actual => ({
        ...actual,
        correo: true,
      }));

      Alert.alert(
        'Correo inválido',
        'Escribe un correo electrónico empresarial válido.'
      );
      return;
    }

    // Validar teléfono
    const numero = telefono.replace(/\D/g, '');

    if (numero.length < 7 || numero.length > 15) {
      setErrores(actual => ({
        ...actual,
        telefono: true,
      }));

      Alert.alert(
        'Teléfono inválido',
        'Revisa el número de teléfono que ingresaste.'
      );
      return;
    }

    // Validar código postal mexicano
    if (!/^\d{5}$/.test(codigoPostal.trim())) {
      setErrores(actual => ({
        ...actual,
        codigoPostal: true,
      }));

      Alert.alert(
        'Código postal inválido',
        'El código postal debe contener exactamente 5 números.'
      );
      return;
    }

    // Comparar contraseñas
    if (password !== confirmarPassword) {
      Alert.alert(
        'Las contraseñas no coinciden',
        'Verifica que ambas contraseñas sean iguales.'
      );
      return;
    }

    Alert.alert(
      'Datos correctos',
      'El formulario está completo. La solicitud todavía requiere conectar el backend y la autorización administrativa.'
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colores.tarjeta,
          borderColor: colores.borde,
        },
      ]}
    >

      {/* Título */}
      <Text style={[styles.titulo, texto(20), { color: colores.texto }]}>
        Datos de la empresa
      </Text>

      {/* Nombre de la empresa */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Nombre o razón social
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.nombreEmpresa ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="business-outline"
          size={20}
          color={errores.nombreEmpresa ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Nombre de tu empresa"
          placeholderTextColor={colores.textoSecundario}
          value={nombreEmpresa}
          onChangeText={valor =>
            actualizarCampo('nombreEmpresa', valor, setNombreEmpresa)
          }
          autoCapitalize="words"
        />
      </View>

      {/* RFC */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        RFC
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.rfc ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="document-text-outline"
          size={20}
          color={errores.rfc ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="RFC de la empresa"
          placeholderTextColor={colores.textoSecundario}
          value={rfc}
          onChangeText={valor =>
            actualizarCampo('rfc', valor.toUpperCase(), setRfc)
          }
          autoCapitalize="characters"
          autoCorrect={false}
        />
      </View>

      {/* Persona responsable */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Nombre de la persona responsable
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.nombreContacto ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="person-outline"
          size={20}
          color={errores.nombreContacto ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Nombre completo del responsable"
          placeholderTextColor={colores.textoSecundario}
          value={nombreContacto}
          onChangeText={valor =>
            actualizarCampo('nombreContacto', valor, setNombreContacto)
          }
          autoCapitalize="words"
        />
      </View>

      {/* Correo */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Correo electrónico empresarial
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.correo ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="mail-outline"
          size={20}
          color={errores.correo ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="ejemplo@empresa.com"
          placeholderTextColor={colores.textoSecundario}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={correo}
          onChangeText={valor =>
            actualizarCampo('correo', valor, setCorreo)
          }
        />
      </View>

      {/* Teléfono */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Número de teléfono
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.telefono ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="call-outline"
          size={20}
          color={errores.telefono ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Número de contacto"
          placeholderTextColor={colores.textoSecundario}
          keyboardType="phone-pad"
          value={telefono}
          onChangeText={valor =>
            actualizarCampo('telefono', valor, setTelefono)
          }
        />
      </View>

      {/* Separador de dirección */}
      <View style={styles.sectionDivider}>
        <Ionicons
          name="location-outline"
          size={21}
          color={colores.morado}
          style={{ marginRight: 8 }}
        />
        <Text style={[styles.sectionTitle, texto(17), { color: colores.texto }]}>
          Dirección del centro de trabajo
        </Text>
      </View>

      {/* Calle */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Calle
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.calle ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="location-outline"
          size={20}
          color={errores.calle ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Nombre de la calle"
          placeholderTextColor={colores.textoSecundario}
          value={calle}
          onChangeText={valor =>
            actualizarCampo('calle', valor, setCalle)
          }
        />
      </View>

      {/* Número exterior */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Número exterior
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.numeroExterior ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="home-outline"
          size={20}
          color={errores.numeroExterior ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Número exterior"
          placeholderTextColor={colores.textoSecundario}
          value={numeroExterior}
          onChangeText={valor =>
            actualizarCampo('numeroExterior', valor, setNumeroExterior)
          }
        />
      </View>

      {/* Número interior opcional */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Número interior (opcional)
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: colores.borde,
        },
      ]}>
        <Ionicons
          name="home-outline"
          size={20}
          color={colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Número interior, piso o local"
          placeholderTextColor={colores.textoSecundario}
          value={numeroInterior}
          onChangeText={setNumeroInterior}
        />
      </View>

      {/* Colonia */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Colonia
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.colonia ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="map-outline"
          size={20}
          color={errores.colonia ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Nombre de la colonia"
          placeholderTextColor={colores.textoSecundario}
          value={colonia}
          onChangeText={valor =>
            actualizarCampo('colonia', valor, setColonia)
          }
        />
      </View>

      {/* Código postal */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Código postal
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.codigoPostal ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="mail-outline"
          size={20}
          color={errores.codigoPostal ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="5 dígitos"
          placeholderTextColor={colores.textoSecundario}
          keyboardType="number-pad"
          maxLength={5}
          value={codigoPostal}
          onChangeText={valor =>
            actualizarCampo('codigoPostal', valor, setCodigoPostal)
          }
        />
      </View>

      {/* Ciudad */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Ciudad o localidad
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.ciudad ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="business-outline"
          size={20}
          color={errores.ciudad ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Ciudad o localidad"
          placeholderTextColor={colores.textoSecundario}
          value={ciudad}
          onChangeText={valor =>
            actualizarCampo('ciudad', valor, setCiudad)
          }
        />
      </View>

      {/* Municipio */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Municipio o alcaldía
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.municipio ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="map-outline"
          size={20}
          color={errores.municipio ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Municipio o alcaldía"
          placeholderTextColor={colores.textoSecundario}
          value={municipio}
          onChangeText={valor =>
            actualizarCampo('municipio', valor, setMunicipio)
          }
        />
      </View>

      {/* Estado */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Estado
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.estado ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="navigate-outline"
          size={20}
          color={errores.estado ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Estado"
          placeholderTextColor={colores.textoSecundario}
          value={estado}
          onChangeText={valor =>
            actualizarCampo('estado', valor, setEstado)
          }
        />
      </View>

      {/* Separador de contraseña */}
      <View style={styles.sectionDivider}>
        <Ionicons
          name="lock-closed-outline"
          size={21}
          color={colores.morado}
          style={{ marginRight: 8 }}
        />
        <Text style={[styles.sectionTitle, texto(17), { color: colores.texto }]}>
          Seguridad de la cuenta
        </Text>
      </View>

      {/* Contraseña */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Contraseña
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.password ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="lock-closed-outline"
          size={20}
          color={errores.password ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Crea una contraseña"
          placeholderTextColor={colores.textoSecundario}
          secureTextEntry={!verPassword}
          autoCapitalize="none"
          value={password}
          onChangeText={valor =>
            actualizarCampo('password', valor, setPassword)
          }
        />

        <Pressable
          onPress={() => setVerPassword(!verPassword)}
          accessibilityRole="button"
          accessibilityLabel={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          hitSlop={8}
        >
          <Ionicons
            name={verPassword ? 'eye-outline' : 'eye-off-outline'}
            size={22}
            color={colores.icono}
          />
        </Pressable>
      </View>

      {/* Confirmar contraseña */}
      <Text style={[styles.label, texto(15), { color: colores.texto }]}>
        Confirmar contraseña
      </Text>

      <View style={[
        styles.inputContainer,
        {
          backgroundColor: colores.campo,
          borderColor: errores.confirmarPassword ? '#D32F2F' : colores.borde,
        },
      ]}>
        <Ionicons
          name="lock-closed-outline"
          size={20}
          color={errores.confirmarPassword ? '#D32F2F' : colores.icono}
          style={{ marginRight: 10 }}
        />

        <TextInput
          style={[styles.inputWithIcon, texto(15), { color: colores.texto }]}
          placeholder="Repite tu contraseña"
          placeholderTextColor={colores.textoSecundario}
          secureTextEntry={!verConfirmarPassword}
          autoCapitalize="none"
          value={confirmarPassword}
          onChangeText={valor =>
            actualizarCampo('confirmarPassword', valor, setConfirmarPassword)
          }
        />

        <Pressable
          onPress={() => setVerConfirmarPassword(!verConfirmarPassword)}
          accessibilityRole="button"
          accessibilityLabel={verConfirmarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          hitSlop={8}
        >
          <Ionicons
            name={verConfirmarPassword ? 'eye-outline' : 'eye-off-outline'}
            size={22}
            color={colores.icono}
          />
        </Pressable>
      </View>

      {/* Aviso de autorización */}
      <View style={styles.notice}>
        <Ionicons
          name="information-circle-outline"
          size={20}
          color={colores.morado}
          style={{ marginRight: 8 }}
        />

        <Text style={[
          styles.noticeText,
          texto(13),
          { color: colores.textoSecundario },
        ]}>
          Las cuentas de empresa requieren autorización administrativa antes de poder acceder a la plataforma.
        </Text>
      </View>

      {/* Botón de registro */}
      <Pressable
        style={[
          styles.createButton,
          { backgroundColor: colores.boton },
        ]}
        onPress={validarFormulario}
        accessibilityRole="button"
        accessibilityLabel="Solicitar registro de empresa"
      >
        <Text style={[
          styles.createButtonText,
          texto(16),
          { color: colores.textoBoton },
        ]}>
          Solicitar registro
        </Text>
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    width: '100%',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
  },

  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },

  inputContainer: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 18,
  },

  inputWithIcon: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
  },

  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 18,
  },

  noticeText: {
    flex: 1,
    lineHeight: 20,
  },

  createButton: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 5,
  },

  createButtonText: {
    fontWeight: 'bold',
  },

});

