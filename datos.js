// Only the top-level page owns the data. No persistence, authentication or network.
function nuevaDemo() {
  let next = 100,
    last = '',
    rows = [];
  const precio = 50000;
  function guardar({ p_id: id, p_datos: d, p_vehiculos: autos, p_contactos: contactos }) {
    const old = rows.find((s) => s.id === id);
    const item = {
      ...d,
      id,
      nro_cliente: old?.nro_cliente ?? next++,
      actualizado_en: new Date().toISOString(),
      autos,
      contactos,
    };
    if (old) Object.assign(old, item);
    else rows.push(item);
    last = d.dni;
    return { data: id };
  }
  function seed(nombre, estado, car, patente, discount = 0) {
    const dni = String(10000000 + next);
    guardar({
      p_id: crypto.randomUUID(),
      p_datos: {
        nombre,
        dni,
        estado,
        cantidad_autos_plan: 1,
        forma_pago: 'transferencia',
        descuento_porcentaje: discount,
        descuento_motivo: discount ? 'Fidelidad' : '',
        historial_arreglos: '12/03 · Cambio de aceite y filtros.\n20/05 · Control de frenos y alineación.',
      },
      p_vehiculos: [{ descripcion: car, patente, pertenece_a: nombre }],
      p_contactos: [{ nombre, celular: '1100000' + next }],
    });
  }
  seed('Martina Ríos', 'activo', 'Ford Focus SE', 'AB123CD', 10);
  seed('Nicolás Vega', 'pendiente', 'Renault Clio', 'ABC456');
  seed('Lucía Cruz', 'activo', 'Peugeot 208', 'AA424ZZ');
  seed('Tomás Lagos', 'suspendido', 'Fiat Punto', 'XYZ223');
  seed('Clara Montes', 'baja', 'Toyota Etios', 'AD885BC');
  last = rows[0].dni;
  return {
    precio,
    guardar,
    documento: () => last,
    listar() {
      const children = (k) => rows.flatMap((s) => s[k].map((r) => ({ ...r, socio_id: s.id })));
      return { socios: rows, autos: children('autos'), contactos: children('contactos') };
    },
    estado(ids, nuevo) {
      const found = rows.filter((s) => ids.includes(s.id));
      for (const s of found) {
        s.estado = nuevo;
        s.actualizado_en = new Date().toISOString();
      }
      if (found.length === 1) last = found[0].dni;
      return found;
    },
    borrar(id) {
      rows = rows.filter((s) => s.id !== id);
      last = rows[0]?.dni ?? '';
      return id;
    },
    consultar(dni) {
      const s = rows.find((v) => v.dni === dni);
      if (!s) return null;
      last = dni;
      const c = MOIO_UI.cuota(s.cantidad_autos_plan, precio, s.descuento_porcentaje);
      return {
        ...s,
        vehiculos: s.autos,
        cuota: {
          ...c,
          precio_por_auto: precio,
          descuento_porcentaje: s.descuento_porcentaje,
          descuento_motivo: s.descuento_motivo,
          descuento_importe: c.descuento,
          recargo_porcentaje: 0,
          recargo_importe: 0,
          forma_pago: s.forma_pago,
        },
      };
    },
  };
}
const ejemplo = (parent.moioDemo ??= nuevaDemo());
