// Preguntas y respuestas de Defensa_juego_respuestas.docx (+ datos del informe técnico).
// `look` explica qué se ve en el gráfico de la tarjeta.

export type QA = { q: string; a: string; look: string };

export const PROFE_QA: QA[] = [
  {
    q: "¿Cuál es el caso base del recorrido? ¿Qué pasa si lo quitan?",
    a: "El caso base es if (n == null) return;: corta la recursión cuando ya no hay nodo (debajo de una hoja). Si lo quitan, el método intenta leer n.izq de un null y el programa se cae con NullPointerException.",
    look: "Primero el recorrido completo: al llegar a cada hijo vacío (cuadradito) vuelve, todo en verde. Después, sin caso base: al primer hijo vacío choca (ícono rojo).",
  },
  {
    q: "¿Qué altura tiene el ABB en el peor caso y cuánto cuesta buscar? ¿Qué lo evita?",
    a: "Peor caso: insertar los datos ya ordenados. El árbol queda como una lista: altura n − 1 y buscar cuesta O(n). Lo evita insertar en orden mezclado o usar un árbol auto-balanceado (AVL, rojinegro): altura ≈ log₂ n y búsqueda O(log n). En nuestro Markov con k = 4 el ABB tiene altura 41 contra un mínimo de 11.",
    look: "Izquierda: 1..7 insertados en orden forman una cadena (rojo, 7 pasos para buscar el 7). Derecha: los mismos datos balanceados (verde, 3 pasos).",
  },
  {
    q: "¿Por qué el grafo usa lista de adyacencia y no matriz?",
    a: "Porque el mapa es un grafo ralo: cada lugar se conecta con 2 a 5 vecinos. La lista ocupa V + E y recorre solo los vecinos reales, que es lo que hacen BFS, DFS y Dijkstra. La matriz ocupa V² y estaría casi toda en ceros: en el mapa grande serían 900 celdas contra unos 132 elementos.",
    look: "La matriz 12×12 del nivel 2: solo las celdas azules son calles (41 de 144). Las barras comparan V² = 144 contra V + E = 53.",
  },
  {
    q: "Si el modelo de Markov llega a un estado sin sucesores, ¿qué hace el juego?",
    a: "No se cae ni devuelve vacío: primero retrocede a un contexto más corto (k−1, k−2… hasta 1); si tampoco hay, fuerza el fin «$». Si el nombre quedó con menos de 4 letras, reinicia (hasta 20 intentos); a las 14 letras corta; y si todo falla devuelve «Villa Sin Nombre».",
    look: "El contexto de 3 letras no tiene sucesores (rojo, ∅) → baja a k = 2 y k = 1 → termina con «$» → vuelve a empezar.",
  },
  {
    q: "¿Cuántas comparaciones cuesta tokenizar un texto de n caracteres con el trie?",
    a: "Una por carácter en la práctica: O(n). Cada letra baja un nivel del trie y el costo no depende de cuántas palabras tenga el diccionario. Si busca la palabra más larga y retrocede, el peor caso es n × L (L = largo de la palabra más larga), que sigue siendo lineal en n.",
    look: "La recta celeste crece de a un paso por letra (los cuadraditos de abajo). La punteada es la cota del peor caso, n·L.",
  },
  {
    q: "¿Qué pasa si el archivo no existe o tiene una línea rota?",
    a: "Si no existe, se captura la excepción, se arranca con los datos iniciales y el archivo se vuelve a crear: el juego no se cierra. Si una línea está rota (faltan campos o un número inválido), se informa archivo, línea y motivo, se saltea y se siguen leyendo las demás.",
    look: "Se leen las líneas (verde); la rota (roja) se descarta. Después el archivo no existe (tachado) y se usan los datos iniciales (bloque verde).",
  },
  {
    q: "¿Por qué esta clase está en persistencia y no en reglas?",
    a: "Por separación de responsabilidades: persistencia solo lee y guarda archivos; reglas decide qué pasa en el juego. Si cambia el formato del archivo no se toca la lógica, y al revés. Alta cohesión y bajo acoplamiento: por eso Partida se prueba sin archivos ni ventana.",
    look: "Cuando cambia el archivo (izquierda vibra), las reglas no se enteran (tilde verde). Y al revés.",
  },
];

