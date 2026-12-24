import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Aparece, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { marca } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

type Pestana = 'acerca' | 'terminos' | 'privacidad';

const TERMINOS = [
  ['Uso', 'TurnoYa ayuda a barberías, peluquerías y consultorios a dar turnos, recordarlos, llenar huecos y llevar la caja del día. El negocio es responsable de los datos que carga.'],
  ['Cuentas', 'Cada negocio crea su cuenta titular y las de sus profesionales y clientes. Las contraseñas se guardan cifradas y nadie más que la persona las conoce.'],
  ['Turnos', 'La app no deja dar dos turnos al mismo profesional a la misma hora. El negocio decide si devuelve o retiene un anticipo.'],
  ['Respaldo', 'Los datos viven en este teléfono. Hacer respaldos periódicos es responsabilidad del negocio.'],
] as const;

const PRIVACIDAD = [
  ['Qué guardamos', 'Nombre y teléfono de los clientes, servicios, profesionales, turnos, pagos, lista de espera, reclamos y la foto de perfil que elijas. Nada más.'],
  ['Dónde', 'Solo en este teléfono, en una base local. TurnoYa no tiene servidor ni envía datos a terceros.'],
  ['Cuándo salen', 'Únicamente cuando tú compartes un carnet, un resumen o un mensaje de WhatsApp, o exportas un respaldo.'],
  ['Borrar', 'Puedes borrar cualquier cliente desde la app; el borrado incluye sus turnos, pagos e historial.'],
] as const;

export default function Acerca() {
  const router = useRouter();
  const [pestana, setPestana] = useState<Pestana>('acerca');
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Acerca de TurnoYa" subtitulo={`Versión ${version}`} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja>
          <Chips<Pestana>
            etiqueta="Sección"
            valor={pestana}
            onCambiar={setPestana}
            opciones={[
              { valor: 'acerca', texto: 'La app', icono: 'information-circle' },
              { valor: 'terminos', texto: 'Términos', icono: 'document-text' },
              { valor: 'privacidad', texto: 'Privacidad', icono: 'lock-closed' },
            ]}
          />
        </Hoja>
      </Aparece>

      {pestana === 'acerca' ? (
        <Aparece key="a" indice={1}>
          <Hoja relleno={espacios.xl} style={{ alignItems: 'center', gap: espacios.s }}>
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">TurnoYa</Text>
            <Text className="text-[14px] text-gris dark:text-noche-gris text-center leading-[20px]">Turnos para barberías, peluquerías y consultorios: agenda sin choques, recordatorios por WhatsApp y caja del día.</Text>
            <View style={{ alignSelf: 'stretch', marginTop: espacios.m }}>
              <FilaDato etiqueta="Versión" valor={version} />
              <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
              <FilaDato etiqueta="Datos" valor="Guardados en este teléfono" />
              <FilaDato etiqueta="Licencia" valor="MIT" separador={false} />
            </View>
          </Hoja>
        </Aparece>
      ) : (
        <Aparece key={pestana} indice={1}>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo={pestana === 'terminos' ? 'Términos de uso' : 'Política de privacidad'} icono={pestana === 'terminos' ? 'document-text' : 'lock-closed'} />
            {(pestana === 'terminos' ? TERMINOS : PRIVACIDAD).map(([t, d]) => (
              <View key={t} style={{ gap: 4 }}>
                <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{t}</Text>
                <Text className="text-[14px] text-gris dark:text-noche-gris leading-[21px]">{d}</Text>
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 84, height: 84, borderRadius: 22 },
});
