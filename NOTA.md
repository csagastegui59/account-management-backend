# NOTA

**Persistencia y cierre.** Un solo `save(day)` en el puerto (guarda o reemplaza el día): el día es la frontera de consistencia y
sirve para abrir, agregar y cerrar. La regla del cierre está en `AccountDay.close`: revisa que el día esté abierto, que la moneda
coincida y que el saldo cuadre, y solo al final pasa a `CLOSED`; si algo falla, el día no cambia. El caso de uso solo lee,
pregunta al dominio y guarda.

**URL, método y respuesta.** `POST /v1/account-days/:accountNumber/:date/closings` → `201` sin cuerpo, como `…/movements`.
`AGENTS.md` pide un sustantivo plural y nombra «un cierre» como algo que se crea. Descarté `PATCH` (mezcla un dato del banco con un
atributo del día) y `/close` (lleva un verbo). Si no cuadra: `400 CLOSING_BALANCE_MISMATCH`.

**Supuestos.** La diferencia va en `details`, en centavos (regla 4): «faltan» si el banco informa menos, «sobran» si más. El saldo
del banco puede ser negativo y un día sin movimientos puede cerrarse. Solo hay un error nuevo; el resto reutiliza los existentes.
La Parte 3 y `ENUNCIADO-FRONTEND.md` son una sola pantalla.

**Pantalla.** Estados como uniones discriminadas: lista `loading | error | empty | ready`; formulario
`idle | submitting | error`. Estados, validación, soles→centavos y errores son TypeScript puro, probado sin DOM; React solo se
suscribe y pinta. Los componentes que solo muestran reciben props y los contenedores los conectan con el núcleo. La moneda sale
del día leído.

**No hice.** CORS, base de datos, control de concurrencia, un `GET` del cierre, un selector de día ni refactors no pedidos (no
toqué `AccountDay.addMovement`, aunque `close` repite su guarda).

**IA.** Usé Claude Code: leímos los enunciados y `AGENTS.md`, acordamos un plan y cada cambio empezó por la prueba, vista fallar
antes del código. Revisé el diff de cada fase y verifiqué con `lint`, `build`, `test:unit` y a mano contra la API.
