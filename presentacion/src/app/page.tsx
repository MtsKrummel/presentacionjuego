"use client";

import { useRef } from "react";
import {
  ArrowRightLeft, Boxes, Car, Gamepad2, GitBranch, HardDrive, Keyboard, Layers, List, MessageCircleQuestion,
  Dices, Route, Sparkles, Split, Trophy, Workflow,
} from "lucide-react";
import DotGrid from "@/components/DotGrid";
import ClickSpark from "@/components/ClickSpark";
import { DeckProvider, Section } from "@/components/stage/stage";
import { Shell } from "@/components/stage/Shell";
import { SLIDES } from "@/content/slides";
import { Nav } from "@/components/stage/Nav";
import { Hero } from "@/components/scenes/Hero";
import { Architecture } from "@/components/scenes/Architecture";
import { Entities } from "@/components/scenes/Entities";
import { Lista } from "@/components/scenes/Lista";
import { Pila } from "@/components/scenes/Pila";
import { Cola } from "@/components/scenes/Cola";
import { Dijkstra } from "@/components/scenes/Dijkstra";
import { Routes } from "@/components/scenes/Routes";
import { Campaign } from "@/components/scenes/Campaign";
import { Ranking } from "@/components/scenes/Ranking";
import { TrieScene } from "@/components/scenes/TrieScene";
import { Markov } from "@/components/scenes/Markov";
import { Persistence } from "@/components/scenes/Persistence";
import { Engine } from "@/components/scenes/Engine";
import { DefenseGrid, EXTRA, PROFE } from "@/components/defense/Defense";

export default function Page() {
  const root = useRef<HTMLElement>(null);
  return (
    <DeckProvider>
    <ClickSpark sparkColor={["#3b82f6", "#a855f7", "#ffffff"]} sparkCount={10} sparkRadius={22}>
      <div className="pointer-events-none fixed inset-0 -z-0 opacity-60">
        <DotGrid dotSize={2} gap={26} baseColor="#1c1c1c" activeColor="#3b82f6" proximity={140} shockRadius={220} glow={0.4} />
      </div>
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,transparent,#000_85%)]" />
      <main ref={root} className="relative h-svh snap-y snap-mandatory overflow-y-auto overflow-x-hidden scroll-smooth">
        <Section id="juego" index="00" icon={Car}><Shell {...SLIDES.juego}><Hero /></Shell></Section>
        <Section id="paquetes" index="01" icon={Boxes}><Shell {...SLIDES.paquetes}><Architecture /></Shell></Section>
        <Section id="entidades" index="02" icon={Workflow}><Shell {...SLIDES.entidades}><Entities /></Shell></Section>
        <Section id="lista" index="03" icon={List}><Shell {...SLIDES.lista}><Lista /></Shell></Section>
        <Section id="pila" index="04" icon={Layers}><Shell {...SLIDES.pila}><Pila /></Shell></Section>
        <Section id="cola" index="05" icon={ArrowRightLeft}><Shell {...SLIDES.cola}><Cola /></Shell></Section>
        <Section id="dijkstra" index="06" icon={Route}><Shell {...SLIDES.dijkstra}><Dijkstra /></Shell></Section>
        <Section id="rutas" index="07" icon={Split}><Shell {...SLIDES.rutas}><Routes /></Shell></Section>
        <Section id="campania" index="08" icon={GitBranch}><Shell {...SLIDES.campania}><Campaign /></Shell></Section>
        <Section id="ranking" index="09" icon={Trophy}><Shell {...SLIDES.ranking}><Ranking /></Shell></Section>
        <Section id="trie" index="10" icon={Keyboard}><Shell {...SLIDES.trie}><TrieScene /></Shell></Section>
        <Section id="markov" index="11" icon={Dices}><Shell {...SLIDES.markov}><Markov /></Shell></Section>
        <Section id="persistencia" index="12" icon={HardDrive}><Shell {...SLIDES.persistencia}><Persistence /></Shell></Section>
        <Section id="motor" index="13" icon={Gamepad2}><Shell {...SLIDES.motor}><Engine /></Shell></Section>
        <Section id="defensa" index="14" icon={MessageCircleQuestion}>
          <DefenseGrid items={PROFE} className="max-w-6xl" itemClass="sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]"
            kicker="14 · Defensa" title="Preguntas del profe" intro="Cada tarjeta responde una pregunta con un gráfico animado. Hacé clic en una para ver la respuesta completa y qué está mostrando el gráfico (Esc para cerrar)." />
        </Section>
        <Section id="extra" index="15" icon={Sparkles}>
          <DefenseGrid items={EXTRA} className="max-w-7xl" itemClass="sm:w-[calc(50%-0.375rem)] lg:w-[calc(20%-0.6rem)]"
            kicker="15 · Defensa" title="10 preguntas extra para practicar" intro="Conceptos generales de la materia aplicados al juego. Clic en una tarjeta para ver la respuesta." />
        </Section>
      </main>
      <Nav root={root} />
    </ClickSpark>
    </DeckProvider>
  );
}
