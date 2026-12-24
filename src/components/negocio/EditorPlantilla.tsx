import { useState } from 'react';
import { View } from 'react-native';

import { BotonContorno, Campo } from '../ui';
import { Text } from '../ui/Texto';
import { armarMensaje, validarPlantilla } from '../../lib/mensajes';

type Props = { titulo: string; detalle: string; texto: string; onGuardar: (t: string) => Promise<void>; onRestablecer: () => Promise<void> };

/** Edita una plantilla de WhatsApp con vista previa armada con datos de ejemplo. */
export function EditorPlantilla({ titulo, detalle, texto, onGuardar, onRestablecer }: Props) {
  const [valor, setValor] = useState(texto);
  const [error, setError] = useState<string>();
  const ejemplo = armarMensaje(valor, { cliente: 'Mateo', servicio: 'Corte clásico', profesional: 'Andrés', inicio: '2026-12-26 10:30', negocio: 'Tu negocio' });
  return (
    <View className="gap-[10px]">
      <Campo etiqueta={titulo} ayuda={detalle} icono="chatbubble-ellipses-outline" value={valor} onChangeText={setValor} error={error} multiline maxLength={400} />
      <View className="rounded-boton p-[12px] bg-rosa-suave dark:bg-noche-suave">
        <Text className="text-[12px] font-bold text-gris dark:text-noche-gris mb-[4px]">Vista previa</Text>
        <Text className="text-[13.5px] text-tinta dark:text-noche-tinta leading-[19px]">{ejemplo}</Text>
      </View>
      <View className="flex-row gap-[8px]">
        <BotonContorno
          texto="Guardar texto"
          icono="checkmark"
          className="flex-1"
          onPress={async () => {
            const e = validarPlantilla(valor);
            setError(e);
            if (!e) await onGuardar(valor);
          }}
        />
        <BotonContorno texto="Original" icono="refresh" className="flex-1" onPress={onRestablecer} />
      </View>
    </View>
  );
}
