// Aquí se cambian el número de WhatsApp y las rutas. Nada más hay que tocar este archivo.
//
// whatsapp: tu número de 10 dígitos, sin espacios. Ejemplo: "5512345678".
//           Si se deja vacío, el botón abre WhatsApp para elegir a quién mandarlo (sirve para probar).
//
// rutas: una por día de entrega.
//   fecha:  "AAAA-MM-DD"
//   ruta:   el nombre o zona de la ruta, como lo dices tú
//   desde / hasta: horario de entrega, en formato 24 h ("10:00", "18:30")
//   cada:   cada cuántos minutos hay un horario para escoger
// Los días que ya pasaron se ocultan solos.

window.AHUIL = {
  whatsapp: "",
  ejemplo: true, // ponlo en false cuando ya estén tu número y tus rutas reales
  rutas: [
    { fecha: "2026-12-31", ruta: "Ruta 1 (ejemplo)", desde: "10:00", hasta: "14:00", cada: 30 },
    { fecha: "2027-01-02", ruta: "Ruta 2 (ejemplo)", desde: "10:00", hasta: "18:00", cada: 30 },
    { fecha: "2027-01-04", ruta: "Ruta 3 (ejemplo)", desde: "11:00", hasta: "19:00", cada: 30 },
    { fecha: "2027-01-05", ruta: "Ruta 4 (ejemplo)", desde: "09:00", hasta: "20:00", cada: 30 }
  ]
};
