import { ArrowRight, Car, FlaskConical, Flag, Home, MapPin, Route, Shuffle, Trophy, Zap } from "lucide-react";
import { C } from "@/lib/data";
import { K, type LegendItem } from "@/components/stage/Shell";
import type { ReactNode } from "react";

type Slide = { kicker: string; title: ReactNode; concept: ReactNode; game?: ReactNode; legend?: LegendItem[] };

export const SLIDES: Record<string, Slide> = {
  juego: {
    kicker: "00 · El juego",
    title: "Un GPS que carga la nafta justa",
    concept: (
      <>
        Elegís una ciudad de Resistencia (6, 12 o 30 lugares), <b className="text-white">escribís a dónde querés ir</b> y el GPS te ofrece <b className="text-white">3 rutas</b>.
        El auto sale con la nafta exacta de la ruta más corta: si elegís otra, te quedás a mitad de camino.
      </>
    ),
    game: <>Acertar te lleva a etapas más difíciles (más puntos, menos tiempo, más niebla). Fallar, a etapas más fáciles. Por dentro, el mapa es un <b className="text-white">grafo</b>: lugares unidos por calles con un costo en litros.</>,
    legend: [
      { color: C.green, icon: MapPin, label: "Origen: Hospital Perrando" },
      { color: C.blue, icon: MapPin, label: "Destino: Casa de Gobierno" },
      { color: C.blue, kind: "line", label: "Ruta más corta (la calcula Dijkstra)" },
      { color: "rgba(255,255,255,0.5)", kind: "dash", label: "Calle de una sola mano" },
      { color: C.amber, kind: "square", label: "Nafta en el tanque (litros)" },
    ],
  },
  paquetes: {
    kicker: "01 · Organización del código",
    title: "Paquetes y dependencias",
    concept: (
      <>
        Un <b className="text-white">paquete</b> es una carpeta de clases Java. Una flecha <b className="text-white">A → B</b> significa “A usa a B”.
        Todas las flechas van <b className="text-white">hacia abajo</b>: lo de abajo no sabe nada de lo de arriba.
      </>
    ),
    game: (
      <>
        <K>estructuras</K> (nuestras Lista, Pila y Cola) es la base. Con ellas se construyen <K>grafos</K>, <K>arboles</K>, <K>markov</K> y <K>tokens</K>.
        <K>juego.reglas</K> tiene la lógica (<K>Partida</K>) y no conoce ni la pantalla ni los archivos: por eso se puede probar sin abrir la ventana.
      </>
    ),
    legend: [
      { color: C.blue, kind: "square", label: "Base: no depende de nadie" },
      { color: "rgba(255,255,255,0.4)", kind: "dash", label: "Motor del kit de la cátedra (no lo escribimos)" },
      { color: "rgba(255,255,255,0.5)", icon: ArrowRight, label: "“usa a”" },
    ],
  },
  entidades: {
    kicker: "02 · Clases conectadas",
    title: "Qué pasa en una ronda",
    concept: (
      <>
        <K>Partida</K> es el centro: guarda en qué etapa y en qué lugar está el jugador, y le pide trabajo a cada estructura. El punto blanco muestra quién le habla a quién, en orden.
      </>
    ),
    game: <>Cada caja es una clase. Las de colores son las estructuras de la materia: <span style={{ color: C.cyan }}>trie</span>, <span style={{ color: C.violet }}>grafo</span>, <span style={{ color: C.pink }}>Markov</span>, <span style={{ color: C.green }}>árbol</span> y <span style={{ color: C.amber }}>ABB / archivos</span>.</>,
    legend: [
      { color: C.blue, kind: "square", label: "Partida: coordina la ronda" },
      { color: "#fff", kind: "dot", label: "Mensaje entre clases" },
      { color: C.violet, kind: "dot", label: "Las 4 estrategias de ruta" },
    ],
  },
  lista: {
    kicker: "03 · Lista enlazada · estructuras.ListaEnlazada",
    title: "Lista: una cadena de nodos",
    concept: (
      <>
        Cada <b className="text-white">nodo</b> guarda un dato y una flecha al siguiente. La lista recuerda el <b className="text-white">primero</b> y el <b className="text-white">último</b>,
        así que agregar al final es instantáneo: <b className="text-white">O(1)</b>. Para recorrerla, un <b className="text-white">iterador</b> salta de nodo en nodo.
      </>
    ),
    game: (
      <>
        Izquierda: los <b className="text-white">6 cuadros</b> de animación del Falcon están en una lista; al recorrerlos, el auto “se mueve”.
        Derecha: la <b className="text-white">lista de adyacencia</b> del mapa: cada lugar con la lista de sus vecinos y los litros de cada calle.
      </>
    ),
    legend: [
      { color: C.green, kind: "square", label: "Flecha verde: primero" },
      { color: C.amber, kind: "square", label: "Flecha naranja: último" },
      { color: C.blue, kind: "ring", label: "Iterador: nodo que se está leyendo" },
      { color: C.violet, kind: "square", label: "Lugar cuyos vecinos se recorren (P2 = Plaza 25 de Mayo, C = Catedral…)" },
    ],
  },
  pila: {
    kicker: "04 · Pila (LIFO) · estructuras.PilaEnlazada",
    title: "Pila: el último que entra sale primero",
    concept: (
      <>
        Como una pila de platos: <K>apilar</K> pone arriba y <K>desapilar</K> saca de arriba. Las dos cuestan <b className="text-white">O(1)</b>.
        Sirve cuando hay que <b className="text-white">invertir un orden</b>.
      </>
    ),
    game: (
      <>
        Al calcular la ruta, cada barrio recuerda <b className="text-white">desde dónde se llegó</b> a él. Para armar el camino se va del destino hacia atrás apilando;
        al desapilar, los barrios salen en el orden del viaje.
      </>
    ),
    legend: [
      { color: C.amber, kind: "square", label: "Barrio apilado (del destino hacia el origen)" },
      { color: C.blue, kind: "square", label: "Ruta ya en orden de viaje" },
      { color: "rgba(255,255,255,0.5)", kind: "dot", label: "TÓ Terminal · P2 Plaza · CG Casa de Gobierno · DD Domo" },
    ],
  },
  cola: {
    kicker: "05 · Cola (FIFO) y BFS · estructuras.ColaEnlazada",
    title: "Cola: el primero que entra sale primero",
    concept: (
      <>
        Como la fila del banco: se <K>encola</K> al final y se <K>desencola</K> del frente. Con una cola se hace el <b className="text-white">BFS</b> (recorrido en anchura):
        primero los lugares a 1 calle, después a 2, y así por <b className="text-white">capas</b>.
      </>
    ),
    game: <>BFS da la ruta con <b className="text-white">menos calles</b> (una de las rutas trampa) y dice qué lugares se pueden alcanzar. Mapa del nivel 2: Resistencia, 12 lugares.</>,
    legend: [
      { color: C.blue, kind: "dot", label: "Capa 0: Plaza 25 de Mayo (inicio)" },
      { color: C.cyan, kind: "dot", label: "Capa 1: a una calle" },
      { color: C.violet, kind: "dot", label: "Capa 2: a dos calles" },
      { color: "rgba(255,255,255,0.6)", kind: "ring", label: "Barrio que se está procesando" },
      { color: "rgba(255,255,255,0.3)", kind: "square", label: "Abajo: la cola (sale por la izquierda)" },
    ],
  },
  dijkstra: {
    kicker: "06 · Grafo ponderado · Grafo.caminoMinimo",
    title: "Dijkstra: el camino que gasta menos nafta",
    concept: (
      <>
        Cuando las calles tienen <b className="text-white">peso</b> (litros), la ruta con menos calles no siempre es la más barata. Dijkstra usa una
        <b className="text-white"> cola de prioridad</b>: siempre saca el lugar con <b className="text-white">menor distancia acumulada</b> y desde ahí mejora a sus vecinos.
      </>
    ),
    game: <>Es la ruta correcta de cada ronda y define cuánta nafta se carga. Los números chicos sobre cada calle son sus litros.</>,
    legend: [
      { color: "#fff", kind: "square", label: "Número sobre el lugar: litros desde el origen" },
      { color: C.amber, kind: "dot", label: "Lugar que se está procesando" },
      { color: "#1f6f43", kind: "dot", label: "Distancia definitiva" },
      { color: C.amber, kind: "line", label: "Calle que mejora una distancia" },
      { color: C.blue, kind: "line", label: "Ruta final" },
    ],
  },
  rutas: {
    kicker: "07 · Polimorfismo · GeneradorRuta",
    title: "Las 3 rutas y la nafta justa",
    concept: (
      <>
        Cuatro clases distintas implementan la misma interfaz <K>GeneradorRuta</K>. <K>Partida</K> las guarda en una lista, la mezcla y llama a <K>generar()</K> en cada una
        <b className="text-white"> sin saber cuál es cuál</b>: eso es polimorfismo.
      </>
    ),
    game: <>El GPS ofrece 3 rutas y carga la nafta de la más corta. De Laguna Argüello al Fogón de los Arrieros el tanque se llena con <b className="text-white">9 litros</b>.</>,
    legend: [
      { color: C.blue, icon: Zap, label: "RutaMasCorta (Dijkstra) · 9 L" },
      { color: C.pink, icon: Route, label: "RutaMenosCalles (BFS) · 15 L" },
      { color: C.violet, icon: MapPin, label: "RutaConParada · 13 L" },
      { color: C.cyan, icon: Shuffle, label: "RutaDesvio (DFS) · no se ofreció esta vez" },
    ],
  },
  campania: {
    kicker: "08 · Árbol binario · arboles.ArbolBinario",
    title: "La campaña es un árbol",
    concept: (
      <>
        En un <b className="text-white">árbol binario</b> cada nodo tiene hasta dos hijos: izquierdo y derecho. Los nodos sin hijos son <b className="text-white">hojas</b>.
      </>
    ),
    game: (
      <>
        Cada nodo es una <b className="text-white">etapa</b>. <span className="text-green-400">Acertar → hijo derecho</span> (más difícil), <span className="text-red-400">fallar → hijo izquierdo</span> (más fácil).
        La partida termina en una hoja. Después se <b className="text-white">guarda</b> en <K>campania.txt</K> (derecha) y se vuelve a <b className="text-white">cargar</b>.
      </>
    ),
    legend: [
      { color: C.pink, kind: "ring", label: "×N: multiplicador de puntos de la etapa" },
      { color: "rgba(255,255,255,0.35)", kind: "ring", label: "Anillo exterior: cuánta niebla tiene" },
      { color: "rgba(255,255,255,0.4)", kind: "square", label: "Línea del archivo = una etapa (nombre; segundos; ×; niebla)" },
      { color: C.amber, kind: "dash", label: "# = hijo vacío" },
    ],
  },
  ranking: {
    kicker: "09 · ABB · arboles.ArbolBinarioBusqueda",
    title: "El ranking es un árbol de búsqueda",
    concept: (
      <>
        En un <b className="text-white">ABB</b>, para cada nodo, lo “menor” va a la izquierda y lo “mayor” a la derecha. Para insertar o buscar se baja por
        <b className="text-white"> un solo camino</b>: cuesta la <b className="text-white">altura</b> del árbol, O(h).
      </>
    ),
    game: (
      <>
        Acá “menor” = <b className="text-white">más puntos</b>: los mejores quedan a la izquierda. Si hay más de 10 puntajes (acá 7, para que entre) se borra el peor.
        Recorriendo <b className="text-white">in-orden</b> (izquierda, nodo, derecha) con una pila, sale la tabla ordenada.
      </>
    ),
    legend: [
      { color: C.amber, kind: "dot", label: "Puntaje nuevo y su camino de comparaciones" },
      { color: C.red, kind: "dot", label: "Peor puntaje: se elimina" },
      { color: C.violet, kind: "square", label: "Pila del recorrido in-orden (centro)" },
      { color: C.blue, kind: "square", label: "Tabla final del ranking (derecha)" },
    ],
  },
  trie: {
    kicker: "10 · Trie · tokens.Trie",
    title: "Cómo entiende lo que escribís",
    concept: (
      <>
        Un <b className="text-white">trie</b> es un árbol de letras: cada camino desde la raíz (·) forma una palabra. Las palabras que empiezan igual
        <b className="text-white"> comparten el camino</b>, así que buscar cuesta lo que mide la palabra, no cuántas palabras haya.
      </>
    ),
    game: (
      <>
        Guarda los lugares y palabras de comando (<K>ir</K>, <K>al</K>, <K>de</K>…). <b className="text-white">Autocompleta</b> con la flecha → y
        <b className="text-white"> separa la frase</b> en palabras eligiendo siempre la coincidencia más larga.
      </>
    ),
    legend: [
      { color: "rgba(255,255,255,0.5)", kind: "ring", label: "Doble círculo: ahí termina una palabra" },
      { color: C.amber, kind: "line", label: "Camino recorrido por lo escrito" },
      { color: C.blue, kind: "line", label: "Palabras posibles con ese comienzo" },
      { color: C.green, kind: "line", label: "Palabra reconocida" },
    ],
  },
  markov: {
    kicker: "11 · Modelo de Markov · markov.ModeloMarkov",
    title: "Cómo inventa nombres de ciudades",
    concept: (
      <>
        En un modelo de Markov, lo próximo depende <b className="text-white">solo de lo último</b>. Acá: la próxima letra depende de las últimas
        <b className="text-white"> k letras</b> (el “contexto”). Se aprendió de 71 nombres reales.
      </>
    ),
    game: (
      <>
        Para cada contexto se guardan las letras que lo siguieron, <b className="text-white">con repeticiones</b>, y se sortea una. Los contextos se buscan en un
        <b className="text-white"> ABB</b>. A la derecha: cuántos contextos hay y qué altura tiene ese ABB según k. El juego usa <b className="text-white">k = 3</b>.
      </>
    ),
    legend: [
      { color: C.pink, kind: "square", label: "Contexto: últimas k letras" },
      { color: C.pink, kind: "ring", label: "Fichas: letras candidatas; la resaltada es la sorteada" },
      { color: C.pink, kind: "line", label: "Barra rosa: cantidad de contextos" },
      { color: C.violet, kind: "line", label: "Barra violeta: altura del ABB" },
      { color: C.green, kind: "line", label: "Línea verde: altura mínima posible" },
    ],
  },
  persistencia: {
    kicker: "12 · Persistencia · persistencia.ArchivoTexto",
    title: "Guardar y cargar desde archivos",
    concept: (
      <>
        Persistir es guardar los datos en archivos <K>.txt</K> para que no se pierdan al cerrar el juego. <K>ArchivoTexto</K> es una clase abstracta con el
        procedimiento común (abrir, leer línea por línea, copia de respaldo); cada archivo solo define cómo es <b className="text-white">su línea</b>.
      </>
    ),
    game: <>Si una línea está dañada, se avisa y se saltea. Si un archivo no existe, se usan datos iniciales. Antes de sobrescribir, se guarda una copia <K>.bak</K>.</>,
    legend: [
      { color: C.violet, kind: "square", label: "Mapas → grafo" },
      { color: C.green, kind: "square", label: "Campaña → árbol" },
      { color: C.amber, kind: "square", label: "Ranking → ABB" },
      { color: C.pink, kind: "square", label: "Corpus de nombres → Markov" },
      { color: C.red, kind: "line", label: "Línea dañada" },
      { color: "rgba(255,255,255,0.4)", kind: "dash", label: "Copia .bak" },
    ],
  },
  motor: {
    kicker: "13 · Motor y escenas · motor + juego.pantallas",
    title: "El bucle del juego y sus pantallas",
    concept: (
      <>
        El motor del kit repite muchas veces por segundo dos pasos: <K>actualizar</K> (la lógica) y <K>dibujar</K> (la pantalla). Cada pantalla es una
        <b className="text-white"> escena</b>.
      </>
    ),
    game: <>Nuestra clase <K>EscenaJuego</K> convierte teclado y mouse en eventos simples (tecla, letra, clic). Las 5 escenas se pasan el control según lo que hace el jugador.</>,
    legend: [
      { icon: Home, color: C.fg, label: "Menú" },
      { icon: Car, color: C.blue, label: "Partida (las rondas)" },
      { icon: Flag, color: C.green, label: "Fin" },
      { icon: Trophy, color: C.amber, label: "Ranking" },
      { icon: FlaskConical, color: C.pink, label: "Laboratorio de Markov" },
    ],
  },
};