export const EXTRA_QA: QA[] = [
  {
    q: "¿Qué es un TAD y dónde hay uno en el juego?",
    a: "Un Tipo Abstracto de Datos: datos + operaciones, con la implementación oculta. Ej.: el grafo del mapa; el resto del juego usa agregarArista() o vecinos() sin saber si adentro hay una lista o una matriz.",
    look: "Las llamadas (puntos azules) entran siempre igual, mientras adentro de la caja la implementación cambia de lista a matriz.",
  },
  {
    q: "¿Qué recorrido del ABB devuelve los datos ordenados?",
    a: "El in-orden: subárbol izquierdo, raíz, subárbol derecho.",
    look: "Se visitan los nodos en in-orden y abajo van saliendo 1, 2, 3… 7: ya ordenados.",
  },
  {
    q: "¿Cuánto cuesta insertar en el ABB?",
    a: "Lo que mide su altura: O(log n) si está equilibrado, O(n) en el peor caso, porque se baja por un único camino de la raíz a una hoja.",
    look: "Para insertar el 35 se compara con 50, 30 y 40 (naranja): la barra de la derecha cuenta esos pasos = la altura.",
  },
  {
    q: "¿Cómo eliminan un nodo con dos hijos?",
    a: "Lo reemplazan por su sucesor in-orden: un paso a la derecha y después a la izquierda mientras haya hijo izquierdo. Se copia ese valor en el nodo y se borra el sucesor de su lugar original.",
    look: "Se borra el 50 (rojo): un paso a la derecha (70), todo a la izquierda (60 = sucesor). El 60 sube a la raíz y su hijo 65 ocupa su lugar.",
  },
  {
    q: "¿BFS o DFS para encontrar la ruta más corta en el mapa?",
    a: "BFS, porque avanza por capas y da la menor cantidad de calles. Si las calles tienen peso (litros), hace falta Dijkstra, que es lo que usa el juego para la ruta correcta.",
    look: "Izquierda, BFS: se pinta por capas (colores). Derecha, DFS: se mete hasta el fondo de una rama antes de volver.",
  },
  {
    q: "¿Qué pasa si recorren el grafo sin marcar visitados?",
    a: "Como el grafo tiene ciclos, vuelve a los mismos nodos y el recorrido no termina nunca: bucle infinito o StackOverflowError si es recursivo.",
    look: "Sin visitados da vueltas al ciclo (rojo) y la pila de llamadas crece hasta desbordar. Con visitados, cada nodo se pinta una vez (verde) y termina.",
  },
  {
    q: "¿Qué pasa si el mapa no es conexo?",
    a: "Desde el inicio no se llega a algunos lugares: BFS los deja con distancia −1 (inalcanzables). El juego solo acepta destinos alcanzables (lo verifica con DFS).",
    look: "BFS numera la parte conectada (0, 1, 2). La otra parte, separada por la línea roja, queda en −1.",
  },
  {
    q: "¿El grafo del mapa es dirigido o no dirigido?",
    a: "Es dirigido y ponderado: cada calle es A;origen;destino;litros. Hay avenidas de una sola mano (cuestan 1,5 veces más), que son trampas para la ruta de menos calles.",
    look: "Primero no dirigido: el punto va y vuelve. Después dirigido (flecha): a la vuelta queda bloqueado.",
  },
  {
    q: "¿Qué es un modelo de Markov?",
    a: "Un modelo donde la probabilidad del próximo estado depende solo del estado actual, no de los anteriores. En el juego, el estado son las últimas k letras.",
    look: "Solo se ilumina la conexión que sale del estado actual: el anterior se apaga, no se recuerda.",
  },
  {
    q: "¿Dónde usarían una pila y dónde una cola?",
    a: "Pila (LIFO): reconstruir el camino de Dijkstra, el in-orden iterativo del ranking y deshacer pasos en el DFS. Cola (FIFO): BFS, recorrido por niveles del árbol y el viaje del auto barrio por barrio.",
    look: "Entran 1, 2, 3, 4 en las dos. La pila (naranja) devuelve 4, 3, 2, 1; la cola (celeste) devuelve 1, 2, 3, 4.",
  },
];
