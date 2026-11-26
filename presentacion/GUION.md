# Guión — El peor GPS del mundo (explicación técnica, 5:00)

**Controles:** cada filmina avanza **por pasos**. **Clic derecho** → siguiente paso (en el último paso, pasa a la filmina siguiente). **Clic izquierdo** → paso anterior (en el primer paso, vuelve a la filmina anterior, en su último paso).
También: flechas del teclado y `F` para pantalla completa. Abajo a la derecha se ven los puntitos de los pasos de la filmina actual.
Nada avanza solo: cada paso puede tener una animación corta, pero se detiene al terminar. A la izquierda de cada filmina, el recuadro **Ahora** explica lo que está pasando en ese paso.

**Cómo leer cada parte:** *En pantalla* = qué se ve · *Señalar* = qué marcar con el puntero mientras se habla · entre comillas, el texto para decir.
Los números que se dicen son exactamente los que muestra la animación o el informe técnico (`Informe_Tecnico_Ruta_en_Mapa_Magico.docx`).

Reparto sugerido (según el informe): **A** árboles y trie · **B** grafos y persistencia · **C** Markov · **D** estructuras lineales, reglas y escenas. Completen el nombre de cada uno.

---

1. Introducción · 0:00 – 0:19 · filmina 00 · habla D
*En pantalla:* el mapa del nivel 1 se dibuja; el Falcon va del pin verde al azul y la barra de nafta baja hasta 0.
*Señalar:* la barra de nafta cuando llega a cero justo en el destino.
"Esto es el nivel 1, Microcentro: un grafo de 6 lugares y 22 calles de mano única. El auto va del Hospital Perrando a la Casa de Gobierno por la Plaza: 6 más 5, 11 litros, y el GPS carga exactamente 11. Veamos qué estructura decide cada cosa."

2. Paquetes · 0:19 – 0:39 · filmina 01 · habla D
*En pantalla:* diagrama estático; las flechas apuntan hacia abajo, `estructuras` resaltada abajo de todo.
*Señalar:* `estructuras`, después `juego.reglas` y la ausencia de flechas hacia `juego.pantallas` y `persistencia`.
"Estos son los paquetes del juego y el motor del kit; las dependencias van en una sola dirección. Estructuras no depende de nadie. Encima, grafos, árboles, Markov y tokens. Juego.reglas usa todo eso, pero no conoce las pantallas ni persistencia: por eso Partida se prueba sin abrir la ventana."

3. Entidades · 0:39 – 0:59 · filmina 02 · habla D
*En pantalla:* `Partida` en el centro; un pulso recorre las conexiones en el orden de una ronda.
*Señalar:* seguir el pulso con el puntero.
"Una ronda: PartidaEscena le pasa el texto a Partida. InterpreteDestino lo resuelve con el Trie, Nivel aporta el Grafo de Barrio, los cuatro GeneradorRuta arman alternativas, ModeloMarkov les pone nombre, el ArbolBinario de Etapa elige la siguiente etapa, Ranking guarda el Puntaje en un ABB y Repositorio lo escribe."

4. Lista · 0:59 – 1:21 · filmina 03 · habla D
*En pantalla:* izquierda, una lista enlazada de 6 cuadros del sprite con flecha verde (primero) y naranja (último); después un iterador la recorre y el auto se anima. Derecha, la adyacencia del Microcentro.
*Señalar:* la flecha naranja moviéndose al agregar; la fila de la Plaza (P2) con sus 5 vecinos.
"ListaEnlazada guarda puntero al primero y al último, así que agregar al final es O(1). Redefinimos el iterator del kit para seguir los enlaces: con obtener de i, cada recorrido sería O(n al cuadrado). A la derecha, la misma lista es la adyacencia: la Plaza tiene 5 vecinos, cada uno con sus litros."

5. Pila · 1:21 – 1:42 · filmina 04 · habla D
*En pantalla:* los barrios del camino se ponen naranjas desde el destino y se apilan; después se desapilan a la derecha y la ruta se pinta de azul.
*Señalar:* el tope de la pila en cada paso.
"Dijkstra guarda el predecesor de cada barrio. Para la ruta de la Terminal al Domo apilamos desde el destino: Domo, Casa de Gobierno, Plaza, Terminal. Al desapilar salen en orden de viaje: 9, 3 y 7, 19 litros. La misma PilaEnlazada hace el in-orden iterativo del ranking y el retroceso del DFS."

6. Cola y BFS · 1:42 – 2:01 · filmina 05 · habla B
*En pantalla:* BFS desde la Plaza 25 de Mayo (nivel 2, 12 barrios); abajo, la cola: entra por la derecha y sale por la izquierda. Cada nodo muestra su capa.
*Señalar:* un barrio saliendo de la cola y sus vecinos entrando.
"ColaEnlazada es la base del BFS. Se desencola un barrio y se encolan sus vecinos no visitados. Por ser FIFO avanza por capas: 4 barrios a una calle de la Plaza y los otros 7 a dos. Así caminoMenosAristas da la ruta con menos calles en O(V más E)."

