// Aquí se cambian el número de WhatsApp y las rutas. Nada más hay que tocar este archivo.
//
// whatsapp: tu número de 10 dígitos, sin espacios.
// pago:     cómo se paga; sale en el carrito y en el mensaje.
// otraZona: true muestra la opción "Mi zona no aparece".
//
// rutas: una por día.
//   fecha:  "AAAA-MM-DD"
//   ruta:   la zona del día, como la dices tú
//   desde / hasta / cada: si el día tiene horario fijo, el cliente escoge la hora (formato 24 h).
//           Si no los pones, el cliente escribe a qué hora le queda y tú se la confirmas.
//   zonaLibre: true cuando el cliente debe escribir su zona (por ejemplo, rezagados).
//   sinEntregas: true para un día que no entregas (se ve, pero no se puede escoger).
// Los días que ya pasaron se ocultan solos.

window.AHUIL = {
  whatsapp: "5579948131",
  ejemplo: false,
  pago: "efectivo o transferencia al entregar",
  otraZona: true,
  rutas: [
    { fecha: "2026-12-31", ruta: "Línea 5 del Metrobús, de Preparatoria 1 a San Lázaro", desde: "08:00", hasta: "15:00", cada: 30 },
    { fecha: "2027-01-01", ruta: "No hay entregas", sinEntregas: true },
    { fecha: "2027-01-02", ruta: "San Lázaro, Metrobús Venustiano Carranza y alrededores" },
    { fecha: "2027-01-03", ruta: "Xochimilco, Coapa y Tren Ligero (desde La Noria)" },
    { fecha: "2027-01-04", ruta: "Taxqueña y Zapata" },
    { fecha: "2027-01-05", ruta: "Rezagados: según la ruta que se junte", zonaLibre: true }
  ]
};
