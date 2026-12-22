import type { SocialPost, SocialProfile } from "@/types/social";

// Somente a demonstração carrega estes dados. IDs são locais e estáveis.
export const mockProfiles: SocialProfile[] = [
  { id: "eu", username: "bia.lima", name: "Beatriz Lima", bio: "Arquitetura e urbanismo • Coleciono desenhos e histórias do campus.", avatar: "/mocks/bia.svg" },
  { id: "leo", username: "leo.alves", name: "Leonardo Alves", bio: "Engenharia civil. Entre projetos, trilhas e ilustrações.", avatar: "/mocks/leo.svg" },
  { id: "ana", username: "ana.costa", name: "Ana Costa", bio: "Design, tecnologia e encontros da comunidade.", avatar: "/mocks/ana.svg" },
];

export const mockPosts: SocialPost[] = [
  {
    id: "1", author: "leo", image: "/mocks/campus.svg", time: "Há 18 min",
    caption: "O campus no fim da tarde. Um desenho da nossa última saída de campo. ☀️",
    likes: 32, liked: false,
    comments: [{ author: "ana", text: "Adorei as cores do céu!" }, { author: "eu", text: "Vamos desenhar juntos na próxima?" }],
  },
  {
    id: "2", author: "eu", image: "/mocks/ponte.svg", time: "Há 2 h",
    caption: "Estudo de linhas da ponte para a exposição de ilustração da CT.",
    likes: 18, liked: false, comments: [],
  },
  {
    id: "3", author: "ana", image: "/mocks/oficina.svg", time: "Ontem",
    caption: "Qual tema vocês querem explorar na nossa próxima oficina de criação?",
    likes: 24, liked: false, comments: [{ author: "leo", text: "Desenho de observação!" }],
  },
  {
    id: "4", author: "eu", image: "/mocks/serra.svg", time: "Há 3 dias",
    caption: "Pausa para respirar depois de uma semana de projetos.",
    likes: 16, liked: false, comments: [],
  },
];