7. Dijkstra · 2:01 – 2:25 · filmina 06 · habla B
*En pantalla:* números sobre cada barrio (distancia acumulada); a la derecha, la ColaPrioridad ordenada con el mínimo arriba en naranja. Al final queda la ruta en azul.
*Señalar:* el primer elemento de la cola; al final, la ruta.
"Pero el costo real son los litros. caminoMinimo usa ColaPrioridad, una lista ordenada con el mínimo siempre al frente. Se extrae, se relajan sus calles y se actualizan las distancias. De Villa Río Negro a la UNNE: 17 litros por Catedral, Plaza y Fogón. Cuesta O(E al cuadrado); con un montículo sería O(V más E por log V)."

8. Las tres rutas · 2:25 – 2:48 · filmina 07 · habla D
*En pantalla:* cuatro tarjetas que se mezclan; quedan tres rutas: 9, 15 y 13 litros; el tanque carga 9. El auto prueba la de 15 y se queda sin nafta (cruz roja); después la de 9 y llega (tilde verde).
*Señalar:* la cruz roja en medio de la calle Laguna–Plaza.
"Las rutas salen de cuatro subclases de GeneradorRutaBase: más corta, menos calles, con parada y desvío. generar() es final y cada una redefine buscarCamino(); Partida las llama mezcladas, sin instanceof. De Laguna Argüello al Fogón el tanque carga 9. La de menos calles usa una mano única de 11 litros y el auto queda a mitad de cuadra."

9. Árbol de campaña · 2:48 – 3:11 · filmina 08 · habla A
*En pantalla:* árbol de 15 etapas (×1 a ×4; el anillo es la niebla). Se juega acierto–fallo–acierto; después se serializa a la derecha (barras = etapas, `#` = hijo vacío) y se reconstruye.
*Señalar:* el camino verde-rojo-verde; luego los `#` del archivo.
"La campaña es un ArbolBinario de 15 etapas: acertar baja a la derecha y fallar a la izquierda. Acá: acierto, fallo, acierto, y termina en la hoja Niebla espesa, por 3. Para guardarlo, preOrdenConNulos escribe cada etapa y un numeral por hijo vacío: 15 nodos y 16 marcas. desdePreOrden lo reconstruye con la forma exacta, en O(n)."

10. ABB del ranking · 3:11 – 3:36 · filmina 09 · habla A
*En pantalla:* se insertan puntajes (el que entra arriba, en naranja, baja comparando); el 300 sobra y se elimina en rojo; después el in-orden iterativo con la pila del medio arma la tabla.
*Señalar:* el camino naranja de una inserción; el nodo rojo; la pila.
"El ranking es un ArbolBinarioBusqueda de Puntaje: más puntos, más a la izquierda. Insertar recorre un solo camino, O(h). Si se pasa del tope se elimina el máximo del árbol, que es el peor puntaje: en el juego el tope es 10, acá 7 para que entre en pantalla. Después inOrdenIterativo apila el borde izquierdo, desapila y sigue por la derecha."

11. Trie · 3:36 – 3:56 · filmina 10 · habla A
*En pantalla:* se escribe "ca" (camino naranja), se ilumina lo que cuelga debajo y se completa "catedral" en verde. Luego se tokeniza "ir al domo" con un contador de pasos.
*Señalar:* el subárbol azul bajo "ca"; el subrayado verde bajo "al".
"InterpreteDestino usa un Trie con los barrios y las palabras de comando. Con 'ca' baja dos niveles y conPrefijo recorre lo que cuelga: la flecha derecha completa 'catedral'. tokenizar busca la coincidencia más larga: en 'ir al domo' reconoce 'al', no solo 'a'. Son 10 pasos para 10 caracteres."

12. Markov · 3:56 – 4:23 · filmina 11 · habla C
*En pantalla:* se arma "Centesol" letra por letra; en rosa, las últimas k letras; abajo, la bolsa de sucesores y el ABB donde se busca el contexto. Derecha: contextos y altura del ABB para k = 1 a 4; la línea verde es la altura mínima posible.
*Señalar:* la letra elegida en la bolsa; las barras de k = 1 y k = 4.
"ModeloMarkov mira las últimas k letras, busca ese contexto en un ABB de EntradaMarkov y sortea la próxima de una lista con repeticiones, así respeta las frecuencias. Con k igual a 1 hay 26 contextos y altura 10; con k igual a 4, 1032 y altura 41, contra un mínimo de 11. Usamos k igual a 3: da nombres como Centesol y copia uno de cada cuatro."

13. Persistencia · 4:23 – 4:44 · filmina 12 · habla B
*En pantalla:* cuatro archivos (mapa, campaña, ranking, corpus) pasan por ArchivoTexto y Repositorio hacia sus estructuras. Una línea roja del ranking se descarta; el corpus falta y lo llenan los datos iniciales (verde); al guardar aparece la copia .bak detrás.
*Señalar:* la línea roja, el bloque verde y las copias punteadas.
"ArchivoTexto es una clase abstracta con template method: cargar y guardar son comunes, con try-with-resources, y cada subclase define su formato. La línea dañada del ranking se informa y se saltea. Si falta el corpus, se arranca con los datos iniciales. Y antes de sobrescribir, siempre se copia a punto bak."

