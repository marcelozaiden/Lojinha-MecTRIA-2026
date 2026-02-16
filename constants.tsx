
import React from 'react';
import { Product } from './types';

export const COLORS = {
  primary: '#8B0000', // Vermelho MecTRIA
  secondary: '#4D4D4D', // Cinza da engrenagem
  bg: '#F3F4F6'
};

export const OFFICIAL_MEMBERS_LIST = [
  "Arthur Menezes Jordão",
  "Bruno Roberto Biancalana David Sandoval",
  "Cauã Sene Urzedo",
  "Eduardo Fargnolli",
  "Gabriel Falcão de Araújo",
  "Henrique Vitorasso de Assis Oliveira",
  "Iany Carvalho de Andrade",
  "Isabela da Cunha Aires",
  "João Gabriel Alves Rincon",
  "João Guilherme Freitas",
  "João Luiz Mateus de Lima",
  "João Pedro Honorato Pinto Teixeira",
  "João Vitor Ramos da Silveira",
  "José Eduardo dos Santos Araujo",
  "Léo Victor Quereguini",
  "Lucas Antônio Borella Gabriel de Oliveira",
  "Marcelo Lino Zaiden Casadio Gonçalves",
  "Murilo Ceciliato Perão",
  "Pedro Henrique Grizzo E Silva",
  "Pedro Otávio Oliveira Lacerda",
  "Rafael Assis Lustosa",
  "Tulio Lima Prado",
  "Victor Hugo Lemos",
  "Victória Graça Baldoíno Pessoa",
  "Vinicius Fargnolli",
  "Vinícius da Silva Gomes",
  "Carlos Octávio Ramos Felicio",
  "Cauê Fantaccini Perez da Silva",
  "Kaio César Carneiro Ferreira",
  "Lucas Henrique Hipólito"
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: 'Garrafa MecTRIA', price: 45, image: 'https://images.unsplash.com/photo-1602143307185-8ca415a29570?auto=format&fit=crop&q=80&w=400' },
  { id: 2, name: 'Caderno Executivo', price: 27, image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&q=80&w=400' },
  { id: 3, name: 'Caneta MecTRIA', price: 10, image: 'https://images.unsplash.com/photo-1585336261022-69c6e29ce33d?auto=format&fit=crop&q=80&w=400' },
  { id: 4, name: 'Chaveiro Logo', price: 8, image: 'https://images.unsplash.com/photo-1584184924103-e310d47a0fc3?auto=format&fit=crop&q=80&w=400' },
  { id: 5, name: 'Adesivo Pack', price: 5, image: 'https://images.unsplash.com/photo-1572375927502-1f24799d6735?auto=format&fit=crop&q=80&w=400' },
  { id: 6, name: 'Açaí Energético', price: 35, image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&q=80&w=400' },
  { id: 7, name: 'Combo Punch', price: 35, image: 'https://images.unsplash.com/photo-1517836762464-47b9ccdf533e?auto=format&fit=crop&q=80&w=400' },
  { id: 8, name: 'Moletom Confort', price: 80, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=400' }
];

export const MECTRIA_LOGO_SVG = (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <g transform="translate(50,50)">
      <g fill="#8B0000">
        <path d="M-5 -35 L5 -42 L0 -48 Z" transform="rotate(0)" />
        <path d="M10 -32 L22 -45 L28 -38 Z" transform="rotate(15)" />
        <path d="M25 -15 L45 -25 L40 -10 Z" transform="rotate(40)" />
        <path d="M32 5 L48 10 L45 22 Z" transform="rotate(70)" />
        <path d="M25 25 L35 45 L20 40 Z" transform="rotate(100)" />
        <path d="M5 32 L10 48 L-5 45 Z" transform="rotate(130)" />
        <path d="M-15 32 L-35 45 L-30 30 Z" transform="rotate(160)" />
        <path d="M-30 15 L-48 20 L-45 5 Z" transform="rotate(190)" />
        <path d="M-35 -5 L-48 -15 L-40 -25 Z" transform="rotate(220)" />
        <path d="M-28 -28 L-42 -42 L-28 -38 Z" transform="rotate(250)" />
        <path d="M-10 -35 L-15 -48 L0 -45 Z" transform="rotate(280)" />
        <path d="M8 -38 L15 -48 L22 -42 Z" transform="rotate(310)" />
        <path d="M15 -25 L20 -30 L25 -22 Z" />
        <path d="M25 5 L35 8 L30 15 Z" />
        <path d="M5 25 L8 35 L-2 30 Z" />
        <path d="M-20 15 L-30 18 L-25 25 Z" />
        <path d="M-22 -15 L-32 -18 L-25 -25 Z" />
      </g>
      <g fill="#4D4D4D">
        <path d="M-13 -13 A13 13 0 1 1 13 13 A13 13 0 1 1 -13 -13" />
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((angle) => (
          <rect
            key={angle}
            x="-2.5"
            y="-16"
            width="5"
            height="5"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="7" stroke="#4D4D4D" strokeWidth="0.8" fill="none" />
      </g>
    </g>
  </svg>
);
