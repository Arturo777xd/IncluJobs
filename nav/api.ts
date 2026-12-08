
const API = 'https://inclujobs.alwaysdata.net/api';

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  datos?: Record<string, any>;
  token?: string;
}

async function solicitar(
  ruta: string,
  opciones: Opciones = {}
) {
  const { metodo = 'GET', datos, token } = opciones;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (datos) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(API + ruta, {
    method: metodo,
    headers,
    body: datos ? JSON.stringify(datos) : undefined,
  });

  const resultado: any = await respuesta.json().catch(() => null);

  if (!respuesta.ok || !resultado) {
    console.log('ERROR API:', {
      ruta: API + ruta,
      metodo,
      status: respuesta.status,
      respuesta: resultado,
    });

    throw new Error(
      `HTTP ${respuesta.status}: ${
        resultado?.mensaje || 'Respuesta inesperada del servidor.'
      }`
    );
  }

  return resultado;
}

// Iniciar sesión
export function iniciarSesion(email: string, password: string) {
  return solicitar('/login.php', {
    metodo: 'POST',
    datos: {
      email: email.trim(),
      password,
      cliente: 'movil',
    },
  });
}

// Consultar sesión
export function consultarSesion(token: string) {
  return solicitar('/sesion.php', { token });
}

// Cerrar sesión
export function cerrarSesion(token: string) {
  return solicitar('/sesion.php', {
    metodo: 'DELETE',
    token,
  });
}

// Registrar candidato
export function registrarCandidato(
  nombre: string,
  apellidos: string,
  correo: string,
  telefono: string,
  password: string
) {
  return solicitar('/datos.php?recurso=registro', {
    metodo: 'POST',
    datos: {
      nombre: nombre.trim(),
      apellidos: apellidos.trim(),
      correo: correo.trim(),
      telefono: telefono.trim(),
      password,
    },
  });
}

// Obtener perfil de candidato
export function obtenerPerfil(token: string) {
  return solicitar('/datos.php?recurso=perfil', {
    metodo: 'GET',
    token,
  });
}

// Obtener perfil de empresa
export function obtenerPerfilEmpresa(token: string) {
  return solicitar('/datos.php?recurso=perfil_empresa', {
    metodo: 'GET',
    token,
  });
}

// Actualizar perfil
export function actualizarPerfil(
  token: string,
  datos: Record<string, any>
) {
  return solicitar('/datos.php?recurso=perfil', {
    metodo: 'PUT',
    token,
    datos,
  });
}

// Subir archivo del perfil
export async function subirArchivoPerfil(
  token: string,
  archivo: {
    uri: string;
    name: string;
    type: string;
  },
  tipo: 'curriculum' | 'foto' = 'curriculum'
) {
  const formulario = new FormData();

  formulario.append('archivo', {
    uri: archivo.uri,
    name: archivo.name,
    type: archivo.type,
  } as any);

  const respuesta = await fetch(
    `${API}/datos.php?recurso=archivo&tipo=${tipo}`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: formulario,
    }
  );

  const resultado: any = await respuesta.json().catch(() => null);

  if (!respuesta.ok || !resultado) {
    throw new Error(
      resultado?.mensaje ||
      `No se pudo subir el archivo (HTTP ${respuesta.status}).`
    );
  }

  return resultado;
}

// Eliminar archivo del perfil
export function eliminarArchivoPerfil(
  token: string,
  tipo: 'curriculum' | 'foto' = 'curriculum'
) {
  return solicitar(
    `/datos.php?recurso=archivo&tipo=${tipo}`,
    {
      metodo: 'DELETE',
      token,
    }
  );
}

// Registrar empresa
export async function registrarEmpresa(datos: FormData) {
  const respuesta = await fetch(
    `${API}/datos.php?recurso=registro`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: datos,
    }
  );

  const textoRespuesta = await respuesta.text();

  let resultado: any;

  try {
    resultado = JSON.parse(textoRespuesta);
  } catch {
    resultado = null;
  }

  if (!respuesta.ok || !resultado) {
    throw new Error(
      `HTTP ${respuesta.status}\n` +
      `Respuesta del servidor: ${textoRespuesta || 'Sin respuesta'}`
    );
  }

  if (resultado.error || resultado.success === false) {
    throw new Error(
      resultado.mensaje ||
      resultado.error ||
      'El servidor rechazó el registro.'
    );
  }

  return resultado;
}

// Obtener las vacantes de la empresa
export function obtenerVacantesEmpresa(token: string) {
  return solicitar('/datos.php?recurso=empresa', {
    metodo: 'GET',
    token,
  });
}

// Publicar una vacante
export function publicarVacante(
  token: string,
  datos: Record<string, any>
) {
  return solicitar('/datos.php?recurso=empresa', {
    metodo: 'POST',
    token,
    datos,
  });
}

// ADMINISTRACIÓN DE EMPRESAS

// Obtener todas las empresas registradas
export function obtenerEmpresasAdmin(token: string) {
  return solicitar('/admin.php?modulo=empresas', {
    metodo: 'GET',
    token,
  });
}

// Actualizar el estado de una empresa
export async function actualizarEstadoEmpresaAdmin(
  token: string,
  id: number,
  estado: 'pendiente' | 'aprobada' | 'rechazada' | 'bloqueada'
) {
  const resultado = await solicitar(
    `/admin.php?modulo=empresas&id=${encodeURIComponent(id)}`,
    {
      metodo: 'POST',
      token,
      datos: {
        estado,
      },
    }
  );

  return resultado.datos;
}

// Obtener cursos publicados
export function obtenerCursos() {
  return solicitar('/datos.php?recurso=cursos');
}

// ==========================================
// MENSAJES
// ==========================================

// Obtener todas las conversaciones
export function obtenerConversaciones(token: string) {
  return solicitar('/datos.php?recurso=mensajes', {
    metodo: 'GET',
    token,
  });
}

// Enviar un mensaje
export function enviarMensaje(
  token: string,
  conversacionId: number,
  texto: string
) {
  return solicitar(
    `/datos.php?recurso=mensajes&id=${encodeURIComponent(conversacionId)}`,
    {
      metodo: 'POST',
      token,
      datos: {
        texto: texto.trim(),
      },
    }
  );
}

// Marcar una conversación como leída
export function marcarConversacionLeida(
  token: string,
  conversacionId: number
) {
  return solicitar(
    `/datos.php?recurso=mensajes&id=${encodeURIComponent(conversacionId)}`,
    {
      metodo: 'PUT',
      token,
    }
  );
}

// Obtener cantidad de mensajes sin leer
export function obtenerNotificacionesMensajes(token: string) {
  return solicitar('/datos.php?recurso=notificaciones', {
    metodo: 'GET',
    token,
  });
}

// Obtener todas las vacantes públicas disponibles
export function obtenerVacantes() {
  return solicitar('/datos.php?recurso=vacantes', {
    metodo: 'GET',
  });
}