14. Motor y escenas · 4:44 – 4:55 · filmina 13 · habla D
*En pantalla:* el bucle del kit (actualizar / dibujar) y la máquina de estados: menú → partida (3 rondas) → fin → ranking → menú → laboratorio.
*Señalar:* el ícono que se enciende en cada cambio de escena.
"Debajo, el motor del kit corre el bucle de actualizar y dibujar. EscenaJuego traduce teclado y mouse en eventos, y las cinco escenas se pasan el control."

15. Cierre · 4:55 – 5:00 · filmina 14 · habla D
*En pantalla:* las tarjetas de defensa.
"Cinco estructuras, cada una decidiendo algo real del juego. Pasamos a las preguntas."

---

## Defensa (después de los 5 minutos)

Clic en una tarjeta → se amplía; `Esc` la cierra. Las tarjetas **no** cambian de filmina al hacer clic.
Respuestas tomadas de `Defensa_juego_respuestas.docx` y del informe técnico.

| Tarjeta | Pregunta | Respuesta corta | Qué señalar en el gráfico |
|---|---|---|---|
| 01 | Caso base del recorrido | `if (n == null) return;` corta debajo de una hoja. Sin él, se lee `n.izq` de un null → `NullPointerException`. | Primero el recorrido completo en verde; después, sin caso base, el choque rojo en el primer hijo vacío. |
| 02 | Altura del ABB en el peor caso | Datos ordenados → altura n − 1 y búsqueda O(n). Lo evita un árbol balanceado (AVL, rojinegro): O(log n). En Markov, k=4: altura 41 contra un mínimo de 11. | Cadena roja (7 pasos) contra árbol verde (3 pasos). |
| 03 | ¿Por qué lista de adyacencia? | El mapa es ralo (2 a 5 calles por barrio): la lista ocupa V + E y recorre solo vecinos. Mapa grande: 900 celdas contra unos 132 elementos. | Matriz 12×12 casi vacía: 144 contra 53 (nivel 2). |
| 04 | Markov sin sucesores | Retrocede a k−1… 1; si no hay, fuerza `$`; con menos de 4 letras reinicia (hasta 20); a las 14 corta; si falla todo, "Villa Sin Nombre". | El contexto rojo vacío, el retroceso de k, el `$` y el reinicio. |
| 05 | Costo de tokenizar | Un paso por letra en la práctica: O(n). Peor caso O(n·Lmax·σ), sigue siendo lineal en n. | La recta celeste contra la cota punteada n·L. |
| 06 | Archivo inexistente o línea rota | Falta → datos iniciales y se recrea. Línea rota → se informa (archivo, línea, motivo) y se sigue. | La línea roja que sale; el archivo tachado y el bloque verde. |
| 07 | ¿Por qué en persistencia y no en reglas? | Separación de responsabilidades: si cambia el formato del archivo no se toca la lógica, y al revés. Alta cohesión, bajo acoplamiento. | El módulo que cambia vibra; el otro queda con tilde. |
| +01 | ¿Qué es un TAD? | Datos + operaciones con la implementación oculta: el juego usa `agregarArista()` o `vecinos()` sin saber qué hay adentro. | Las llamadas siguen igual mientras adentro cambia lista por matriz. |
| +02 | Recorrido que devuelve ordenado | In-orden: izquierda, raíz, derecha. | Sale 1…7. |
| +03 | Costo de insertar en el ABB | La altura: O(log n) equilibrado, O(n) degenerado. | Los pasos naranja hasta ubicar el 35. |
| +04 | Eliminar nodo con dos hijos | Se copia el sucesor in-orden (una vez a la derecha y todo a la izquierda) y se lo borra de su lugar. | 50 en rojo → 70 → 60 (sucesor) sube; 65 ocupa su lugar. |
| +05 | ¿BFS o DFS para la ruta más corta? | BFS: menos calles. Con pesos (litros), Dijkstra. | Capas de color (BFS) contra el camino en profundidad (DFS). |
| +06 | Recorrer sin marcar visitados | Con ciclos no termina: bucle infinito o `StackOverflowError`. | El ciclo rojo y la pila que se llena; luego con visitados, termina. |
| +07 | Mapa no conexo | Lo inalcanzable queda con distancia −1; el juego no lo acepta como destino. | La otra componente marcada −1. |
| +08 | ¿Dirigido o no dirigido? | El nuestro es dirigido: hay manos únicas (las avenidas cuestan 1,5 veces más). | La vuelta bloqueada en mano única. |
| +09 | ¿Qué es un modelo de Markov? | La probabilidad del próximo estado depende solo del actual. | Solo se ilumina la arista desde el estado actual. |
| +10 | ¿Pila o cola? | Pila: reconstruir caminos, in-orden iterativo, deshacer en el DFS. Cola: BFS, recorrido por niveles, viaje del auto. | Entra 1-2-3-4: la pila devuelve 4-3-2-1 y la cola 1-2-3-4. |
